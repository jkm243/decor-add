"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { featuredTemplates } from "@/app/lib/templates";
import { trackEvent } from "@/app/lib/analytics";
import { useLanguage } from "@/app/components/LanguageProvider";

type GalleryTemplate = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  creationCount: number;
  badge: "BESTSELLER" | "NOUVEAU" | null;
};

export default function TemplateGallery({ scope = "all" }: { scope?: "home" | "all" }) {
  const { language } = useLanguage();
  const [templates, setTemplates] = useState<GalleryTemplate[]>(
    featuredTemplates.map((template, index) => ({
      ...template,
      creationCount: 0,
      badge: index === 0 ? "BESTSELLER" : index < 3 ? "NOUVEAU" : null,
    })),
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tous");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadTemplates() {
      try {
        const response = await fetch(`/api/templates${scope === "home" ? "?scope=home" : ""}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Les cadres sont temporairement indisponibles.");
        const records = (await response.json()) as Array<{
          id: string;
          title: string;
          category: string;
          description: string;
          image?: string;
          overlayUrl?: string;
          creationCount?: number;
          badge?: "BESTSELLER" | "NOUVEAU" | null;
        }>;
        if (!active) return;
        setTemplates(records.map((record) => ({
          id: record.id,
          title: record.title,
          category: typeof record.category === "string" && record.category.trim()
            ? record.category
            : "Fêtes",
          description: record.description,
          image: record.image ?? record.overlayUrl ?? "",
          creationCount: record.creationCount ?? 0,
          badge: record.badge ?? null,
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
  }, [scope]);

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

  const badgeLabel = (badge: GalleryTemplate["badge"]) => {
    if (!badge) return "";
    if (badge === "BESTSELLER") return language === "FR" ? "BESTSELLER" : "BESTSELLER";
    return language === "FR" ? "NOUVEAU" : "NEW";
  };

  return (
    <>
      {scope === "all" && (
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
      )}
      {loadError && <p className="template-load-error" role="status">{language === "FR" ? loadError : "Online frames are unavailable. Default frames are still shown."}</p>}
      {filteredTemplates.length ? (
        <div className={scope === "home" ? "template-grid template-grid-home" : "template-grid"}>
          {filteredTemplates.map((template, index) => {
            const editorHref = `/editor/${encodeURIComponent(template.id)}`;
            const editorLabel = `${language === "FR" ? "Personnaliser" : "Personalize"} ${template.title}`;
            const trackSelection = () => trackEvent("template_selected", {
              template_id: template.id,
              template_title: template.title,
              category: template.category,
            });
            return (
              <article className="template-card" key={template.id}>
                <div className="template-card-head">
                  <span className="template-index">{String(index + 1).padStart(2, "0")} / {String(filteredTemplates.length).padStart(2, "0")}</span>
                  <span className="template-card-tags">
                    {template.badge && <span className={`template-badge template-badge-${template.badge.toLowerCase()}`}>{badgeLabel(template.badge)}</span>}
                    <Link className="template-open" href={editorHref} aria-label={editorLabel} onClick={trackSelection}>↗</Link>
                  </span>
                </div>
                <Link className="template-image-link" href={editorHref} aria-label={editorLabel} onClick={trackSelection}>
                  <div className="template-image">
                    <span className="template-frame-guide" aria-hidden="true" />
                    <Image src={template.image} alt="" width={720} height={1280} unoptimized crossOrigin="anonymous" />
                  </div>
                </Link>
                <div className="template-meta">
                  <div><h3>{template.title}</h3><p>{template.description}</p></div>
                  <span className="template-category">{language === "FR" && template.category === "Nouvel An" ? "NOUVEL AN" : language === "FR" ? template.category.toUpperCase() : categoryLabel(template.category).toUpperCase()}</span>
                  <Link className="template-cta" href={editorHref} aria-label={editorLabel} onClick={trackSelection}>↗</Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="template-empty">{language === "FR" ? "Aucun cadre actif pour le moment. Revenez bientôt découvrir de nouveaux cadres." : "No active frames yet. Come back soon to discover new designs."}</div>
      )}
      {scope === "home" && (
        <div className="template-more-row">
          <p className="section-description">
            {language === "FR"
              ? "Les bestsellers et les nouveautés de la campagne. La galerie complète évolue à chaque nouveau cadre."
              : "Campaign bestsellers and new arrivals. The full gallery grows with every new frame."}
          </p>
          <Link className="button button-outline" href="/galerie">
            {language === "FR" ? "Voir tous les cadres" : "View all frames"} <span>→</span>
          </Link>
        </div>
      )}
    </>
  );
}
