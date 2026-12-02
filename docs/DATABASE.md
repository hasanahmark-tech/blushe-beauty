# Blushé Beauty — Database Documentation

Dokumentasi arsitektur database Supabase PostgreSQL, authentication, storage, RLS, relasi tabel, status transaksi, dan alur transaksi.

## Scope

- `categories`, `products`, `customers`, `orders`, `order_items`
- `payment_methods`, `payments`, `shipments`
- `store_settings`, `admin_profiles`, `admin_logs`
- Storage buckets: `product-images`, `payment-proofs`, `shipping-labels`
- Supabase Auth untuk admin
- RLS dan server-side validation

## Important

Dokumen rancangan ini harus dicocokkan dengan migration SQL aktual sebelum dianggap final. Detail tipe kolom, constraint, foreign key, index, policy, dan status enum mengikuti migration yang benar-benar diterapkan pada project Supabase.

## Environment mapping

Gunakan nama variabel yang dipakai aplikasi:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_STORE_NAME=Blushé Beauty
NEXT_PUBLIC_STORE_WHATSAPP=
```

`SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan server-side. Jangan commit `.env.local` atau menaruh secret key di client bundle.

## Security baseline

- Produk dan kategori aktif dapat dibaca publik.
- Data pelanggan, pesanan, pembayaran, dan bukti pembayaran tidak boleh dibaca anonim.
- Payment proofs disimpan pada bucket private.
- Admin endpoint wajib memeriksa Supabase Auth dan `admin_profiles` di server.
- Harga, total, dan stok dihitung ulang server-side.
- Checkout bersamaan perlu memakai database transaction/RPC untuk konsistensi stok.
- Signed URL bukti pembayaran dibuat backend dengan masa berlaku singkat.

## Supabase CLI

```bash
supabase login
supabase init
supabase link --project-ref <project-ref>
supabase db push
```

Review migration sebelum `supabase db push`. Jangan masukkan password database ke repository.

## Status

Payment: `Pending`, `Submitted`, `Verified`, `Rejected`, `Refunded`.

Order: `Awaiting Payment`, `Awaiting Verification`, `Confirmed`, `Processing`, `Shipped`, `Completed`, `Cancelled`.

Shipping: nilai final harus mengikuti constraint atau enum pada migration aktual.
