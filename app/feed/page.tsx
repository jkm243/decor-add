"use client";

import Link from "next/link";
import PublicFeed from "@/app/components/PublicFeed";
import { LanguageSwitcher, useLanguage } from "@/app/components/LanguageProvider";

export default function FeedPage() {
  const { language } = useLanguage();
  return (
    <main className="simple-page">
      <header className="site-header">
        <Link className="brand" href="/"><span className="brand-mark">d<span>+</span></span><span>decor<span className="brand-light">add</span></span></Link>
        <div className="header-actions"><LanguageSwitcher /><Link className="header-admin" href="/">{language === "FR" ? "Accueil" : "Home"} <span>↗</span></Link></div>
      </header>
      <section className="simple-content">
        <p className="eyebrow">{language === "FR" ? "LE MUR DE LA CAMPAGNE" : "THE CAMPAIGN WALL"}</p>
        <h1>{language === "FR" ? <>Vos vœux, <span>tous ensemble.</span></> : <>Your wishes, <span>together.</span></>}</h1>
        <p className="section-description">{language === "FR" ? "Les créations partagées par la communauté pour Noël et le Nouvel An." : "Community creations shared for Christmas and New Year."}</p>
        <PublicFeed />
      </section>
    </main>
  );
}
