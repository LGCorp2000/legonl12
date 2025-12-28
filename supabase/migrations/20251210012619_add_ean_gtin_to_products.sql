/*
  # Add EAN/GTIN field to products

  1. Changes
    - Add `ean` column to products table for storing GTIN/EAN barcodes
    - This is required for Google Shopping feed compliance
    
  2. Notes
    - EAN (European Article Number) is the GTIN format used for LEGO products
    - LEGO EANs are typically 13 digits starting with 5702
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS ean text;

CREATE INDEX IF NOT EXISTS idx_products_ean ON products(ean) WHERE ean IS NOT NULL;