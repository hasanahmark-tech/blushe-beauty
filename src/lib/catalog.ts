export const products = [
  { id: '1', slug: 'colorfit-lip-cream', name: 'Colorfit Lip Cream', category: 'Lips', price: 45000, tag: 'Best Seller', description: 'Lip cream ringan dengan warna intens dan hasil akhir velvet yang nyaman dipakai sepanjang hari.', stock: 24 },
  { id: '2', slug: 'powerstay-cushion', name: 'Powerstay Cushion', category: 'Face', price: 185000, tag: 'Favorite', description: 'Cushion dengan coverage buildable dan hasil akhir natural untuk tampilan flawless.', stock: 12 },
  { id: '3', slug: 'cheek-lit-blush', name: 'Cheek Lit Blush', category: 'Cheeks', price: 35000, tag: 'New', description: 'Blush lembut yang mudah dibaurkan untuk rona alami yang segar.', stock: 31 },
  { id: '4', slug: 'sky-high-mascara', name: 'Sky High Mascara', category: 'Eyes', price: 110000, tag: 'Best Seller', description: 'Mascara volumizing yang membuat bulu mata tampak lebih panjang dan lentik.', stock: 8 },
  { id: '5', slug: 'glow-essential-serum', name: 'Glow Essential Serum', category: 'Skincare', price: 129000, tag: 'New', description: 'Serum ringan untuk membantu kulit terlihat lebih cerah dan terhidrasi.', stock: 15 },
  { id: '6', slug: 'soft-matte-lipstick', name: 'Soft Matte Lipstick', category: 'Lips', price: 79000, tag: 'Favorite', description: 'Lipstick matte dengan tekstur lembut dan warna yang mudah dibangun.', stock: 20 },
]
export const formatPrice = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price)
