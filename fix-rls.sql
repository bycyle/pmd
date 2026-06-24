-- =============================================
-- FIX SQL: Jalankan ini di Supabase SQL Editor
-- untuk memperbaiki RLS policies dan koneksi
-- =============================================

-- 1. Hapus policy lama yang hanya mengizinkan authenticated users
DROP POLICY IF EXISTS "Authenticated users can view all documents" ON documents;
DROP POLICY IF EXISTS "Authenticated users can insert documents" ON documents;
DROP POLICY IF EXISTS "Authenticated users can update documents" ON documents;
DROP POLICY IF EXISTS "Authenticated users can view activities" ON activities;
DROP POLICY IF EXISTS "Authenticated users can insert activities" ON activities;

-- 2. Buat policy baru yang mengizinkan anon + authenticated (tanpa perlu login)
CREATE POLICY "Allow all access to documents"
ON documents FOR ALL TO anon, authenticated
USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to activities"
ON activities FOR ALL TO anon, authenticated
USING (true) WITH CHECK (true);

-- 3. Pastikan kolom user_id nullable (sudah default NULL dari schema)
ALTER TABLE documents ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE activities ALTER COLUMN user_id DROP NOT NULL;

-- 4. Aktifkan Realtime (jika belum)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'documents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE documents;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'activities'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE activities;
  END IF;
END $$;

-- 5. Verifikasi: cek policy yang aktif
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename IN ('documents', 'activities');
