c:\Users\lenovo\AppData\Local\Packages\5319275A.WhatsAppDesktop_cv1g1gvanyjgm\LocalState\sessions\9C051569139FBF3095D307ED54189A989226AF8E\transfers\2026-25\WhatsApp Image 2026-06-22 at 14.58.32.jpeg-- 1. Membuat Tipe ENUM untuk membatasi nilai yang masuk agar sesuai dengan `types.ts`
CREATE TYPE document_category AS ENUM ('Internal', 'Eksternal', 'Hukum');
CREATE TYPE document_status AS ENUM ('Valid', 'Review', 'Kadaluarsa');
CREATE TYPE document_type AS ENUM ('Surat Masuk', 'Surat Keluar');
CREATE TYPE activity_type AS ENUM ('upload', 'validate', 'print', 'search');

-- 2. Membuat tabel Documents (Surat Masuk / Keluar)
CREATE TABLE documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nomor_surat VARCHAR(255) NOT NULL UNIQUE,
    judul VARCHAR(255) NOT NULL,
    tanggal DATE NOT NULL,
    kategori document_category NOT NULL,
    status document_status NOT NULL DEFAULT 'Review',
    pengirim VARCHAR(255) NOT NULL,
    penerima VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    tipe_arsip document_type NOT NULL,
    file_name VARCHAR(255),
    file_size VARCHAR(50),
    
    -- Supabase best practices
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL -- Melacak siapa yang upload
);

-- 3. Membuat tabel Activities (Log Aktivitas)
CREATE TABLE activities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    type activity_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    -- Supabase best practices
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE -- Melacak siapa yang melakukan aktivitas
);

-- 4. Membuat Trigger untuk otomatis mengubah 'updated_at' di tabel documents
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_documents_updated_at
BEFORE UPDATE ON documents
FOR EACH ROW
EXECUTE FUNCTION handle_updated_at();

-- 5. Konfigurasi Row Level Security (RLS)
-- Mengaktifkan RLS
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Kebijakan (Policy) untuk Documents:
-- Mengizinkan semua akses (anon + authenticated) tanpa perlu login
CREATE POLICY "Allow all access to documents" 
ON documents FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- Kebijakan (Policy) untuk Activities:
-- Mengizinkan semua akses (anon + authenticated) tanpa perlu login
CREATE POLICY "Allow all access to activities" 
ON activities FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- =============================================
-- 6. Mengaktifkan Supabase Realtime
-- Memungkinkan perubahan di database langsung terdorong ke client secara real-time
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE documents;
ALTER PUBLICATION supabase_realtime ADD TABLE activities;

