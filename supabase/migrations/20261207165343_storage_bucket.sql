/*
# LocalLift AI — Image storage bucket

1. Storage
- Creates a public storage bucket `catalog-images` for business photos and
  catalogue images (served via public URLs, so no read policy is needed).
- Adds INSERT/UPDATE/DELETE policies so authenticated users can upload and
  manage their own files only (folder prefix = their user id).

2. Notes
- Uploads are namespaced `<user_id>/...`; the app enforces this client-side
  and the policy enforces it server-side.
*/
INSERT INTO storage.buckets (id, name, public)
VALUES ('catalog-images', 'catalog-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated users upload own files" ON storage.objects;
CREATE POLICY "Authenticated users upload own files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'catalog-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Authenticated users update own files" ON storage.objects;
CREATE POLICY "Authenticated users update own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'catalog-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Authenticated users delete own files" ON storage.objects;
CREATE POLICY "Authenticated users delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'catalog-images' AND (storage.foldername(name))[1] = auth.uid()::text);
