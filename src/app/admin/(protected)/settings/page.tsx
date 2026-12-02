"use client";

import { useEffect, useState } from "react";
import { adminClient } from "@/lib/supabase/admin-client";

const defaultSettings: Record<string, string> = {
  store_name: "Blushé Beauty",
  store_phone: "081234567890",
  store_email: "blushbeauty@gmail.com",
  store_address: "Jakarta, Indonesia",
  default_courier: "JNE",
  free_shipping_threshold: "150000",
  payment_proof_deadline_hours: "48",
  return_policy: "Bisa dikembalikan selama 7 hari diterima",
};

const labelMap: Record<string, string> = {
  store_name: "Nama Toko",
  store_phone: "WhatsApp / Telepon",
  store_email: "Email Toko",
  store_address: "Alamat",
  default_courier: "Kurir Default",
  free_shipping_threshold: "Ambang Gratis Ongkir",
  payment_proof_deadline_hours: "Batas Waktu Bukti (Jam)",
  return_policy: "Kebijakan Retur",
};

export default function AdminSettingsPage() {
  const [formValues, setFormValues] = useState<Record<string, string>>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      if (!adminClient) {
        setLoading(false);
        return;
      }
      const { data, error } = await adminClient
        .from("store_settings")
        .select("key, value")
        .order("key", { ascending: true });

      if (!error && data?.length) {
        const loaded: Record<string, string> = { ...defaultSettings };
        for (const row of data as Array<{ key: string; value: string }>) {
          if (row.key) {
            loaded[row.key] = row.value ?? "";
          }
        }
        setFormValues(loaded);
      }
      setLoading(false);
    }
    void load();
  }, []);

  const handleChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminClient) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      return;
    }

    for (const [key, value] of Object.entries(formValues)) {
      await adminClient
        .from("store_settings")
        .upsert({ key, value }, { onConflict: "key" });
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} style={{ maxWidth: 720, display: "grid", gap: 20 }}>
      <section style={{ background: "#fff", padding: 24, border: "1px solid var(--line)", borderRadius: 12 }}>
        <h2 style={{ font: "500 20px Georgia, serif", margin: "0 0 20px" }}>Pengaturan Toko</h2>

        {loading ? (
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Memuat pengaturan...</p>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {Object.keys(defaultSettings).map((key) => (
              <div key={key} className="form-group">
                <label htmlFor={key}>{labelMap[key] ?? key}</label>
                {key === "store_address" || key === "return_policy" ? (
                  <textarea
                    id={key}
                    rows={3}
                    suppressHydrationWarning
                    value={formValues[key] ?? ""}
                    onChange={(e) => handleChange(key, e.target.value)}
                  />
                ) : (
                  <input
                    id={key}
                    type={key === "store_email" ? "email" : "text"}
                    suppressHydrationWarning
                    value={formValues[key] ?? ""}
                    onChange={(e) => handleChange(key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {saved && <p style={{ color: "#2a7a2a", fontSize: 13, marginTop: 12 }}>Pengaturan berhasil disimpan.</p>}

        <button
          className="button"
          type="submit"
          suppressHydrationWarning
          style={{ marginTop: 20 }}
          disabled={loading}
        >
          Simpan Pengaturan
        </button>
      </section>
    </form>
  );
}
