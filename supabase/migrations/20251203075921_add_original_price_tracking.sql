/*
  # Add Original Price Tracking

  1. Changes
    - Add `original_price` column to products table to store base price
    - Add `markup_applied` column to track if markup has been applied
    - Add `markup_percentage` column to track what markup was applied
    - Populate original_price with current price for existing products

  2. Purpose
    - Prevents accidental double-markup application
    - Allows resetting prices to original values
    - Tracks markup history for each product
*/

-- Add new columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'original_price'
  ) THEN
    ALTER TABLE products ADD COLUMN original_price numeric(10,2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'markup_applied'
  ) THEN
    ALTER TABLE products ADD COLUMN markup_applied boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'markup_percentage'
  ) THEN
    ALTER TABLE products ADD COLUMN markup_percentage numeric(5,2) DEFAULT 0;
  END IF;
END $$;

-- For existing products without original_price, copy current price as original
UPDATE products 
SET original_price = price 
WHERE original_price IS NULL;
