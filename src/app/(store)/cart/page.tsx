"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/catalog";
import { ArrowLeft, ArrowRight, Minus, Plus, Trash2 } from "lucide-react";

interface CartItem {
  product: {
    id: string;
    slug: string;
    name: string;
    category: string;
    price: number;
    tag: string;
  };
  quantity: number;
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem("blushe_cart");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const updateQuantity = (id: string, delta: number) => {
    const updated = cart
      .map((item) => {
        if (item.product.id === id) {
          return { ...item, quantity: Math.max(1, item.quantity + delta) };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);

    setCart(updated);
    localStorage.setItem("blushe_cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("blushe_cart_updated"));
  };

  const removeItem = (id: string) => {
    const updated = cart.filter((item) => item.product.id !== id);
    setCart(updated);
    localStorage.setItem("blushe_cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("blushe_cart_updated"));
  };

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Checkout order</span>
          <h2>Your Cart</h2>
          <p>Periksa kembali produk pilihanmu sebelum melanjutkan ke tahap pembayaran.</p>
        </div>

        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <p style={{ color: "var(--muted)", marginBottom: 20 }}>Keranjang belanjamu masih kosong.</p>
            <Link href="/products" className="button">
              Mulai Belanja <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-[1.8fr_1fr]" style={{ gap: 36, alignItems: "start" }}>
            {/* Items list */}
            <div style={{ display: "grid", gap: 16 }}>
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: 16,
                    background: "#fff",
                    borderRadius: 12,
                    border: "1px solid var(--line)",
                  }}
                >
                  <div
                    className="product-art"
                    style={{ width: 80, height: 80, borderRadius: 8, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1 }}>
                    <span className="product-category">{item.product.category}</span>
                    <h4 style={{ margin: "2px 0 6px", font: "500 16px Georgia, serif" }}>
                      <Link href={`/products/${item.product.slug}`}>{item.product.name}</Link>
                    </h4>
                    <p style={{ margin: 0, fontWeight: "bold", color: "var(--rose-dark)", fontSize: 13 }}>
                      {formatPrice(item.product.price)}
                    </p>
                  </div>

                  {/* Quantity */}
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 16, background: "#fafafa" }}>
                    <button
                      onClick={() => updateQuantity(item.product.id, -1)}
                      style={{ border: "none", background: "none", padding: "6px 10px", cursor: "pointer" }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: 13, fontWeight: "bold", padding: "0 6px" }}>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, 1)}
                      style={{ border: "none", background: "none", padding: "6px 10px", cursor: "pointer" }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.product.id)}
                    aria-label="Hapus item"
                    style={{ border: "none", background: "none", color: "var(--muted)", cursor: "pointer", padding: 8 }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              <Link href="/products" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--muted)", marginTop: 8 }}>
                <ArrowLeft size={14} /> Lanjut Belanja
              </Link>
              <Link href="/checkout" className="button" style={{ width: "100%", marginTop: 12 }}>
                Checkout Sekarang <ArrowRight size={15} />
              </Link>
            </div>

            {/* Summary */}
            <div style={{ background: "#fff", padding: 24, borderRadius: 12, border: "1px solid var(--line)" }}>
              <h3 style={{ font: "500 18px Georgia, serif", margin: "0 0 16px" }}>Ringkasan Belanja</h3>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Subtotal</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Estimasi Pengiriman</span>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>Dihitung saat checkout</span>
              </div>
              <div style={{ borderTop: "1px dashed var(--line)", paddingTop: 16, display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
                <span style={{ fontWeight: "bold" }}>Total Belanja</span>
                <span style={{ fontWeight: "bold", fontSize: 18, color: "var(--rose-dark)" }}>{formatPrice(subtotal)}</span>
              </div>

              <Link href="/checkout" className="button" style={{ width: "100%" }}>
                Lanjut ke Checkout <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
