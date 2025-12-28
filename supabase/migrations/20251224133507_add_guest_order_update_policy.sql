/*
  # Add guest order update policy
  
  1. Changes
    - Add policy to allow updating incomplete orders
    - This allows guests to confirm their bank transfer payments
  
  2. Security
    - Only incomplete orders can be updated (not yet finalized)
    - Prevents modification of completed orders
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' 
    AND policyname = 'Allow updating incomplete orders'
  ) THEN
    CREATE POLICY "Allow updating incomplete orders"
      ON orders
      FOR UPDATE
      TO public
      USING (status = 'incomplete')
      WITH CHECK (status IN ('incomplete', 'pending_payment'));
  END IF;
END $$;
