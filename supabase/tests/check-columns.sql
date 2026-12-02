-- ============================================================
-- check-columns.sql — Verifikasi Kolom Tabel
-- ============================================================

-- Cek kolom tiap tabel
SELECT
    table_name,
    ordinal_position,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;