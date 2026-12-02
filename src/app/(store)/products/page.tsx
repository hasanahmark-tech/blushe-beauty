"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { products as fallbackProducts, formatPrice } from "@/lib/catalog";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { Filter, ShoppingBag } from "lucide-react";

type CatalogProduct = (typeof fallbackProducts)[number];

type SupabaseProduct = {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  description: string | null;
  price: number;
  stock: number | null;
  image_url: string | null;
  tag: string | null;
  categories?: { name: string } | { name: string }[] | null;
};

function ProductCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState("popular");
  const [products, setProducts] = useState<CatalogProduct[]>(fallbackProducts);
  const [categories, setCategories] = useState<string[]>(["all"]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;

    async function loadProducts() {
      const [{ data, error }, categoryResult] = await Promise.all([
        supabase!
          .from("products")
          .select("id, slug, name, description, price, stock, image_url, tag, categories(name)")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase!
          .from("categories")
          .select("name")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

      if (!cancelled && !categoryResult.error && categoryResult.data) {
        const names = (categoryResult.data as { name: string }[])
          .map((row) => row.name.toLowerCase())
          .filter(Boolean);
        setCategories(["all", ...names]);
      }

      if (cancelled) return;
      if (error) {
        setLoadError("Produk dari database belum dapat dimuat. Menampilkan katalog cadangan.");
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as unknown as SupabaseProduct[];
      if (rows.length) {
        setProducts(rows.map((row) => {
          const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
          return {
            id: row.id,
            slug: row.slug,
            name: row.name,
            category: category?.name ?? "Beauty",
            price: Number(row.price),
            tag: row.tag ?? "",
            description: row.description ?? "",
            stock: row.stock ?? 0,
          };
        }));
      } else {
        setProducts([]);
      }
      setLoading(false);
    }

    void loadProducts();
    return () => { cancelled = true; };
  }, []);

  const filtered = products
    .filter((p) => {
      const matchCat = selectedCategory === "all" || p.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      return 0;
    });

  const putInCart = (product: typeof products[0]) => {
    const raw = localStorage.getItem("blushe_cart");
    const current = raw ? JSON.parse(raw) : [];
    const existing = current.find((item: { product: { id: string } }) => item.product.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      current.push({ product, quantity: 1 });
    }
    localStorage.setItem("blushe_cart", JSON.stringify(current));
    window.dispatchEvent(new Event("blushe_cart_updated"));
    return true;
  };

  const addToCart = (product: typeof products[0]) => {
    try {
      putInCart(product);
    } catch {
      alert("Gagal menambahkan ke keranjang");
    }
  };

  const buyNow = (product: typeof products[0]) => {
    try {
      putInCart(product);
      router.push("/checkout");
    } catch {
      alert("Gagal menambahkan ke keranjang");
    }
  };

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Explore collection</span>
          <h2>Our Products</h2>
          <p>Temukan produk kecantikan terbaik yang dirancang khusus untuk kulitmu.</p>
        </div>

        {/* Filter bar */}
        <div className="filter-bar">
          <div className="chip-group">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`button button-sm ${selectedCategory === cat ? "" : "button-outline"}`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          <div className="sort-group">
            <span className="sort-label">
              <Filter size={14} /> Urutkan:
            </span>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Popular</option>
              <option value="price-low">Harga: Rendah ke Tinggi</option>
              <option value="price-high">Harga: Tinggi ke Rendah</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loadError && <p role="status" style={{ color: "var(--muted)", marginBottom: 18 }}>{loadError}</p>}
        {loading ? (
          <div className="empty-state" role="status"><p>Memuat produk...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>Tidak ada produk yang sesuai dengan pencarianmu.</p>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
              <article className="product-card" key={product.id}>
                <Link href={`/products/${product.slug}`} className="product-art">
                  <span className="badge">{product.tag}</span>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(135deg, #fce4ec 0%, #f8bbd0 100%)", opacity: 0.3, borderRadius: 12 }} />
                </Link>
                <div className="product-meta">
                  <span className="product-category">{product.category}</span>
                  <h3>
                    <Link href={`/products/${product.slug}`}>{product.name}</Link>
                  </h3>
                  <div className="product-bottom">
                    <span className="product-price">{formatPrice(product.price)}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        type="button"
                        className="add-button"
                        aria-label="Tambah ke keranjang"
                        onClick={() => addToCart(product)}
                        style={{ width: 36, height: 36, padding: 0, display: "grid", placeItems: "center", borderRadius: "50%" }}
                      >
                        <ShoppingBag size={15} />
                      </button>
                      <button type="button" className="add-button" onClick={() => buyNow(product)}>
                        Beli Sekarang
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "40px 0" }}>Memuat produk...</div>}>
      <ProductCatalogContent />
    </Suspense>
  );
}
