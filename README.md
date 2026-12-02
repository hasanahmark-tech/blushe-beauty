# Blushé Beauty

Ecommerce kecantikan (customer store + admin dashboard) dengan Next.js 16, TypeScript, Tailwind 4, dan Supabase. Tema pink/feminine, responsive mobile dan desktop.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack, Partial Prefetching)
- **Styling**: Tailwind CSS 4
- **Database / Auth / Storage**: Supabase
- **Form**: React Hook Form + Zod
- **Icons**: Lucide React
- **State cart**: LocalStorage (tidak ada login pelanggan)

## Fitur Utama

### Customer Store
- Katalog produk dengan filter kategori dan pencarian
- Halaman detail produk (+ "Tambah ke Keranjang" dan "Beli Sekarang")
- Keranjang belanja persistent di LocalStorage
- Checkout dengan pembayaran manual (transfer bank / e-wallet)
- Upload bukti pembayaran (file)
- Halaman sukses setelah checkout
- Halaman tentang, kontak, dan tracking pesanan

### Admin Dashboard
- Manajemen produk (tambah, edit, hapus, toggle aktif/nonaktif)
- Manajemen kategori
- Manajemen pesanan
- Manajemen pembayaran (verifikasi bukti upload)
- Manajemen pengiriman
- Statistik dashboard dan grafik penjualan bulanan
- Autentikasi admin hibrid (Supabase Auth + fallback `.env.local`)
- Sidebar sticky dengan warna hangat (#241a1a)

## Struktur Folder

```
src/
├── app/
│   ├── layout.tsx                 # Root layout
│   ├── (store)/                   # Route group customer store
│   │   ├── layout.tsx             # Store layout + StoreHeader
│   │   ├── page.tsx               # Home
│   │   ├── about/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── checkout/success/
│   │   ├── contact/
│   │   ├── products/
│   │   │   └── [slug]/
│   │   └── tracking/
│   └── admin/
│       ├── (protected)/           # Route group admin (dilindungi)
│       │   ├── layout.tsx
│       │   ├── dashboard/
│       │   ├── categories/
│       │   ├── customers/
│       │   ├── orders/
│       │   ├── payments/
│       │   ├── products/
│       │   │   ├── add/
│       │   │   └── [id]/edit/
│       │   ├── reports/
│       │   ├── settings/
│       │   └── shipping/
│       ├── login/
│       │   └── page.tsx
│       ├── api/
│       │   ├── admin/
│       │   │   ├── login/
│       │   │   ├── logout/
│       │   │   ├── products/
│       │   │   └── query/
│       │   ├── checkout/
│       │   └── tracking/
│── components/
│   └── layout/
│       └── store-header.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── admin-client.ts
│   └── catalog.ts
└── app/globals.css
```

## Environment Variables

Buat file `.env.local` di root project:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-server-only-secret-key

NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_STORE_NAME=Blushé Beauty
NEXT_PUBLIC_STORE_WHATSAPP=081234567890
NEXT_PUBLIC_STORE_EMAIL=blushbeauty@gmail.com
NEXT_PUBLIC_STORE_INSTAGRAM=@blushbeauty
NEXT_PUBLIC_STORE_ADDRESS=Jl. Contoh Indah No. 123, Jakarta
```

### Peringatan Keamanan
- `SUPABASE_SERVICE_ROLE_KEY` **jangan** dipasang prefix `NEXT_PUBLIC_` dan **jangan** commit ke GitHub.
- Gunakan hanya di server-side / environment variables production (Vercel).

## Instalasi Lokal

```bash
# Clone repo
git clone https://github.com/hasanahmark-tech/blushe-beauty.git
cd blushe-beauty

# Install dependensi
npm install

# Salin contoh env
cp .env.example .env.local
# Edit .env.local dan isi kredensial Supabase

# Jalankan development
npm run dev

# Build produksi
npm run build
```

## Database Setup (Supabase)

Karena tidak tersedia Supabase CLI, jalankan SQL manual via **Supabase Dashboard > SQL Editor** dalam urutan berikut:

1. `supabase/migrations/202611160001_initial_schema.sql`
2. `supabase/migrations/202611160002_security.sql`
3. `supabase/migrations/202611160003_storage.sql`
4. `supabase/migrations/202611270001_seed_data.sql`

Jika tabel belum ada di project live, admin panel akan menampilkan error 401 / 42501 sampai migrasi dijalankan.

## Storage Buckets

Pastikan bucket berikut dibuat di Supabase Storage:

| Bucket | Public | Keterangan |
|--------|--------|------------|
| `product-images` | Ya | Gambar produk |
| `payment-proofs` | Tidak | Bukti transfer pembelian |
| `shipping-labels` | Tidak | Label pengiriman |

## Admin

### Kredensial Default
- **Email**: `admin@blushebeauty.com`
- **Password**: `admin123`

### Admin Super (via seed data)
- **UID**: `e7fcafdb-a71a-459a-883d-99a4b9f1cb9c`
- **Email**: `blushebeauty@gmail.com`
- **Role**: `super_admin`

## API Route (Server-side Proxy)

Admin data diambil melalui proxy server-side untuk menghindari expose service role key ke browser:

- `GET/POST /api/admin/query` — Proxy kueri Supabase dari server

## Deployment (Vercel)

1. Push kode ke GitHub:
   ```bash
   git remote add origin https://github.com/hasanahmark-tech/blushe-beauty.git
   git branch -M main
   git push -u origin main
   ```
2. Buka [vercel.com](https://vercel.com) > **Add New Project**.
3. Pilih repo `hasanahmark-tech/blushe-beauty`.
4. Tambahkan Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (URL produksi Vercel)
5. Klik **Deploy**.
6. Di Supabase Dashboard > **Authentication > URL Configuration**, tambahkan URL Vercel ke **Site URL** dan **Redirect URLs**.

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Build error `/products/[slug]` `usePathname()` | Pastikan `StoreHeader` dibungkus `<Suspense>` di `src/app/(store)/layout.tsx` |
| Admin tabel tidak bisa di-scroll di mobile | Pastikan tabel dibungkus `<div className="table-wrap">` dan `.admin-table` punya `min-width: 640px` |
| 401 / 42501 di halaman admin | Jalankan migrasi SQL dan grant permission di Supabase SQL Editor |
| Tabel tidak ada di Supabase | Jalankan 4 file migrasi di urutan di atas |
| Service role key muncul di browser | Hapus prefix `NEXT_PUBLIC_` dari `SUPABASE_SERVICE_ROLE_KEY` |

## Lisensi

Private — Blushé Beauty.