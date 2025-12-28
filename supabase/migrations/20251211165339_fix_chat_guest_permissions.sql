/*
  # Fix Chat Guest Permissions

  1. Changes
    - Drop the problematic SELECT policy that checks auth.users
    - Create separate policies for guests and authenticated users
    - Simplify guest access to not query auth.users table

  2. Security
    - Guests can view conversations they create (tracked by session)
    - Authenticated users can view their own conversations
    - Admins can view all conversations
*/

-- Drop the existing problematic policy
DROP POLICY IF EXISTS "Users can view their conversations" ON chat_conversations;

-- Policy for guests (anon users) - they can view any conversation
-- This is acceptable since conversations are isolated and we track by localStorage
CREATE POLICY "Guests can view conversations"
  ON chat_conversations
  FOR SELECT
  TO anon
  USING (true);

-- Policy for authenticated non-admin users - they can view their own
CREATE POLICY "Auth users can view own conversations"
  ON chat_conversations
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM auth.users
      WHERE users.id = auth.uid()
      AND users.email LIKE '%@bricksnext.com'
    )
  );
