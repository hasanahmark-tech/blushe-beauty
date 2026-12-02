"use client";

import { useState } from "react";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <main>
      <section style={{ background: "linear-gradient(135deg, #fff2ef 0%, #f7deda 100%)", padding: "70px 0", borderBottom: "1px solid var(--line)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 720 }}>
          <span className="eyebrow">Get in touch</span>
          <h1 style={{ font: "400 42px Georgia, serif", margin: "12px 0 16px" }}>Contact Us</h1>
          <p style={{ color: "#6d5e5b", fontSize: 16, lineHeight: 1.8, margin: 0 }}>
            Punya pertanyaan atau butuh bantuan? Tim Blushé Beauty siap membantu kamu.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 48 }}>
          {/* Contact Info */}
          <div>
            <span className="eyebrow">Reach us</span>
            <h2 style={{ font: "400 30px Georgia, serif", margin: "8px 0 20px" }}>Informasi Kontak</h2>

            <div style={{ display: "grid", gap: 18 }}>
              <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 14, padding: 18, background: "#fff", borderRadius: 12, border: "1px solid var(--line)" }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--rose-light)", display: "grid", placeItems: "center" }}><Phone size={18} color="var(--rose-dark)" /></div>
                <div><strong style={{ fontSize: 14 }}>WhatsApp</strong><p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--muted)" }}>0812 3456 7890</p></div>
              </a>

              <a href="mailto:blushbeauty@gmail.com" style={{ display: "flex", alignItems: "center", gap: 14, padding: 18, background: "#fff", borderRadius: 12, border: "1px solid var(--line)" }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--rose-light)", display: "grid", placeItems: "center" }}><Mail size={18} color="var(--rose-dark)" /></div>
                <div><strong style={{ fontSize: 14 }}>Email</strong><p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--muted)" }}>blushbeauty@gmail.com</p></div>
              </a>

              <a href="https://instagram.com/blushbeauty" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 14, padding: 18, background: "#fff", borderRadius: 12, border: "1px solid var(--line)" }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--rose-light)", display: "grid", placeItems: "center" }}><Send size={18} color="var(--rose-dark)" /></div>
                <div><strong style={{ fontSize: 14 }}>Instagram</strong><p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--muted)" }}>@blushbeauty</p></div>
              </a>

              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 18, background: "#fff", borderRadius: 12, border: "1px solid var(--line)" }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--rose-light)", display: "grid", placeItems: "center" }}><MapPin size={18} color="var(--rose-dark)" /></div>
                <div><strong style={{ fontSize: 14 }}>Alamat</strong><p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--muted)" }}>Jakarta, Indonesia</p></div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <span className="eyebrow">Send message</span>
            <h2 style={{ font: "400 30px Georgia, serif", margin: "8px 0 20px" }}>Kirim Pesan</h2>

            <form onSubmit={handleSubmit} style={{ background: "#fff", padding: 28, borderRadius: 12, border: "1px solid var(--line)" }}>
              <div className="form-group">
                <label htmlFor="name">Nama Lengkap</label>
                <input id="name" required placeholder="Nama kamu" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" required placeholder="email@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label htmlFor="message">Pesan</label>
                <textarea id="message" required rows={4} placeholder="Tulis pesan kamu di sini..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>

              {sent && (
                <p style={{ color: "#2a7a2a", fontSize: 13, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 6 }}>
                  <Send size={14} /> Pesan berhasil dikirim!
                </p>
              )}

              <button type="submit" className="button" style={{ width: "100%" }}>
                Kirim Pesan <ArrowRight size={15} />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fff", borderTop: "1px solid var(--line)" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <h2 style={{ font: "400 28px Georgia, serif", margin: "0 0 12px" }}>Butuh bantuan cepat?</h2>
          <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>Chat langsung dengan tim kami melalui WhatsApp.</p>
          <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="button">
            <MessageCircle size={16} /> Chat WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
}
