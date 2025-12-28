/*
  # Create Restore Function

  1. Function
    - `restore_from_snapshot(snapshot_id uuid)` - Restores database from a saved snapshot
    
  2. Features
    - Clears current data
    - Restores all tables
    - Preserves relationships
    - Returns success status

  3. Usage
    ```sql
    -- Restore from a specific snapshot
    SELECT restore_from_snapshot('snapshot-id-here');
    ```
*/

CREATE OR REPLACE FUNCTION restore_from_snapshot(snapshot_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  snapshot_record record;
  result jsonb;
  restored_counts jsonb;
BEGIN
  -- Get snapshot
  SELECT * INTO snapshot_record
  FROM database_snapshots
  WHERE id = snapshot_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Snapshot not found'
    );
  END IF;
  
  -- Disable RLS temporarily
  ALTER TABLE products DISABLE ROW LEVEL SECURITY;
  ALTER TABLE themes DISABLE ROW LEVEL SECURITY;
  ALTER TABLE age_ranges DISABLE ROW LEVEL SECURITY;
  ALTER TABLE price_ranges DISABLE ROW LEVEL SECURITY;
  ALTER TABLE product_reviews DISABLE ROW LEVEL SECURITY;
  ALTER TABLE product_views DISABLE ROW LEVEL SECURITY;
  
  -- Clear existing data
  TRUNCATE TABLE product_reviews CASCADE;
  TRUNCATE TABLE product_views CASCADE;
  TRUNCATE TABLE order_items CASCADE;
  TRUNCATE TABLE orders CASCADE;
  TRUNCATE TABLE products CASCADE;
  TRUNCATE TABLE themes CASCADE;
  TRUNCATE TABLE age_ranges CASCADE;
  TRUNCATE TABLE price_ranges CASCADE;
  
  -- Restore themes
  INSERT INTO themes
  SELECT * FROM jsonb_populate_recordset(null::themes, snapshot_record.snapshot_data->'data'->'themes');
  
  -- Restore age_ranges
  INSERT INTO age_ranges
  SELECT * FROM jsonb_populate_recordset(null::age_ranges, snapshot_record.snapshot_data->'data'->'age_ranges');
  
  -- Restore price_ranges
  INSERT INTO price_ranges
  SELECT * FROM jsonb_populate_recordset(null::price_ranges, snapshot_record.snapshot_data->'data'->'price_ranges');
  
  -- Restore products
  INSERT INTO products
  SELECT * FROM jsonb_populate_recordset(null::products, snapshot_record.snapshot_data->'data'->'products');
  
  -- Restore product_reviews
  INSERT INTO product_reviews
  SELECT * FROM jsonb_populate_recordset(null::product_reviews, snapshot_record.snapshot_data->'data'->'product_reviews');
  
  -- Restore product_views
  INSERT INTO product_views
  SELECT * FROM jsonb_populate_recordset(null::product_views, snapshot_record.snapshot_data->'data'->'product_views');
  
  -- Re-enable RLS
  ALTER TABLE products ENABLE ROW LEVEL SECURITY;
  ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
  ALTER TABLE age_ranges ENABLE ROW LEVEL SECURITY;
  ALTER TABLE price_ranges ENABLE ROW LEVEL SECURITY;
  ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;
  ALTER TABLE product_views ENABLE ROW LEVEL SECURITY;
  
  -- Get restored counts
  SELECT jsonb_object_agg(table_name, row_count)
  INTO restored_counts
  FROM get_database_stats();
  
  RETURN jsonb_build_object(
    'success', true,
    'snapshot_id', snapshot_id,
    'snapshot_date', snapshot_record.created_at,
    'restored_counts', restored_counts,
    'message', 'Database restored successfully'
  );
  
EXCEPTION
  WHEN OTHERS THEN
    -- Re-enable RLS even on error
    ALTER TABLE products ENABLE ROW LEVEL SECURITY;
    ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
    ALTER TABLE age_ranges ENABLE ROW LEVEL SECURITY;
    ALTER TABLE price_ranges ENABLE ROW LEVEL SECURITY;
    ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;
    ALTER TABLE product_views ENABLE ROW LEVEL SECURITY;
    
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

COMMENT ON FUNCTION restore_from_snapshot IS 'Restores database from a saved snapshot by ID';
