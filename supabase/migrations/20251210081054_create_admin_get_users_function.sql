/*
  # Create Admin Function to Get Registered Users

  1. New Functions
    - `get_registered_users()` - Returns all registered user emails and metadata
      - Returns: id, email, created_at, last_sign_in_at, email_confirmed_at
      - Only accessible by admin users (checks user_profiles.is_admin)

  2. Security
    - Function uses SECURITY DEFINER to access auth.users
    - Checks that calling user is an admin before returning data
    - Returns empty set if user is not admin
*/

CREATE OR REPLACE FUNCTION get_registered_users()
RETURNS TABLE (
  id uuid,
  email text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  email_confirmed_at timestamptz,
  full_name text,
  is_admin boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM user_profiles
    WHERE user_profiles.id = auth.uid()
    AND user_profiles.is_admin = true
  ) THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT 
    au.id,
    au.email::text,
    au.created_at,
    au.last_sign_in_at,
    au.email_confirmed_at,
    COALESCE(up.full_name, '')::text as full_name,
    COALESCE(up.is_admin, false) as is_admin
  FROM auth.users au
  LEFT JOIN user_profiles up ON up.id = au.id
  ORDER BY au.created_at DESC;
END;
$$;