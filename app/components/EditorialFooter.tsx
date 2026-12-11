"use client";

import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageProvider";

export function EditorialCallToAction() {
  const { language } = useLanguage();
  return (
    <section className="editorial-cta">
      <p className="eyebrow">{language === "FR" ? "[03] À VOUS DE JOUER" : "[03] YOUR TURN"}</p>
      <h2>{language === "FR" ? "PRÊT À CRÉER TON VISUEL ?" : "READY TO MAKE YOURS?"}</h2>
      <p>{language === "FR" ? "Un cadre, une photo, un souvenir à partager." : "One frame, one photo, a memory worth sharing."}</p>
      <Link className="button button-dark" href="/#templates">
        {language === "FR" ? "LANCER L’ÉDITEUR" : "OPEN THE EDITOR"} <span>↗</span>
      </Link>
    </section>
  );
}

export default function EditorialFooter() {
  const { language } = useLanguage();
  const isFrench = language === "FR";
  return (
    <footer className="editorial-footer">
      <div className="footer-callout">
        <span className="footer-watermark" aria-hidden="true">{isFrench ? "PARTAGE LA MAGIE" : "SHARE THE MAGIC"}</span>
        <Link className="button button-primary footer-cta" href="/#templates">
          <span className="button-orbit" aria-hidden="true">→</span>
          {isFrench ? "CRÉER MON VISUEL" : "MAKE YOUR VISUAL"}
        </Link>
      </div>
      <div className="footer-columns">
        <div><p className="eyebrow">{isFrench ? "NAVIGATION" : "EXPLORE"}</p><Link href="/galerie">{isFrench ? "Galerie des cadres" : "Frame gallery"}</Link><Link href="/feed">{isFrench ? "Le mur" : "Community wall"}</Link><Link href="/archives">{isFrench ? "Archives 2017–2021" : "Archive 2017–2021"}</Link></div>
        <div><p className="eyebrow">{isFrench ? "CAMPAGNE" : "CAMPAIGN"}</p><Link href="/#how-it-works">{isFrench ? "Comment ça marche" : "How it works"}</Link><Link href="/mes-creations">{isFrench ? "Mes créations" : "My creations"}</Link><Link href="/contact">{isFrench ? "Contact & réclamations" : "Contact & complaints"}</Link></div>
        <div><p className="eyebrow">{isFrench ? "RÉSEAUX" : "COMMUNITY"}</p><Link href="/feed">{isFrench ? "Le mur public" : "Community wall"}</Link><Link href="/galerie">{isFrench ? "Tous les cadres" : "All frames"}</Link><Link href="/archives">{isFrench ? "Hall of Fame" : "Hall of Fame"}</Link></div>
      </div>
      <div className="footer-bottom">
        <Link className="brand" href="/"><span className="brand-mark">✦</span><span>DECOR<span className="brand-light">-ADD</span></span></Link>
        <span>© 2026 JKM CONCEPTION</span>
        <span>{isFrench ? "FAIT POUR ÊTRE PARTAGÉ" : "MADE TO BE SHARED"}</span>
      </div>
    </footer>
  );
}
