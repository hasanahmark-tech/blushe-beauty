"use client";

import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, CreditCard, Package, AlertCircle, Clock, CheckCircle2, Truck } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { adminClient } from "@/lib/supabase/admin-client";

type OrderRow = {
  id: string;
  order_number: string | null;
  total: number | null;
  status: string | null;
  payment_status: string | null;
  created_at: string | null;
  customers: { full_name: string | null; phone: string | null } | null;
  order_items: { quantity: number; products: { name: string } | null }[] | null;
  shipments: { status: string | null; tracking_number: string | null; courier: string | null } | null;
};

type PaymentRow = {
  id: string;
  status: string | null;
  amount: number | null;
  created_at: string | null;
};

function first<T>(val: T | T[] | null | undefined): T | null {
  if (Array.isArray(val)) return val[0] ?? null;
  return val ?? null;
}

export default function AdminReportsPage() {
  const [stats, setStats] = useState<{
    totalSales: number;
    completedOrders: number;
    avgOrder: number;
    totalCustomers: number;
  }>({ totalSales: 0, completedOrders: 0, avgOrder: 0, totalCustomers: 0 });
  const [monthly, setMonthly] = useState<{ label: string; value: number }[]>([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState<{ label: string; value: number; color: string }[]>([]);
  const [topProducts, setTopProducts] = useState<{ name: string; qty: number }[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      try {
        const [ordersRes, paymentsRes] = await Promise.all([
          adminClient.from("orders").select("id, order_number, total, status, payment_status, created_at, customers(full_name, phone), order_items(quantity, products(name)), shipments(status, tracking_number, courier)").order("created_at", { ascending: false }),
          adminClient.from("payments").select("id, status, amount, created_at"),
          adminClient.from("customers").select("id"),
        ]);

        if (cancelled) return;
        if (ordersRes.error) throw ordersRes.error;
        if (paymentsRes.error) throw paymentsRes.error;

        const orders = (ordersRes.data ?? []) as unknown as OrderRow[];
        const payments = (paymentsRes.data ?? []) as unknown as PaymentRow[];

        // Stats
        const verifiedOrders = orders.filter((o) => o.payment_status === "verified" || o.status === "delivered" || o.status === "shipped");
        const totalSales = verifiedOrders.reduce((acc, o) => acc + (o.total ?? 0), 0);
        const completedOrders = verifiedOrders.length;
        const avgOrder = completedOrders > 0 ? totalSales / completedOrders : 0;

        setStats({ totalSales, completedOrders, avgOrder, totalCustomers: orders.length });

        // Monthly sales (last 6 months)
        const now = new Date();
        const months = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          months.push({ label: d.toLocaleDateString("id-ID", { month: "short" }), value: 0, _date: d });
        }
        for (const o of orders) {
          if (!o.created_at) continue;
          const d = new Date(o.created_at);
          if (o.payment_status !== "verified" && o.status !== "delivered" && o.status !== "shipped") continue;
          for (const m of months) {
            if (d.getFullYear() === m._date.getFullYear() && d.getMonth() === m._date.getMonth()) {
              m.value += o.total ?? 0;
              break;
            }
          }
        }
        setMonthly(months.map(({ label, value }) => ({ label, value })));

        // Payment breakdown
        const pending = payments.filter((p) => p.status === "pending" || p.status === "submitted").length;
        const verified = payments.filter((p) => p.status === "verified").length;
        const rejected = payments.filter((p) => p.status === "rejected").length;
        setPaymentBreakdown([
          { label: "Menunggu", value: pending, color: "var(--rose-dark)" },
          { label: "Terverifikasi", value: verified, color: "#2a7a2a" },
          { label: "Ditolak", value: rejected, color: "#b4444a" },
        ]);

        // Top products by quantity
        const productQty: Record<string, { name: string; qty: number }> = {};
        for (const o of orders) {
          const items = o.order_items ?? [];
          for (const it of items) {
            const name = first(it.products)?.name ?? "Produk";
            if (!productQty[name]) productQty[name] = { name, qty: 0 };
            productQty[name].qty += it.quantity;
          }
        }
        setTopProducts(Object.values(productQty).sort((a, b) => b.qty - a.qty).slice(0, 5));

        // Recent orders (last 5)
        setRecentOrders(orders.slice(0, 5));
      } catch {
        // silent, keep defaults
      } finally {
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 24, textAlign: "center", color: "var(--muted)" }}>Memuat laporan...</div>
    );
  }

  const maxMonthly = Math.max(...monthly.map((m) => m.value), 1);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Stats cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16 }}>
        <div style={{ background: "#fff", padding: 20, border: "1px solid var(--line)", borderRadius: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Total Penjualan</p>
          <strong style={{ display: "block", marginTop: 8, fontSize: 22 }}>{formatPrice(stats.totalSales)}</strong>
        </div>
        <div style={{ background: "#fff", padding: 20, border: "1px solid var(--line)", borderRadius: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Pesanan Selesai</p>
          <strong style={{ display: "block", marginTop: 8, fontSize: 22 }}>{stats.completedOrders}</strong>
        </div>
        <div style={{ background: "#fff", padding: 20, border: "1px solid var(--line)", borderRadius: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Rata-rata Pesanan</p>
          <strong style={{ display: "block", marginTop: 8, fontSize: 22 }}>{formatPrice(Math.round(stats.avgOrder))}</strong>
        </div>
        <div style={{ background: "#fff", padding: 20, border: "1px solid var(--line)", borderRadius: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Total Pelanggan</p>
          <strong style={{ display: "block", marginTop: 8, fontSize: 22 }}>{stats.totalCustomers}</strong>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
        {/* Monthly chart */}
        <section style={{ background: "#fff", padding: 24, border: "1px solid var(--line)", borderRadius: 12 }}>
          <h2 style={{ font: "500 18px Georgia, serif", margin: "0 0 16px", display: "flex", gap: 8, alignItems: "center" }}>
            <BarChart3 size={17} /> Penjualan per Bulan (6 Bulan Terakhir)
          </h2>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 180, paddingBottom: 12, borderBottom: "1px solid var(--line)" }}>
            {monthly.map((m) => {
              const h = (m.value / maxMonthly) * 100;
              return (
                <div key={m.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1 }}>
                  <div style={{ width: "60%", height: `${h}%`, background: "var(--rose)", borderRadius: "6px 6px 0 0" }} />
                  <span style={{ fontSize: 11, color: "var(--muted)" }}>{m.label}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
            <span>Rendah</span>
            <span>{formatPrice(maxMonthly)}</span>
          </div>
        </section>

        {/* Payment breakdown */}
        <section style={{ background: "#fff", padding: 24, border: "1px solid var(--line)", borderRadius: 12 }}>
          <h2 style={{ font: "500 18px Georgia, serif", margin: "0 0 16px", display: "flex", gap: 8, alignItems: "center" }}>
            <CreditCard size={17} /> Status Pembayaran
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {paymentBreakdown.map((p) => (
              <div key={p.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13 }}>{p.label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: p.color }}>{p.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Top products */}
      <section style={{ background: "#fff", padding: 24, border: "1px solid var(--line)", borderRadius: 12 }}>
        <h2 style={{ font: "500 18px Georgia, serif", margin: "0 0 16px", display: "flex", gap: 8, alignItems: "center" }}>
          <Package size={17} /> Produk Terlaris
        </h2>
        {topProducts.length > 0 ? (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#faf7f6", textAlign: "left" }}>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Produk</th>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Terjual</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={i} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "10px 14px" }}>{p.name}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{p.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: "var(--muted)", textAlign: "center", padding: 20 }}>Belum ada data penjualan produk.</p>
        )}
      </section>

      {/* Recent orders */}
      <section style={{ background: "#fff", padding: 24, border: "1px solid var(--line)", borderRadius: 12 }}>
        <h2 style={{ font: "500 18px Georgia, serif", margin: "0 0 16px", display: "flex", gap: 8, alignItems: "center" }}>
          <Clock size={17} /> Pesanan Terbaru
        </h2>
        {recentOrders.length > 0 ? (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#faf7f6", textAlign: "left" }}>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Order</th>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Pelanggan</th>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Total</th>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Status</th>
                <th style={{ padding: "10px 14px", fontWeight: 600 }}>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => {
                const cust = first(o.customers);
                const shipment = o.shipments;
                const statusIcon = o.payment_status === "verified" ? (
                  <CheckCircle2 size={13} color="#2a7a2a" />
                ) : o.status === "shipped" ? (
                  <Truck size={13} color="#a1752b" />
                ) : (
                  <AlertCircle size={13} color="var(--rose-dark)" />
                );
                return (
                  <tr key={o.order_number} style={{ borderTop: "1px solid var(--line)" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 600 }}>{o.order_number}</td>
                    <td style={{ padding: "10px 14px" }}>{cust?.full_name ?? "Guest"}</td>
                    <td style={{ padding: "10px 14px" }}>{formatPrice(o.total ?? 0)}</td>
                    <td style={{ padding: "10px 14px" }}>{statusIcon} {o.status ?? "-"}</td>
                    <td style={{ padding: "10px 14px", fontSize: 11, color: "var(--muted)" }}>
                      {o.created_at ? new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : "-"}
                      {shipment?.tracking_number && <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>Resi: {shipment.tracking_number}</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p style={{ color: "var(--muted)", textAlign: "center", padding: 20 }}>Belum ada pesanan.</p>
        )}
      </section>
    </div>
  );
}


