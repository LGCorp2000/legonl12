/*
  # Fix function to only return products needing manual fixing

  1. Changes
    - Exclude successfully scraped products with correct prices
    - Only include products that failed OR have suspicious €14.99 prices
    - This reduces the list from 161 to 128 products that actually need manual intervention
  
  2. Returns
    - Products with scraping errors (extraction failed, timeout, no URL, etc.)
    - Products with incorrect €14.99 prices (out of stock items)
*/

DROP FUNCTION IF EXISTS get_problematic_products_for_fixing();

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
      END as issue_type,
      CASE 
        WHEN bsr.price = 14.99 AND p.original_price != 14.99 THEN true
        ELSE false
      END as is_suspicious_1499
    FROM batch_scrape_results bsr
    LEFT JOIN products p ON p.sku = bsr.sku
    WHERE bsr.created_at >= CURRENT_DATE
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
  WHERE pp.success = false OR pp.is_suspicious_1499 = true
  ORDER BY pp.issue_type, pp.sku;
END;
$$;
