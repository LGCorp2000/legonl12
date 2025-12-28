/*
  # Create Search Tracking System

  1. New Tables
    - `search_queries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, nullable - tracks searches for logged-in users)
      - `query` (text) - the search term
      - `results_count` (integer) - how many results were found
      - `clicked_product_id` (uuid, nullable) - if user clicked a result
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `search_queries` table
    - Allow anyone to insert searches (both authenticated and anonymous)
    - Users can only read their own searches
    - Admins can read all searches

  3. Indexes
    - Index on query for fast lookups
    - Index on created_at for trending searches
    - Index on user_id for user history
*/

CREATE TABLE IF NOT EXISTS search_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  query text NOT NULL,
  results_count integer DEFAULT 0,
  clicked_product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE search_queries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert search queries"
  ON search_queries
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can read own searches"
  ON search_queries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all searches"
  ON search_queries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_search_queries_query ON search_queries(query);
CREATE INDEX IF NOT EXISTS idx_search_queries_created_at ON search_queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_queries_user_id ON search_queries(user_id);
CREATE INDEX IF NOT EXISTS idx_search_queries_results_count ON search_queries(results_count);

CREATE OR REPLACE FUNCTION get_popular_searches(limit_count integer DEFAULT 10)
RETURNS TABLE (
  query text,
  search_count bigint,
  avg_results numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sq.query,
    COUNT(*) as search_count,
    ROUND(AVG(sq.results_count)::numeric, 0) as avg_results
  FROM search_queries sq
  WHERE sq.created_at > NOW() - INTERVAL '30 days'
    AND sq.results_count > 0
  GROUP BY sq.query
  ORDER BY search_count DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_recent_user_searches(search_user_id uuid, limit_count integer DEFAULT 10)
RETURNS TABLE (
  query text,
  results_count integer,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sq.query,
    sq.results_count,
    sq.created_at
  FROM search_queries sq
  WHERE sq.user_id = search_user_id
  ORDER BY sq.created_at DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
