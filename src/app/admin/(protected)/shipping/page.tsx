"use client";

import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin-client";

export default function AdminShippingPage() {
  const [list, setList] = useState<{
    id: string;
    orderId: string;
    customer: string;
    address: string;
    courier: string;
    trackingNumber: string;
    status: string;
  }[]>([]);
  const [resiInput, setResiInput] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      const { data, error } = await adminClient
        .from("shipments")
        .select("id, order_id, courier, tracking_number, status, created_at, orders(order_number, customers(full_name), shipping_address)")
        .order("created_at", { ascending: false });
      if (error || !data?.length) {
        setList([]);
        setLoading(false);
        return;
      }
      const rows = ((data ?? []) as unknown as Array<{
        id: string;
        order_id: string;
        courier: string | null;
        tracking_number: string | null;
        status: string | null;
        orders: { order_number: string | null; shipping_address: string | null; customers: { full_name: string | null } | { full_name: string | null }[] | null } | null;
      }>).map((row) => {
        const order = row.orders;
        const custArray = order?.customers;
        const customerName = Array.isArray(custArray) ? custArray[0]?.full_name : custArray?.full_name;
        return {
          id: row.id,
          orderId: order?.order_number ?? row.order_id,
          customer: customerName ?? "Guest",
          address: order?.shipping_address ?? "-",
          courier: row.courier ?? "-",
          trackingNumber: row.tracking_number ?? "Belum tersedia",
          status: row.status ?? "Pending",
        };
      });
      setList(rows);
      setLoading(false);
    }
    void load();
  }, []);

  const handleUpdate = async (orderId: string) => {
    const resi = resiInput[orderId];
    if (!resi) return;
    if (adminClient) {
      const { error } = await adminClient.from("shipments").update({ tracking_number: resi, status: "shipped" }).eq("order_id", orderId);
      if (error) {
        alert("Gagal memperbarui nomor resi.");
        return;
      }
    }
    setList(list.map((s) => (s.orderId === orderId ? { ...s, trackingNumber: resi, status: "Shipped" } : s)));
  };

  return (
    <div>
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid var(--line)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#faf7f6", textAlign: "left" }}>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Order ID</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Pelanggan & Alamat</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Kurir</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Nomor Resi</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Status</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr key={item.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600 }}>{item.orderId}</td>
                <td style={{ padding: "12px 16px" }}><strong>{item.customer}</strong><br /><span style={{ fontSize: 11, color: "var(--muted)" }}>{item.address}</span></td>
                <td style={{ padding: "12px 16px" }}>{item.courier}</td>
                <td style={{ padding: "12px 16px" }}>
                  {item.trackingNumber === "Belum tersedia" ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      <input placeholder="Masukkan resi" defaultValue={item.trackingNumber} onChange={(e) => setResiInput({ ...resiInput, [item.orderId]: e.target.value })} style={{ padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 12, width: 130 }} />
                      <button onClick={() => handleUpdate(item.orderId)} style={{ background: "var(--rose-dark)", color: "#fff", border: "none", padding: "6px 10px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>Simpan</button>
                    </div>
                  ) : (
                    item.trackingNumber
                  )}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ background: item.status === "Shipped" ? "#e8f5e9" : "#fdf3e3", color: item.status === "Shipped" ? "#2a7a2a" : "#a1752b", padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{item.status}</span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--muted)" }}><Truck size={14} /> Siap Kirim</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Memuat pengiriman...</p>}
        {!loading && list.length === 0 && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Tidak ada pengiriman siap diproses.</p>}
      </div>
    </div>
  );
}
