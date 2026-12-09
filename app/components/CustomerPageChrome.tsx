"use client";

import Link from "next/link";
import { LanguageSwitcher, useLanguage } from "@/app/components/LanguageProvider";

export function CustomerPageHeader({ page }: { page: "home" | "my-creations" }) {
  const { language } = useLanguage();
  return (
    <header className="site-header">
      <Link className="brand" href="/">
        <span className="brand-mark">d<span>+</span></span>
        <span>decor<span className="brand-light">add</span></span>
      </Link>
      <div className="header-actions">
        <LanguageSwitcher />
        <Link className="header-admin" href={page === "home" ? "/" : "/mes-creations"}>
          {page === "home"
            ? language === "FR" ? "Accueil" : "Home"
            : language === "FR" ? "Mes créations" : "My creations"} <span>↗</span>
        </Link>
      </div>
    </header>
  );
}

export function CustomerPageIntro({ page, title }: { page: "creations" | "creation"; title?: string }) {
  const { language } = useLanguage();
  if (page === "creations") {
    return (
      <>
        <p className="eyebrow">{language === "FR" ? "VOTRE ESPACE PERSONNEL" : "YOUR PERSONAL SPACE"}</p>
        <h1>{language === "FR" ? <>Mes <span>créations.</span></> : <>My <span>creations.</span></>}</h1>
        <p className="section-description">{language === "FR"
          ? "Retrouvez vos médias sauvegardés et gérez votre espace cloud privé."
          : "Find your saved media and manage your private cloud storage."}</p>
      </>
    );
  }
  return (
    <>
      <p className="eyebrow">{language === "FR" ? "VOTRE CRÉATION EST PRÊTE" : "YOUR CREATION IS READY"}</p>
      <h1>{language === "FR" ? <>Vos vœux sont <span>enregistrés.</span></> : <>Your wishes are <span>saved.</span></>}</h1>
      <p className="section-description">{language === "FR"
        ? <>Votre visuel « {title} » est sauvegardé dans votre espace cloud.</>
        : <>Your “{title}” creation is saved in your cloud space.</>}</p>
    </>
  );
}
