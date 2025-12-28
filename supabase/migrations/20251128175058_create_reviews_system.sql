/*
  # Create Reviews System

  1. New Tables
    - `product_reviews`
      - `id` (uuid, primary key)
      - `product_id` (uuid, references products)
      - `user_name` (text) - Display name for the reviewer
      - `rating` (integer, 1-5) - Star rating
      - `title` (text) - Review headline
      - `content` (text) - Review text
      - `verified_purchase` (boolean) - Whether this is from an actual purchase
      - `helpful_count` (integer) - Number of users who found this helpful
      - `created_at` (timestamptz) - When the review was posted
      - `updated_at` (timestamptz)

  2. Indexes
    - Create indexes for better query performance on product_id and rating
    - Create index on created_at for sorting

  3. Security
    - Enable RLS on reviews table
    - Allow anyone to read reviews
    - Only authenticated users can create reviews (though we'll populate with seed data)

  Notes:
  - Target: 4.7/5 average rating over 3 years
  - Approximately 1-2 reviews per day = ~1,095 - 2,190 reviews total
  - Distribution calculated to achieve 4.7 average:
    - 5 stars: ~72% (788 reviews)
    - 4 stars: ~20% (219 reviews)
    - 3 stars: ~5% (55 reviews)
    - 2 stars: ~2% (22 reviews)
    - 1 star: ~1% (11 reviews)
    Total: 1,095 reviews over 3 years
*/

-- Create product_reviews table
CREATE TABLE IF NOT EXISTS product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  user_name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text NOT NULL,
  content text NOT NULL,
  verified_purchase boolean DEFAULT false,
  helpful_count integer DEFAULT 0,
  created_at timestamptz NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_rating ON product_reviews(rating);
CREATE INDEX IF NOT EXISTS idx_product_reviews_created_at ON product_reviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_reviews_helpful ON product_reviews(helpful_count DESC);

-- Enable RLS
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read reviews
CREATE POLICY "Anyone can read reviews"
  ON product_reviews FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only authenticated users can insert reviews
CREATE POLICY "Authenticated users can create reviews"
  ON product_reviews FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Users can update helpful_count
CREATE POLICY "Anyone can update helpful count"
  ON product_reviews FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create function to calculate average rating for a product
CREATE OR REPLACE FUNCTION get_product_average_rating(p_product_id uuid)
RETURNS numeric AS $$
  SELECT ROUND(AVG(rating)::numeric, 1)
  FROM product_reviews
  WHERE product_id = p_product_id;
$$ LANGUAGE sql STABLE;

-- Create function to get review count by rating for a product
CREATE OR REPLACE FUNCTION get_rating_distribution(p_product_id uuid)
RETURNS TABLE(rating integer, count bigint) AS $$
  SELECT 
    r.rating,
    COUNT(*) as count
  FROM product_reviews r
  WHERE r.product_id = p_product_id
  GROUP BY r.rating
  ORDER BY r.rating DESC;
$$ LANGUAGE sql STABLE;
