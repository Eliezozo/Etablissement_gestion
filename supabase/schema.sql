-- ============================================================
-- EduQR — Schéma base de données Supabase (PostgreSQL)
-- Exécuter ce fichier dans Supabase > SQL Editor
-- ============================================================

-- Extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE : students
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nom           VARCHAR(100) NOT NULL,
  prenom        VARCHAR(100) NOT NULL,
  date_naissance DATE,
  classe        VARCHAR(50)  NOT NULL,
  qr_token      VARCHAR(64)  UNIQUE NOT NULL,
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- Index sur qr_token pour recherche rapide via QR scan
CREATE INDEX IF NOT EXISTS idx_students_qr_token ON students(qr_token);

-- Trigger mise à jour updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- TABLE : documents
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  type          VARCHAR(20) NOT NULL CHECK (type IN ('bulletin', 'planning')),
  file_url      TEXT NOT NULL,
  file_name     VARCHAR(255),
  file_size     BIGINT,
  description   VARCHAR(255),
  date_upload   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_student_id ON documents(student_id);

-- ============================================================
-- RLS (Row Level Security) — désactivé pour MVP
-- À activer en production avec Supabase Auth
-- ============================================================
ALTER TABLE students DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- Données de test (optionnel — commenter en production)
-- ============================================================
INSERT INTO students (nom, prenom, date_naissance, classe, qr_token) VALUES
  ('Dupont',  'Alice',  '2008-03-15', '3ème A', 'tok_' || substr(md5(random()::text), 1, 12)),
  ('Martin',  'Lucas',  '2007-11-22', '4ème B', 'tok_' || substr(md5(random()::text), 1, 12)),
  ('Kouassi', 'Fatou',  '2009-01-08', '5ème C', 'tok_' || substr(md5(random()::text), 1, 12))
ON CONFLICT DO NOTHING;
