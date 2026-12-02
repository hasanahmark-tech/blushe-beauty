"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, Sparkles } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Login gagal. Periksa kembali email dan kata sandi.");
      } else {
        router.push("/admin/dashboard");
      }
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(135deg, #fff2ef 0%, #faecea 45%, #f4dedb 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#ffffff",
          padding: "40px 32px",
          borderRadius: "20px",
          border: "1px solid #ebdcd8",
          boxShadow: "0 20px 45px rgba(184, 91, 104, 0.12)",
          boxSizing: "border-box",
        }}
      >
        {/* Brand header */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              marginBottom: "8px",
            }}
          >
            <Sparkles size={22} color="#b85b68" />
            <h1
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "28px",
                fontWeight: "700",
                color: "#2d2424",
                margin: 0,
                letterSpacing: ".02em",
              }}
            >
              Blushé{" "}
              <span style={{ color: "#d47a86", fontStyle: "italic", fontWeight: "400" }}>
                Beauty
              </span>
            </h1>
          </div>
          <p style={{ color: "#796d6b", fontSize: "14px", margin: 0 }}>
            Masuk ke admin panel
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Email input */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label
              htmlFor="email"
              style={{
                fontSize: "12px",
                fontWeight: "700",
                color: "#554846",
                textTransform: "uppercase",
                letterSpacing: ".08em",
              }}
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              placeholder="admin@blushebeauty.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                height: "48px",
                padding: "0 16px",
                borderRadius: "12px",
                border: "1px solid #ebdcd8",
                background: "#ffffff",
                fontSize: "14px",
                color: "#2d2424",
                boxSizing: "border-box",
                outline: "none",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#d47a86";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212, 122, 134, 0.15)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#ebdcd8";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Password input */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label
              htmlFor="password"
              style={{
                fontSize: "12px",
                fontWeight: "700",
                color: "#554846",
                textTransform: "uppercase",
                letterSpacing: ".08em",
              }}
            >
              Kata Sandi
            </label>
            <div style={{ position: "relative", width: "100%" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: "100%",
                  height: "48px",
                  padding: "0 48px 0 16px",
                  borderRadius: "12px",
                  border: "1px solid #ebdcd8",
                  background: "#ffffff",
                  fontSize: "14px",
                  color: "#2d2424",
                  boxSizing: "border-box",
                  outline: "none",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#d47a86";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212, 122, 134, 0.15)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#ebdcd8";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  color: "#796d6b",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "6px",
                  borderRadius: "8px",
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              style={{
                color: "#b4444a",
                fontSize: "13px",
                background: "#fde8e8",
                padding: "10px 14px",
                borderRadius: "10px",
                border: "1px solid #f9d6d6",
              }}
            >
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              height: "48px",
              background: "#b85b68",
              color: "#ffffff",
              border: "1px solid #b85b68",
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: "600",
              letterSpacing: ".04em",
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: "0 6px 18px rgba(184, 91, 104, 0.28)",
              transition: "background 0.2s, transform 0.2s, box-shadow 0.2s",
              opacity: loading ? 0.75 : 1,
              marginTop: "4px",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = "#9d4855";
                e.currentTarget.style.transform = "translateY(-1px)";
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.currentTarget.style.background = "#b85b68";
                e.currentTarget.style.transform = "none";
              }
            }}
          >
            <LogIn size={18} color="#ffffff" />
            <span>{loading ? "Memproses..." : "Masuk"}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
