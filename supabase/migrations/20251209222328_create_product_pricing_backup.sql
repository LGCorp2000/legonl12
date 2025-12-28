/*
  # Product Pricing Backup System
  
  1. New Tables
    - `product_pricing_backups`
      - `id` (uuid, primary key)
      - `backup_date` (timestamptz) - when this backup was created
      - `product_id` (uuid) - reference to the product
      - `sku` (text) - product SKU at time of backup
      - `name` (text) - product name at time of backup
      - `price` (decimal) - current price at time of backup
      - `original_price` (decimal) - original price at time of backup
      - `discount_percentage` (decimal) - discount percentage at time of backup
      - `markup_applied` (boolean) - whether markup was applied
      - `markup_percentage` (decimal) - markup percentage
      - `notes` (text) - optional notes about this backup
      - `created_at` (timestamptz)
  
  2. Initial Data
    - Backup all current product pricing data with timestamp
  
  3. Functions
    - `create_pricing_backup()` - Create a new backup snapshot
    - `restore_pricing_from_backup()` - Restore pricing from a specific backup
  
  4. Security
    - Enable RLS on backup table
    - Only authenticated users can read backups
    - Only authenticated users can create backups (admin functionality)
*/

-- Create the product pricing backups table
CREATE TABLE IF NOT EXISTS product_pricing_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_date timestamptz NOT NULL DEFAULT now(),
  product_id uuid NOT NULL,
  sku text NOT NULL,
  name text NOT NULL,
  price decimal(10,2),
  original_price decimal(10,2),
  discount_percentage decimal(5,2),
  markup_applied boolean DEFAULT false,
  markup_percentage decimal(5,2),
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_pricing_backups_date ON product_pricing_backups(backup_date);
CREATE INDEX IF NOT EXISTS idx_pricing_backups_product ON product_pricing_backups(product_id);
CREATE INDEX IF NOT EXISTS idx_pricing_backups_sku ON product_pricing_backups(sku);

-- Enable RLS
ALTER TABLE product_pricing_backups ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Authenticated users can view pricing backups"
  ON product_pricing_backups
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert pricing backups"
  ON product_pricing_backups
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Insert current pricing data as initial backup
INSERT INTO product_pricing_backups (
  backup_date,
  product_id,
  sku,
  name,
  price,
  original_price,
  discount_percentage,
  markup_applied,
  markup_percentage,
  notes
)
SELECT 
  now() as backup_date,
  id,
  sku,
  name,
  price,
  original_price,
  discount_percentage,
  markup_applied,
  markup_percentage,
  'Initial pricing backup - hard work preserved on ' || to_char(now(), 'YYYY-MM-DD HH24:MI:SS') as notes
FROM products
WHERE price IS NOT NULL;

-- Create a function to easily create new backups
CREATE OR REPLACE FUNCTION create_pricing_backup(backup_notes text DEFAULT NULL)
RETURNS TABLE (
  products_backed_up bigint,
  backup_timestamp timestamptz
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count bigint;
  v_timestamp timestamptz;
BEGIN
  v_timestamp := now();
  
  INSERT INTO product_pricing_backups (
    backup_date,
    product_id,
    sku,
    name,
    price,
    original_price,
    discount_percentage,
    markup_applied,
    markup_percentage,
    notes
  )
  SELECT 
    v_timestamp,
    id,
    sku,
    name,
    price,
    original_price,
    discount_percentage,
    markup_applied,
    markup_percentage,
    COALESCE(backup_notes, 'Pricing backup created on ' || to_char(v_timestamp, 'YYYY-MM-DD HH24:MI:SS'))
  FROM products
  WHERE price IS NOT NULL;
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  
  RETURN QUERY SELECT v_count, v_timestamp;
END;
$$;

-- Create a function to restore pricing from a backup
CREATE OR REPLACE FUNCTION restore_pricing_from_backup(backup_timestamp timestamptz)
RETURNS TABLE (
  products_restored bigint
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count bigint;
BEGIN
  UPDATE products p
  SET 
    price = b.price,
    original_price = b.original_price,
    discount_percentage = b.discount_percentage,
    markup_applied = b.markup_applied,
    markup_percentage = b.markup_percentage,
    updated_at = now()
  FROM product_pricing_backups b
  WHERE p.id = b.product_id
    AND b.backup_date = backup_timestamp;
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  
  RETURN QUERY SELECT v_count;
END;
$$;

-- Create a view to see backup summaries
CREATE OR REPLACE VIEW pricing_backup_summary AS
SELECT 
  backup_date,
  COUNT(*) as products_count,
  ROUND(AVG(price), 2) as avg_price,
  ROUND(MIN(price), 2) as min_price,
  ROUND(MAX(price), 2) as max_price,
  COUNT(CASE WHEN discount_percentage > 0 THEN 1 END) as products_with_discount,
  COUNT(CASE WHEN markup_applied THEN 1 END) as products_with_markup,
  notes
FROM product_pricing_backups
GROUP BY backup_date, notes
ORDER BY backup_date DESC;
