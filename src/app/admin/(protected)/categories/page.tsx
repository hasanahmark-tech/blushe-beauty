"use client";

import { useEffect, useState } from "react";
import { adminClient } from "@/lib/supabase/admin-client";
import { Edit2, ArrowLeft, Plus, Trash2, X } from "lucide-react";

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  isActive: boolean;
};

type SupabaseCategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number | null;
  is_active: boolean;
};

const emptyForm = {
  id: "",
  name: "",
  slug: "",
  description: "",
  sort_order: 0,
  is_active: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      const { data, error } = await adminClient
        .from("categories")
        .select("id, name, slug, description, sort_order, is_active")
        .order("sort_order", { ascending: true });

      if (!error && data && !cancelled) {
        setCategories(
          ((data ?? []) as unknown as SupabaseCategoryRow[]).map((row) => ({
            id: row.id,
            name: row.name,
            slug: row.slug,
            description: row.description ?? "",
            sort_order: row.sort_order ?? 0,
            isActive: row.is_active,
          }))
        );
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const openEdit = (cat: CategoryItem) => {
    setForm({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      sort_order: cat.sort_order,
      is_active: cat.isActive,
    });
    setError("");
    setShowForm(true);
  };

  const generateSlug = (name: string) =>
    name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: prev.id ? prev.slug : generateSlug(value),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.slug.trim()) {
      setError("Nama dan slug wajib diisi.");
      return;
    }
    if (!adminClient) {
      setError("Database belum terhubung.");
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    };

    if (form.id) {
      const { error: updateError } = await adminClient.from("categories").update(payload).eq("id", form.id);
      if (updateError) {
        setError(updateError.message || "Gagal memperbarui kategori.");
        setSaving(false);
        return;
      }
    } else {
      const { error: insertError } = await adminClient.from("categories").insert(payload);
      if (insertError) {
        setError(insertError.message || "Gagal menambahkan kategori.");
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    setShowForm(false);
    setForm(emptyForm);
    // Refresh list after save
    if (adminClient) {
      const { data } = await adminClient
        .from("categories")
        .select("id, name, slug, description, sort_order, is_active")
        .order("sort_order", { ascending: true });
      if (data) {
        setCategories(
          ((data ?? []) as unknown as SupabaseCategoryRow[]).map((row) => ({
            id: row.id,
            name: row.name,
            slug: row.slug,
            description: row.description ?? "",
            sort_order: row.sort_order ?? 0,
            isActive: row.is_active,
          }))
        );
      }
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    if (!adminClient) return;
    const { error } = await adminClient.from("categories").update({ is_active: !current }).eq("id", id);
    if (error) {
      alert("Gagal memperbarui status.");
      return;
    }
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: !current } : c)));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus kategori ini? Produk yang memakai kategori ini tidak ikut terhapus.")) return;
    if (!adminClient) return;
    const { error } = await adminClient.from("categories").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus kategori. Mungkin masih dipakai produk.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>Kelola kategori produk toko.</p>
        <button
          type="button"
          className="button button-sm"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setForm(emptyForm);
              setError("");
              return;
            }
            setForm(emptyForm);
            setError("");
            setShowForm(true);
          }}
          style={{ display: "flex", alignItems: "center", gap: 6 }}
        >
          {showForm ? (<><ArrowLeft size={14} /> Kembali</>) : (<><Plus size={14} /> Tambah Kategori</>)}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 12, padding: 22, marginBottom: 20, display: "grid", gap: 14 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ font: "500 18px Georgia, serif", margin: 0 }}>{form.id ? "Edit Kategori" : "Tambah Kategori"}</h2>
            <button type="button" aria-label="Tutup" onClick={() => setShowForm(false)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}>
              <X size={16} />
            </button>
          </div>

          {error && <p style={{ margin: 0, color: "#b4444a", fontSize: 13 }}>{error}</p>}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="cat-name">Nama *</label>
              <input id="cat-name" value={form.name} onChange={(e) => handleNameChange(e.target.value)} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="cat-slug">Slug *</label>
              <input id="cat-slug" value={form.slug} onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="cat-sort">Urutan</label>
              <input id="cat-sort" type="number" value={form.sort_order} onChange={(e) => setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) }))} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="cat-desc">Deskripsi</label>
            <textarea id="cat-desc" rows={3} value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
          </div>

          <label htmlFor="cat-active" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 600, margin: 0, cursor: "pointer" }}>
            <input id="cat-active" type="checkbox" checked={form.is_active} onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))} style={{ width: 16, height: 16, accentColor: "var(--rose-dark)" }} />
            Kategori aktif (tampil di toko)
          </label>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="button button-sm" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
            <button type="button" className="button button-sm button-outline" onClick={() => setShowForm(false)} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <ArrowLeft size={14} /> Kembali
            </button>
          </div>
        </form>
      )}

      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid var(--line)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#faf7f6", textAlign: "left" }}>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Nama</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Slug</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Urutan</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Status</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                  {cat.name}
                  {cat.description && <div style={{ fontWeight: 400, color: "var(--muted)", fontSize: 12, marginTop: 4 }}>{cat.description}</div>}
                </td>
                <td style={{ padding: "12px 16px", color: "var(--muted)" }}>{cat.slug}</td>
                <td style={{ padding: "12px 16px" }}>{cat.sort_order}</td>
                <td style={{ padding: "12px 16px" }}>
                  <button type="button" onClick={() => toggleActive(cat.id, cat.isActive)} style={{ background: cat.isActive ? "#e8f5e9" : "#fde8e8", color: cat.isActive ? "#2a7a2a" : "#b4444a", border: "none", padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                    {cat.isActive ? "Aktif" : "Nonaktif"}
                  </button>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" aria-label="Edit" onClick={() => openEdit(cat)} style={{ border: "none", background: "none", color: "var(--muted)", cursor: "pointer" }}><Edit2 size={15} /></button>
                    <button type="button" aria-label="Hapus" onClick={() => handleDelete(cat.id)} style={{ border: "none", background: "none", color: "#b4444a", cursor: "pointer" }}><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Memuat kategori...</p>}
        {!loading && categories.length === 0 && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Belum ada kategori.</p>}
      </div>
    </div>
  );
}
