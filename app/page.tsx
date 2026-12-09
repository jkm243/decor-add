"use client";

import Image from "next/image";
import Link from "next/link";
import PublicFeed from "@/app/components/PublicFeed";
import TemplateGallery from "@/app/components/TemplateGallery";
import { LanguageSwitcher, useLanguage } from "@/app/components/LanguageProvider";

const copy = {
  FR: {
    home: "DecorAdd, accueil", templates: "Les cadres", wall: "Le mur", how: "Comment ça marche",
    my: "Mes créations", admin: "Admin", campaign: "CAMPAGNE DE FIN D’ANNÉE",
    titleA: "Vos vœux.", titleB: "Votre photo.", titleC: "Votre fête.",
    intro: "Célébrez Noël et le Nouvel An avec un cadre festif. Personnalisez votre photo ou vidéo, sauvegardez-la et partagez-la avec vos proches.",
    explore: "Découvrir les cadres", steps: ["Choisissez un cadre", "Ajustez votre média", "Sauvegardez et partagez"],
    theme: "NOËL & NOUVEL AN", select: "Choisissez votre", frame: "cadre.",
    options: "Plusieurs ambiances festives pour vos photos et vidéos.", list: "CADRES DE LA CAMPAGNE",
    wallLabel: "LE MUR PUBLIC", community: "La fête se partage", together: "ensemble.",
    latest: "Les dernières créations partagées avec la campagne.", all: "Voir tout le mur",
    choice: "VOTRE CHOIX", sharing: "Partagez à votre façon.",
    privacy: "Vos coordonnées restent privées. Seules les créations accompagnées de votre consentement sont publiées sur le mur public de la campagne.",
    footer: "Des vœux partagés pour les fêtes. © 2026", top: "Retour en haut",
    free: "Création gratuite · Sauvegarde cloud · Partage facile",
  },
  EN: {
    home: "DecorAdd, home", templates: "Frames", wall: "Community wall", how: "How it works",
    my: "My creations", admin: "Admin", campaign: "HOLIDAY CAMPAIGN",
    titleA: "Your wishes.", titleB: "Your photo.", titleC: "Your celebration.",
    intro: "Celebrate Christmas and New Year with a festive frame. Personalize a photo or video, save it to the cloud, and share it with your loved ones.",
    explore: "Explore the frames", steps: ["Choose a frame", "Adjust your media", "Save and share"],
    theme: "CHRISTMAS & NEW YEAR", select: "Choose your", frame: "frame.",
    options: "Festive styles for your photos and videos.", list: "CAMPAIGN FRAMES",
    wallLabel: "PUBLIC WALL", community: "Celebrate", together: "together.",
    latest: "The latest creations shared with the campaign.", all: "View the full wall",
    choice: "YOUR CHOICE", sharing: "Share your way.",
    privacy: "Your contact details stay private. Only creations with your consent appear on the public campaign wall.",
    footer: "Wishes shared for the holidays. © 2026", top: "Back to top",
    free: "Free to create · Cloud saved · Easy to share",
  },
} as const;

export default function HomePage() {
  const { language } = useLanguage();
  const t = copy[language];
  return (
    <main className="site-home min-h-screen">
      <header className="site-header">
        <Link className="brand" href="/" aria-label={t.home}>
          <span className="brand-mark">d<span>+</span></span>
          <span>decor<span className="brand-light">add</span></span>
        </Link>
        <nav className="main-nav" aria-label={language === "FR" ? "Navigation principale" : "Main navigation"}>
          <a href="#templates">{t.templates}</a>
          <a href="#community">{t.wall}</a>
          <a href="#how-it-works">{t.how}</a>
        </nav>
        <div className="header-actions">
          <LanguageSwitcher />
          <Link className="header-admin" href="/mes-creations">{t.my} <span>↗</span></Link>
          <Link className="header-admin" href="/admin/login">{t.admin} <span>↗</span></Link>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> {t.campaign}</p>
          <h1>{t.titleA}<br /><span>{t.titleB}</span><br />{t.titleC}</h1>
          <p className="hero-description">{t.intro}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#templates">{t.explore} <span>↘</span></a>
            <a className="text-link" href="#how-it-works">{t.how} <span>→</span></a>
          </div>
          <div className="hero-note"><span className="note-icon">✳</span> {t.free}</div>
        </div>

        <div className="hero-art" aria-label={language === "FR" ? "Aperçu d’un cadre de Noël" : "Christmas frame preview"}>
          <div className="art-grid" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="hero-image-card">
            <Image src="/frames/winter-wishes.svg" alt={language === "FR" ? "Cadre festif de Noël" : "Festive Christmas frame"} width={720} height={1280} priority />
            <div className="image-card-label"><span className="status-dot" /> {t.list}</div>
          </div>
          <div className="floating-tag floating-tag-top"><span>01</span> {language === "FR" ? "VOTRE PHOTO" : "YOUR PHOTO"}</div>
          <div className="floating-tag floating-tag-bottom"><span className="tag-spark">✳</span> {language === "FR" ? "PRÊT À PARTAGER" : "READY TO SHARE"}</div>
        </div>
      </section>

      <section className="steps-strip" id="how-it-works" aria-label={t.how}>
        {t.steps.map((step, index) => (
          <div className="step-item" key={step}><span className="step-number">0{index + 1}</span><span>{step}</span>{index < 2 && <span className="step-divider" />}</div>
        ))}
      </section>

      <section className="templates-section" id="templates">
        <div className="section-heading">
          <div><p className="eyebrow">{t.theme} <span className="eyebrow-line" /></p><h2>{t.select} <span>{t.frame}</span></h2><p className="section-description">{t.options}</p></div>
          <span className="item-count">{t.list}</span>
        </div>
        <TemplateGallery />
      </section>

      <section className="community-section" id="community">
        <div className="section-heading">
          <div><p className="eyebrow">{t.wallLabel}</p><h2>{t.community} <span>{t.together}</span></h2><p className="section-description">{t.latest}</p></div>
          <Link className="text-link" href="/feed">{t.all} <span>→</span></Link>
        </div>
        <PublicFeed compact />
      </section>

      <section className="privacy-band">
        <div className="privacy-icon">◎</div>
        <div><p className="eyebrow">{t.choice}</p><h2>{t.sharing}</h2></div>
        <p>{t.privacy}</p>
      </section>

      <footer className="site-footer">
        <Link className="brand" href="/"><span className="brand-mark">d<span>+</span></span><span>decor<span className="brand-light">add</span></span></Link>
        <span>{t.footer}</span>
        <a href="#templates">{t.top} ↑</a>
      </footer>
    </main>
  );
}
