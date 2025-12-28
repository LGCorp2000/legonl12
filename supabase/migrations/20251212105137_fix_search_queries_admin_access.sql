/*
  # Fix Search Queries Admin Access

  1. Changes
    - Drop existing restrictive admin policy
    - Create new admin policy that works with service role and authenticated admins
    - Ensure insert policy works for both anon and authenticated users

  2. Security
    - Admins can read all search queries
    - Users can still read their own searches
    - Anyone can insert search queries (for analytics)
*/

DROP POLICY IF EXISTS "Admins can read all searches" ON search_queries;

CREATE POLICY "Admins can read all searches"
  ON search_queries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (
        auth.users.raw_app_meta_data ->> 'role' = 'admin'
        OR auth.users.raw_user_meta_data ->> 'role' = 'admin'
        OR auth.users.email LIKE '%@admin%'
      )
    )
  );

DROP POLICY IF EXISTS "Anyone can insert search queries" ON search_queries;

CREATE POLICY "Anyone can insert search queries"
  ON search_queries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
