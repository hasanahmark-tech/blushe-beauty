import Link from "next/link";
import { ArrowRight, Check, Leaf, PackageCheck, Sparkles, Target } from "lucide-react";

export default function AboutPage() {
  return (
    <main>
      <section style={{ background: "linear-gradient(135deg, #fff2ef 0%, #f7deda 100%)", padding: "70px 0", borderBottom: "1px solid var(--line)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 760 }}>
          <span className="eyebrow">Our story</span>
          <h1 style={{ font: "400 42px Georgia, serif", margin: "12px 0 16px" }}>About Blushé Beauty</h1>
          <p style={{ color: "#6d5e5b", fontSize: 16, lineHeight: 1.8, margin: 0 }}>
            Blushé Beauty adalah toko makeup online yang menyediakan berbagai produk kecantikan berkualitas dengan harga terjangkau.
            Kami percaya bahwa setiap orang berhak merasa cantik dan percaya diri.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 48 }}>
          <div>
            <span className="eyebrow">Profil Toko</span>
            <h2 style={{ font: "400 30px Georgia, serif", margin: "8px 0 16px" }}>Kami untuk Kamu</h2>
            <p style={{ color: "#665856", fontSize: 14, lineHeight: 1.9, marginBottom: 16 }}>
              Blushé Beauty berdiri sebagai platform belanja makeup yang mengutamakan kualitas produk, harga bersaing, dan pengalaman belanja yang aman.
              Setiap produk yang kami curate sudah melewati pemeriksaan sehingga pelanggan tidak perlu ragu saat memilih.
            </p>
            <p style={{ color: "#665856", fontSize: 14, lineHeight: 1.9, margin: 0 }}>
              Nama Blushé dipilih karena representatif: lembut, cerah, dan sesuai dengan dunia kecantikan.
            </p>
          </div>

          <div style={{ display: "grid", gap: 20 }}>
            <div style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <Target size={20} color="var(--rose-dark)" />
                <h3 style={{ font: "500 20px Georgia, serif", margin: 0 }}>Visi</h3>
              </div>
              <p style={{ color: "#665856", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
                Menjadi toko makeup online pilihan yang membuat setiap pelanggan merasa cantik dan percaya diri.
              </p>
            </div>
            <div style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <Sparkles size={20} color="var(--rose-dark)" />
                <h3 style={{ font: "500 20px Georgia, serif", margin: 0 }}>Misi</h3>
              </div>
              <ul style={{ color: "#665856", fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
                <li>Menyediakan produk makeup original berkualitas dengan harga adil.</li>
                <li>Memberikan pengalaman belanja yang aman, nyaman, dan transparan.</li>
                <li>Menjaga komunikasi yang baik sebelum dan sesudah pembelian.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fff", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Why us</span>
            <h2>Keunggulan Blushé Beauty</h2>
            <p>Alasan kenapa pelanggan memilih kami</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
            {[
              { icon: <Check size={20} color="var(--rose-dark)" />, title: "Produk Original", desc: "Semua produk dijamin 100% original." },
              { icon: <PackageCheck size={20} color="var(--rose-dark)" />, title: "Pengiriman Aman", desc: "Dikemas rapi dan dikirim ke seluruh Indonesia." },
              { icon: <Leaf size={20} color="var(--rose-dark)" />, title: "Kualitas Terpilih", desc: "Produk dikurasi dari brand ternama." },
              { icon: <Sparkles size={20} color="var(--rose-dark)" />, title: "Harga Bersaing", desc: "Harga ramah kantong tanpa mengorbankan kualitas." },
            ].map((item) => (
              <div key={item.title} style={{ textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--rose-light)", display: "grid", placeItems: "center", margin: "0 auto 14px" }}>{item.icon}</div>
                <h3 style={{ font: "500 17px Georgia, serif", margin: "0 0 8px" }}>{item.title}</h3>
                <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ textAlign: "center" }}>
          <h2 style={{ font: "400 28px Georgia, serif", margin: "0 0 12px" }}>Siap menemukan_products favoritmu?</h2>
          <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>Jelajahi koleksi makeup dan skincare Blushé Beauty sekarang.</p>
          <Link href="/products" className="button">Lihat Katalog <ArrowRight size={15} /></Link>
        </div>
      </section>
    </main>
  );
}
