"use client";

import SiteHeader from "@/app/components/SiteHeader";
import TemplateGallery from "@/app/components/TemplateGallery";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";
import { useLanguage } from "@/app/components/LanguageProvider";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isFrench = language === "FR";

  return (
    <main className="site-home gallery-page" id="top">
      <SiteHeader active="gallery" />
      <section className="gallery-hero">
        <p className="eyebrow"><span className="status-dot" /> {isFrench ? "GALERIE COMPLÈTE · 2026" : "FULL GALLERY · 2026"}</p>
        <h1>{isFrench ? <>Tous les <span>cadres.</span></> : <>Every <span>frame.</span></>}</h1>
        <p className="section-description">
          {isFrench
            ? "Toute la collection de cadres festifs, mise à jour à chaque nouveauté. Filtrez par ambiance, cherchez un style, puis composez votre visuel."
            : "The whole festive frame collection, updated with every new drop. Filter by mood, search a style, then build your visual."}
        </p>
      </section>

      <section className="templates-section gallery-templates">
        <div className="section-heading">
          <div>
            <p className="eyebrow">[01] {isFrench ? "COLLECTION" : "COLLECTION"}</p>
            <h2>{isFrench ? <>Choisissez votre <span>cadre.</span></> : <>Choose your <span>frame.</span></>}</h2>
          </div>
          <span className="item-count">{isFrench ? "TOUS LES CADRES ACTIFS" : "ALL ACTIVE FRAMES"}</span>
        </div>
        <TemplateGallery />
      </section>

      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
