"use client";

import Image from "next/image";
import Link from "next/link";
import PublicFeed from "@/app/components/PublicFeed";
import ArchiveGallery from "@/app/components/ArchiveGallery";
import TemplateGallery from "@/app/components/TemplateGallery";
import SiteHeader from "@/app/components/SiteHeader";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";
import { useLanguage } from "@/app/components/LanguageProvider";
import SilkShaderBackground from "@/components/SilkShaderBackground";
import type { PublicFeedItem } from "@/app/lib/public-data";

const copy = {
  FR: {
    campaign: "NOËL • NOUVEL AN • PHOTO & VIDÉO",
    titleA: "DECOR", titleB: "ADD",
    intro: "TES VŒUX, TES IMAGES, TA FAÇON DE CÉLÉBRER. COMPOSE UN SOUVENIR FESTIF À PARTAGER AVEC CEUX QUI COMPTENT.",
    explore: "Créer mon visuel",
    heroGallery: "Choisir mon cadre",
    heroHow: "Comment ça marche ?",
    heroSteps: "1. Choisis un cadre · 2. Importe ta photo ou vidéo · 3. Partage en 1 clic",
    theme: "BESTSELLERS & NOUVEAUTÉS", select: "Les cadres", frame: "du moment.",
    options: "Les cadres les plus choisis et les dernières créations de la campagne. La collection complète vous attend dans la galerie.",
    list: "SÉLECTION D’ACCUEIL",
    wallLabel: "LE MUR PUBLIC", community: "La fête se partage", together: "ensemble.",
    latest: "Les dernières créations partagées avec la campagne.", all: "Voir tout le mur",
    footer: "Des vœux partagés pour les fêtes. © 2026", free: "TES VŒUX EN LIVE",
  },
  EN: {
    campaign: "CHRISTMAS • NEW YEAR • PHOTO & VIDEO",
    titleA: "DECOR", titleB: "ADD",
    intro: "YOUR WISHES, YOUR IMAGES, YOUR WAY TO CELEBRATE. CREATE A FESTIVE KEEPSAKE TO SHARE WITH THE PEOPLE WHO MATTER.",
    explore: "Make your visual",
    heroGallery: "Choose my frame",
    heroHow: "How does it work?",
    heroSteps: "1. Choose a frame · 2. Add your photo or video · 3. Share in one click",
    theme: "BESTSELLERS & NEW ARRIVALS", select: "This season’s", frame: "frames.",
    options: "The most chosen frames and the latest campaign creations. The full collection is waiting in the gallery.",
    list: "HOME SELECTION",
    wallLabel: "PUBLIC WALL", community: "Celebrate", together: "together.",
    latest: "The latest creations shared with the campaign.", all: "View the full wall",
    footer: "Wishes shared for the holidays. © 2026", free: "YOUR WISHES, LIVE",
  },
} as const;

const marqueeItems = {
  FR: ["NOËL 2026", "NOUVEL AN", "PHOTO & VIDÉO", "CADRES EXCLUSIFS", "PARTAGE INSTANTANÉ", "JKM CONCEPTION"],
  EN: ["CHRISTMAS 2026", "NEW YEAR", "PHOTO & VIDEO", "EXCLUSIVE FRAMES", "INSTANT SHARING", "JKM CONCEPTION"],
};

function MarqueeContent({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item) => (
        <span key={item}>{item}<i aria-hidden="true">✦</i></span>
      ))}
    </>
  );
}

export default function HomePage({ initialFeedItems }: { initialFeedItems: PublicFeedItem[] }) {
  const { language } = useLanguage();
  const t = copy[language];
  const items = marqueeItems[language];
  const isFrench = language === "FR";
  // Les 5 dernières créations publiées sur le mur (photo ou affiche de vidéo).
  // S'il y en a moins de 5, on complète avec les souvenirs d'archives.
  const wallHero = initialFeedItems.slice(0, 5).map((item) => ({
    key: item.id,
    src: item.previewUrl,
    alt: isFrench ? `Création sur le mur : ${item.templateTitle}` : `Creation on the wall: ${item.templateTitle}`,
    wall: true,
  }));
  const archiveFallback = [
    "Adobe_20201231_170519.jpg",
    "Adobe_20201231_170540.jpg",
    "Adobe_20201231_170603.jpg",
    "Adobe_20201231_170620.jpg",
    "Adobe_20201231_170638.jpg",
  ].slice(0, Math.max(0, 5 - wallHero.length)).map((image) => ({
    key: image,
    src: `/archives/${encodeURIComponent(image)}`,
    alt: "",
    wall: false,
  }));
  const heroImages = [...wallHero, ...archiveFallback];

  return (
    <main className="site-home min-h-screen" id="top">
      <SiteHeader />

      <section className="hero-editorial">
        <SilkShaderBackground />
        <div className="hero-content">
          <div className="hero-topline" data-reveal>
            <span>(CAMPAGNE) ©2026</span><span>{t.campaign}</span>
            <span className="hero-online-pill"><i /> {isFrench ? "ÉDITION EN LIGNE" : "LIVE EDITION"}</span>
          </div>
          <p className="eyebrow hero-edition" data-reveal>[00] {isFrench ? "ÉDITION NOËL & NOUVEL AN" : "CHRISTMAS & NEW YEAR EDITION"}</p>
          <h1 className="hero-wordmark" data-reveal>{t.titleA}<span>{t.titleB}</span></h1>
          <span className="hero-live-pill" data-reveal>✦ {isFrench ? "CRÉATIONS LIVE" : "LIVE CREATIONS"}</span>
          <div className="hero-fan" data-reveal aria-label={isFrench ? "Dernières créations publiées sur le mur" : "Latest creations published on the wall"}>
            {heroImages.map((image, index) => (
              <div className={`hero-fan-card fan-card-${index + 1}`} key={image.key} data-photo-protect>
                <Image src={image.src} alt={image.alt} width={720} height={960} priority={index < 3} sizes="(max-width: 600px) 34vw, 220px" unoptimized={image.wall} crossOrigin={image.wall ? "anonymous" : undefined} />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
            ))}
            <div className="hero-fan-stamp">JOYEUSES<br />FÊTES</div>
          </div>
          <p className="hero-subtitle" data-reveal>{t.free}</p>
          <p className="hero-description" data-reveal>{t.intro}</p>
          <div className="hero-actions" data-reveal>
            <Link className="button button-primary hero-cta" href="/galerie">
              <span className="button-orbit" aria-hidden="true">→</span>{t.heroGallery}
            </Link>
            <Link className="button button-outline hero-cta-secondary" href="#how-it-works">
              <span aria-hidden="true">▶</span>{t.heroHow}
            </Link>
          </div>
          <p className="hero-quicksteps" data-reveal>{t.heroSteps}</p>
        </div>
      </section>

      <div className="marquee-band" aria-label={items.join(" · ")}>
        <div className="marquee-track" aria-hidden="true">
          <MarqueeContent items={items} /><MarqueeContent items={items} />
        </div>
      </div>

      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <div className="how-media" data-reveal>
          <span className="demo-badge">▶ {isFrench ? "VOIR LA DÉMO EN 20 SECONDES" : "WATCH THE 20-SECOND DEMO"}</span>
          <video
            className="demo-video"
            controls
            playsInline
            preload="metadata"
            poster="/videos/demo-tutoriel-poster.jpg"
          >
            <source src="/videos/demo-tutoriel.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="how-content" data-reveal>
          <p className="eyebrow">[01] {isFrench ? "COMMENT ÇA MARCHE" : "HOW IT WORKS"}</p>
          <h2 id="how-title">{isFrench ? "Un visuel festif" : "A festive visual"} <span>{isFrench ? "en 3 gestes." : "in 3 steps."}</span></h2>
          <ol className="how-steps">
            <li><span>01</span><div><h3>{isFrench ? "Choisis ton cadre festif" : "Choose your festive frame"}</h3><p>{isFrench ? "Parcourez nos 19 modèles exclusifs Noël & Nouvel An 2027, avec un format portrait optimisé pour votre téléphone." : "Browse our 19 exclusive Christmas & New Year 2027 designs, optimized in portrait format for your phone."}</p></div></li>
            <li><span>02</span><div><h3>{isFrench ? "Importe ta photo ou ta vidéo" : "Upload your photo or video"}</h3><p>{isFrench ? "Ajustez le zoom et le cadrage en direct depuis votre téléphone, sans aucune application à installer." : "Adjust zoom and framing live from your phone, with no app to install."}</p></div></li>
            <li><span>03</span><div><h3>{isFrench ? "Sauvegarde et partage en 1 clic" : "Save and share in one click"}</h3><p>{isFrench ? "Téléchargez votre rendu HD, retrouvez-le dans votre espace cloud et partagez-le directement sur WhatsApp, Instagram ou TikTok." : "Download your HD render, find it in your cloud space and share directly to WhatsApp, Instagram or TikTok."}</p></div></li>
          </ol>
          <Link className="button how-cta" href="/galerie">{isFrench ? "ESSAYER MAINTENANT" : "TRY IT NOW"} <span>↗</span></Link>
        </div>
      </section>

      <section className="templates-section" id="templates">
        <div className="section-heading">
          <div data-reveal><p className="eyebrow">[02] {t.theme}</p><h2>{t.select} <span>{t.frame}</span></h2><p className="section-description">{t.options}</p></div>
          <span className="item-count" data-reveal>{t.list}</span>
        </div>
        <TemplateGallery scope="home" />
      </section>

      <section className="community-section" id="community">
        <div className="section-heading">
          <div data-reveal><p className="eyebrow">[03] {t.wallLabel}</p><h2>{t.community} <span>{t.together}</span></h2><p className="section-description">{t.latest}</p></div>
          <Link className="text-link" href="/feed" data-reveal>{t.all} <span>→</span></Link>
        </div>
        <PublicFeed compact initialItems={initialFeedItems} />
      </section>

      <ArchiveGallery compact images={[
        "Adobe_20201231_170705.jpg", "Adobe_20201231_170720.jpg", "Adobe_20201231_170832.jpg",
        "Adobe_20201231_170846.jpg", "Adobe_20201231_170909.jpg", "Adobe_20201231_171126.jpg",
        "Adobe_20201231_171141.jpg", "Adobe_20201231_171155.jpg",
      ]} />

      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
