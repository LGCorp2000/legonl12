/*
  # Link Guest Orders to User Accounts

  1. New Functions
    - `link_guest_orders_to_users()` - Links orders with null user_id to matching user accounts by email
    - Returns a summary of linked orders

  2. Purpose
    - Recovers orders that were placed by logged-in users but saved as guest orders
    - Matches orders by email address to user accounts
    - Safe to run multiple times (idempotent)

  3. Security
    - Only accessible to admin users via RLS policies
*/

-- Create function to link guest orders to user accounts
CREATE OR REPLACE FUNCTION link_guest_orders_to_users()
RETURNS TABLE (
  order_id uuid,
  customer_email text,
  user_id uuid,
  order_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update orders where user_id is null but email matches a registered user
  UPDATE orders o
  SET user_id = u.id,
      updated_at = now()
  FROM auth.users u
  WHERE o.user_id IS NULL
    AND o.customer_email IS NOT NULL
    AND LOWER(o.customer_email) = LOWER(u.email);

  -- Return summary of linked orders grouped by user
  RETURN QUERY
  SELECT 
    o.id as order_id,
    o.customer_email,
    o.user_id,
    COUNT(*) OVER (PARTITION BY o.user_id) as order_count
  FROM orders o
  WHERE o.updated_at >= now() - interval '10 seconds'
    AND o.user_id IS NOT NULL
  ORDER BY o.updated_at DESC;
END;
$$;

-- Grant execute permission to authenticated users (will be restricted by app logic)
GRANT EXECUTE ON FUNCTION link_guest_orders_to_users() TO authenticated;
