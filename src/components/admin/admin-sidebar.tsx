"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  X,
} from "lucide-react";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produk", icon: Package },
  { href: "/admin/categories", label: "Kategori", icon: FolderTree },
  { href: "/admin/orders", label: "Pesanan", icon: ShoppingCart },
  { href: "/admin/payments", label: "Pembayaran", icon: CreditCard },
  { href: "/admin/shipping", label: "Pengiriman", icon: Truck },
  { href: "/admin/customers", label: "Pelanggan", icon: Users },
  { href: "/admin/reports", label: "Laporan", icon: BarChart3 },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings },
];

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  isDesktop: boolean;
}

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  isDesktop,
}: AdminSidebarProps) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const effectiveCollapsed = isDesktop ? collapsed : false;
  const sidebarWidth = isDesktop ? (effectiveCollapsed ? 80 : 250) : 280;

  return (
    <aside
      style={{
        background: "#241a1a",
        color: "#f7e8e5",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: sidebarWidth,
        boxSizing: "border-box",
        borderRight: isDesktop ? "1px solid rgba(255, 255, 255, 0.08)" : undefined,
        zIndex: isDesktop ? 30 : 48,
        position: isDesktop ? "sticky" : "fixed",
        top: isDesktop ? 0 : undefined,
        left: isDesktop ? 0 : mobileOpen ? 0 : -sidebarWidth,
        transition: "width 0.2s ease, left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        padding: isDesktop ? (effectiveCollapsed ? "20px 8px" : "28px 16px 24px") : "0",
        overflowY: isDesktop ? "auto" : "hidden",
        overflowX: "hidden",
      }}
    >
      {/* Mobile header + close X (only when drawer open) */}
      {!isDesktop && mobileOpen && (
        <div
          style={{
            position: "sticky",
            top: 0,
            left: 0,
            width: "100%",
            height: "56px",
            background: "rgba(0,0,0,0.35)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            zIndex: 50,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "18px",
              fontWeight: "700",
              color: "#fff",
            }}
          >
            Blushé <span style={{ color: "#d47a86", fontStyle: "italic", fontWeight: "400" }}>Beauty</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "8px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              background: "rgba(255, 255, 255, 0.08)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Brand (desktop only, or mobile when not collapsed) */}
      {(!effectiveCollapsed || isDesktop) && !mobileOpen && (
        <div
          style={{
            padding: "22px 16px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            marginBottom: "18px",
          }}
        >
          <div
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "20px",
              fontWeight: "700",
              color: "#ffffff",
              letterSpacing: ".02em",
            }}
          >
            Blushé{" "}
            <span style={{ color: "#d47a86", fontStyle: "italic", fontWeight: "normal" }}>
              Beauty
            </span>
          </div>
          <div
            style={{
              fontSize: "10.5px",
              color: "#bbaea9",
              letterSpacing: ".14em",
              textTransform: "uppercase",
              fontWeight: "600",
              marginTop: "4px",
            }}
          >
            Admin Panel
          </div>
        </div>
      )}

      {/* Desktop collapse / expand toggle */}
      {mounted && isDesktop && !effectiveCollapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          suppressHydrationWarning={true}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            padding: "8px",
            borderRadius: "10px",
            border: "none",
            background: "rgba(255, 255, 255, 0.05)",
            color: "#d8c9c4",
            fontSize: "11px",
            fontWeight: "600",
            cursor: "pointer",
            marginBottom: "14px",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.12)";
            e.currentTarget.style.color = "#fff";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.05)";
            e.currentTarget.style.color = "#d8c9c4";
          }}
        >
          <ChevronLeft size={14} />
          Sederhanakan
        </button>
      )}
      {isDesktop && effectiveCollapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            padding: "8px",
            borderRadius: "10px",
            border: "none",
            background: "rgba(255, 255, 255, 0.05)",
            color: "#d8c9c4",
            fontSize: "11px",
            fontWeight: "600",
            cursor: "pointer",
            marginBottom: "14px",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.12)";
            e.currentTarget.style.color = "#fff";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.05)";
            e.currentTarget.style.color = "#d8c9c4";
          }}
        >
          <ChevronRight size={14} />
          Tampilkan menu
        </button>
      )}

      {/* Nav links */}
      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          flex: 1,
          overflowY: "auto",
        }}
      >
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={() => {
                if (!isDesktop) setMobileOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: effectiveCollapsed ? 0 : 12,
                padding: effectiveCollapsed ? "12px 10px" : "10px 14px",
                borderRadius: "10px",
                fontSize: 13,
                fontWeight: active ? "600" : "400",
                background: active ? "#b85b68" : "transparent",
                color: active ? "#ffffff" : "#d8c9c4",
                textDecoration: "none",
                transition: "all 0.18s ease",
                justifyContent: effectiveCollapsed ? "center" : "flex-start",
              }}
              onMouseEnter={(e) => {
                if (!active && !effectiveCollapsed) {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
                  e.currentTarget.style.color = "#ffffff";
                }
              }}
              onMouseLeave={(e) => {
                if (!active && !effectiveCollapsed) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#d8c9c4";
                }
              }}
            >
              <Icon
                size={16}
                style={{
                  color: active ? "#ffffff" : "#d47a86",
                  flexShrink: 0,
                }}
              />
              {!effectiveCollapsed && (
                <span
                  style={{
                    whiteSpace: "nowrap",
                    opacity: 1,
                    transition: "opacity 0.15s",
                  }}
                >
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      {isDesktop && !effectiveCollapsed && (
        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "11px 14px",
            borderRadius: "10px",
            border: "1px solid rgba(212, 122, 134, 0.3)",
            background: "rgba(184, 91, 104, 0.12)",
            color: "#f5d4dc",
            fontSize: "13px",
            fontWeight: "500",
            cursor: "pointer",
            marginTop: "auto",
            width: "100%",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#b85b68";
            e.currentTarget.style.color = "#ffffff";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(184, 91, 104, 0.12)";
            e.currentTarget.style.color = "#f5d4dc";
          }}
        >
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      )}
      {isDesktop && effectiveCollapsed && (
        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0,
            padding: "12px",
            borderRadius: "10px",
            border: "none",
            background: "transparent",
            color: "#f5d4dc",
            fontSize: "13px",
            fontWeight: "500",
            cursor: "pointer",
            marginTop: "auto",
            width: "100%",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.08)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
          title="Keluar"
        >
          <LogOut size={16} style={{ color: "#f5d4dc" }} />
        </button>
      )}
    </aside>
  );
}
