"use client";

import { useState } from "react";
import { MessageCircle, PackageSearch, Truck } from "lucide-react";

export default function TrackingPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [result, setResult] = useState<null | {
    orderNumber: string;
    items: { name: string; quantity: number }[];
    total: number;
    paymentStatus: string;
    orderStatus: string;
    courier: string;
    trackingNumber: string;
  }>(null);
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!orderNumber.trim() || !whatsapp.trim()) {
      setError("Nomor pesanan dan nomor WhatsApp wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, whatsapp }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.message || "Pesanan tidak ditemukan.");
        return;
      }
      setResult(data.result);
    } catch {
      setError("Gagal menghubungi server pelacakan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 700 }}>
        <div className="section-heading">
          <span className="eyebrow">Order status</span>
          <h2>Lacak Pesananmu</h2>
          <p>Masukkan nomor pesanan dan nomor WhatsApp yang kamu gunakan saat checkout.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ background: "#fff", padding: 28, borderRadius: 12, border: "1px solid var(--line)", marginBottom: 24 }}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="orderNumber">Nomor Pesanan *</label>
              <input id="orderNumber" placeholder="BB12345678" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="wa">Nomor WhatsApp *</label>
              <input id="wa" placeholder="08xxxxxxxxxx" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
            </div>
          </div>
          {error && <p style={{ color: "#b4444a", fontSize: 13, margin: "0 0 12px" }}>{error}</p>}
          <button type="submit" className="button" style={{ width: "100%" }} disabled={loading}>
            <PackageSearch size={15} /> {loading ? "Mencari..." : "Lacak Pesanan"}
          </button>
        </form>

        {result && (
          <div style={{ background: "#fff", padding: 28, borderRadius: 12, border: "1px solid var(--line)" }}>
            <h3 style={{ font: "500 20px Georgia, serif", margin: "0 0 18px" }}>Detail Pesanan</h3>

            <div style={{ display: "grid", gap: 12, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Nomor Pesanan</span>
                <strong>{result.orderNumber}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Total Pembayaran</span>
                <strong style={{ color: "var(--rose-dark)" }}>Rp55.000</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Status Pembayaran</span>
                <span style={{ background: "var(--rose-light)", color: "var(--rose-dark)", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{result.paymentStatus}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Status Pesanan</span>
                <span style={{ background: "#fdf3e3", color: "#a1752b", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{result.orderStatus}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Ekspedisi</span>
                <strong style={{ display: "flex", alignItems: "center", gap: 6 }}><Truck size={14} /> {result.courier}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Nomor Resi</span>
                <strong>{result.trackingNumber}</strong>
              </div>
            </div>

            <div style={{ borderTop: "1px dashed var(--line)", paddingTop: 16, marginBottom: 20 }}>
              <h4 style={{ margin: "0 0 10px", fontSize: 14 }}>Produk Dipesan</h4>
              {result.items.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#554846", padding: "4px 0" }}>
                  <span>{item.name}</span>
                  <span>x{item.quantity}</span>
                </div>
              ))}
            </div>

            <a
              href={`https://wa.me/6281234567890?text=${encodeURIComponent(`Halo, saya ingin menanyakan pesanan ${result.orderNumber}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
              style={{ width: "100%" }}
            >
              <MessageCircle size={15} /> Tanya Status via WhatsApp
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
