/*
  # Fix Live Visitors Counting Issues

  1. Changes
    - Fix page_views to only increment when changing pages, not on every update
    - Fix 24-hour unique visitor counting to avoid double-counting
    - Add last_page tracking to detect page changes
    - Improve visitor counting logic

  2. What was wrong
    - page_views was incrementing every 15 seconds instead of per page change
    - 24-hour stats were summing hourly totals (double-counting sessions active across hours)
    - No way to distinguish between page updates and page changes
*/

-- Add last_page column to track page changes
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'live_visitors' AND column_name = 'last_page'
  ) THEN
    ALTER TABLE live_visitors ADD COLUMN last_page text;
  END IF;
END $$;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_live_visitors_last_page ON live_visitors(last_page);

-- Fix upsert_visitor_activity to properly count page views
DROP FUNCTION IF EXISTS upsert_visitor_activity(text, uuid, text, text, text, text, text, boolean, text);

CREATE OR REPLACE FUNCTION upsert_visitor_activity(
  p_session_id text,
  p_user_id uuid DEFAULT NULL,
  p_current_page text DEFAULT '/',
  p_page_title text DEFAULT '',
  p_user_agent text DEFAULT '',
  p_country text DEFAULT NULL,
  p_city text DEFAULT NULL,
  p_is_authenticated boolean DEFAULT false,
  p_referrer text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_device_type text;
  v_browser text;
  v_existing_page text;
  v_page_views integer;
BEGIN
  v_device_type := CASE
    WHEN p_user_agent ILIKE '%mobile%' OR p_user_agent ILIKE '%android%' OR p_user_agent ILIKE '%iphone%' THEN 'mobile'
    WHEN p_user_agent ILIKE '%tablet%' OR p_user_agent ILIKE '%ipad%' THEN 'tablet'
    ELSE 'desktop'
  END;

  v_browser := CASE
    WHEN p_user_agent ILIKE '%edg%' THEN 'Edge'
    WHEN p_user_agent ILIKE '%chrome%' AND p_user_agent NOT ILIKE '%edg%' THEN 'Chrome'
    WHEN p_user_agent ILIKE '%safari%' AND p_user_agent NOT ILIKE '%chrome%' THEN 'Safari'
    WHEN p_user_agent ILIKE '%firefox%' THEN 'Firefox'
    WHEN p_user_agent ILIKE '%opera%' OR p_user_agent ILIKE '%opr%' THEN 'Opera'
    ELSE 'Unknown'
  END;

  -- Check if this is a new page or just an activity update
  SELECT last_page INTO v_existing_page
  FROM live_visitors
  WHERE session_id = p_session_id;

  -- Determine page views: increment only if page changed
  IF v_existing_page IS NULL THEN
    v_page_views := 1;
  ELSIF v_existing_page != p_current_page THEN
    v_page_views := (SELECT page_views FROM live_visitors WHERE session_id = p_session_id) + 1;
  ELSE
    v_page_views := (SELECT page_views FROM live_visitors WHERE session_id = p_session_id);
  END IF;

  INSERT INTO live_visitors (
    session_id,
    user_id,
    current_page,
    page_title,
    last_active,
    user_agent,
    country,
    city,
    is_authenticated,
    referrer,
    device_type,
    browser,
    page_views,
    last_page,
    created_at,
    updated_at
  ) VALUES (
    p_session_id,
    p_user_id,
    p_current_page,
    p_page_title,
    now(),
    p_user_agent,
    p_country,
    p_city,
    p_is_authenticated,
    p_referrer,
    v_device_type,
    v_browser,
    1,
    p_current_page,
    now(),
    now()
  )
  ON CONFLICT (session_id)
  DO UPDATE SET
    user_id = COALESCE(EXCLUDED.user_id, live_visitors.user_id),
    current_page = EXCLUDED.current_page,
    page_title = EXCLUDED.page_title,
    last_active = now(),
    user_agent = EXCLUDED.user_agent,
    country = COALESCE(EXCLUDED.country, live_visitors.country),
    city = COALESCE(EXCLUDED.city, live_visitors.city),
    is_authenticated = EXCLUDED.is_authenticated,
    referrer = COALESCE(EXCLUDED.referrer, live_visitors.referrer),
    device_type = EXCLUDED.device_type,
    browser = EXCLUDED.browser,
    page_views = v_page_views,
    last_page = EXCLUDED.current_page,
    updated_at = now();
END;
$$;

-- Fix 24-hour stats to count unique sessions, not sum hourly totals
CREATE OR REPLACE FUNCTION get_24h_visitor_stats()
RETURNS TABLE (
  total_24h_guests bigint,
  total_24h_authenticated bigint,
  total_24h_unique bigint,
  current_guests integer,
  current_authenticated integer,
  current_total integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current_guests integer;
  v_current_auth integer;
  v_current_total integer;
BEGIN
  -- Get current live visitor counts (last 5 minutes)
  SELECT
    COUNT(*) FILTER (WHERE is_authenticated = false)::integer,
    COUNT(*) FILTER (WHERE is_authenticated = true)::integer,
    COUNT(*)::integer
  INTO v_current_guests, v_current_auth, v_current_total
  FROM live_visitors
  WHERE last_active > now() - interval '5 minutes';
  
  -- Get 24-hour UNIQUE session counts by counting distinct sessions from live_visitors
  -- This correctly counts each unique session only once, regardless of how many hours they were active
  RETURN QUERY
  SELECT
    COUNT(DISTINCT session_id) FILTER (WHERE is_authenticated = false)::bigint as total_24h_guests,
    COUNT(DISTINCT session_id) FILTER (WHERE is_authenticated = true)::bigint as total_24h_authenticated,
    COUNT(DISTINCT session_id)::bigint as total_24h_unique,
    v_current_guests as current_guests,
    v_current_auth as current_authenticated,
    v_current_total as current_total
  FROM live_visitors
  WHERE created_at > now() - interval '24 hours';
END;
$$;

-- Update hourly stats recording to use distinct session counts
CREATE OR REPLACE FUNCTION record_hourly_visitor_stats()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_hour_timestamp timestamptz;
  v_guest_count integer;
  v_auth_count integer;
  v_total_count integer;
BEGIN
  v_hour_timestamp := date_trunc('hour', now());
  
  PERFORM cleanup_inactive_visitors();
  
  -- Count DISTINCT sessions in the current hour
  SELECT 
    COUNT(DISTINCT session_id) FILTER (WHERE is_authenticated = false)::integer,
    COUNT(DISTINCT session_id) FILTER (WHERE is_authenticated = true)::integer,
    COUNT(DISTINCT session_id)::integer
  INTO v_guest_count, v_auth_count, v_total_count
  FROM live_visitors
  WHERE created_at >= v_hour_timestamp
    AND created_at < v_hour_timestamp + interval '1 hour';
  
  INSERT INTO visitor_stats (
    hour_timestamp,
    unique_guest_sessions,
    unique_authenticated_sessions,
    total_unique_sessions,
    created_at
  ) VALUES (
    v_hour_timestamp,
    v_guest_count,
    v_auth_count,
    v_total_count,
    now()
  )
  ON CONFLICT (hour_timestamp)
  DO UPDATE SET
    unique_guest_sessions = EXCLUDED.unique_guest_sessions,
    unique_authenticated_sessions = EXCLUDED.unique_authenticated_sessions,
    total_unique_sessions = EXCLUDED.total_unique_sessions;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION upsert_visitor_activity TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_24h_visitor_stats TO authenticated;
GRANT EXECUTE ON FUNCTION record_hourly_visitor_stats TO authenticated;