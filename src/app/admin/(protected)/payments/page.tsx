"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/catalog";
import { Check, Eye, X } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin-client";

type PaymentRow = {
  id: string;
  orderId: string;
  customer: string;
  method: string;
  amount: string;
  status: string;
  date: string;
  proofUrl: string | null;
};

export default function AdminPaymentsPage() {
  const [list, setList] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewProof, setPreviewProof] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      const { data, error } = await adminClient
        .from("payments")
        .select("id, order_id, amount, status, proof_url, created_at, orders(order_number, customers(full_name)), payment_methods(name)")
        .order("created_at", { ascending: false });
      if (error) {
        setError("Gagal memuat pembayaran.");
        setList([]);
        setLoading(false);
        return;
      }
      const rows: PaymentRow[] = ((data ?? []) as unknown as Array<{
        id: string;
        order_id: string;
        amount: number | null;
        status: string | null;
        proof_url: string | null;
        created_at: string;
        orders: { order_number: string | null; customers: { full_name: string | null } | { full_name: string | null }[] | null } | null;
        payment_methods: { name: string | null } | { name: string | null }[] | null;
      }>).map((row) => {
        const order = row.orders;
        const methodArr = row.payment_methods;
        const custArray = order?.customers;
        const customerName = Array.isArray(custArray) ? custArray[0]?.full_name : custArray?.full_name;
        const methodName = Array.isArray(methodArr) ? methodArr[0]?.name : methodArr?.name;
        return {
          id: row.id,
          orderId: order?.order_number ?? row.order_id,
          customer: customerName ?? "Guest",
          method: methodName ?? "Transfer Bank",
          amount: formatPrice(row.amount ?? 0),
          status: row.status ?? "pending",
          date: new Date(row.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
          proofUrl: row.proof_url,
        };
      });
      setList(rows);
      setLoading(false);
    }
    void load();
  }, []);

  const handleVerify = async (id: string, status: "verified" | "rejected") => {
    if (!adminClient) {
      setList(list.map((p) => (p.id === id ? { ...p, status } : p)));
      return;
    }
    const { error } = await adminClient.from("payments").update({ status }).eq("id", id);
    if (error) {
      alert("Gagal memperbarui status pembayaran.");
      return;
    }
    setList(list.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const getPublicProofUrl = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (base) return `${base}/storage/v1/object/public/payment-proofs/${path}`;
    return path;
  };

  return (
    <div>
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid var(--line)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#faf7f6", textAlign: "left" }}>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Order ID</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Pelanggan</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Metode</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Nominal</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Status</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Bukti</th>
              <th style={{ padding: "12px 16px", fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((item) => {
              const proofUrl = getPublicProofUrl(item.proofUrl);
              return (
                <tr key={item.id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600 }}>{item.orderId}</td>
                  <td style={{ padding: "12px 16px" }}>{item.customer}</td>
                  <td style={{ padding: "12px 16px" }}>{item.method}</td>
                  <td style={{ padding: "12px 16px" }}>{item.amount}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ background: item.status.toLowerCase() === "verified" ? "#e8f5e9" : item.status.toLowerCase() === "rejected" ? "#fde8e8" : "var(--rose-light)", color: item.status.toLowerCase() === "verified" ? "#2a7a2a" : item.status.toLowerCase() === "rejected" ? "#b4444a" : "var(--rose-dark)", padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    {proofUrl ? (
                      <button type="button" onClick={() => setPreviewProof(proofUrl)} style={{ display: "inline-flex", alignItems: "center", gap: 4, border: "1px solid var(--line)", background: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 11, cursor: "pointer" }}>
                        <Eye size={12} /> Lihat
                      </button>
                    ) : (
                      <span style={{ color: "var(--muted)", fontSize: 11 }}>Tidak ada</span>
                    )}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    {item.status.toLowerCase() === "pending" || item.status.toLowerCase() === "submitted" ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" onClick={() => handleVerify(item.id, "verified")} aria-label="Setujui" style={{ border: "none", background: "#2a7a2a", color: "#fff", padding: "4px 8px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}><Check size={12} /></button>
                        <button type="button" onClick={() => handleVerify(item.id, "rejected")} aria-label="Tolak" style={{ border: "none", background: "#b4444a", color: "#fff", padding: "4px 8px", borderRadius: 6, cursor: "pointer", fontSize: 11 }}><X size={12} /></button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>Selesai</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {loading && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Memuat pembayaran...</p>}
        {!loading && list.length === 0 && !error && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>Tidak ada verifikasi masuk.</p>}
        {error && <p style={{ textAlign: "center", padding: 24, color: "var(--muted)" }}>{error}</p>}
      </div>

      {previewProof && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "grid", placeItems: "center", zIndex: 70, padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 20, maxWidth: 520, width: "100%", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ font: "500 18px Georgia, serif", margin: 0 }}>Bukti Pembayaran</h3>
              <button type="button" aria-label="Tutup" onClick={() => setPreviewProof(null)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}>
                <X size={18} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewProof} alt="Bukti Transfer" style={{ width: "100%", maxHeight: 420, objectFit: "contain", borderRadius: 8, border: "1px solid var(--line)" }} />
          </div>
        </div>
      )}
    </div>
  );
}
