/*
  # Add French translation columns

  1. Changes
    - Add `name_fr` column to products table for French product names
    - Add `description_fr` column to products table for French product descriptions
    - Add `theme_fr` column to products table for French theme names
    - Add `label_fr` column to age_ranges table for French age labels

  2. Notes
    - All new columns are optional (nullable)
    - Existing data is not affected
    - Follows same pattern as German translations
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS name_fr text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS description_fr text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS theme_fr text;

ALTER TABLE age_ranges ADD COLUMN IF NOT EXISTS label_fr text;