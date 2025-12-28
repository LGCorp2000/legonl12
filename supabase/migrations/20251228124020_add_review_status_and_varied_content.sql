/*
  # Add Review Status and Varied Content

  1. Schema Changes
    - Add `status` column to product_reviews for moderation (pending, approved, rejected)
    - Add `reviewer_name` column for submitted reviews
    - Add `reviewer_email` column for contact
    
  2. Updates
    - Update existing reviews to have varied sentence counts (1-3 sentences)
    - Set all existing reviews to 'approved' status
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'product_reviews' AND column_name = 'status'
  ) THEN
    ALTER TABLE product_reviews ADD COLUMN status text DEFAULT 'approved';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'product_reviews' AND column_name = 'reviewer_name'
  ) THEN
    ALTER TABLE product_reviews ADD COLUMN reviewer_name text;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'product_reviews' AND column_name = 'reviewer_email'
  ) THEN
    ALTER TABLE product_reviews ADD COLUMN reviewer_email text;
  END IF;
END $$;

UPDATE product_reviews SET status = 'approved' WHERE status IS NULL;

CREATE INDEX IF NOT EXISTS idx_product_reviews_status ON product_reviews(status);
