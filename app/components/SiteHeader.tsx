"use client";

import Link from "next/link";
import { useState } from "react";
import { LanguageSwitcher, useLanguage } from "@/app/components/LanguageProvider";

export default function SiteHeader({ active }: { active?: string }) {
  const { language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = language === "FR"
    ? [
        { href: "/galerie", label: "Galerie", key: "gallery" },
        { href: "/feed", label: "Le mur", key: "feed" },
        { href: "/mes-creations", label: "Mes créations", key: "creations" },
        { href: "/archives", label: "Archives", key: "archives" },
        { href: "/contact", label: "Contact", key: "contact" },
      ]
    : [
        { href: "/galerie", label: "Gallery", key: "gallery" },
        { href: "/feed", label: "Community", key: "feed" },
        { href: "/mes-creations", label: "My creations", key: "creations" },
        { href: "/archives", label: "Archives", key: "archives" },
        { href: "/contact", label: "Contact", key: "contact" },
      ];

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="DecorAdd — accueil">
        <span className="brand-mark">✦</span>
        <span>DECOR<span className="brand-light">-ADD</span></span>
      </Link>
      <nav id="primary-navigation" className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label={language === "FR" ? "Navigation principale" : "Main navigation"}>
        {links.map((link) => (
          <Link
            href={link.href}
            key={link.key}
            aria-current={active === link.key ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <Link className="nav-admin-link" href="/admin/login" onClick={() => setMenuOpen(false)}>
          {language === "FR" ? "Administration" : "Admin"}
        </Link>
      </nav>
      <div className="header-actions">
        <LanguageSwitcher />
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (language === "FR" ? "FERMER" : "CLOSE") : "MENU"} <span aria-hidden="true">{menuOpen ? "×" : "≡"}</span>
        </button>
      </div>
    </header>
  );
}
