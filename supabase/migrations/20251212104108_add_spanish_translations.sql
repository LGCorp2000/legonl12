/*
  # Add Spanish translation columns

  1. Changes
    - Add `name_es` column to products table for Spanish product names
    - Add `description_es` column to products table for Spanish product descriptions
    - Add `theme_es` column to products table for Spanish theme names
    - Add `label_es` column to age_ranges table for Spanish age labels

  2. Notes
    - All new columns are optional (nullable)
    - Existing data is not affected
    - Follows same pattern as French and German translations
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS name_es text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS description_es text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS theme_es text;

ALTER TABLE age_ranges ADD COLUMN IF NOT EXISTS label_es text;