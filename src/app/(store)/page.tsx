import Link from "next/link";
import { ArrowRight, Heart, Leaf, PackageCheck, Sparkles } from "lucide-react";

const products = [
  { name: "Colorfit Lip Cream", category: "Lips", price: "Rp45.000", tag: "BEST SELLER" },
  { name: "Powerstay Cushion", category: "Face", price: "Rp185.000", tag: "FAVORITE" },
  { name: "Cheek Lit Blush", category: "Cheeks", price: "Rp35.000", tag: "NEW" },
  { name: "Sky High Mascara", category: "Eyes", price: "Rp110.000", tag: "BEST SELLER" },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">Your beauty, your way</span><h1>Look pretty,<br/><i>feel happy.</i></h1><p>Temukan produk makeup favoritmu dan rayakan kecantikan unik yang ada dalam dirimu.</p><Link className="button" href="/products">Shop collection <ArrowRight size={15}/></Link></div>
        <div className="hero-image" aria-label="Produk lip cream Blushé Beauty"><div className="hero-product">BLUSHÉ<small>COLORFIT LIP CREAM</small></div></div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">Curated for you</span><h2>Shop by category</h2><p>Temukan pilihan yang cocok untuk setiap suasana.</p></div>
          <div className="category-grid">{["Lips", "Face", "Cheeks", "Eyes"].map((category) => <Link href={`/products?category=${category.toLowerCase()}`} className="category-card" key={category}><h3>{category} <ArrowRight size={16}/></h3></Link>)}</div>
        </div>
      </section>

      <section className="section" style={{background:"#fff5f2"}}>
        <div className="container">
          <div className="section-heading"><span className="eyebrow">Loved by you</span><h2>Our best sellers</h2><p>Produk favorit yang selalu jadi andalan.</p></div>
          <div className="product-grid">{products.map((product) => <article className="product-card" key={product.name}><Link href={`/products/${product.name.toLowerCase().replaceAll(" ","-")}`} className="product-art"><span className="badge">{product.tag}</span></Link><div className="product-meta"><span className="product-category">{product.category}</span><h3>{product.name}</h3><div className="product-bottom"><span className="product-price">{product.price}</span><Link className="add-button" href="/products">Discover product</Link></div></div></article>)}</div>
          <div style={{textAlign:"center",marginTop:30}}><Link className="button button-outline" href="/products">View all products <ArrowRight size={15}/></Link></div>
        </div>
      </section>

      <section className="benefits"><div className="container benefit-grid"><div><Sparkles size={22} color="#bd6875"/><h3>Curated with love</h3><p>Produk pilihan untuk rutinitas kecantikanmu.</p></div><div><Leaf size={22} color="#bd6875"/><h3>Quality you can trust</h3><p>Kualitas terbaik untuk menemani setiap harimu.</p></div><div><PackageCheck size={22} color="#bd6875"/><h3>Careful delivery</h3><p>Pesanan dikemas dengan penuh perhatian.</p></div></div></section>
      <section className="section"><div className="container section-heading"><Heart size={22} color="#bd6875"/><h2>Beauty starts with you</h2><p>Temukan produk yang bikin kamu merasa paling percaya diri.</p><Link className="button" href="/products" style={{marginTop:16}}>Explore the collection <ArrowRight size={15}/></Link></div></section>
    </main>
  );
}
