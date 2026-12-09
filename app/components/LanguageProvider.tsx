"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type Language = "FR" | "EN";

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("FR");

  useEffect(() => {
    const stored = localStorage.getItem("decoradd-language");
    if (stored === "FR" || stored === "EN") setLanguageState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language.toLowerCase();
    localStorage.setItem("decoradd-language", language);
  }, [language]);

  function setLanguage(nextLanguage: Language) {
    setLanguageState(nextLanguage);
    localStorage.setItem("decoradd-language", nextLanguage);
    document.documentElement.lang = nextLanguage.toLowerCase();
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider.");
  return context;
}

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="editor-language language-switcher" aria-label="Language">
      <button className={`lang-btn ${language === "FR" ? "active" : ""}`} onClick={() => setLanguage("FR")} type="button">FR</button>
      <button className={`lang-btn ${language === "EN" ? "active" : ""}`} onClick={() => setLanguage("EN")} type="button">EN</button>
    </div>
  );
}
