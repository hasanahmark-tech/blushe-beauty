"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin-client";

type CategoryItem = { id: string; name: string };

type ProductForm = {
  name: string;
  slug: string;
  category_id: string;
  price: string;
  stock: string;
  description: string;
  tag: string;
  is_active: boolean;
  image_url: string | null;
};

const emptyForm: ProductForm = {
  name: "",
  slug: "",
  category_id: "",
  price: "",
  stock: "0",
  description: "",
  tag: "",
  is_active: true,
  image_url: null,
};

export default function AdminEditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!adminClient || !productId) {
        setLoading(false);
        return;
      }
      const [{ data: cats }, { data: product, error: productError }] = await Promise.all([
        adminClient.from("categories").select("id, name").eq("is_active", true).order("sort_order", { ascending: true }),
        adminClient.from("products").select("id, name, slug, category_id, price, stock, description, tag, is_active, image_url").eq("id", productId).single(),
      ]);

      if (cats) setCategories((cats as Array<{ id: string; name: string }>).map((c) => ({ id: c.id, name: c.name })));
      console.log("DEBUG product:", product);
      if (productError || !product) {
        setError("Produk tidak ditemukan.");
        setLoading(false);
        return;
      }

      const row = product as {
        name: string;
        slug: string;
        category_id: string | null;
        price: number;
        stock: number | null;
        description: string | null;
        tag: string | null;
        is_active: boolean;
        image_url: string | null;
      };

      setForm({
        name: row.name,
        slug: row.slug,
        category_id: row.category_id ?? "",
        price: String(row.price),
        stock: String(row.stock ?? 0),
        description: row.description ?? "",
        tag: row.tag ?? "",
        is_active: row.is_active,
        image_url: row.image_url,
      });
      setPreview(row.image_url);
      setLoading(false);
    }
    void load();
  }, [productId]);

  const handleImage = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const body = new FormData();
      body.append("id", productId);
      body.append("name", form.name);
      body.append("slug", form.slug);
      body.append("category_id", form.category_id);
      body.append("price", form.price);
      body.append("stock", form.stock);
      body.append("description", form.description);
      body.append("tag", form.tag);
      body.append("is_active", String(form.is_active));
      if (imageFile) body.append("image", imageFile);

      const res = await fetch("/api/admin/products", { method: "PUT", body });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Gagal memperbarui produk.");

      router.push("/admin/products");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui produk.");
      setSubmitting(false);
    }
  };

  if (loading) return <p style={{ color: "var(--muted)" }}>Memuat produk...</p>;

  return (
    <div style={{ maxWidth: 840, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <button type="button" onClick={() => router.back()} className="btn-ghost" style={{ height: 38, padding: "0 14px", fontSize: 13 }}>
          <ArrowLeft size={15} /> Kembali
        </button>
        <h1 className="admin-title">Edit Produk</h1>
      </div>

      {error && (
        <div style={{ color: "#b4444a", background: "#fde8e8", padding: "12px 16px", borderRadius: 10, marginBottom: 20, fontSize: 13 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-card" style={{ padding: 28, display: "grid", gap: 20 }}>
        {/* Basic */}
        <div>
          <h3 style={{ font: "500 16px Georgia, serif", margin: "0 0 14px" }}>Informasi Produk</h3>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="admin-label" htmlFor="name">Nama <span>*</span></label>
              <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="admin-input" />
            </div>
            <div className="form-group" style={{ flex: 1.5 }}>
              <label className="admin-label" htmlFor="slug">Slug <span>*</span></label>
              <input id="slug" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="admin-input" />
            </div>
          </div>
          <div className="form-row" style={{ marginTop: 12 }}>
            <div className="form-group">
              <label className="admin-label" htmlFor="category_id">Kategori</label>
              <select id="category_id" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="admin-select">
                <option value="">Pilih Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="admin-label" htmlFor="price">Harga (Rp) <span>*</span></label>
              <input id="price" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="admin-input" />
            </div>
            <div className="form-group">
              <label className="admin-label" htmlFor="stock">Stok <span>*</span></label>
              <input id="stock" type="number" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="admin-input" />
            </div>
          </div>
        </div>

        <div className="divider" />

        {/* Tags & status */}
        <div>
          <h3 style={{ font: "500 16px Georgia, serif", margin: "0 0 14px" }}>Label & Status</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="admin-label" htmlFor="tag">Badge / Tag</label>
              <input id="tag" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} className="admin-input" placeholder="Contoh: Terlaris, Baru" />
            </div>
            <div className="form-group" style={{ alignSelf: "center", paddingTop: 18 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} style={{ width: 16, height: 16, accentColor: "var(--rose-dark)" }} />
                Produk aktif (tampil di toko)
              </label>
            </div>
          </div>
        </div>

        <div className="divider" />

        {/* Image */}
        <div className="form-group">
          <label className="admin-label">Ganti Gambar Produk</label>
          <div style={{ border: "2px dashed var(--line)", borderRadius: 14, padding: 24, textAlign: "center", background: "#fffaf8" }}>
            {preview ? (
              <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Preview produk" style={{ width: 140, height: 140, objectFit: "cover", borderRadius: 12, border: "1px solid var(--line)" }} />
                <button type="button" onClick={handleRemoveImage} className="btn-icon danger" style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "#b4444a", background: "#fde8e8", padding: "6px 12px", borderRadius: 8 }}>
                  <Trash2 size={14} /> Hapus Foto
                </button>
              </div>
            ) : (
              <label style={{ cursor: "pointer", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--rose-light)", display: "grid", placeItems: "center", color: "var(--rose-dark)" }}>
                  <ImagePlus size={20} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>Klik untuk upload gambar</span>
                <span style={{ fontSize: 11.5, color: "var(--muted)" }}>PNG, JPG atau WEBP (maks. 2MB)</span>
                <input type="file" accept="image/*" onChange={(e) => handleImage(e.target.files?.[0] ?? null)} style={{ display: "none" }} />
              </label>
            )}
          </div>
        </div>

        <div className="divider" />

        {/* Description */}
        <div className="form-group">
          <label className="admin-label" htmlFor="description">Deskripsi Produk</label>
          <textarea id="description" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="admin-textarea" placeholder="Tuliskan manfaat, bahan, cara pakai..." />
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button type="button" onClick={() => router.push("/admin/products")} className="btn-ghost">
            Batal
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
