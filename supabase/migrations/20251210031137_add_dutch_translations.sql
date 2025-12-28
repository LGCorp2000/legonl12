/*
  # Add Dutch translations to products table

  1. Changes
    - Add `name_nl` column for Dutch product names
    - Add `description_nl` column for Dutch product descriptions
    - Add `theme_nl` column for Dutch theme names
    
  2. Notes
    - Existing columns remain as English versions
    - NULL values allowed initially for gradual translation
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'name_nl'
  ) THEN
    ALTER TABLE products ADD COLUMN name_nl text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'description_nl'
  ) THEN
    ALTER TABLE products ADD COLUMN description_nl text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'theme_nl'
  ) THEN
    ALTER TABLE products ADD COLUMN theme_nl text;
  END IF;
END $$;

-- Create index for searching Dutch names
CREATE INDEX IF NOT EXISTS idx_products_name_nl ON products(name_nl);
