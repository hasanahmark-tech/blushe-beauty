"use client";

import { useEffect, useState } from "react";
import {
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
} from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { adminClient } from "@/lib/supabase/admin-client";

import { LucideIcon, } from "lucide-react";

type StatItem = {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  bg: string;
};

type Activity = {
  id: string;
  text: string;
  time: string;
  type: "verified" | "processing" | "warning";
};

type MonthlySale = { label: string; value: number };

export default function DashboardPage() {
  const [stats, setStats] = useState<StatItem[]>([
    { label: "Total Produk", value: "0", icon: Package, color: "#d47a86", bg: "#fdeef0" },
    { label: "Total Transaksi", value: "0", icon: ShoppingCart, color: "#b85b68", bg: "#f9e9eb" },
    { label: "Total Pelanggan", value: "0", icon: Users, color: "#c97f6c", bg: "#fbecf0" },
    { label: "Total Omset", value: "Rp0", icon: TrendingUp, color: "#9e5b7a", bg: "#f7ecee" },
  ]);
  const [monthlySales, setMonthlySales] = useState<MonthlySale[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!adminClient) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [productsRes, ordersRes, customersRes] = await Promise.all([
        adminClient.from("products").select("id, name, stock"),
        adminClient
          .from("orders")
          .select("id, order_number, total, status, payment_status, created_at, customers(full_name), order_items(quantity, products(name))")
          .order("created_at", { ascending: false }),
        adminClient.from("customers").select("id"),
      ]);

      const productCount = productsRes.data?.length ?? 0;
      const customerCount = customersRes.data?.length ?? 0;
      const orders = (ordersRes.data ?? []) as Array<{
        id: string;
        order_number: string | null;
        total: number | null;
        status: string | null;
        payment_status: string | null;
        created_at: string | null;
        customers: { full_name: string | null } | { full_name: string | null }[] | null;
        order_items: { quantity: number; products: { name: string } | { name: string }[] | null }[] | null;
      }>;
      const orderCount = orders.length;

      const verifiedOrders = orders.filter(
        (o) => o.payment_status === "verified" || o.status === "delivered" || o.status === "shipped"
      );
      const totalRevenue = verifiedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

      setStats([
        { label: "Total Produk", value: String(productCount), icon: Package, color: "#d47a86", bg: "#fdeef0" },
        { label: "Total Transaksi", value: String(orderCount), icon: ShoppingCart, color: "#b85b68", bg: "#f9e9eb" },
        { label: "Total Pelanggan", value: String(customerCount), icon: Users, color: "#c97f6c", bg: "#fbecf0" },
        { label: "Total Omset", value: formatPrice(totalRevenue), icon: TrendingUp, color: "#9e5b7a", bg: "#f7ecee" },
      ]);

      // Monthly sales
      const now = new Date();
      const months: { label: string; value: number; _date: Date }[] = [];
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
            m.value += Number(o.total) || 0;
            break;
          }
        }
      }
      setMonthlySales(months.map(({ label, value }) => ({ label, value })));

      // Activities
      const acts: Activity[] = [];
      for (const o of orders.slice(0, 4)) {
        const num = o.order_number ?? "Pesanan";
        if (o.payment_status === "verified") {
          acts.push({ id: `v-${o.id}`, text: `Pembayaran ${num} terverifikasi`, time: "Baru saja", type: "verified" });
        } else if (o.status === "shipped") {
          acts.push({ id: `s-${o.id}`, text: `Pesanan ${num} telah dikirim kurir`, time: "Hari ini", type: "processing" });
        } else {
          acts.push({ id: `p-${o.id}`, text: `Pesanan baru ${num} menunggu proses`, time: "Hari ini", type: "processing" });
        }
      }
      const lowStock = (productsRes.data ?? []).filter((p: any) => (p.stock ?? 0) <= 5 && (p.stock ?? 0) > 0);
      if (lowStock.length > 0) {
        acts.unshift({
          id: "low-stock",
          text: `Stok "${lowStock[0].name}" menipis (${lowStock[0].stock} pcs tersisa)`,
          time: "Perhatian",
          type: "warning",
        });
      }
      setActivities(acts);
    } catch {
      // keep fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const maxVal = Math.max(...monthlySales.map((m) => m.value), 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontFamily: "Georgia, serif", fontSize: "22px", fontWeight: "500", color: "#2d2424" }}>Ringkasan Toko</h1>
          <p style={{ margin: 0, color: "#796d6b", fontSize: "13px" }}>Pantau kinerja penjualan dan aktivitas toko secara real-time.</p>
        </div>
        <button type="button" onClick={loadData} disabled={loading} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "10px 18px", border: "1px solid #ebdcd8", borderRadius: "10px", background: "#ffffff", fontSize: "13px", fontWeight: "600", color: "#554846", cursor: loading ? "not-allowed" : "pointer" }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
        {stats.map((s) => {
          const Icon = s.icon as React.ComponentType<{ size?: number; color?: string }>;
          return (
            <div key={s.label} style={{ background: "#ffffff", border: "1px solid #ebdcd8", borderRadius: "16px", padding: "18px 20px", display: "flex", alignItems: "center", gap: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
              <div style={{ width: "46px", height: "46px", borderRadius: "12px", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={20} color={s.color} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: "11px", color: "#796d6b", textTransform: "uppercase", letterSpacing: ".06em", fontWeight: "600" }}>{s.label}</p>
                <strong style={{ display: "block", marginTop: "4px", fontFamily: "Georgia, serif", fontSize: "20px", color: "#2d2424" }}>{s.value}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Activities */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px"}}>
        <div style={{ background: "#ffffff", border: "1px solid #ebdcd8", borderRadius: "16px", overflow: "hidden", padding: "22px"}}>
          <h3 style={{ margin: "0 0 16px", fontFamily: "Georgia, serif", fontSize: "17px", fontWeight: "500" }}>Penjualan (6 Bulan)</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", height: "160px", paddingBottom: "10px" }}>
            {monthlySales.map((m) => {
              const h = (m.value / maxVal) * 100;
              return (
                <div key={m.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flex: 1 }}>
                  <div style={{ width: "60%", height: `${h}%`, background: "#d47a86", borderRadius: "6px 6px 0 0" }} />
                  <span style={{ fontSize: "11px", color: "#796d6b" }}>{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ background: "#ffffff", border: "1px solid #ebdcd8", borderRadius: "16px", overflow: "hidden", padding: "22px"}}>
          <h3 style={{ margin: "0 0 16px", fontFamily: "Georgia, serif", fontSize: "17px", fontWeight: "500" }}>Aktivitas Toko</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px"}}>
            {activities.length > 0 ? activities.map((a) => (
              <div key={a.id} style={{ display: "flex", alignItems: "flex-start", gap: "10px", paddingBottom: "10px", borderBottom: "1px solid #f4e8e5", fontSize: "13px" }}>
                {a.type === "verified" ? <CheckCircle2 size={16} color="#2a7a2a" style={{ flexShrink: 0 }} /> : a.type === "warning" ? <AlertCircle size={16} color="#b85b68" style={{ flexShrink: 0 }} /> : <Clock size={16} color="#a1752b" style={{ flexShrink: 0 }} />}
                <div style={{ color: "#2d2424" }}>{a.text}</div>
              </div>
            )) : <p style={{ color: "#796d6b", fontSize: "13px" }}>Belum ada aktivitas baru.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
