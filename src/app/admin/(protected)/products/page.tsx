"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/catalog";
import { Edit2, Plus, Search, Trash2, Package } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin-client";

type SupabaseProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number | null;
  is_active: boolean;
  categories: { name: string } | { name: string }[] | null;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  stock: number;
  is_active: boolean;
};

export default function AdminProductsPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!adminClient) {
        setItems([]);
        setError("Database belum terhubung.");
        setLoading(false);
        return;
      }
      const { data, error } = await adminClient
        .from("products")
        .select("id, name, slug, price, stock, is_active, categories(name)")
        .order("created_at", { ascending: false });
      if (error) {
        setError("Gagal memuat produk dari database.");
        setItems([]);
      } else {
        const rows: ProductRow[] = ((data ?? []) as unknown as SupabaseProductRow[]).map((row) => {
          const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
          return {
            id: row.id,
            name: row.name,
            slug: row.slug,
            category: category?.name ?? "Beauty",
            price: Number(row.price),
            stock: row.stock ?? 0,
            is_active: row.is_active,
          };
        });
        setItems(rows);
      }
      setLoading(false);
    }
    void load();
  }, []);

  const filtered = items.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus produk ini dari etalase toko? Produk langsung hilang dari halaman pelanggan.")) return;
    if (!adminClient) return;
    const { error } = await adminClient.from("products").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus produk. Mungkin produk ini ada dalam data pesanan.");
      return;
    }
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleActive = async (id: string, current: boolean) => {
    if (!adminClient) return;
    const next = !current;
    const { error } = await adminClient.from("products").update({ is_active: next }).eq("id", id);
    if (error) {
      alert("Gagal memperbarui status produk.");
      return;
    }
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, is_active: next } : p)));
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Top Header */}
      <div className="admin-section">
        <div>
          <h1 className="admin-title">Katalog Produk</h1>
          <p className="admin-sub">Kelola daftar produk, stok, dan harga etalase.</p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => router.push("/admin/products/add")}
        >
          <Plus size={15} /> Tambah Produk
        </button>
      </div>

      {error && (
        <div style={{ color: "#b4444a", background: "#fde8e8", padding: "12px 16px", borderRadius: 10, fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Filter & Search */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
          <Search size={15} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
          <input
            placeholder="Cari nama produk atau kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input"
            style={{ paddingLeft: 40 }}
          />
        </div>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Total: {filtered.length} produk</span>
      </div>

      {/* Table Card */}
      <div className="admin-card">
        <div className="table-wrap"><table className="admin-table">
          <thead>
            <tr>
              <th>Produk</th>
              <th>Kategori</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id}>
                <td style={{ fontWeight: 600 }}>{product.name}</td>
                <td><span className="badge badge-rose">{product.category}</span></td>
                <td>{formatPrice(product.price)}</td>
                <td>
                  <span style={{ fontWeight: product.stock <= 5 ? 700 : 400, color: product.stock <= 5 ? "#b4444a" : "inherit" }}>
                    {product.stock} pcs
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => toggleActive(product.id, product.is_active)}
                    style={{
                      background: product.is_active ? "#e8f5e9" : "#fde8e8",
                      color: product.is_active ? "#2a7a2a" : "#b4444a",
                      border: "none",
                      padding: "4px 10px",
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {product.is_active ? "Aktif" : "Nonaktif"}
                  </button>
                  {product.stock <= 0 && (
                    <div style={{ fontSize: 11, color: "#b4444a", marginTop: 4 }}>Stok habis</div>
                  )}
                </td>
                <td style={{ textAlign: "right" }}>
                  <div style={{ display: "inline-flex", gap: 4 }}>
                    <button
                      type="button"
                      aria-label="Edit"
                      onClick={() => router.push(`/admin/products/${product.id}/edit`)}
                      className="btn-icon"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Hapus"
                      onClick={() => handleDelete(product.id)}
                      className="btn-icon danger"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>

        {loading && (
          <div className="empty-state">
            <p>Memuat data produk...</p>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <Package size={36} color="var(--rose)" style={{ margin: "0 auto 8px" }} />
            <p>Tidak ada produk ditemukan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
