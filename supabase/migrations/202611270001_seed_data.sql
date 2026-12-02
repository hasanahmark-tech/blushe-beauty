-- Dummy data untuk pengembangan
INSERT INTO public.categories (name, slug, description, sort_order) VALUES
('Skincare', 'skincare', 'Produk perawatan kulit wajah dan tubuh', 1),
('Makeup', 'makeup', 'Peralatan dan produk makeup', 2),
('Fragrance', 'fragrance', 'Parfum dan pengharum tubuh', 3);

INSERT INTO public.products (category_id, name, slug, description, price, stock, image_url) VALUES
((SELECT id FROM public.categories WHERE slug = 'skincare'), 'Gentle Cleanser', 'gentle-cleanser', 'Pembersih wajah lembut untuk kulit sensitif', 85000, 50, 'https://example.com/cleanser.jpg'),
((SELECT id FROM public.categories WHERE slug = 'makeup'), 'Matte Lipstick', 'matte-lipstick', 'Lipstik matte tahan lama', 120000, 30, 'https://example.com/lipstick.jpg'),
((SELECT id FROM public.categories WHERE slug = 'fragrance'), 'Floral Perfume', 'floral-perfume', 'Parfum aroma bunga menyegarkan', 250000, 20, 'https://example.com/perfume.jpg');

INSERT INTO public.customers (full_name, phone, address, email) VALUES
('Siti Aminah', '081234567890', 'Jl. Sudirman No. 1, Jakarta', 'siti@example.com'),
('Budi Santoso', '082198765432', 'Jl. Diponegoro No. 5, Bandung', 'budi@example.com');

-- Insert admin profile (critical for auth)
INSERT INTO public.admin_profiles (user_id, email, full_name, role, is_active)
VALUES ('e7fcafdb-a71a-459a-883d-99a4b9f1cb9c', 'blushebeauty@gmail.com', 'Admin Blushé', 'super_admin', true)
ON CONFLICT (user_id) DO NOTHING;