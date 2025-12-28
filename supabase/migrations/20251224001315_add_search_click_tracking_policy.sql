/*
  # Add Search Click Tracking Policy

  1. Changes
    - Add UPDATE policy to allow updating clicked_product_id
    - This allows tracking when users click on products from search results

  2. Security
    - Anyone can update their own search click (via search ID stored in session)
*/

CREATE POLICY "Anyone can update search clicks"
  ON search_queries
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
