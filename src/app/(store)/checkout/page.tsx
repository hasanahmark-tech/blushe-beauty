"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Upload, X } from "lucide-react";
import { formatPrice } from "@/lib/catalog";

interface CartItem {
  product: { id: string; slug: string; name: string; category: string; price: number; tag: string };
  quantity: number;
}

const shippingOptions = [
  { courier: "JNE", service: "Regular", estimatedDelivery: "2-3 hari", shippingCost: 10000 },
  { courier: "JNE", service: "Express", estimatedDelivery: "1-2 hari", shippingCost: 25000 },
  { courier: "SiCepat", service: "Regular", estimatedDelivery: "1-2 hari", shippingCost: 12000 },
  { courier: "SiCepat", service: "Same Day", estimatedDelivery: "hari ini", shippingCost: 35000 },
];

export default function CheckoutPage() {
  const router = useRouter();
  const [cart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem("blushe_cart");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "", whatsapp: "", email: "", province: "", city: "", district: "", postalCode: "", address: "", notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank");
  const [selectedShipping, setSelectedShipping] = useState(0);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(file.type)) {
      alert("Format file tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran file maksimal 5MB.");
      return;
    }
    setProofFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setProofPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setProofPreview(null);
    }
  };

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shipping = shippingOptions[selectedShipping].shippingCost;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert("Keranjang masih kosong.");
      return;
    }
    if (!proofFile) {
      alert("Bukti pembayaran wajib diunggah.");
      return;
    }
    setSubmitted(true);
    // Prepare items array
    const items = cart.map((it) => ({
      productId: it.product.id,
      name: it.product.name,
      price: it.product.price,
      quantity: it.quantity,
      subtotal: it.product.price * it.quantity,
    }));
    // Convert file to base64
    const toBase64 = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
      });
    const fileBase64 = await toBase64(proofFile);
    const payload = {
      customer: {
        fullName: formData.fullName,
        whatsapp: formData.whatsapp,
        email: formData.email,
        province: formData.province,
        city: formData.city,
        district: formData.district,
        postalCode: formData.postalCode,
        address: formData.address,
        notes: formData.notes,
      },
      paymentMethod,
      shippingMethod: shippingOptions[selectedShipping],
      paymentProof: {
        file: fileBase64,
        fileName: proofFile.name,
        fileSize: proofFile.size,
      },
      items,
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || "Checkout gagal.");
        setSubmitted(false);
        return;
      }
      // Redirect to success page with order number
      router.push(`/checkout/success?order=${data.orderNumber}&total=${data.total}`);
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan server.");
      setSubmitted(false);
    }
  };

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Final step</span>
          <h2>Checkout & Payment</h2>
          <p>Lengkapi data pengiriman dan unggah bukti pembayaran untuk menyelesaikan pesananmu.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid md:grid-cols-[1.5fr_1fr]" style={{ gap: 36, alignItems: "start" }}>
          {/* LEFT: forms */}
          <div style={{ display: "grid", gap: 28 }}>
            {/* Shipping Info */}
            <section style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)" }}>
              <h3 style={{ font: "500 20px Georgia, serif", margin: "0 0 20px" }}>Shipping Information</h3>
              <div className="form-grid">
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="fullName">Nama Lengkap *</label>
                  <input id="fullName" required placeholder="Masukkan nama lengkap" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label htmlFor="whatsapp">Nomor WhatsApp *</label>
                  <input id="whatsapp" required placeholder="08xxxxxxxxxx" value={formData.whatsapp} onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })} />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email (Opsional)</label>
                  <input id="email" type="email" placeholder="email@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label htmlFor="province">Provinsi *</label>
                  <input id="province" required placeholder="Contoh: DKI Jakarta" value={formData.province} onChange={(e) => setFormData({ ...formData, province: e.target.value })} />
                </div>
                <div className="form-group">
                  <label htmlFor="city">Kota/Kabupaten *</label>
                  <input id="city" required placeholder="Contoh: Jakarta Selatan" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
                </div>
                <div className="form-group">
                  <label htmlFor="district">Kecamatan *</label>
                  <input id="district" required placeholder="Contoh: Kebayoran Baru" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} />
                </div>
                <div className="form-group">
                  <label htmlFor="postalCode">Kode Pos *</label>
                  <input id="postalCode" required placeholder="12190" value={formData.postalCode} onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="address">Alamat Lengkap *</label>
                  <textarea id="address" required rows={3} placeholder="Nama jalan, nomor rumah, RT/RW, patokan" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="notes">Catatan Pengiriman (Opsional)</label>
                  <textarea id="notes" rows={2} placeholder="Contoh: titip ke satpam" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </div>
              </div>
            </section>

            {/* Shipping Method */}
            <section style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)" }}>
              <h3 style={{ font: "500 20px Georgia, serif", margin: "0 0 20px" }}>Metode Pengiriman</h3>
              <div style={{ display: "grid", gap: 10 }}>
                {shippingOptions.map((option, index) => (
                  <label key={`${option.courier}-${option.service}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: `1px solid ${selectedShipping === index ? "var(--rose)" : "var(--line)"}`, borderRadius: 10, cursor: "pointer", background: selectedShipping === index ? "var(--rose-light)" : "#fff" }}>
                    <input type="radio" name="shipping" checked={selectedShipping === index} onChange={() => setSelectedShipping(index)} style={{ accentColor: "var(--rose-dark)" }} />
                    <div style={{ flex: 1 }}>
                      <strong style={{ fontSize: 14 }}>{option.courier} {option.service}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>Estimasi {option.estimatedDelivery}</div>
                    </div>
                    <strong style={{ fontSize: 13, color: "var(--rose-dark)" }}>{formatPrice(option.shippingCost)}</strong>
                  </label>
                ))}
              </div>
            </section>

            {/* Payment Method */}
            <section style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)" }}>
              <h3 style={{ font: "500 20px Georgia, serif", margin: "0 0 20px" }}>Metode Pembayaran</h3>
              <div style={{ display: "grid", gap: 10 }}>
                {["Transfer Bank", "E-Wallet"].map((method) => (
                  <label key={method} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: `1px solid ${paymentMethod === method ? "var(--rose)" : "var(--line)"}`, borderRadius: 10, cursor: "pointer", background: paymentMethod === method ? "var(--rose-light)" : "#fff" }}>
                    <input type="radio" name="payment" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} style={{ accentColor: "var(--rose-dark)" }} />
                    <strong style={{ fontSize: 14 }}>{method}</strong>
                  </label>
                ))}
              </div>

              <div style={{ marginTop: 18, padding: 18, background: "#faf7f6", borderRadius: 10, border: "1px dashed var(--line)" }}>
                {paymentMethod === "Transfer Bank" ? (
                  <>
                    <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 600 }}>Transfer ke rekening berikut:</p>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--muted)", lineHeight: 1.8 }}>
                      Bank BCA<br />No. Rekening: 1234567890<br />a.n. Blushé Beauty
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 600 }}>Bayar melalui e-wallet:</p>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--muted)", lineHeight: 1.8 }}>
                      DANA: 081234567890<br />OVO: 081234567890<br />GoPay: 081234567890
                    </p>
                  </>
                )}
              </div>
            </section>

            {/* Payment Proof */}
            <section style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)" }}>
              <h3 style={{ font: "500 20px Georgia, serif", margin: "0 0 6px" }}>Unggah Bukti Pembayaran</h3>
              <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 18px" }}>Format JPG, PNG, WEBP, atau PDF. Maksimal 5MB.</p>

              <label
                htmlFor="proof"
                style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "36px 20px", border: "2px dashed #e0cbc6", borderRadius: 12, background: "#fdfaf9", cursor: "pointer", textAlign: "center" }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); handleFileChange(e.dataTransfer.files[0]); }}
              >
                <Upload size={26} color="var(--rose-dark)" />
                <strong style={{ fontSize: 14 }}>Klik atau seret file ke sini</strong>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>atau pilih file dari perangkatmu</span>
                <input id="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" style={{ display: "none" }} onChange={(e) => handleFileChange(e.target.files?.[0] || null)} />
              </label>

              {proofFile && (
                <div style={{ marginTop: 16, padding: 14, background: "#faf7f6", borderRadius: 10, display: "flex", alignItems: "center", gap: 14 }}>
                  {proofPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={proofPreview} alt="Preview bukti pembayaran" style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 8 }} />
                  ) : (
                    <div style={{ width: 60, height: 60, borderRadius: 8, background: "var(--rose-light)", display: "grid", placeItems: "center", fontSize: 10 }}>PDF</div>
                  )}
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: 13, display: "block" }}>{proofFile.name}</strong>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>{(proofFile.size / 1024).toFixed(0)} KB</span>
                  </div>
                  <button type="button" onClick={() => { setProofFile(null); setProofPreview(null); }} aria-label="Hapus file" style={{ border: "none", background: "none", color: "var(--muted)", cursor: "pointer" }}>
                    <X size={16} />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: Summary */}
          <aside style={{ background: "#fff", padding: 26, borderRadius: 12, border: "1px solid var(--line)", position: "sticky", top: 96 }}>
            <h3 style={{ font: "500 20px Georgia, serif", margin: "0 0 20px" }}>Ringkasan Pesanan</h3>

            <div style={{ display: "grid", gap: 14, marginBottom: 20, maxHeight: 260, overflowY: "auto" }}>
              {cart.map((item) => (
                <div key={item.product.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div className="product-art" style={{ width: 52, height: 52, borderRadius: 6, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ fontSize: 13, display: "block" }}>{item.product.name}</strong>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>x{item.quantity}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gap: 10, paddingTop: 16, borderTop: "1px dashed var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Subtotal</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Ongkos Kirim</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(shipping)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--muted)" }}>Diskon</span>
                <span style={{ fontWeight: 600 }}>Rp0</span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
              <strong style={{ fontSize: 16 }}>Total</strong>
              <strong style={{ fontSize: 20, color: "var(--rose-dark)" }}>{formatPrice(total)}</strong>
            </div>

            <button type="submit" className="button" style={{ width: "100%", marginTop: 22 }} disabled={submitted}>
              {submitted ? "Memproses..." : "Pesan Sekarang"} <ArrowRight size={15} />
            </button>

            <p style={{ fontSize: 11, color: "var(--muted)", textAlign: "center", marginTop: 12, lineHeight: 1.6 }}>
              Dengan menekan tombol di atas, kamu menyetujui ketentuan pembelian Blushé Beauty.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
