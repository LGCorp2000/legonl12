/*
  # Create Batch Scrape Sessions Tracking

  1. New Tables
    - `batch_scrape_sessions`
      - `id` (uuid, primary key)
      - `batch_number` (integer) - which batch (1, 2, 3, etc.)
      - `total_products` (integer) - total products in batch
      - `successful_count` (integer) - how many succeeded
      - `failed_count` (integer) - how many failed
      - `started_at` (timestamptz) - when batch started
      - `completed_at` (timestamptz) - when batch completed
      - `created_by` (uuid) - admin who ran it
      
    - `batch_scrape_results`
      - `id` (uuid, primary key)
      - `session_id` (uuid) - links to batch_scrape_sessions
      - `sku` (text) - product SKU
      - `name` (text) - product name
      - `success` (boolean) - whether scrape succeeded
      - `price` (decimal) - price if found
      - `error_message` (text) - error if failed
      - `bol_url` (text) - URL if found
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Only admins can view and insert data

  3. Indexes
    - Index on session_id for fast lookups
    - Index on created_at for recent sessions
*/

-- Create batch_scrape_sessions table
CREATE TABLE IF NOT EXISTS batch_scrape_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_number integer NOT NULL,
  total_products integer NOT NULL DEFAULT 0,
  successful_count integer NOT NULL DEFAULT 0,
  failed_count integer NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- Create batch_scrape_results table
CREATE TABLE IF NOT EXISTS batch_scrape_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES batch_scrape_sessions(id) ON DELETE CASCADE,
  sku text NOT NULL,
  name text NOT NULL,
  success boolean NOT NULL DEFAULT false,
  price decimal(10, 2),
  error_message text,
  bol_url text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE batch_scrape_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE batch_scrape_results ENABLE ROW LEVEL SECURITY;

-- Policies for batch_scrape_sessions
CREATE POLICY "Admins can view batch sessions"
  ON batch_scrape_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

CREATE POLICY "Admins can insert batch sessions"
  ON batch_scrape_sessions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

CREATE POLICY "Admins can update batch sessions"
  ON batch_scrape_sessions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- Policies for batch_scrape_results
CREATE POLICY "Admins can view batch results"
  ON batch_scrape_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

CREATE POLICY "Admins can insert batch results"
  ON batch_scrape_results FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_batch_scrape_results_session_id 
  ON batch_scrape_results(session_id);

CREATE INDEX IF NOT EXISTS idx_batch_scrape_sessions_created_at 
  ON batch_scrape_sessions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_batch_scrape_sessions_batch_number 
  ON batch_scrape_sessions(batch_number);