/*
  # Improve Review Authenticity

  1. Changes
    - Add store_response column to product_reviews for admin responses
    - Add store_response_at timestamp for when admin responded
    
  2. Purpose
    - Enable store to respond to reviews (especially negative ones)
    - Improve credibility by showing engagement with customer feedback
*/

-- Add store response columns
ALTER TABLE product_reviews 
ADD COLUMN IF NOT EXISTS store_response TEXT,
ADD COLUMN IF NOT EXISTS store_response_at TIMESTAMPTZ;

-- Add index for filtering reviews with responses
CREATE INDEX IF NOT EXISTS idx_product_reviews_with_response 
ON product_reviews(store_response) 
WHERE store_response IS NOT NULL;
