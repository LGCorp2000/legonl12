/*
  # Add Product Count Functions

  1. New Functions
    - `count_products_by_theme` - Returns count of products grouped by theme_id
    - `count_products_by_age_range` - Returns count of products grouped by age_range_id

  2. Purpose
    - Efficiently count products without hitting the 1000 row query limit
    - Used for displaying filter counts in the UI
*/

-- Function to count products by theme
CREATE OR REPLACE FUNCTION count_products_by_theme()
RETURNS TABLE (theme_id uuid, count bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT p.theme_id, COUNT(*)::bigint
  FROM products p
  GROUP BY p.theme_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function to count products by age range
CREATE OR REPLACE FUNCTION count_products_by_age_range()
RETURNS TABLE (age_range_id uuid, count bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT p.age_range_id, COUNT(*)::bigint
  FROM products p
  WHERE p.age_range_id IS NOT NULL
  GROUP BY p.age_range_id;
END;
$$ LANGUAGE plpgsql STABLE;