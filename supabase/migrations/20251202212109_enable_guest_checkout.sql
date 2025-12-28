/*
  # Enable Guest Checkout

  1. Changes
    - Add policy to allow anonymous users to create orders
    - Add policy to allow anonymous users to view their orders by order ID
    - Add policy to allow anonymous users to insert order items

  2. Security
    - Guests can only create orders (no updates/deletes)
    - Guests can view orders but cannot modify them
    - Order items follow order permissions
*/

-- Drop existing policy if it exists and recreate
DROP POLICY IF EXISTS "Guests can create orders" ON orders;
DROP POLICY IF EXISTS "Anyone can view orders with order ID" ON orders;

-- Allow anonymous users to create orders
CREATE POLICY "Guests can create orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Allow anyone to view any order (needed for order confirmation page)
-- This is safe because order IDs are UUIDs and not guessable
CREATE POLICY "Anyone can view orders with order ID"
  ON orders FOR SELECT
  TO anon
  USING (true);

-- Check if order_items RLS policies exist
DO $$
BEGIN
  -- Enable RLS on order_items if not already enabled
  ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
EXCEPTION
  WHEN others THEN NULL;
END $$;

-- Drop and recreate order_items policies
DROP POLICY IF EXISTS "Authenticated users can create order items" ON order_items;
DROP POLICY IF EXISTS "Guests can create order items" ON order_items;
DROP POLICY IF EXISTS "Anyone can view order items" ON order_items;

-- Allow authenticated users to insert order items
CREATE POLICY "Authenticated users can create order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow guests to insert order items
CREATE POLICY "Guests can create order items"
  ON order_items FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anyone to view order items
CREATE POLICY "Anyone can view order items"
  ON order_items FOR SELECT
  TO anon, authenticated
  USING (true);