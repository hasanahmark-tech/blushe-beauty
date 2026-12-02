import Link from "next/link";
import { AtSign, Mail, MapPin, Phone } from "lucide-react";

export function StoreFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div><Link className="brand" href="/">Blushé <span>Beauty</span></Link><p>Beauty essentials pilihan untuk merayakan versi terbaik dirimu. Temukan produk favoritmu bersama kami.</p></div>
          <div><h4>Explore</h4><p><Link href="/products">All Products</Link><br/><Link href="/about">About Us</Link><br/><Link href="/tracking">Order Tracking</Link></p></div>
          <div><h4>Help</h4><p><Link href="/contact">Contact Us</Link><br/>Shipping & Returns<br/>FAQ</p></div>
          <div><h4>Get in touch</h4><p><Phone size={13}/> &nbsp;0812 3456 7890<br/><Mail size={13}/> &nbsp;blushbeauty@gmail.com<br/><AtSign size={13}/> &nbsp;@blushbeauty<br/><MapPin size={13}/> &nbsp;Jakarta, Indonesia</p></div>
        </div>
        <div className="footer-bottom"><span>© 2026 Blushé Beauty. All rights reserved.</span><span>Made with care in Indonesia</span></div>
      </div>
    </footer>
  );
}
