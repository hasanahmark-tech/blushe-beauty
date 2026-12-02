-- ============================================================
-- 202611160001_initial_schema.sql
-- Blushé Beauty — Supabase PostgreSQL Initial Schema
-- ============================================================

-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create schema if not exists private;
grant usage on schema private to public;
grant execute on function private.is_admin() to public;

-- ==========================================================
-- Table: categories
-- Fungsi: Menyimpan kategori produk kecantikan
-- ==========================================================
create table if not exists categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  description text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: products
-- Fungsi: Menyimpan informasi produk, harga, stok, gambar
-- ==========================================================
create table if not exists products (
  id uuid default uuid_generate_v4() primary key,
  category_id uuid references categories(id),
  name text not null,
  slug text unique not null,
  description text,
  price integer not null check (price > 0),
  stock integer default 0,
  image_url text,
  tag text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: customers
-- Fungsi: Menyimpan informasi pelanggan
-- ==========================================================
create table if not exists customers (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete set null,
  full_name text,
  phone text,
  address text,
  email text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: orders
-- Fungsi: Menyimpan data pesanan pelanggan
-- ==========================================================
create table if not exists orders (
  id uuid default uuid_generate_v4() primary key,
  order_number text unique not null,
  customer_id uuid references customers(id),
  status text default 'pending' check (status in ('pending', 'processing', 'verified', 'shipped', 'delivered', 'cancelled')),
  total integer not null check (total >= 0),
  payment_status text default 'pending' check (payment_status in ('pending', 'submitted', 'verified', 'rejected', 'refunded')),
  payment_proof_url text,
  shipping_address text not null,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: order_items
-- Fungsi: Menyimpan rincian produk dalam setiap pesanan
-- ==========================================================
create table if not exists order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity integer default 1 check (quantity > 0),
  price integer not null check (price > 0),
  created_at timestamptz default now()
);

-- ==========================================================
-- Table: payment_methods
-- Fungsi: Menyimpan metode pembayaran yang tersedia
-- ==========================================================
create table if not exists payment_methods (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  type text check (type in ('bank_transfer', 'e_wallet')),
  details jsonb,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ==========================================================
-- Table: payments
-- Fungsi: Menyimpan informasi pembayaran dan bukti transfer
-- ==========================================================
create table if not exists payments (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete set null,
  payment_method_id uuid references payment_methods(id),
  amount integer not null check (amount > 0),
  proof_url text,
  status text default 'pending' check (status in ('pending', 'submitted', 'verified', 'rejected', 'refunded')),
  transaction_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: shipments
-- Fungsi: Menyimpan informasi pengiriman pesanan
-- ==========================================================
create table if not exists shipments (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete set null,
  courier text not null,
  tracking_number text unique,
  status text default 'pending' check (status in ('pending', 'ready_to_ship', 'shipped', 'in_transit', 'delivered', 'failed')),
  shipped_at timestamptz,
  delivered_at timestamptz,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: store_settings
-- Fungsi: Menyimpan konfigurasi toko, alamat asal pengiriman
-- ==========================================================
create table if not exists store_settings (
  id uuid default uuid_generate_v4() primary key,
  key text unique not null,
  value text,
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: admin_profiles
-- Fungsi: Menghubungkan akun Supabase Auth dengan profil administrator
-- ==========================================================
create table if not exists admin_profiles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid unique references auth.users on delete cascade,
  email text unique not null,
  full_name text,
  role text default 'admin' check (role in ('admin', 'super_admin')),
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==========================================================
-- Table: admin_logs
-- Fungsi: Mencatat aktivitas administrator
-- ==========================================================
create table if not exists admin_logs (
  id uuid default uuid_generate_v4() primary key,
  admin_id uuid references admin_profiles(id) on delete set null,
  action text not null,
  entity text,
  entity_id uuid,
  details jsonb,
  ip_address inet,
  created_at timestamptz default now()
);

-- ==========================================================
-- Fungsi & Trigger: set_updated_at()
-- Mengupdate kolom updated_at otomatis sebelum INSERT/UPDATE
-- ==========================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- ==========================================================
-- Trigger: set_updated_at pada semua tabel utama
-- ==========================================================
create trigger set_categories_updated_at before update on categories for each row execute procedure public.set_updated_at();
create trigger set_products_updated_at before update on products for each row execute procedure public.set_updated_at();
create trigger set_customers_updated_at before update on customers for each row execute procedure public.set_updated_at();
create trigger set_orders_updated_at before update on orders for each row execute procedure public.set_updated_at();
create trigger set_payments_updated_at before update on payments for each row execute procedure public.set_updated_at();
create trigger set_shipments_updated_at before update on shipments for each row execute procedure public.set_updated_at();
create trigger set_store_settings_updated_at before update on store_settings for each row execute procedure public.set_updated_at();
create trigger set_admin_profiles_updated_at before update on admin_profiles for each row execute procedure public.set_updated_at();

-- ==========================================================
-- Data Awal: store_settings (alamas toko, metode pembayaran default)
-- ==========================================================
insert into store_settings (key, value) values
  ('store_name', 'Blushé Beauty'),
  ('store_address', 'Jl. Merdeka No. 123, Jakarta 10110, Indonesia'),
  ('store_phone', '0812 3456 7890'),
  ('store_email', 'blushbeauty@gmail.com'),
  ('default_courier', 'JNE'),
  ('free_shipping_threshold', '150000'),
  ('payment_proof_deadline_hours', '48'),
  ('return_policy', 'Bisa dikembalikan selama 7 hari diterima');

-- ==========================================================
-- Data Awal: payment_methods (metode pembayaran tersedia)
-- ==========================================================
insert into payment_methods (name, type, details) values
  ('Transfer Bank BCA', 'bank_transfer', '{\"bank\": \"BCA\", \"account_number\": \"1234567890\", \"account_name\": \"Blushé Beauty\"}'),
  ('Transfer Bank Mandiri', 'bank_transfer', '{\"bank\": \"Mandiri\", \"account_number\": \"0987654321\", \"account_name\": \"Blushé Beauty\"}'),
  ('DANA', 'e_wallet', '{\"provider\": \"DANA\"}'),
  ('OVO', 'e_wallet', '{\"provider\": \"OVO\"}'),
  ('GoPay', 'e_wallet', '{\"provider\": \"GoPay\"}');

-- ==========================================================
-- Index untuk performa query
-- ==========================================================
create index idx_products_category_id on products(category_id);
create index idx_products_slug on products(slug);
create index idx_products_is_active on products(is_active);
create index idx_orders_status on orders(status);
create index idx_orders_created_at on orders(created_at);
create index idx_order_items_order_id on order_items(order_id);
create index idx_order_items_product_id on order_items(product_id);
create index idx_payment_methods_active on payment_methods(is_active);
create index idx_customers_email on customers(email);
create index idx_admin_profiles_user_id on admin_profiles(user_id);
create index idx_admin_logs_admin_id on admin_logs(admin_id);
create index idx_admin_logs_created_at on admin_logs(created_at);

comment on database is 'Blushé Beauty — Ecommerce Database Schema (Supabase)';
comment on table categories is 'Tabel kategori produk kecantikan';
comment on table products is 'Tabel produk dengan harga, stok, gambar';
comment on table customers is 'Tabel data pelanggan';
comment on table orders is 'Tabel pesanan pelanggan';
comment on table order_items is 'Rincian produk dalam pesanan';
comment on table payment_methods is 'Metode pembayaran tersedia';
comment on table payments is 'Bukti pembayaran dan status transaksi';
comment on table shipments is 'Informasi pengiriman pesanan';
comment on table store_settings is 'Konfigurasi alamat toko dan setting';
comment on table admin_profiles is 'Profil administrator Supabase Auth';
comment on table admin_logs is 'Catatan aktivitas administrator';