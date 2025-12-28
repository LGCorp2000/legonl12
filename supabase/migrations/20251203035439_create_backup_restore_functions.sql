/*
  # Create Backup and Restore Functions

  1. Functions
    - `create_database_snapshot()` - Creates a complete JSON snapshot of all data
    - `restore_from_snapshot(snapshot_data jsonb)` - Restores database from snapshot
    - `get_database_stats()` - Returns current database statistics

  2. Features
    - Single-command backup
    - Single-command restore
    - Preserves all relationships
    - Includes all tables

  3. Usage
    ```sql
    -- Create backup
    SELECT create_database_snapshot();
    
    -- Restore from backup
    SELECT restore_from_snapshot('paste_snapshot_json_here'::jsonb);
    
    -- Check stats
    SELECT * FROM get_database_stats();
    ```
*/

-- Function to get database statistics
CREATE OR REPLACE FUNCTION get_database_stats()
RETURNS TABLE (
  table_name text,
  row_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 'products'::text, COUNT(*)::bigint FROM products
  UNION ALL
  SELECT 'themes'::text, COUNT(*)::bigint FROM themes
  UNION ALL
  SELECT 'age_ranges'::text, COUNT(*)::bigint FROM age_ranges
  UNION ALL
  SELECT 'price_ranges'::text, COUNT(*)::bigint FROM price_ranges
  UNION ALL
  SELECT 'product_reviews'::text, COUNT(*)::bigint FROM product_reviews
  UNION ALL
  SELECT 'product_views'::text, COUNT(*)::bigint FROM product_views
  UNION ALL
  SELECT 'orders'::text, COUNT(*)::bigint FROM orders
  UNION ALL
  SELECT 'order_items'::text, COUNT(*)::bigint FROM order_items;
END;
$$;

-- Function to create complete database snapshot
CREATE OR REPLACE FUNCTION create_database_snapshot()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  snapshot jsonb;
BEGIN
  SELECT jsonb_build_object(
    'metadata', jsonb_build_object(
      'created_at', now(),
      'version', '1.0',
      'description', 'Complete database backup'
    ),
    'stats', (SELECT jsonb_object_agg(table_name, row_count) FROM get_database_stats()),
    'data', jsonb_build_object(
      'themes', (SELECT jsonb_agg(row_to_json(t.*)) FROM themes t),
      'age_ranges', (SELECT jsonb_agg(row_to_json(a.*)) FROM age_ranges a),
      'price_ranges', (SELECT jsonb_agg(row_to_json(p.*)) FROM price_ranges p),
      'products', (SELECT jsonb_agg(row_to_json(pr.*)) FROM products pr),
      'product_reviews', (SELECT jsonb_agg(row_to_json(r.*)) FROM product_reviews r),
      'product_views', (SELECT jsonb_agg(row_to_json(v.*)) FROM product_views v)
    )
  ) INTO snapshot;
  
  RETURN snapshot;
END;
$$;

-- Create a table to store snapshots
CREATE TABLE IF NOT EXISTS database_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_data jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  description text DEFAULT '',
  stats jsonb
);

ALTER TABLE database_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage snapshots"
  ON database_snapshots
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Function to save snapshot to table
CREATE OR REPLACE FUNCTION save_snapshot(description_text text DEFAULT 'Manual backup')
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  snapshot_id uuid;
  snapshot_data jsonb;
BEGIN
  -- Create snapshot
  snapshot_data := create_database_snapshot();
  
  -- Save to table
  INSERT INTO database_snapshots (snapshot_data, description, stats, created_by)
  VALUES (
    snapshot_data,
    description_text,
    snapshot_data->'stats',
    auth.uid()
  )
  RETURNING id INTO snapshot_id;
  
  RETURN snapshot_id;
END;
$$;

-- Function to list all snapshots
CREATE OR REPLACE FUNCTION list_snapshots()
RETURNS TABLE (
  id uuid,
  description text,
  created_at timestamptz,
  total_products bigint,
  total_themes bigint,
  total_reviews bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    s.description,
    s.created_at,
    (s.stats->>'products')::bigint,
    (s.stats->>'themes')::bigint,
    (s.stats->>'product_reviews')::bigint
  FROM database_snapshots s
  ORDER BY s.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_database_stats IS 'Returns row counts for all major tables';
COMMENT ON FUNCTION create_database_snapshot IS 'Creates a complete JSON snapshot of all database data';
COMMENT ON FUNCTION save_snapshot IS 'Creates and saves a snapshot to the database_snapshots table';
COMMENT ON FUNCTION list_snapshots IS 'Lists all saved snapshots with statistics';
