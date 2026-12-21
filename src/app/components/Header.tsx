"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "@/app/components/CartProvider";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/catalog", label: "Shop All" },
  { href: "/catalog?category=Chains", label: "Chains" },
  { href: "/catalog?category=Kamalan", label: "Kamalan" },
  { href: "/catalog?category=Bangles", label: "Bangles" },
];

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7h12l1 13H5L6 7Z" />
      <path d="M9 7V6a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const { cartCount } = useCart();
  const close = () => setOpen(false);

  // While the mobile menu is open: Escape closes it and the page behind it does not scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Crown of Grace home" onClick={close}>
        <Image className="brand-logo" src="/crown-of-grace-logo.png" alt="Crown of Grace" width={66} height={66} priority />
        <span className="brand-text">
          <span className="brand-name">Crown of Grace</span>
          <span className="brand-tagline">Hair Clips &amp; Accessories</span>
        </span>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href}>{link.label}</Link>
        ))}
      </nav>

      <div className="header-icons">
        <Link className="header-icon" href="/cart" aria-label={`Bag, ${cartCount} items`} title="Bag">
          <BagIcon />
          {cartCount > 0 && <span className="header-badge">{cartCount}</span>}
        </Link>
        <Link className="header-icon desktop-only" href="/admin" aria-label="Admin login" title="Admin login">
          <UserIcon />
        </Link>
        <button
          className={`nav-toggle ${open ? "is-open" : ""}`}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((current) => !current)}
        >
          <span /><span /><span />
        </button>
      </div>

      <div className={`nav-backdrop ${open ? "open" : ""}`} onClick={close} aria-hidden="true" />
      <aside id="mobile-menu" className={`nav-drawer ${open ? "open" : ""}`} aria-label="Menu" aria-hidden={!open} inert={!open}>
        <div className="drawer-head">
          <span className="eyebrow">Menu</span>
          <span className="drawer-crown" aria-hidden="true">♕</span>
        </div>
        <nav className="drawer-links" aria-label="Mobile navigation">
          {LINKS.map((link, index) => (
            <Link key={link.href} href={link.href} onClick={close} style={{ transitionDelay: open ? `${80 + index * 40}ms` : "0ms" }}>
              <span>{link.label}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </nav>
        <div className="drawer-actions">
          <Link className="button button-primary" href="/cart" onClick={close}>
            <BagIcon /> Bag ({cartCount})
          </Link>
          <Link className="button button-ghost" href="/admin" onClick={close}>
            <UserIcon /> Admin
          </Link>
        </div>
        <p className="drawer-note">Wear your grace ✦</p>
      </aside>
    </header>
  );
}
