"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";

export function StoreHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);

  // Close mobile drawer whenever route changes
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const t = setTimeout(() => {
        setIsDesktop(window.innerWidth >= 769);
      }, 0);
      const onResize = () => setIsDesktop(window.innerWidth >= 769);
      window.addEventListener("resize", onResize);
      return () => {
        clearTimeout(t);
        window.removeEventListener("resize", onResize);
      };
    }
  }, []);

  useEffect(() => {
    const updateCount = () => {
      try {
        const raw = localStorage.getItem("blushe_cart");
        const items = raw ? JSON.parse(raw) : [];
        const total = items.reduce((acc: number, item: { quantity?: number }) => acc + (item.quantity || 1), 0);
        setCartCount(total);
      } catch {
        setCartCount(0);
      }
    };
    updateCount();
    window.addEventListener("storage", updateCount);
    window.addEventListener("blushe_cart_updated", updateCount);
    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("blushe_cart_updated", updateCount);
    };
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  };

  const handleMobileMenu = () => setOpen(!open);
  const closeMobileMenu = () => setOpen(false);
  const handleMobileSearch = () => setSearchOpen(!searchOpen);

  return (
    <header className="site-header">
      <div className="container navbar">
        <button className="icon-button mobile-menu" aria-label="Toggle menu" onClick={handleMobileMenu}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link className="brand" href="/" onClick={closeMobileMenu}>Blushé <span>Beauty</span></Link>

        <nav className={`nav-links ${open ? "open" : ""}`} aria-label="Navigasi utama">
          <Link href="/" onClick={closeMobileMenu}>Home</Link>
          <Link href="/products" onClick={closeMobileMenu}>Products</Link>
          <Link href="/about" onClick={closeMobileMenu}>About</Link>
          <Link href="/contact" onClick={closeMobileMenu}>Contact</Link>
          <Link href="/tracking" onClick={closeMobileMenu}>Tracking</Link>
        </nav>

        <div className="header-right">
          <form className="search-form" onSubmit={handleSearch} style={{ display: isDesktop ? "flex" : "none" }}>
            <input
              type="search"
              placeholder="Cari produk kecantikan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Cari produk"
            />
            <button type="submit" aria-label="Submit search"><Search size={16} /></button>
          </form>

          <button className="icon-button" aria-label="Cari produk" onClick={handleMobileSearch} style={{ display: isDesktop ? "none" : "grid" }}>
            <Search size={18} />
          </button>

          <Link className="icon-button cart-link" href="/cart" aria-label="Keranjang">
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        </div>
      </div>

      {open && !isDesktop && (
        <div className="mobile-drawer-overlay" onClick={handleMobileMenu} />
      )}

      {searchOpen && (
        <div className="mobile-search-bar">
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Cari produk kecantikan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button type="submit" aria-label="Submit search"><Search size={16} /></button>
          </form>
        </div>
      )}
    </header>
  );
}
