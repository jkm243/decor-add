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
    theme: "BESTSELLERS & NOUVEAUTÉS", select: "Les cadres", frame: "du moment.",
    options: "Les cadres les plus choisis et les dernières créations de la campagne. La collection complète vous attend dans la galerie.",
    list: "SÉLECTION D’ACCUEIL",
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
    theme: "BESTSELLERS & NEW ARRIVALS", select: "This season’s", frame: "frames.",
    options: "The most chosen frames and the latest campaign creations. The full collection is waiting in the gallery.",
    list: "HOME SELECTION",
    wallLabel: "PUBLIC WALL", community: "Celebrate", together: "together.",
    latest: "The latest creations shared with the campaign.", all: "View the full wall",
    choice: "YOUR CHOICE", sharing: "Share your way.",
    privacy: "Your contact details stay private. Only creations with your consent appear on the public campaign wall.",
    footer: "Wishes shared for the holidays. © 2026", top: "Back to top",
    free: "YOUR WISHES, LIVE",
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

export default function HomePage() {
  const { language } = useLanguage();
  const t = copy[language];
  const items = marqueeItems[language];

  return (
    <main className="site-home min-h-screen" id="top">
      <SiteHeader />

      <section className="hero-editorial">
        <SilkShaderBackground />
        <div className="hero-content">
          <div className="hero-topline" data-reveal>
            <span>(CAMPAGNE) ©2026</span>
            <span>{t.campaign}</span>
            <span className="hero-online-pill"><i /> {language === "FR" ? "ÉDITION EN LIGNE" : "LIVE EDITION"}</span>
          </div>
          <p className="eyebrow hero-edition" data-reveal>[00] {language === "FR" ? "ÉDITION NOËL & NOUVEL AN" : "CHRISTMAS & NEW YEAR EDITION"}</p>
          <h1 className="hero-wordmark" data-reveal>{t.titleA}<span>{t.titleB}</span></h1>
          <span className="hero-live-pill" data-reveal>✦ {language === "FR" ? "CRÉATIONS LIVE" : "LIVE CREATIONS"}</span>
          <div className="hero-fan" data-reveal aria-label={language === "FR" ? "Exemples de photos festives" : "Festive photo examples"}>
            {[
              "Adobe_20201231_170519.jpg",
              "Adobe_20201231_170540.jpg",
              "Adobe_20201231_170603.jpg",
              "Adobe_20201231_170620.jpg",
              "Adobe_20201231_170638.jpg",
            ].map((image, index) => (
              <div className={`hero-fan-card fan-card-${index + 1}`} key={image}>
                <Image src={`/archives/${encodeURIComponent(image)}`} alt="" width={720} height={960} priority={index < 3} sizes="(max-width: 600px) 34vw, 220px" />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
            ))}
            <div className="hero-fan-stamp">JOYEUSES<br />FÊTES</div>
          </div>
          <p className="hero-subtitle" data-reveal>{t.free}</p>
          <p className="hero-description" data-reveal>{t.intro}</p>
          <Link className="button button-primary hero-cta" href="#templates" data-reveal>
            <span className="button-orbit" aria-hidden="true">→</span>{t.explore}
          </Link>
        </div>
      </section>

      <div className="marquee-band" aria-label={items.join(" · ")}>
        <div className="marquee-track" aria-hidden="true">
          <MarqueeContent items={items} />
          <MarqueeContent items={items} />
        </div>
      </div>

      <section className="steps-strip" id="how-it-works" aria-label={t.how}>
        {t.steps.map((step, index) => (
          <div className="step-item" key={step} data-reveal><span className="step-number">0{index + 1}</span><span>{step}</span>{index < 2 && <span className="step-divider" />}</div>
        ))}
      </section>

      <section className="templates-section" id="templates">
        <div className="section-heading">
          <div data-reveal><p className="eyebrow">[01] {t.theme}</p><h2>{t.select} <span>{t.frame}</span></h2><p className="section-description">{t.options}</p></div>
          <span className="item-count" data-reveal>{t.list}</span>
        </div>
        <TemplateGallery scope="home" />
      </section>

      <section className="community-section" id="community">
        <div className="section-heading">
          <div data-reveal><p className="eyebrow">[02] {t.wallLabel}</p><h2>{t.community} <span>{t.together}</span></h2><p className="section-description">{t.latest}</p></div>
          <Link className="text-link" href="/feed" data-reveal>{t.all} <span>→</span></Link>
        </div>
        <PublicFeed compact />
      </section>

      <ArchiveGallery
        compact
        images={[
          "Adobe_20201231_170705.jpg",
          "Adobe_20201231_170720.jpg",
          "Adobe_20201231_170832.jpg",
          "Adobe_20201231_170846.jpg",
          "Adobe_20201231_170909.jpg",
          "Adobe_20201231_171126.jpg",
          "Adobe_20201231_171141.jpg",
          "Adobe_20201231_171155.jpg",
        ]}
      />

      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
