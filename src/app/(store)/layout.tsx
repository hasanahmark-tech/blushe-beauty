import { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { StoreFooter } from "@/components/layout/store-footer";
import { StoreHeader } from "@/components/layout/store-header";

function HeaderFallback() {
  return (
    <header className="site-header">
      <div className="container navbar">
        <Link className="brand" href="/">Blushé <span>Beauty</span></Link>
        <nav className="nav-links" aria-label="Navigasi utama">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/tracking">Tracking</Link>
        </nav>
        <div className="header-right">
          <Link className="icon-button cart-link" href="/cart" aria-label="Keranjang">
            <ShoppingBag size={18} />
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<HeaderFallback />}>
        <StoreHeader />
      </Suspense>
      {children}
      <StoreFooter />
    </>
  );
}
