/*
  # Improve Live Visitors Tracking v2

  1. Changes
    - Add new columns for better tracking
    - Add referrer and device type fields
    - Improve indexes for better performance
    - Add page view tracking
    - Drop and recreate functions with new signatures

  2. Performance
    - Optimized indexes for faster queries
    - Automatic cleanup to prevent table bloat
*/

-- Add new columns for better tracking
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'live_visitors' AND column_name = 'referrer'
  ) THEN
    ALTER TABLE live_visitors ADD COLUMN referrer text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'live_visitors' AND column_name = 'device_type'
  ) THEN
    ALTER TABLE live_visitors ADD COLUMN device_type text DEFAULT 'desktop';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'live_visitors' AND column_name = 'browser'
  ) THEN
    ALTER TABLE live_visitors ADD COLUMN browser text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'live_visitors' AND column_name = 'page_views'
  ) THEN
    ALTER TABLE live_visitors ADD COLUMN page_views integer DEFAULT 1;
  END IF;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_live_visitors_device_type ON live_visitors(device_type);
CREATE INDEX IF NOT EXISTS idx_live_visitors_browser ON live_visitors(browser);

-- Drop old upsert function and create new one
DROP FUNCTION IF EXISTS upsert_visitor_activity(text, uuid, text, text, text, text, text, boolean);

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
    page_views = live_visitors.page_views + 1,
    updated_at = now();
END;
$$;

-- Function to get top pages being viewed
CREATE OR REPLACE FUNCTION get_top_viewed_pages()
RETURNS TABLE (
  page_url text,
  page_title text,
  viewer_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM cleanup_inactive_visitors();
  
  RETURN QUERY
  SELECT
    current_page,
    page_title,
    COUNT(*)::bigint as viewer_count
  FROM live_visitors
  WHERE last_active > now() - interval '5 minutes'
  GROUP BY current_page, page_title
  ORDER BY viewer_count DESC
  LIMIT 10;
END;
$$;

-- Aggressive cleanup function
CREATE OR REPLACE FUNCTION cleanup_inactive_visitors_aggressive()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM live_visitors
    WHERE last_active < now() - interval '5 minutes'
    RETURNING *
  )
  SELECT COUNT(*)::integer INTO deleted_count FROM deleted;
  
  RETURN deleted_count;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION upsert_visitor_activity TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_top_viewed_pages TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_inactive_visitors_aggressive TO authenticated;