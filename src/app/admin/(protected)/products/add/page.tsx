"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Trash2 } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin-client";

type CategoryItem = { id: string; name: string };

export default function AdminAddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      if (!adminClient) return;
      const { data, error } = await adminClient
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (!error && data) {
        setCategories(((data ?? []) as Array<{ id: string; name: string }>).map((row) => ({ id: row.id, name: row.name })));
      }
    }
    void loadCategories();
  }, []);

  const generateSlug = useCallback((value: string) => {
    setSlug(value.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("slug", slug);
      formData.append("category_id", categoryId);
      formData.append("price", price);
      formData.append("stock", stock);
      formData.append("description", description);
      formData.append("tag", tag);
      formData.append("is_active", String(isActive));
      if (imageFile) formData.append("image", imageFile);

      const res = await fetch("/api/admin/products", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Gagal menambahkan produk.");

      setSuccess("Produk berhasil ditambahkan!");
      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menambahkan produk.");
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 840, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost"
          style={{ height: 38, padding: "0 14px", fontSize: 13 }}
        >
          <ArrowLeft size={15} /> Kembali
        </button>
        <div>
          <h1 className="admin-title">Tambah Produk Baru</h1>
          <p className="admin-sub">Isi formulir untuk memasukkan produk baru ke etalase toko.</p>
        </div>
      </div>

      {error && (
        <div style={{ color: "#b4444a", background: "#fde8e8", padding: "12px 16px", borderRadius: 10, marginBottom: 20, fontSize: 13, border: "1px solid #f9d6d6" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ color: "#2a7a2a", background: "#e8f5e9", padding: "12px 16px", borderRadius: 10, marginBottom: 20, fontSize: 13, border: "1px solid #c8e6c9" }}>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-card" style={{ padding: 28, display: "grid", gap: 20 }}>
        {/* Basic info */}
        <div>
          <h3 style={{ font: "500 16px Georgia, serif", margin: "0 0 14px" }}>Informasi Dasar</h3>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="admin-label" htmlFor="name">Nama Produk <span>*</span></label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  generateSlug(e.target.value);
                }}
                placeholder="Contoh: Lip Gloss Velvet Touch"
                className="admin-input"
              />
            </div>
            <div className="form-group" style={{ flex: 1.5 }}>
              <label className="admin-label" htmlFor="slug">Slug URL <span>*</span></label>
              <input
                id="slug"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="lip-gloss-velvet-touch"
                className="admin-input"
              />
            </div>
          </div>

          <div className="form-row" style={{ marginTop: 12 }}>
            <div className="form-group">
              <label className="admin-label" htmlFor="category_id">Kategori</label>
              <select id="category_id" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="admin-select">
                <option value="">Pilih Kategori Produk</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="admin-label" htmlFor="price">Harga Satuan (Rp) <span>*</span></label>
              <input id="price" type="number" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="85000" className="admin-input" />
            </div>
            <div className="form-group">
              <label className="admin-label" htmlFor="stock">Stok Awal <span>*</span></label>
              <input id="stock" type="number" required value={stock} onChange={(e) => setStock(e.target.value)} placeholder="20" className="admin-input" />
            </div>
          </div>
        </div>

        <div className="divider" style={{ margin: "4px 0" }} />

        {/* Media and labels */}
        <div>
          <h3 style={{ font: "500 16px Georgia, serif", margin: "0 0 14px" }}>Gambar & Label</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="admin-label" htmlFor="tag">Badge / Tag Promo</label>
              <input id="tag" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Best Seller / New Arrival / Terlaris" className="admin-input" />
            </div>
            <div className="form-group" style={{ alignSelf: "center", paddingTop: 18 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} style={{ width: 16, height: 16, accentColor: "var(--rose-dark)" }} />
                Tampilkan di Toko (Aktif)
              </label>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 12 }}>
            <label className="admin-label">Foto Produk</label>
            <div style={{ border: "2px dashed var(--line)", borderRadius: 14, padding: 24, textAlign: "center", background: "#fffaf8" }}>
              {imagePreview ? (
                <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Preview produk" style={{ width: 140, height: 140, objectFit: "cover", borderRadius: 12, border: "1px solid var(--line)" }} />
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
                  <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="divider" style={{ margin: "4px 0" }} />

        {/* Description */}
        <div className="form-group">
          <label className="admin-label" htmlFor="description">Deskripsi Produk</label>
          <textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tuliskan detail komposisi, manfaat, dan cara penggunaan..." className="admin-textarea" />
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
          <button type="button" onClick={() => router.push("/admin/products")} className="btn-ghost">
            Batal
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Menyimpan Produk..." : "Simpan Produk"}
          </button>
        </div>
      </form>
    </div>
  );
}
