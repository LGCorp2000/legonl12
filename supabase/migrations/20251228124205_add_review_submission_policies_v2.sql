/*
  # Add Review Submission Policies v2
  
  Allows anonymous users to submit reviews (which go to pending status).
  Only admins can update review status to approved/rejected.
  Uses user_profiles table for admin check.
*/

DROP POLICY IF EXISTS "Anyone can submit pending reviews" ON product_reviews;

CREATE POLICY "Anyone can submit pending reviews"
  ON product_reviews FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "Approved reviews are publicly viewable" ON product_reviews;

CREATE POLICY "Approved reviews are publicly viewable"
  ON product_reviews FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

DROP POLICY IF EXISTS "Admins can view all reviews" ON product_reviews;

CREATE POLICY "Admins can view all reviews"
  ON product_reviews FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins can update reviews" ON product_reviews;

CREATE POLICY "Admins can update reviews"
  ON product_reviews FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins can delete reviews" ON product_reviews;

CREATE POLICY "Admins can delete reviews"
  ON product_reviews FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );
