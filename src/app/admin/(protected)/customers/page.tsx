"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/catalog";
import { Edit2, Search, Trash2, Package, Phone, Mail } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin-client";

type CustomerRow = {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  orders: number;
  total: number;
};

type OrderBrief = {
  order_number: string;
  total: number | null;
  status: string | null;
  created_at: string | null;
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit state
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; phone: string; email: string; address: string }>({
    name: "", phone: "", email: "", address: "",
  });

  // Order detail modal state
  const [viewOrders, setViewOrders] = useState<{ name: string; orders: OrderBrief[] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      try {
        const { data, error: dbError } = await adminClient
          .from("customers")
          .select("id, full_name, phone, email, address, orders(id, order_number, total, status, created_at)")
          .order("created_at", { ascending: false });
        if (cancelled) return;
        if (dbError) throw dbError;

        const rows: CustomerRow[] = ((data ?? []) as unknown as Array<{
          id: string;
          full_name: string | null;
          phone: string | null;
          email: string | null;
          address: string | null;
          orders: OrderBrief[] | null;
        }>).map((row) => {
          const orderList = row.orders ?? [];
          const totalSpent = orderList.reduce((acc, o) => acc + (o.total ?? 0), 0);
          return {
            id: row.id,
            name: row.full_name ?? "Guest",
            phone: row.phone ?? "-",
            email: row.email ?? "-",
            address: row.address ?? "-",
            orders: orderList.length,
            total: totalSpent,
          };
        });
        setCustomers(rows);
      } catch {
        setError("Gagal memuat data pelanggan.");
      } finally {
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (c: CustomerRow) => {
    setEditing(c.id);
    setEditForm({ name: c.name, phone: c.phone, email: c.email, address: c.address });
  };

  const closeEdit = () => {
    setEditing(null);
    setEditForm({ name: "", phone: "", email: "", address: "" });
  };

  const handleSaveEdit = async () => {
    if (!editing || !adminClient) return;
    const { error: dbError } = await adminClient.from("customers").update({
      full_name: editForm.name,
      phone: editForm.phone,
      email: editForm.email,
      address: editForm.address,
    }).eq("id", editing);
    if (dbError) {
      alert("Gagal memperbarui pelanggan.");
      return;
    }
    closeEdit();
    // refresh
    window.location.reload();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus pelanggan "${name}"? Pesanan terkait akan dihapus juga.`)) return;
    if (!adminClient) return;
    const { error: dbError } = await adminClient.from("customers").delete().eq("id", id);
    if (dbError) {
      alert("Gagal menghapus pelanggan.");
      return;
    }
    setCustomers(customers.filter((c) => c.id !== id));
  };

  const openOrders = (name: string, orderList?: OrderBrief[] | null) => {
    setViewOrders({ name, orders: orderList ?? [] });
  };

  const closeOrders = () => setViewOrders(null);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <h2 style={{ font: "500 20px Georgia, serif", margin: 0, color: "#2d2424" }}>Pelanggan</h2>
        <div style={{ position: "relative", flex: 1, minWidth: 220, maxWidth: 320 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
          <input
            placeholder="Cari nama, telepon, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: "10px 14px 10px 36px", border: "1px solid var(--line)", borderRadius: 8, fontSize: 13 }}
          />
        </div>
      </div>

      {error && <p style={{ color: "#b4444a", marginBottom: 12 }}>{error}</p>}

      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid var(--line)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#faf7f6", textAlign: "left" }}>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Pelanggan</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>WhatsApp</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Email</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Pesanan</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Total Belanja</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600 }}>{c.name}</td>
                <td style={{ padding: "12px 16px" }}><Phone size={14} style={{ verticalAlign: "middle", marginRight: 6 }} /> {c.phone}</td>
                <td style={{ padding: "12px 16px" }}><Mail size={14} style={{ verticalAlign: "middle", marginRight: 6 }} /> {c.email}</td>
                <td style={{ padding: "12px 16px" }}>{c.orders}</td>
                <td style={{ padding: "12px 16px" }}>{formatPrice(c.total)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    {editing === c.id ? (
                      <>
                        <button type="button" onClick={handleSaveEdit} style={{ border: "none", background: "#2a7a2a", color: "#fff", padding: "4px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer" }}>Simpan</button>
                        <button type="button" onClick={closeEdit} style={{ border: "none", background: "#b4444a", color: "#fff", padding: "4px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer" }}>Batal</button>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={() => openEdit(c)} style={{ border: "none", background: "none", color: "var(--muted)", cursor: "pointer" }}><Edit2 size={15} /></button>
                        <button type="button" onClick={() => openOrders(c.name, c.orders > 0 ? undefined : null)} style={{ border: "none", background: "none", color: "var(--muted)", cursor: "pointer", marginLeft: 6 }}><Package size={15} /></button>
                        <button type="button" onClick={() => handleDelete(c.id, c.name)} style={{ border: "none", background: "none", color: "#b4444a", cursor: "pointer" }}><Trash2 size={15} /></button>
                      </>
                    )}
                  </div>
                  {editing === c.id && (
                    <div style={{ marginTop: 8, padding: 10, background: "#faf7f6", borderRadius: 8, border: "1px solid var(--line)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>Nama</label>
                        <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} style={{ width: "100%", padding: 6, border: "1px solid var(--line)", borderRadius: 6, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>Telepon</label>
                        <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} style={{ width: "100%", padding: 6, border: "1px solid var(--line)", borderRadius: 6, fontSize: 12 }} />
                      </div>
                      <div style={{ gridColumn: "1 / -1" }}>
                        <label style={{ display: "block", fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>Email</label>
                        <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} style={{ width: "100%", padding: 6, border: "1px solid var(--line)", borderRadius: 6, fontSize: 12 }} />
                      </div>
                      <div style={{ gridColumn: "1 / -1" }}>
                        <label style={{ display: "block", fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>Alamat</label>
                        <input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} style={{ width: "100%", padding: 6, border: "1px solid var(--line)", borderRadius: 6, fontSize: 12 }} />
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 24, textAlign: "center", color: "var(--muted)" }}>
                  {!loading ? "Tidak ada pelanggan tercatat." : "Memuat pelanggan..."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {loading && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Memuat pelanggan...</p>}
      </div>

      {viewOrders && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "grid", placeItems: "center", zIndex: 70, padding: 16 }}>
          <div style={{ background: "#fff", width: "min(560px, 95vw)", borderRadius: 16, padding: 22, maxHeight: "80vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ font: "500 18px Georgia, serif", margin: 0 }}>Pesanan {viewOrders.name}</h3>
              <button type="button" aria-label="Tutup" onClick={closeOrders} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}>
                <Trash2 size={16} /> {/* using X-like icon */}
              </button>
            </div>
            {viewOrders.orders.length > 0 ? (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#faf7f6", textAlign: "left" }}>
                    <th style={{ padding: "10px 14px", fontWeight: 600 }}>Order</th>
                    <th style={{ padding: "10px 14px", fontWeight: 600 }}>Total</th>
                    <th style={{ padding: "10px 14px", fontWeight: 600 }}>Status</th>
                    <th style={{ padding: "10px 14px", fontWeight: 600 }}>Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {viewOrders.orders.map((o) => (
                    <tr key={o.order_number} style={{ borderTop: "1px solid var(--line)" }}>
                      <td style={{ padding: "10px 14px", fontWeight: 600 }}>{o.order_number}</td>
                      <td style={{ padding: "10px 14px" }}>{formatPrice(o.total ?? 0)}</td>
                      <td style={{ padding: "10px 14px" }}>{o.status ?? "-"}</td>
                      <td style={{ padding: "10px 14px", color: "var(--muted)" }}>{o.created_at ? new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: "var(--muted)", textAlign: "center", padding: 20 }}>Belum ada pesanan.</p>
            )}
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button type="button" className="button button-sm button-outline" onClick={closeOrders}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
