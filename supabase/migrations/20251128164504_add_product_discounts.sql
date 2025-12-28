/*
  # Add Product Discount Fields

  1. Changes
    - Add `discount_percentage` column to products table (nullable, default 0)
    - Add `original_price` column to products table (nullable) to store the original price before discount

  2. Notes
    - `discount_percentage` stores the discount as a percentage (e.g., 20 for 20% off)
    - `original_price` is used to calculate and display the discount
    - Products without discount will have discount_percentage = 0 or NULL
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'discount_percentage'
  ) THEN
    ALTER TABLE products ADD COLUMN discount_percentage numeric DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'original_price'
  ) THEN
    ALTER TABLE products ADD COLUMN original_price numeric;
  END IF;
END $$;