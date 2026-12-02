"use client";

import { Suspense, use, useEffect, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice } from "@/lib/catalog";
import { products as fallbackProducts } from "@/lib/catalog";
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  tag: string;
  image_url: string | null;
};

type RelatedProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image_url: string | null;
};

function ProductDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [product, setProduct] = useState<ProductRow | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      try {
        const { data, error: dbError } = await supabase
          .from("products")
          .select("id, slug, name, description, price, stock, tag, image_url, categories(name)")
          .eq("slug", resolvedParams.slug)
          .eq("is_active", true)
          .maybeSingle();
        if (cancelled) return;
        if (dbError) throw dbError;
        if (!data) {
          setLoading(false);
          notFound();
          return;
        }
        const row = data as {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          price: number;
          stock: number | null;
          tag: string | null;
          image_url: string | null;
          categories: { name: string } | { name: string }[] | null;
          category_id: string | null;
        } | null;

        if (!row) {
          // Fallback to static catalog if not found in DB
          const fallback = fallbackProducts.find((p) => p.slug === resolvedParams.slug);
          if (fallback) {
            setProduct({
              id: fallback.id,
              slug: fallback.slug,
              name: fallback.name,
              category: fallback.category,
              price: fallback.price,
              stock: fallback.stock,
              description: fallback.description,
              tag: fallback.tag,
              image_url: null,
            });
          } else {
            setLoading(false);
            notFound();
            return;
          }
        } else {
          const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
          setProduct({
            id: row.id,
            slug: row.slug,
            name: row.name,
            category: cat?.name ?? "Beauty",
            price: Number(row.price),
            stock: row.stock ?? 0,
            description: row.description ?? "",
            tag: row.tag ?? "",
            image_url: row.image_url,
          });

          // Muat produk terkait dalam kategori yang sama (maks 4, kecuali produk ini)
          if (row.category_id) {
            const { data: relData } = await supabase
              .from("products")
              .select("id, slug, name, price, image_url")
              .eq("category_id", row.category_id)
              .eq("is_active", true)
              .neq("id", row.id)
              .limit(4);
            if (relData) {
              setRelated(
                (relData as Array<{ id: string; slug: string; name: string; price: number; image_url: string | null }>).map((r) => ({
                  id: r.id,
                  slug: r.slug,
                  name: r.name,
                  price: r.price,
                  image_url: r.image_url,
                }))
              );
            }
          }
        }
      } catch {
        // Fallback to static catalog on error
        const fallback = fallbackProducts.find((p) => p.slug === resolvedParams.slug);
        if (fallback) {
          setProduct({
            id: fallback.id,
            slug: fallback.slug,
            name: fallback.name,
            category: fallback.category,
            price: fallback.price,
            stock: fallback.stock,
            description: fallback.description,
            tag: fallback.tag,
            image_url: null,
          });
        } else {
          setError("Produk tidak dapat dimuat.");
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [resolvedParams.slug]);

  if (loading) {
    return (
      <main className="section">
        <div className="container" style={{ textAlign: "center" }}>
          <p style={{ color: "var(--muted)" }}>Memuat produk...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="section">
        <div className="container" style={{ textAlign: "center" }}>
          <p style={{ color: "var(--muted)" }}>{error}</p>
          <Link href="/products" className="button" style={{ marginTop: 20 }}>
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    );
  }

  if (!product) {
    notFound();
    return null;
  }

  const handleAddToCart = () => {
    try {
      const raw = localStorage.getItem("blushe_cart");
      const current = raw ? JSON.parse(raw) : [];
      const existing = current.find((item: { product: { id: string } }) => item.product.id === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        current.push({ product, quantity });
      }
      localStorage.setItem("blushe_cart", JSON.stringify(current));
      window.dispatchEvent(new Event("blushe_cart_updated"));
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } catch {
      alert("Gagal menambahkan produk ke keranjang.");
    }
  };

  const handleBuyNow = () => {
    try {
      const raw = localStorage.getItem("blushe_cart");
      const current = raw ? JSON.parse(raw) : [];
      const existing = current.find((item: { product: { id: string } }) => item.product.id === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        current.push({ product, quantity });
      }
      localStorage.setItem("blushe_cart", JSON.stringify(current));
      window.dispatchEvent(new Event("blushe_cart_updated"));
      router.push("/checkout");
    } catch {
      alert("Gagal menambahkan produk ke keranjang.");
    }
  };

  const imageUrl = product.image_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={product.image_url}
      alt={product.name}
      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16 }}
    />
  ) : null;

  return (
    <main className="section">
      <div className="container">
        <Link href="/products" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--muted)", marginBottom: 24 }}>
          <ArrowLeft size={16} /> Kembali ke Katalog
        </Link>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 48, alignItems: "start" }}>
          {/* Image */}
          <div style={{ height: 460, borderRadius: 16, background: "#faf7f6", position: "relative", overflow: "hidden", border: "1px solid var(--line)" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(135deg, #fce4ec 0%, #f8bbd0 100%)", opacity: 0.3 }} />
            {imageUrl ?? (
              <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 13 }}>
                Gambar belum tersedia
              </div>
            )}
            <span className="badge" style={{ top: 16, left: 16 }}>{product.tag}</span>
            {product.stock <= 5 && (
              <span style={{ position: "absolute", top: 16, right: 16, background: "#b4444a", color: "#fff", fontSize: 10, padding: "4px 8px", borderRadius: 12, fontWeight: 600 }}>
                Stok Terbatas ({product.stock})
              </span>
            )}
          </div>

          {/* Details */}
          <div>
            <span className="eyebrow">{product.category}</span>
            <h1 style={{ font: "400 36px Georgia, serif", margin: "8px 0 16px" }}>{product.name}</h1>
            <p className="product-price" style={{ fontSize: 24, marginBottom: 20 }}>{formatPrice(product.price)}</p>
            <p style={{ color: "#665856", lineHeight: 1.7, fontSize: 14, marginBottom: 24 }}>{product.description}</p>
            <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 28 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Jumlah:</span>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 20, overflow: "hidden", background: "#fff" }}>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ border: "none", background: "none", padding: "8px 14px", cursor: "pointer" }}>
                  <Minus size={14} />
                </button>
                <span style={{ padding: "0 10px", fontSize: 14, fontWeight: "bold" }}>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} style={{ border: "none", background: "none", padding: "8px 14px", cursor: "pointer" }}>
                  <Plus size={14} />
                </button>
              </div>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>Stok: {product.stock} pcs</span>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 36 }}>
              {product.stock > 0 ? (
                <>
                  <button className="button" onClick={handleAddToCart} style={{ flex: 1, minWidth: 160 }}>
                    {added ? <Check size={16} /> : <ShoppingBag size={16} />}
                    {added ? "Ditambahkan!" : "Tambah ke Keranjang"}
                  </button>
                  <button
                    className="button"
                    onClick={handleBuyNow}
                    style={{ flex: 1, minWidth: 160, background: "var(--rose-dark)", color: "#fff", borderColor: "var(--rose-dark)" }}
                  >
                    Beli Sekarang
                  </button>
                  <Link href="/cart" className="button button-outline">
                    Lihat Keranjang
                  </Link>
                </>
              ) : (
                <button className="button" disabled style={{ flex: 1, minWidth: 200, opacity: 0.6, cursor: "not-allowed" }}>
                  Stok Habis
                </button>
              )}
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 24, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 13, color: "var(--muted)" }}>
                <Truck size={16} color="var(--rose-dark)" /> Pengiriman cepat dan aman ke seluruh Indonesia
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 13, color: "var(--muted)" }}>
                <ShieldCheck size={16} color="var(--rose-dark)" /> 100% Produk Original terjamin
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section style={{ marginTop: 56 }}>
            <h2 style={{ font: "500 22px Georgia, serif", margin: "0 0 18px" }}>Produk Lainnya</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
              {related.map((item) => (
                <Link key={item.id} href={`/products/${item.slug}`} style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ height: 180, borderRadius: 12, background: "#faf7f6", position: "relative", overflow: "hidden", border: "1px solid var(--line)" }}>
                    {item.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image_url} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 11 }}>
                        Tidak ada gambar
                      </div>
                    )}
                  </div>
                  <div>
                    <span style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".06em" }}>{item.name.length > 28 ? item.name.slice(0, 28) + "…" : item.name}</span>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--rose-dark)" }}>{formatPrice(item.price)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "40px 0" }}>Memuat produk...</div>}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
