/*
  # Create Bol Price Scraping Tracking System

  1. New Tables
    - `bol_price_scrapes`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key to products)
      - `sku` (text, product SKU)
      - `scrape_date` (timestamptz, when scraped)
      - `price_found` (numeric, price discovered)
      - `bol_url` (text, the Bol.com URL used)
      - `success` (boolean, whether scraping succeeded)
      - `error_message` (text, any error that occurred)
      - `created_at` (timestamptz)

  2. Indexes
    - Index on product_id for quick lookups
    - Index on sku for easy searching
    - Index on scrape_date for chronological queries
    - Index on success for filtering failed scrapes

  3. Security
    - Enable RLS on `bol_price_scrapes` table
    - Only authenticated users can read scrape history
*/

CREATE TABLE IF NOT EXISTS bol_price_scrapes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  sku text NOT NULL,
  scrape_date timestamptz DEFAULT now(),
  price_found numeric(10, 2),
  bol_url text,
  success boolean DEFAULT false,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_bol_price_scrapes_product_id ON bol_price_scrapes(product_id);
CREATE INDEX IF NOT EXISTS idx_bol_price_scrapes_sku ON bol_price_scrapes(sku);
CREATE INDEX IF NOT EXISTS idx_bol_price_scrapes_date ON bol_price_scrapes(scrape_date DESC);
CREATE INDEX IF NOT EXISTS idx_bol_price_scrapes_success ON bol_price_scrapes(success);

-- Enable RLS
ALTER TABLE bol_price_scrapes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Authenticated users can read scrape history"
  ON bol_price_scrapes
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert scrape records"
  ON bol_price_scrapes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
