import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blushé Beauty — Beauty, Made Personal",
  description: "Temukan makeup dan beauty essentials pilihan di Blushé Beauty.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
