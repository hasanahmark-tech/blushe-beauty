import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "./admin-shell";

export const metadata = { title: "Admin Dashboard — Blushé Beauty" };

async function AdminGate({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = cookieStore.get("blushe_admin_session");

  if (!session || session.value !== "true") {
    redirect("/admin/login");
  }

  return <AdminShell>{children}</AdminShell>;
}

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div style={{ padding: "40px", color: "#796d6b" }}>Memuat panel admin...</div>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
