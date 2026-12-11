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

const copy = {
  FR: {
    home: "DecorAdd, accueil", templates: "Galerie", wall: "Le mur", archives: "Archives", how: "Comment ça marche",
    my: "Mes créations", admin: "Admin", campaign: "NOËL • NOUVEL AN • PHOTO & VIDÉO",
    titleA: "DECOR", titleB: "ADD", titleC: "",
    intro: "TES VŒUX, TES IMAGES, TA FAÇON DE CÉLÉBRER. COMPOSE UN SOUVENIR FESTIF À PARTAGER AVEC CEUX QUI COMPTENT.",
    explore: "Créer mon visuel", steps: ["Choisis ton cadre", "Compose ton image", "Partage la magie"],
    theme: "TEMPLATES DISPONIBLES", select: "Choisissez votre", frame: "cadre.",
    options: "Plusieurs ambiances festives pour vos photos et vidéos.", list: "CADRES DE LA CAMPAGNE",
    wallLabel: "LE MUR PUBLIC", community: "La fête se partage", together: "ensemble.",
    latest: "Les dernières créations partagées avec la campagne.", all: "Voir tout le mur",
    choice: "VOTRE CHOIX", sharing: "Partagez à votre façon.",
    privacy: "Vos coordonnées restent privées. Seules les créations accompagnées de votre consentement sont publiées sur le mur public de la campagne.",
    footer: "Des vœux partagés pour les fêtes. © 2026", top: "Retour en haut",
    free: "TES VŒUX EN LIVE",
  },
  EN: {
    home: "DecorAdd, home", templates: "Gallery", wall: "Community", archives: "Archives", how: "How it works",
    my: "My creations", admin: "Admin", campaign: "CHRISTMAS • NEW YEAR • PHOTO & VIDEO",
    titleA: "DECOR", titleB: "ADD", titleC: "",
    intro: "YOUR WISHES, YOUR IMAGES, YOUR WAY TO CELEBRATE. CREATE A FESTIVE KEEPSAKE TO SHARE WITH THE PEOPLE WHO MATTER.",
    explore: "Make your visual", steps: ["Choose a frame", "Make it yours", "Share the magic"],
    theme: "AVAILABLE TEMPLATES", select: "Choose your", frame: "frame.",
    options: "Festive styles for your photos and videos.", list: "CAMPAIGN FRAMES",
    wallLabel: "PUBLIC WALL", community: "Celebrate", together: "together.",
    latest: "The latest creations shared with the campaign.", all: "View the full wall",
    choice: "YOUR CHOICE", sharing: "Share your way.",
    privacy: "Your contact details stay private. Only creations with your consent appear on the public campaign wall.",
    footer: "Wishes shared for the holidays. © 2026", top: "Back to top",
    free: "YOUR WISHES, LIVE",
  },
} as const;

export default function HomePage() {
  const { language } = useLanguage();
  const t = copy[language];
  return (
    <main className="site-home min-h-screen" id="top">
      <SiteHeader />

      <section className="hero-editorial">
        <SilkShaderBackground />
        <div className="hero-content">
          <div className="hero-topline">
            <span>(CAMPAGNE) ©2026</span>
            <span>{t.campaign}</span>
            <span className="hero-online-pill"><i /> {language === "FR" ? "ÉDITION EN LIGNE" : "LIVE EDITION"}</span>
          </div>
          <p className="eyebrow hero-edition">[00] {language === "FR" ? "ÉDITION NOËL & NOUVEL AN" : "CHRISTMAS & NEW YEAR EDITION"}</p>
          <h1 className="hero-wordmark">{t.titleA}<span>{t.titleB}</span></h1>
          <span className="hero-live-pill">✦ {language === "FR" ? "CRÉATIONS LIVE" : "LIVE CREATIONS"}</span>
          <div className="hero-fan" aria-label={language === "FR" ? "Exemples de photos festives" : "Festive photo examples"}>
            {["635.jpg", "Adobe_20201231_170519.jpg", "Adobe_20201231_170540.jpg", "Adobe_20201231_170603.jpg", "Adobe_20201231_170620.jpg"].map((image, index) => (
              <div className={`hero-fan-card fan-card-${index + 1}`} key={image}>
                <Image src={`/archives/${encodeURIComponent(image)}`} alt="" width={720} height={960} priority={index < 3} sizes="(max-width: 600px) 34vw, 220px" />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
            ))}
            <div className="hero-fan-stamp">JOYEUSES<br />FÊTES</div>
          </div>
          <p className="hero-subtitle">{t.free}</p>
          <p className="hero-description">{t.intro}</p>
          <Link className="button button-primary hero-cta" href="#templates">
            <span className="button-orbit" aria-hidden="true">→</span>{t.explore}
          </Link>
        </div>
      </section>
      <div className="marquee-band" aria-label="Noël 2026 · Nouvel An · Photo et vidéo · Partage instantané · JKM Conception">
        <div className="marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => <span key={copy}>✦ NOËL 2026 ✦ NOUVEL AN ✦ PHOTO & VIDÉO ✦ PARTAGE INSTANTANÉ ✦ JKM CONCEPTION ✦&nbsp;&nbsp;&nbsp;</span>)}
        </div>
      </div>

      <section className="steps-strip" id="how-it-works" aria-label={t.how}>
        {t.steps.map((step, index) => (
          <div className="step-item" key={step}><span className="step-number">0{index + 1}</span><span>{step}</span>{index < 2 && <span className="step-divider" />}</div>
        ))}
      </section>

      <section className="templates-section" id="templates">
        <div className="section-heading">
          <div><p className="eyebrow">[01] {t.theme}</p><h2>{t.select} <span>{t.frame}</span></h2><p className="section-description">{t.options}</p></div>
          <span className="item-count">{t.list}</span>
        </div>
        <TemplateGallery />
      </section>

      <section className="community-section" id="community">
        <div className="section-heading">
          <div><p className="eyebrow">[02] {t.wallLabel}</p><h2>{t.community} <span>{t.together}</span></h2><p className="section-description">{t.latest}</p></div>
          <Link className="text-link" href="/feed">{t.all} <span>→</span></Link>
        </div>
        <PublicFeed compact />
      </section>

      <ArchiveGallery
        compact
        images={["635.jpg", "636.jpg", "637.jpg", "638.jpg", "639.jpg", "640.jpg", "641.jpg", "642.jpg"]}
      />

      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
