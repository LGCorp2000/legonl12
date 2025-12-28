/*
  # Add Payment Method to Orders

  1. Changes
    - Add `payment_method` column to `orders` table
      - Stores the payment method used (card or bank_transfer)
      - Default value is 'card' for existing orders
    - Add check constraint to ensure valid payment methods
  
  2. Notes
    - Existing orders will be marked as 'card' payment method
    - New status 'pending_payment' is used for bank transfer orders awaiting payment
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_method'
  ) THEN
    ALTER TABLE orders ADD COLUMN payment_method text DEFAULT 'card';
    ALTER TABLE orders ADD CONSTRAINT valid_payment_method CHECK (payment_method IN ('card', 'bank_transfer'));
  END IF;
END $$;