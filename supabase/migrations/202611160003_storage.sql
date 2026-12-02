-- 202611160003_storage.sql
-- Storage buckets and policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']::text[]),
  ('payment-proofs', 'payment-proofs', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]),
  ('shipping-labels', 'shipping-labels', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Product images: public read, admin write.
create policy "Public read product images"
on storage.objects for select
using (bucket_id = 'product-images');

create policy "Admin upload product images"
on storage.objects for insert
with check (bucket_id = 'product-images' and private.is_admin());

create policy "Admin update product images"
on storage.objects for update
using (bucket_id = 'product-images' and private.is_admin())
with check (bucket_id = 'product-images' and private.is_admin());

create policy "Admin delete product images"
on storage.objects for delete
using (bucket_id = 'product-images' and private.is_admin());

-- Payment proofs: private. Upload is handled by a server route using service role.
create policy "Admin read payment proofs"
on storage.objects for select
using (bucket_id = 'payment-proofs' and private.is_admin());

create policy "Admin delete payment proofs"
on storage.objects for delete
using (bucket_id = 'payment-proofs' and private.is_admin());

-- Shipping labels: private and admin-only.
create policy "Admin read shipping labels"
on storage.objects for select
using (bucket_id = 'shipping-labels' and private.is_admin());

create policy "Admin upload shipping labels"
on storage.objects for insert
with check (bucket_id = 'shipping-labels' and private.is_admin());

create policy "Admin delete shipping labels"
on storage.objects for delete
using (bucket_id = 'shipping-labels' and private.is_admin());