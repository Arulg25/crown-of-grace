"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/app/components/CartProvider";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { cartCount } = useCart();

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Crown of Grace home">
        <Image
          className="brand-logo"
          src="/crown-of-grace-logo.png"
          alt="Crown of Grace"
          width={66}
          height={66}
          priority
        />
        <span className="brand-text">
          <span className="brand-name">Crown of Grace</span>
          <span className="brand-tagline">Hair Clips &amp; Accessories</span>
        </span>
      </Link>
      <button
        className="nav-toggle"
        type="button"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        ☰
      </button>
      <nav className={`main-nav ${open ? "open" : ""}`} aria-label="Main navigation">
        <Link href="/">Home</Link>
        <Link href="/catalog">Shop All</Link>
        <Link href="/catalog?category=Chains">Chains</Link>
        <Link href="/catalog?category=Kamalan">Kamalan</Link>
        <Link href="/catalog?category=Bangles">Bangles</Link>
        <Link className="cart-link" href="/cart">
          Bag <span className="cart-count">{cartCount}</span>
        </Link>
        <Link className="admin-icon" href="/admin" aria-label="Admin login" title="Admin login">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </Link>
      </nav>
    </header>
  );
}
