/*
  # Add Bol.com URL Cache Table

  1. New Tables
    - `bol_url_cache`
      - `id` (uuid, primary key)
      - `sku` (text, unique product SKU)
      - `bol_url` (text, cached Bol.com URL)
      - `last_verified` (timestamptz, when URL was last checked)
      - `created_at` (timestamptz)

  2. Purpose
    - Cache Bol.com URLs after finding them via search
    - Dramatically speeds up subsequent price scraping
    - No need to search Google every time

  3. Security
    - Enable RLS on `bol_url_cache` table
    - Service role can manage cache
*/

CREATE TABLE IF NOT EXISTS bol_url_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  bol_url text NOT NULL,
  last_verified timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bol_cache_sku ON bol_url_cache(sku);

ALTER TABLE bol_url_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage URL cache"
  ON bol_url_cache
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);