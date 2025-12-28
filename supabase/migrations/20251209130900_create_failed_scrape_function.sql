/*
  # Create Failed Scrape Products Function

  1. New Functions
    - `get_failed_scrape_products()` - Returns all products with their latest failed scrape attempts

  2. Purpose
    - Efficiently retrieve products that failed to scrape from Bol.com
    - Include product details, theme information, and error messages
    - Only show the most recent scrape attempt per product
*/

-- Drop function if exists
DROP FUNCTION IF EXISTS get_failed_scrape_products();

-- Create function to get products with failed scrapes
CREATE OR REPLACE FUNCTION get_failed_scrape_products()
RETURNS TABLE (
  id uuid,
  sku text,
  name text,
  price numeric,
  stock_quantity integer,
  theme_name text,
  error_message text,
  scrape_date timestamptz,
  bol_url text
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT ON (p.id)
    p.id,
    p.sku,
    p.name,
    p.price,
    p.stock_quantity,
    t.name as theme_name,
    bps.error_message,
    bps.scrape_date,
    bps.bol_url
  FROM products p
  LEFT JOIN themes t ON p.theme_id = t.id
  INNER JOIN bol_price_scrapes bps ON bps.product_id = p.id
  WHERE bps.success = false
  ORDER BY p.id, bps.scrape_date DESC;
END;
$$;

-- Add comment
COMMENT ON FUNCTION get_failed_scrape_products() IS 'Returns all products with their most recent failed scrape attempt from Bol.com';
