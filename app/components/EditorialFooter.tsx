"use client";

import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageProvider";
import InstallAppButton from "@/app/components/InstallAppButton";
import { trackEvent } from "@/app/lib/analytics";

type AgencyTarget = "website" | "email" | "phone";

const JKM_WEBSITE = "https://jkmconception.com";
const JKM_EMAIL = "contact@jkmconception.com";
const JKM_PHONE_TEL = "tel:+79614166067";
const JKM_PHONE_DISPLAY = "+7 961 416-60-67";

function trackAgency(target: AgencyTarget) {
  trackEvent("jkm_agency_clicked", { target });
}

export function EditorialCallToAction() {
  const { language } = useLanguage();
  return (
    <section className="editorial-cta">
      <p className="eyebrow">{language === "FR" ? "[05] À VOUS DE JOUER" : "[05] YOUR TURN"}</p>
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

      <section className="footer-signature" aria-label="JKM Conception">
        <div className="footer-signature-copy">
          <p className="footer-signature-kicker">{isFrench ? "SIGNATURE" : "CREDITS"}</p>
          <p className="footer-signature-line">
            {isFrench ? (
              <>Ce projet est une idée créée et réalisée par <strong>JKM Conception</strong> — Studio de Design &amp; Branding.</>
            ) : (
              <>This project is an idea created and produced by <strong>JKM Conception</strong> — Design &amp; Branding Studio.</>
            )}
          </p>
          <a
            className="footer-signature-offer"
            href={JKM_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAgency("website")}
          >
            {isFrench
              ? "Besoin d'une identité visuelle ou d'une campagne sur mesure ?"
              : "Need a visual identity or a tailor-made campaign?"}
          </a>
        </div>
        <div className="footer-signature-actions">
          <a
            className="footer-signature-cta"
            href={JKM_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAgency("website")}
          >
            {isFrench ? "Découvrir JKM Conception" : "Discover JKM Conception"} <span aria-hidden="true">↗</span>
          </a>
          <div className="footer-signature-contact">
            <a href={`mailto:${JKM_EMAIL}`} onClick={() => trackAgency("email")}>{JKM_EMAIL}</a>
            <a href={JKM_PHONE_TEL} onClick={() => trackAgency("phone")}>{JKM_PHONE_DISPLAY}</a>
          </div>
        </div>
      </section>

      <div className="footer-bottom">
        <span className="footer-copyright">
          {isFrench
            ? "✦ DECOR-ADD © 2026 — UNE CRÉATION JKM CONCEPTION (JKMCONCEPTION.COM)"
            : "✦ DECOR-ADD © 2026 — A JKM CONCEPTION CREATION (JKMCONCEPTION.COM)"}
        </span>
        <div className="footer-bottom-links">
          <InstallAppButton />
          <span>{isFrench ? "FAIT POUR ÊTRE PARTAGÉ" : "MADE TO BE SHARED"}</span>
          <Link className="footer-admin-link" href="/admin/login" aria-label={isFrench ? "Administration" : "Administration"}>
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
