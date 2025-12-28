/*
  # Create User Preferences and Browsing History

  1. New Tables
    - `user_preferences`
      - `user_id` (uuid, primary key, references auth.users)
      - `favorite_themes` (array of theme IDs)
      - `age_preference` (text, user's age preference for recommendations)
      - `price_range_preference` (numeric range)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `browsing_history`
      - `id` (uuid, primary key)
      - `user_id` (uuid, nullable for guest tracking)
      - `session_id` (text, for guest sessions)
      - `product_id` (uuid, references products)
      - `theme_id` (uuid, references themes)
      - `age_range_id` (uuid, references age_ranges)
      - `duration_seconds` (integer, time spent viewing)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Users can only access their own data
    - System can insert browsing history for guests and users
*/

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  favorite_themes uuid[] DEFAULT '{}',
  age_preference text DEFAULT '',
  min_price_preference numeric DEFAULT 0,
  max_price_preference numeric DEFAULT 1000,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create browsing_history table (enhanced version of product_views)
CREATE TABLE IF NOT EXISTS browsing_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  theme_id uuid REFERENCES themes(id) ON DELETE SET NULL,
  age_range_id uuid REFERENCES age_ranges(id) ON DELETE SET NULL,
  duration_seconds integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE browsing_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own browsing history"
  ON browsing_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can insert browsing history"
  ON browsing_history FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_browsing_history_user_id ON browsing_history(user_id);
CREATE INDEX IF NOT EXISTS idx_browsing_history_session_id ON browsing_history(session_id);
CREATE INDEX IF NOT EXISTS idx_browsing_history_product_id ON browsing_history(product_id);
CREATE INDEX IF NOT EXISTS idx_browsing_history_theme_id ON browsing_history(theme_id);
CREATE INDEX IF NOT EXISTS idx_browsing_history_created_at ON browsing_history(created_at DESC);