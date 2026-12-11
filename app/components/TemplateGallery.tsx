"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { featuredTemplates } from "@/app/lib/templates";
import { useLanguage } from "@/app/components/LanguageProvider";

type GalleryTemplate = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
};

export default function TemplateGallery() {
  const { language } = useLanguage();
  const [templates, setTemplates] = useState<GalleryTemplate[]>(featuredTemplates);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tous");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadTemplates() {
      try {
        const response = await fetch("/api/templates", { cache: "no-store" });
        if (!response.ok) throw new Error("Les cadres sont temporairement indisponibles.");
        const records = (await response.json()) as Array<{
          id: string;
          title: string;
          category: string;
          description: string;
          image?: string;
          overlayUrl?: string;
        }>;
        if (!active) return;
        setTemplates(records.map((record) => ({
          id: record.id,
          title: record.title,
          category: record.category,
          description: record.description,
          image: record.image ?? record.overlayUrl ?? "",
        })));
        setLoadError("");
      } catch {
        if (active) setLoadError("Les cadres en ligne ne sont pas disponibles. Les cadres par défaut restent affichés.");
      }
    }

    void loadTemplates();
    return () => {
      active = false;
    };
  }, []);

  const categories = ["Tous", ...new Set(templates.map((item) => item.category))];
  const categoryLabel = (item: string) => {
    if (item === "Tous") return language === "FR" ? "Tous" : "All";
    if (language === "EN" && item === "Noël") return "Christmas";
    if (language === "EN" && item === "Nouvel An") return "New Year";
    if (language === "EN" && item === "Fêtes") return "Holidays";
    return item;
  };
  const filteredTemplates = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return templates.filter((template) => {
      const matchesCategory = category === "Tous" || template.category === category;
      const matchesSearch = !search ||
        `${template.title} ${template.category} ${template.description}`.toLocaleLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, query, templates]);

  return (
    <>
      <div className="template-tools">
        <label className="template-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder={language === "FR" ? "Rechercher un cadre…" : "Search frames…"} value={query} onChange={(event) => setQuery(event.target.value)} aria-label={language === "FR" ? "Rechercher un cadre" : "Search frames"} />
          <kbd>⌕</kbd>
        </label>
        <div className="template-filters" aria-label={language === "FR" ? "Filtrer par catégorie" : "Filter by category"}>
          {categories.map((item) => (
            <button className={category === item ? "filter-chip selected" : "filter-chip"} key={item} onClick={() => setCategory(item)} type="button">{categoryLabel(item)}</button>
          ))}
        </div>
      </div>
      {loadError && <p className="template-load-error" role="status">{language === "FR" ? loadError : "Online frames are unavailable. Default frames are still shown."}</p>}
      {filteredTemplates.length ? (
        <div className="template-grid">
          {filteredTemplates.map((template, index) => (
            <article className="template-card" key={template.id}>
              <Link className="template-image-link" href={`/editor/${encodeURIComponent(template.id)}`} aria-label={`${language === "FR" ? "Personnaliser" : "Personalize"} ${template.title}`}>
                <div className="template-image">
                  <Image src={template.image} alt="" width={720} height={1280} unoptimized crossOrigin="anonymous" />
                  <span className="template-index">{String(index + 1).padStart(2, "0")} / {String(filteredTemplates.length).padStart(2, "0")}</span>
                  <span className="template-open" aria-hidden="true">↗</span>
                </div>
              </Link>
              <div className="template-meta">
                <div><h3>{template.title}</h3><p>{template.description}</p></div>
                <span className="template-category">{language === "FR" && template.category === "Nouvel An" ? "NOUVEL AN" : language === "FR" ? template.category.toUpperCase() : categoryLabel(template.category).toUpperCase()}</span>
                <Link className="template-cta" href={`/editor/${encodeURIComponent(template.id)}`} aria-label={`${language === "FR" ? "Personnaliser" : "Personalize"} ${template.title}`}>↗</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="template-empty">{language === "FR" ? "Aucun cadre actif pour le moment. Revenez bientôt découvrir de nouveaux cadres." : "No active frames yet. Come back soon to discover new designs."}</div>
      )}
    </>
  );
}
