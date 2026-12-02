# Blushé Beauty — Database Documentation

## 1. Struktur Tabel (11 Tabel Utama)

| No. | Nama Tabel | Fungsi |
|-----|------------|--------|
| 1 | categories | Menyimpan kategori produk kecantikan |
| 2 | products | Menyimpan informasi produk, harga, stok, gambar |
| 3 | customers | Menyimpan informasi pelanggan |
| 4 | orders | Menyimpan data pesanan pelanggan |
| 5 | order_items | Menyimpan rincian produk dalam setiap pesanan |
| 6 | payment_methods | Menyimpan metode pembayaran yang tersedia |
| 7 | payments | Menyimpan informasi pembayaran dan bukti transfer |
| 8 | shipments | Menyimpan informasi pengiriman pesanan |
| 9 | store_settings | Menyimpan konfigurasi toko, alamat asal pengiriman |
| 10 | admin_profiles | Menghubungkan akun Supabase Auth dengan profil administrator |
| 11 | admin_logs | Mencatat aktivitas administrator |

## 2. Relasi Antara Tabel

- **categories → products**: satu kategori → banyak produk (1:N)
- **customers → orders**: satu pelanggan → banyak pesanan (1:N)
- **orders → order_items**: satu pesanan → banyak rincian produk (1:N)
- **products → order_items**: satu produk → banyak rincian pesanan (1:N)
- **orders → payments**: satu pesanan → satu pembayaran (1:1)
- **payment_methods → payments**: satu metode → banyak transaksi (1:N)
- **orders → shipments**: satu pesanan → satu pengiriman (1:1)
- **auth.users → admin_profiles**: akun autentikasi → profil admin (1:1)

## 3. File Migrasi SQL

1. **202611160001_initial_schema.sql**  
   Membuat 11 tabel, UUID, constraint, indeks, fungsi `set_updated_at()`, trigger pembaruan, dan data awal `store_settings`.

2. **202611160002_security.sql**  
   Mengaktifkan RLS, membuat fungsi `private.is_admin()`, kebijakan akses publik/admin/customers, dan kebijakan storage.

3. **202611160003_storage.sql**  
   Membuat 3 bucket Storage (`product-images` public, `payment-proofs` private, `shipping-labels` private) dan kebijakan akses.

## 4. Row Level Security (RLS)

### Kebijakan Utama

| Jenis Akses | Hak Akses |
|-------------|-----------|
| Pengunjung | Membaca kategori & produk aktif |
| Pengunjung | Membaca metode pembayaran aktif |
| Pengunjung | Membaca store settings (non-sensitif) |
| Administrator | CRUD penuh pada kategori, produk, pesanan, pembayaran, pengiriman, store settings |
| Pengguna publik | Tidak memiliki akses menulis transaksi |
| Pengguna publik | Tidak dapat membaca bukti pembayaran privat |

### Fungsi `private.is_admin()`

```sql
create or replace function private.is_admin()
returns boolean
language plpgsql
security definer
as $$
begin
  return exists (
    select 1
    from public.admin_profiles ap
    where ap.user_id = auth.uid()
      and ap.is_active = true
  );
end;
$$;
```

### Cara Memeriksa RLS

1. **Cek RLS enabled**:  
   ```sql
   SELECT schemaname, tablename, rowsecurity AS rls_enabled 
   FROM pg_tables 
   WHERE schemaname = 'public' 
   ORDER BY tablename;
   ```

2. **Cek kebijakan RLS**:  
   ```sql
   SELECT 
     schemaname, tablename, policyname, 
     permissive, roles, cmd, qual, with_check 
   FROM pg_policies 
   WHERE schemaname IN ('public', 'storage') 
   ORDER BY schemaname, tablename, policyname;
   ```

3. **Cek fungsi administrator**:  
   ```sql
   SELECT 
     n.nspname AS schema_name, 
     p.proname AS function_name, 
     pg_get_functiondef(p.oid) AS function_definition 
   FROM pg_proc p 
   JOIN pg_namespace n 
     ON n.oid = p.pronamespace 
   WHERE p.proname = 'is_admin';
   ```

## 5. Storage Configuration

| Bucket | Akses | Batas Ukuran | Kegunaan |
|--------|-------|--------------|----------|
| `product-images` | Public | 5 MB | Gambar produk |
| `payment-proofs` | Private | 8 MB | Bukti pembayaran pelanggan |
| `shipping-labels` | Private | 8 MB | Label pengiriman |

### Cara Memeriksa Storage

1. **Cek bucket**:  
   ```sql
   SELECT 
     id, 
     name, 
     public, 
     file_size_limit, 
     allowed_mime_types 
   FROM storage.buckets 
   ORDER BY name;
   ```

2. **Cek kebijakan Storage**:  
   ```sql
   SELECT 
     policyname, 
     roles, 
     cmd, 
     qual, 
     with_check 
   FROM pg_policies 
   WHERE schemaname = 'storage' 
     AND tablename = 'objects' 
   ORDER BY policyname, tablename;
   ```

## 6. Akun Administrator

- Sistem menggunakan Supabase Auth.
- Akun admin dibuat melalui menu **Authentication → Users**.
- UUID pengguna dihubungkan ke tabel `admin_profiles`.
- Status profil administrator aktif (`is_active = true`).

### Cara Memeriksa Data Admin

1. **Cek admin_profiles**:  
   ```sql
   SELECT * FROM public.admin_profiles;
   ```

2. **Cek akun Supabase Auth**:  
   ```sql
   SELECT 
     id, 
     email, 
     created_at, 
     last_sign_in_at 
   FROM auth.users 
   ORDER BY created_at DESC;
   ```

## 7. Verifikasi Seluruh Database

Gunakan query berikut untuk memeriksa keseluruhan struktur:

1. **Tabel**:  
   ```sql
   SELECT table_schema, table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public' 
     AND table_type = 'BASE TABLE' 
   ORDER BY table_name;
   ```

2. **Kolom**:  
   ```sql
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
   ```

3. **Foreign Key**:  
   ```sql
   SELECT 
     tc.table_name, 
     kcu.column_name, 
     ccu.table_name AS referenced_table, 
     ccu.column_name AS referenced_column, 
     tc.constraint_name 
   FROM information_schema.table_constraints tc 
   JOIN information_schema.key_column_usage kcu 
     ON tc.constraint_name = kcu.constraint_name 
    AND tc.constraint_schema = kcu.constraint_schema 
   JOIN information_schema.constraint_column_usage ccu 
     ON ccu.constraint_name = tc.constraint_name 
    AND ccu.constraint_schema = tc.constraint_schema 
   WHERE tc.constraint_type = 'FOREIGN KEY' 
     AND tc.table_schema = 'public' 
   ORDER BY tc.table_name, kcu.column_name;
   ```

4. **Constraint**:  
   ```sql
   SELECT 
     tc.table_name, 
     tc.constraint_name, 
     tc.constraint_type 
   FROM information_schema.table_constraints tc 
   WHERE tc.table_schema = 'public' 
   ORDER BY tc.table_name, tc.constraint_type;
   ```

5. **Index**:  
   ```sql
   SELECT 
     tablename, 
     indexname, 
     indexdef 
   FROM pg_indexes 
   WHERE schemaname = 'public' 
   ORDER BY tablename, indexname;
   ```