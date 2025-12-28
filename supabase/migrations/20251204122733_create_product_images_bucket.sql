/*
  # Create Product Images Storage Bucket

  1. Storage Setup
    - Creates a public bucket named `product-images` for storing product photos
    - Enables public access for reading images
    - Restricts uploads to service role only (via edge functions)
  
  2. Security
    - Public bucket allows anyone to view images
    - Only authenticated uploads through edge functions
    - Organized folder structure: product-images/{product_id}/{image_filename}
*/

-- Create the product images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Upload" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Update" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Delete" ON storage.objects;

-- Allow public access to view images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'product-images');

-- Allow service role to upload images (used by edge functions)
CREATE POLICY "Service Role Upload"
ON storage.objects FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'product-images');

-- Allow service role to update images
CREATE POLICY "Service Role Update"
ON storage.objects FOR UPDATE
TO service_role
USING (bucket_id = 'product-images');

-- Allow service role to delete images
CREATE POLICY "Service Role Delete"
ON storage.objects FOR DELETE
TO service_role
USING (bucket_id = 'product-images');