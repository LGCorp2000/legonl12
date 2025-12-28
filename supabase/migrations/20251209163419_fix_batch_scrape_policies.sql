/*
  # Fix Batch Scrape RLS Policies

  1. Changes
    - Drop existing policies that check raw_app_meta_data
    - Create new policies that check user_profiles.is_admin instead
    
  2. Security
    - Policies now correctly check the user_profiles table
    - Only users with is_admin = true can access batch scraping features
*/

-- Drop old policies
DROP POLICY IF EXISTS "Admins can view batch sessions" ON batch_scrape_sessions;
DROP POLICY IF EXISTS "Admins can insert batch sessions" ON batch_scrape_sessions;
DROP POLICY IF EXISTS "Admins can update batch sessions" ON batch_scrape_sessions;
DROP POLICY IF EXISTS "Admins can view batch results" ON batch_scrape_results;
DROP POLICY IF EXISTS "Admins can insert batch results" ON batch_scrape_results;

-- Create new policies for batch_scrape_sessions
CREATE POLICY "Admins can view batch sessions"
  ON batch_scrape_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can insert batch sessions"
  ON batch_scrape_sessions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update batch sessions"
  ON batch_scrape_sessions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Create new policies for batch_scrape_results
CREATE POLICY "Admins can view batch results"
  ON batch_scrape_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can insert batch results"
  ON batch_scrape_results FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );