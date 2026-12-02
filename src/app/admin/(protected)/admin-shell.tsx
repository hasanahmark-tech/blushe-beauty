"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/admin-sidebar";
import { Menu, X } from "lucide-react";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setIsDesktop(window.innerWidth >= 769), 0);
    const onResize = () => setIsDesktop(window.innerWidth >= 769);
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const sidebarWidth = isDesktop ? (collapsed ? 80 : 250) : 0;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#faf7f6",
        display: isDesktop ? "grid" : "block",
        gridTemplateColumns: isDesktop ? `${sidebarWidth}px 1fr` : "none",
        position: "relative",
      }}
    >
      {/* Mobile Header (Fixed) */}
      {!isDesktop && (
        <header
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: "60px",
            background: "#241a1a",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            zIndex: 40,
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          }}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              background: "rgba(255, 255, 255, 0.05)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div
            style={{
              marginLeft: "14px",
              fontFamily: "Georgia, serif",
              fontSize: "18px",
              fontWeight: "700",
              color: "#fff",
            }}
          >
            Blushé <span style={{ color: "#d47a86", fontStyle: "italic", fontWeight: "400" }}>Beauty</span>
          </div>
        </header>
      )}

      {/* Overlay for mobile sidebar */}
      {!isDesktop && mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(2px)",
            zIndex: 45,
          }}
        />
      )}

      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        isDesktop={isDesktop}
      />

      <main
        style={{
          padding: isDesktop ? "32px 36px 48px" : "84px 16px 48px",
          minHeight: "100vh",
          boxSizing: "border-box",
          maxWidth: "100%",
          overflowX: "hidden", // Prevent horizontal scroll
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
