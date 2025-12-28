/*
  # Create function to get problematic products for manual fixing

  1. Function
    - `get_problematic_products_for_fixing` - Returns all products from today's scraping that need manual price adjustment
  
  2. Returns
    - SKU, name, original price, current database price, scraped price
    - Issue type (INCORRECT_14.99, EXTRACTION_FAILED, TIMEOUT, NO_URL, OTHER_ERROR)
    - Error message and Bol.com URL if available
*/

CREATE OR REPLACE FUNCTION get_problematic_products_for_fixing()
RETURNS TABLE (
  sku text,
  name text,
  original_price numeric,
  current_db_price numeric,
  scraped_price numeric,
  issue_type text,
  error_message text,
  bol_url text
) 
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  WITH problematic_products AS (
    SELECT DISTINCT ON (bsr.sku)
      bsr.sku,
      bsr.name,
      bsr.price as scraped_price,
      p.original_price,
      p.price as current_db_price,
      bsr.success,
      bsr.error_message,
      bsr.bol_url,
      CASE 
        WHEN bsr.price = 14.99 AND p.original_price != 14.99 THEN 'INCORRECT_14.99'
        WHEN bsr.error_message LIKE '%exceeded 28000ms%' THEN 'TIMEOUT'
        WHEN bsr.error_message LIKE '%Price extraction failed%' THEN 'EXTRACTION_FAILED'
        WHEN bsr.error_message LIKE '%No URL found%' THEN 'NO_URL'
        ELSE 'OTHER_ERROR'
      END as issue_type
    FROM batch_scrape_results bsr
    LEFT JOIN products p ON p.sku = bsr.sku
    WHERE bsr.created_at >= CURRENT_DATE
      AND (
        (bsr.price = 14.99 AND p.original_price != 14.99) OR
        bsr.success = false
      )
    ORDER BY bsr.sku, bsr.created_at DESC
  )
  SELECT 
    pp.sku::text,
    pp.name::text,
    pp.original_price::numeric,
    pp.current_db_price::numeric,
    pp.scraped_price::numeric,
    pp.issue_type::text,
    pp.error_message::text,
    pp.bol_url::text
  FROM problematic_products pp
  ORDER BY pp.issue_type, pp.sku;
END;
$$;
