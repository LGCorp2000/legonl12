/*
  # Deduplicate Incomplete Orders

  1. Problem
    - When users go through the bank transfer flow, an "incomplete" order is created first
    - When they confirm, a new "pending_payment" order may be created in some edge cases
    - This results in duplicate orders that confuse users and admins

  2. Solution
    - Create a function to identify and remove duplicate incomplete orders
    - An incomplete order is considered a duplicate if there exists a pending_payment order
      with the same customer_email, customer_name, and total_amount
    - Also verify the order has the same number of items for extra safety

  3. Changes
    - Creates function: deduplicate_incomplete_orders()
    - Runs initial cleanup of existing duplicates
    - The function can be called again in the future if needed

  4. Safety
    - Only deletes "incomplete" orders (never pending_payment or other statuses)
    - Requires exact match on email, name, and amount
    - Verifies item count matches before deletion
    - Deletes order_items first (due to foreign key), then the order
*/

-- Create function to deduplicate incomplete orders
CREATE OR REPLACE FUNCTION deduplicate_incomplete_orders()
RETURNS TABLE (
  deleted_order_id uuid,
  deleted_order_number text,
  kept_order_id uuid,
  kept_order_number text,
  customer_email text,
  total_amount numeric
) AS $$
BEGIN
  RETURN QUERY
  WITH duplicates AS (
    SELECT 
      incomplete.id as incomplete_id,
      incomplete.order_number as incomplete_order_number,
      pending.id as pending_id,
      pending.order_number as pending_order_number,
      incomplete.customer_email,
      incomplete.total_amount,
      (SELECT COUNT(*) FROM order_items WHERE order_id = incomplete.id) as incomplete_items,
      (SELECT COUNT(*) FROM order_items WHERE order_id = pending.id) as pending_items
    FROM orders incomplete
    JOIN orders pending ON 
      incomplete.customer_email = pending.customer_email
      AND incomplete.customer_name = pending.customer_name
      AND incomplete.total_amount = pending.total_amount
      AND incomplete.status = 'incomplete'
      AND pending.status = 'pending_payment'
      AND incomplete.id != pending.id
  ),
  valid_duplicates AS (
    SELECT * FROM duplicates 
    WHERE incomplete_items = pending_items
  ),
  deleted_items AS (
    DELETE FROM order_items 
    WHERE order_id IN (SELECT incomplete_id FROM valid_duplicates)
    RETURNING order_id
  ),
  deleted_orders AS (
    DELETE FROM orders 
    WHERE id IN (SELECT incomplete_id FROM valid_duplicates)
    RETURNING id, order_number
  )
  SELECT 
    vd.incomplete_id,
    vd.incomplete_order_number,
    vd.pending_id,
    vd.pending_order_number,
    vd.customer_email,
    vd.total_amount
  FROM valid_duplicates vd;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users (admins will use this)
GRANT EXECUTE ON FUNCTION deduplicate_incomplete_orders() TO authenticated;

-- Run initial cleanup and show results
DO $$
DECLARE
  result_count integer;
BEGIN
  SELECT COUNT(*) INTO result_count FROM deduplicate_incomplete_orders();
  RAISE NOTICE 'Deduplicated % incomplete orders', result_count;
END $$;