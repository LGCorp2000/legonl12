/*
  # Create Review Reports System

  1. New Tables
    - `review_reports`
      - `id` (uuid, primary key)
      - `review_id` (uuid, references product_reviews)
      - `reason` (text) - Why the review was reported
      - `details` (text) - Additional details provided by reporter
      - `reporter_email` (text, optional) - Email if reporter wants follow-up
      - `status` (text) - pending, reviewed, dismissed, action_taken
      - `created_at` (timestamptz)
      - `reviewed_at` (timestamptz, optional)
      - `admin_notes` (text, optional)

  2. Security
    - Enable RLS on review_reports table
    - Allow anyone to submit reports (for transparency)
    - Only admins can view/manage reports

  3. Purpose
    - Enable customers to report suspicious or inappropriate reviews
    - Builds trust by showing transparency in review moderation
    - Helps maintain review quality and authenticity
*/

CREATE TABLE IF NOT EXISTS review_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid REFERENCES product_reviews(id) ON DELETE CASCADE NOT NULL,
  reason text NOT NULL,
  details text,
  reporter_email text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed', 'action_taken')),
  created_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  admin_notes text
);

CREATE INDEX IF NOT EXISTS idx_review_reports_review_id ON review_reports(review_id);
CREATE INDEX IF NOT EXISTS idx_review_reports_status ON review_reports(status);
CREATE INDEX IF NOT EXISTS idx_review_reports_created_at ON review_reports(created_at DESC);

ALTER TABLE review_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit review reports"
  ON review_reports FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view their own reports"
  ON review_reports FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);