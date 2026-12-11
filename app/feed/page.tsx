"use client";

import PublicFeed from "@/app/components/PublicFeed";
import SiteHeader from "@/app/components/SiteHeader";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";
import { useLanguage } from "@/app/components/LanguageProvider";

export default function FeedPage() {
  const { language } = useLanguage();
  return (
    <main className="simple-page" id="top">
      <SiteHeader active="feed" />
      <section className="simple-content">
        <p className="eyebrow">[02] {language === "FR" ? "LE MUR DE LA COMMUNAUTÉ" : "THE COMMUNITY WALL"}</p>
        <h1>{language === "FR" ? <>Vos vœux, <span>tous ensemble.</span></> : <>Your wishes, <span>together.</span></>}</h1>
        <p className="section-description">{language === "FR" ? "Les créations partagées par la communauté pour Noël et le Nouvel An." : "Community creations shared for Christmas and New Year."}</p>
        <PublicFeed />
      </section>
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
