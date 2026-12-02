"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageCircle, Package } from "lucide-react";
import { formatPrice } from "@/lib/catalog";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") || "BB00000000";
  const total = Number(searchParams.get("total") || 0);

  useEffect(() => {
    try { localStorage.removeItem("blushe_cart"); } catch { /* ignore */ }
  }, []);

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 640, textAlign: "center" }}>
        <div style={{ display: "grid", placeItems: "center", marginBottom: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: "50%", background: "var(--rose-light)", display: "grid", placeItems: "center" }}>
            <CheckCircle2 size={52} color="var(--rose-dark)" strokeWidth={1.5} />
          </div>
        </div>

        <h1 style={{ font: "400 36px Georgia, serif", margin: "0 0 10px" }}>Pesanan Berhasil!</h1>
        <p style={{ color: "var(--muted)", fontSize: 15, marginBottom: 28 }}>
          Terima kasih telah berbelanja di Blushé Beauty. Kami sudah menerima pesananmu dan akan segera memverifikasi pembayaranmu.
        </p>

        <div style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)", textAlign: "left", marginBottom: 26 }}>
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span style={{ color: "var(--muted)" }}>Nomor Pesanan</span>
              <strong>{orderNumber}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span style={{ color: "var(--muted)" }}>Total Pembayaran</span>
              <strong style={{ color: "var(--rose-dark)" }}>{formatPrice(total)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span style={{ color: "var(--muted)" }}>Status Pembayaran</span>
              <span style={{ background: "var(--rose-light)", color: "var(--rose-dark)", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 600 }}>Menunggu Verifikasi</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span style={{ color: "var(--muted)" }}>Status Pesanan</span>
              <span style={{ background: "#fdf3e3", color: "#a1752b", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 600 }}>Menunggu Pembayaran</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="button">
            Kembali ke Beranda <ArrowRight size={15} />
          </Link>
          <a
            href={`https://wa.me/6281234567890?text=${encodeURIComponent(`Halo, saya ingin menanyakan pesanan ${orderNumber}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-outline"
          >
            <MessageCircle size={15} /> Hubungi via WhatsApp
          </a>
        </div>

        <p style={{ marginTop: 26, fontSize: 13, color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Package size={15} /> Lacak pesananmu kapan saja di halaman Tracking.
        </p>
        <Link href="/tracking" style={{ fontSize: 13, color: "var(--rose-dark)", fontWeight: 600, display: "inline-block", marginTop: 6 }}>
          Buka halaman tracking
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "40px 0" }}>Memproses...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
