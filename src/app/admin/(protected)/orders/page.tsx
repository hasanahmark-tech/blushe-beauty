"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/catalog";
import { Eye, Search, X } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin-client";

type OrderRow = {
  id: string;
  orderNumber: string;
  customer: string;
  phone: string;
  address: string;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  date: string;
  items?: { name: string; quantity: number; price: number }[];
};

type SupabaseOrderRow = {
  id: string;
  order_number: string | null;
  total: number | null;
  status: string | null;
  shipping_address: string | null;
  created_at: string;
  customers: { full_name: string | null; phone: string | null } | { full_name: string | null; phone: string | null }[] | null;
  payments: { status: string | null } | { status: string | null }[] | null;
  order_items: { quantity: number; price: number; products: { name: string } | { name: string }[] | null }[] | null;
};

function first<T>(val: T | T[] | null | undefined): T | null {
  if (Array.isArray(val)) return val[0] ?? null;
  return val ?? null;
}

export default function AdminOrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function load() {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      const { data, error } = await adminClient
        .from("orders")
        .select("id, order_number, total, status, shipping_address, created_at, customers(full_name, phone), payments(status), order_items(quantity, price, products(name))")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const rows: OrderRow[] = ((data ?? []) as unknown as SupabaseOrderRow[]).map((row) => {
          const cust = first(row.customers);
          const pay = first(row.payments);
          const items = (row.order_items ?? []).map((it) => ({
            name: first(it.products)?.name ?? "Produk",
            quantity: it.quantity,
            price: it.price,
          }));
          return {
            id: row.id,
            orderNumber: row.order_number ?? row.id,
            customer: cust?.full_name ?? "Guest",
            phone: cust?.phone ?? "-",
            address: row.shipping_address ?? "-",
            total: row.total ?? 0,
            paymentStatus: pay?.status ?? "pending",
            orderStatus: row.status ?? "pending",
            date: new Date(row.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
            items,
          };
        });
        setOrders(rows);
      }
      setLoading(false);
    }
    void load();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    if (!adminClient) return;
    setUpdating(true);
    const { error } = await adminClient.from("orders").update({ status: newStatus }).eq("id", orderId);
    if (error) {
      alert("Gagal memperbarui status pesanan.");
      setUpdating(false);
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, orderStatus: newStatus } : o)));
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
    }
    setUpdating(false);
  };

  const filtered = orders.filter((o) => {
    const matchSearch = o.orderNumber.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || o.orderStatus.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
          <input placeholder="Cari nomor pesanan atau nama..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: "100%", padding: "10px 14px 10px 36px", border: "1px solid var(--line)", borderRadius: 8, fontSize: 13 }} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 8, fontSize: 13 }}>
          <option value="all">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="verified">Verified</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid var(--line)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#faf7f6", textAlign: "left" }}>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Order</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Pelanggan</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Total</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Pembayaran</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Status Pesanan</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Tanggal</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600 }}>{order.orderNumber}</td>
                <td style={{ padding: "12px 16px" }}>{order.customer}<br /><span style={{ fontSize: 11, color: "var(--muted)" }}>{order.phone}</span></td>
                <td style={{ padding: "12px 16px" }}>{formatPrice(order.total)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ background: order.paymentStatus.toLowerCase() === "verified" ? "#e8f5e9" : "var(--rose-light)", color: order.paymentStatus.toLowerCase() === "verified" ? "#2a7a2a" : "var(--rose-dark)", padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    disabled={updating}
                    style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid var(--line)", fontSize: 12 }}
                  >
                    <option value="pending">pending</option>
                    <option value="processing">processing</option>
                    <option value="verified">verified</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </td>
                <td style={{ padding: "12px 16px", color: "var(--muted)" }}>{order.date}</td>
                <td style={{ padding: "12px 16px" }}>
                  <button type="button" aria-label="Detail" onClick={() => setSelectedOrder(order)} style={{ border: "none", background: "none", color: "var(--muted)", cursor: "pointer" }}>
                    <Eye size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Memuat pesanan...</p>}
        {!loading && filtered.length === 0 && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Tidak ada pesanan.</p>}
      </div>

      {selectedOrder && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "grid", placeItems: "center", zIndex: 70, padding: 16 }}>
          <div style={{ background: "#fff", width: "min(600px, 100%)", borderRadius: 16, padding: 24, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ font: "500 20px Georgia, serif", margin: 0 }}>Detail Pesanan {selectedOrder.orderNumber}</h3>
              <button type="button" aria-label="Tutup" onClick={() => setSelectedOrder(null)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: "grid", gap: 12, fontSize: 13, marginBottom: 20 }}>
              <p style={{ margin: 0 }}><strong>Pelanggan:</strong> {selectedOrder.customer} ({selectedOrder.phone})</p>
              <p style={{ margin: 0 }}><strong>Alamat:</strong> {selectedOrder.address}</p>
              <p style={{ margin: 0 }}><strong>Tanggal:</strong> {selectedOrder.date}</p>
            </div>

            <h4 style={{ margin: "0 0 10px", fontSize: 14 }}>Produk Dipesan:</h4>
            <div style={{ border: "1px solid var(--line)", borderRadius: 8, overflow: "hidden", marginBottom: 20 }}>
              {selectedOrder.items && selectedOrder.items.length > 0 ? (
                selectedOrder.items.map((it, idx) => (
                  <div key={idx} style={{ padding: "10px 14px", borderBottom: idx < selectedOrder.items!.length - 1 ? "1px solid var(--line)" : "none", display: "flex", justifyContent: "space-between" }}>
                    <span>{it.name} x{it.quantity}</span>
                    <strong>{formatPrice(it.price * it.quantity)}</strong>
                  </div>
                ))
              ) : (
                <p style={{ padding: 14, color: "var(--muted)", margin: 0 }}>Tidak ada rincian item.</p>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 16, fontWeight: "bold" }}>Total: {formatPrice(selectedOrder.total)}</span>
              <button type="button" className="button button-sm button-outline" onClick={() => setSelectedOrder(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
