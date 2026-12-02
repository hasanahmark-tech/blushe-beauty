-- ============================================================
-- check-admin.sql — Verifikasi Admin
-- ============================================================

-- Cek admin_profiles
SELECT * FROM public.admin_profiles;

-- Cek akun Supabase Auth
SELECT 
  id, 
  email, 
  created_at, 
  last_sign_in_at 
FROM auth.users 
ORDER BY created_at DESC;