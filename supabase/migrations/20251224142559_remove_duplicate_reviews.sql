/*
  # Remove Duplicate Reviews

  1. Problem
    - Found 726 duplicate reviews (884 total, only 158 unique)
    - Same content appears multiple times across products
    - Reduces authenticity and looks spammy

  2. Solution
    - Keep only the oldest review for each unique content
    - Delete all other duplicates
    - Preserves original review authenticity

  3. Process
    - Use ROW_NUMBER() to rank reviews by content
    - Keep first occurrence (ordered by created_at)
    - Delete all duplicates (rn > 1)
*/

-- Delete duplicate reviews, keeping only the first occurrence of each unique content
WITH ranked_reviews AS (
  SELECT 
    id,
    ROW_NUMBER() OVER (PARTITION BY content ORDER BY created_at ASC, id::text ASC) as rn
  FROM product_reviews
)
DELETE FROM product_reviews
WHERE id IN (
  SELECT id
  FROM ranked_reviews
  WHERE rn > 1
);
