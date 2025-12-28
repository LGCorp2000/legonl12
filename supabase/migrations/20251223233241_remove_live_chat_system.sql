/*
  # Remove Live Chat System

  This migration removes the live chat feature from the database.

  1. Tables Removed
    - `chat_messages` - Stored chat messages between customers and admin
    - `chat_conversations` - Stored chat conversation metadata

  2. Changes
    - Drop chat_messages table (has foreign key to chat_conversations)
    - Drop chat_conversations table
    - All chat data will be permanently deleted

  3. Security
    - RLS policies are automatically removed with the tables
*/

-- Drop tables in correct order (child tables first due to foreign keys)
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS chat_conversations CASCADE;