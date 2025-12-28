/*
  # Add German translation columns

  1. Changes
    - Add `name_de` column to products table for German product names
    - Add `description_de` column to products table for German product descriptions
    - Add `theme_de` column to products table for German theme names
    - Add `label_de` column to age_ranges table for German age labels

  2. Notes
    - All new columns are optional (nullable)
    - Existing data is not affected
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS name_de text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS description_de text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS theme_de text;

ALTER TABLE age_ranges ADD COLUMN IF NOT EXISTS label_de text;