/*
  # Visitor Statistics Tracking

  1. New Tables
    - `visitor_stats`
      - `id` (uuid, primary key)
      - `hour_timestamp` (timestamptz, hourly bucket for stats)
      - `unique_guest_sessions` (integer, count of unique guest sessions)
      - `unique_authenticated_sessions` (integer, count of unique authenticated sessions)
      - `total_unique_sessions` (integer, total unique sessions)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `visitor_stats` table
    - Add policy for admins to read all stats
    - No personal data is stored, only aggregated counts

  3. Functions
    - Function to record current visitor counts per hour
    - Function to get 24-hour visitor stats
    - Function to clean up old stats (older than 30 days)

  4. Indexes
    - Index on hour_timestamp for quick lookups
*/

-- Create visitor_stats table
CREATE TABLE IF NOT EXISTS visitor_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hour_timestamp timestamptz NOT NULL,
  unique_guest_sessions integer DEFAULT 0,
  unique_authenticated_sessions integer DEFAULT 0,
  total_unique_sessions integer DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(hour_timestamp)
);

-- Enable RLS
ALTER TABLE visitor_stats ENABLE ROW LEVEL SECURITY;

-- Policy for admins to read all stats
CREATE POLICY "Admins can view visitor stats"
  ON visitor_stats
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email IN ('admin@brickshub.com', 'test@example.com')
    )
  );

-- Create index
CREATE INDEX IF NOT EXISTS idx_visitor_stats_hour_timestamp ON visitor_stats(hour_timestamp DESC);

-- Function to record current hourly visitor stats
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
  -- Get the current hour timestamp (rounded down)
  v_hour_timestamp := date_trunc('hour', now());
  
  -- Clean up old visitors first
  PERFORM cleanup_inactive_visitors();
  
  -- Count unique sessions in the current hour from live_visitors
  SELECT 
    COUNT(*) FILTER (WHERE is_authenticated = false)::integer,
    COUNT(*) FILTER (WHERE is_authenticated = true)::integer,
    COUNT(*)::integer
  INTO v_guest_count, v_auth_count, v_total_count
  FROM live_visitors
  WHERE last_active > now() - interval '1 hour';
  
  -- Insert or update the stats for this hour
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
    unique_guest_sessions = GREATEST(visitor_stats.unique_guest_sessions, EXCLUDED.unique_guest_sessions),
    unique_authenticated_sessions = GREATEST(visitor_stats.unique_authenticated_sessions, EXCLUDED.unique_authenticated_sessions),
    total_unique_sessions = GREATEST(visitor_stats.total_unique_sessions, EXCLUDED.total_unique_sessions);
END;
$$;

-- Function to get 24-hour visitor stats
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
  -- Get current live visitor counts
  SELECT
    COUNT(*) FILTER (WHERE is_authenticated = false)::integer,
    COUNT(*) FILTER (WHERE is_authenticated = true)::integer,
    COUNT(*)::integer
  INTO v_current_guests, v_current_auth, v_current_total
  FROM live_visitors
  WHERE last_active > now() - interval '5 minutes';
  
  -- Get 24-hour aggregated stats
  RETURN QUERY
  SELECT
    COALESCE(SUM(unique_guest_sessions)::bigint, 0) as total_24h_guests,
    COALESCE(SUM(unique_authenticated_sessions)::bigint, 0) as total_24h_authenticated,
    COALESCE(SUM(total_unique_sessions)::bigint, 0) as total_24h_unique,
    v_current_guests as current_guests,
    v_current_auth as current_authenticated,
    v_current_total as current_total
  FROM visitor_stats
  WHERE hour_timestamp > now() - interval '24 hours';
END;
$$;

-- Function to clean up old visitor stats (older than 30 days)
CREATE OR REPLACE FUNCTION cleanup_old_visitor_stats()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM visitor_stats
  WHERE hour_timestamp < now() - interval '30 days';
END;
$$;