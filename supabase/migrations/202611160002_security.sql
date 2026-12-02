-- ============================================================
-- 202611160002_security.sql
-- Blushé Beauty — Row Level Security (RLS) & Policies
-- ============================================================

-- ==========================================================
-- Enable RLS pada semua tabel publik
-- ==========================================================
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_methods enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.store_settings enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.admin_logs enable row level security;

-- ==========================================================
-- Fungsi: private.is_admin()
-- Cek apakah user yang login adalah admin aktif
-- ==========================================================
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

grant usage on schema private to public;
grant execute on function private.is_admin() to public;

-- ==========================================================
-- Kebijakan (Policies) — PUBLIC READ ACCESS
-- ==========================================================

-- Categories: semua bisa baca kategori aktif
create policy "Public read active categories"
  on public.categories
  for select
  using (is_active = true);

-- Products: semua bisa baca produk aktif
create policy "Public read active products"
  on public.products
  for select
  using (is_active = true);

-- Payment Methods: semua bisa baca metode pembayaran aktif
create policy "Public read active payment methods"
  on public.payment_methods
  for select
  using (is_active = true);

-- Store Settings: baca konfigurasi publik (non-sensitif)
create policy "Public read store settings"
  on public.store_settings
  for select
  using (true);

-- ==========================================================
-- Kebijakan (Policies) — ADMIN FULL ACCESS
-- ==========================================================

-- Categories: admin CRUD
create policy "Admin full access categories"
  on public.categories
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Products: admin CRUD
create policy "Admin full access products"
  on public.products
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Customers: admin read all
create policy "Admin read all customers"
  on public.customers
  for select
  using (private.is_admin());

-- Orders: admin CRUD
create policy "Admin full access orders"
  on public.orders
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Order Items: admin CRUD
create policy "Admin full access order items"
  on public.order_items
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Payment Methods: admin CRUD
create policy "Admin full access payment methods"
  on public.payment_methods
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Payments: admin CRUD
create policy "Admin full access payments"
  on public.payments
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Shipments: admin CRUD
create policy "Admin full access shipments"
  on public.shipments
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Store Settings: admin CRUD
create policy "Admin full access store settings"
  on public.store_settings
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- Admin Profiles: admin read all
create policy "Admin read admin profiles"
  on public.admin_profiles
  for select
  using (private.is_admin());

-- Admin Logs: admin CRUD
create policy "Admin full access admin logs"
  on public.admin_logs
  for all
  using (private.is_admin())
  with check (private.is_admin());

-- ==========================================================
-- Kebijakan (Policies) — CUSTOMER OWN DATA
-- ==========================================================

-- Customers: user read/update own profile (linked via auth.uid())
create policy "Customer read own profile"
  on public.customers
  for select
  using (user_id = auth.uid());

create policy "Customer update own profile"
  on public.customers
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Orders: customer read own orders
create policy "Customer read own orders"
  on public.orders
  for select
  using (customer_id in (select id from public.customers where user_id = auth.uid()));

-- Payments: customer read own payments
create policy "Customer read own payments"
  on public.payments
  for select
  using (order_id in (select id from public.orders where customer_id in (select id from public.customers where user_id = auth.uid())));

-- ==========================================================
-- Tidak ada policy tulis publik untuk transaksi.
-- Checkout anonim harus diproses melalui server-side API / RPC tervalidasi.
-- Jangan membuka INSERT langsung pada orders/payments ke anon key.
-- ==========================================================

-- Catatan: Tidak ada policy SELECT publik pada orders/payments/shipments.
-- Data transaksi hanya dapat dibaca admin atau pemilik terautentikasi.

comment on function private.is_admin() is 'Cek apakah user yang login memiliki profil admin aktif';