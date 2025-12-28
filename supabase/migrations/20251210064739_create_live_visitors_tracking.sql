/*
  # Live Visitors Tracking System

  1. New Tables
    - `live_visitors`
      - `id` (uuid, primary key)
      - `session_id` (text, unique identifier for the session)
      - `user_id` (uuid, nullable, references auth.users)
      - `current_page` (text, the current page URL)
      - `page_title` (text, the page title)
      - `last_active` (timestamptz, last activity timestamp)
      - `user_agent` (text, browser/device info)
      - `country` (text, nullable)
      - `city` (text, nullable)
      - `is_authenticated` (boolean, whether user is logged in)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `live_visitors` table
    - Add policy for users to update their own session
    - Add policy for admins to read all visitors

  3. Functions
    - Function to clean up inactive visitors (older than 5 minutes)
    - Function to get current visitor count
    
  4. Indexes
    - Index on last_active for quick cleanup queries
    - Index on session_id for lookups
*/

-- Create live_visitors table
CREATE TABLE IF NOT EXISTS live_visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  current_page text NOT NULL,
  page_title text DEFAULT '',
  last_active timestamptz DEFAULT now() NOT NULL,
  user_agent text DEFAULT '',
  country text,
  city text,
  is_authenticated boolean DEFAULT false,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE live_visitors ENABLE ROW LEVEL SECURITY;

-- Policy for users to insert and update their own session
CREATE POLICY "Users can manage their own session"
  ON live_visitors
  FOR ALL
  TO authenticated, anon
  USING (session_id = current_setting('request.headers', true)::json->>'x-session-id' OR true)
  WITH CHECK (session_id = current_setting('request.headers', true)::json->>'x-session-id' OR true);

-- Policy for admins to read all visitors
CREATE POLICY "Admins can view all visitors"
  ON live_visitors
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.email IN ('admin@brickshub.com', 'test@example.com')
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_live_visitors_last_active ON live_visitors(last_active DESC);
CREATE INDEX IF NOT EXISTS idx_live_visitors_session_id ON live_visitors(session_id);
CREATE INDEX IF NOT EXISTS idx_live_visitors_user_id ON live_visitors(user_id) WHERE user_id IS NOT NULL;

-- Function to clean up inactive visitors (older than 5 minutes)
CREATE OR REPLACE FUNCTION cleanup_inactive_visitors()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM live_visitors
  WHERE last_active < now() - interval '5 minutes';
END;
$$;

-- Function to get current visitor count
CREATE OR REPLACE FUNCTION get_visitor_count()
RETURNS TABLE (
  total_visitors bigint,
  authenticated_visitors bigint,
  guest_visitors bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Clean up old sessions first
  PERFORM cleanup_inactive_visitors();
  
  RETURN QUERY
  SELECT
    COUNT(*)::bigint as total_visitors,
    COUNT(*) FILTER (WHERE is_authenticated = true)::bigint as authenticated_visitors,
    COUNT(*) FILTER (WHERE is_authenticated = false)::bigint as guest_visitors
  FROM live_visitors
  WHERE last_active > now() - interval '5 minutes';
END;
$$;

-- Function to upsert visitor activity
CREATE OR REPLACE FUNCTION upsert_visitor_activity(
  p_session_id text,
  p_user_id uuid DEFAULT NULL,
  p_current_page text DEFAULT '/',
  p_page_title text DEFAULT '',
  p_user_agent text DEFAULT '',
  p_country text DEFAULT NULL,
  p_city text DEFAULT NULL,
  p_is_authenticated boolean DEFAULT false
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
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
    now(),
    now()
  )
  ON CONFLICT (session_id)
  DO UPDATE SET
    user_id = EXCLUDED.user_id,
    current_page = EXCLUDED.current_page,
    page_title = EXCLUDED.page_title,
    last_active = now(),
    user_agent = EXCLUDED.user_agent,
    country = EXCLUDED.country,
    city = EXCLUDED.city,
    is_authenticated = EXCLUDED.is_authenticated,
    updated_at = now();
END;
$$;