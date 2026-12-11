"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/app/components/LanguageProvider";

type FeedCreation = {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  previewUrl: string;
  templateTitle: string;
  createdAt: string;
};

export default function PublicFeed({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage();
  const [items, setItems] = useState<FeedCreation[]>([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch("/api/feed", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Le mur public est temporairement indisponible.");
        const records = (await response.json()) as FeedCreation[];
        if (active) setItems(records);
      })
      .catch(() => {
        if (active) setError("Impossible de charger le mur pour le moment.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleItems = compact ? items.slice(0, 6) : items;
  if (!loaded) return <p className="feed-empty">{language === "FR" ? "Chargement des créations…" : "Loading creations…"}</p>;

  return (
    <div className="public-feed-wrap">
      {error && <p className="template-load-error" role="alert">{language === "FR" ? error : "The public wall is temporarily unavailable."}</p>}
      {visibleItems.length ? (
        <div className="public-feed-grid">
          {visibleItems.map((item) => (
            <a className="public-feed-card" href={item.mediaUrl} target="_blank" rel="noreferrer" key={item.id}>
              {item.mediaType === "VIDEO"
                ? <video src={item.mediaUrl} poster={item.previewUrl} muted playsInline preload="metadata" crossOrigin="anonymous" />
                : <Image src={item.previewUrl} alt={`Création ${item.templateTitle}`} width={800} height={1422} loading="lazy" unoptimized crossOrigin="anonymous" />}
              <span className="feed-card-open" aria-hidden="true">↗</span>
              <span className="feed-card-label"><strong>{item.templateTitle}</strong><small>{new Date(item.createdAt).toLocaleDateString()}</small></span>
            </a>
          ))}
        </div>
      ) : (
        <p className="feed-empty">{language === "FR" ? "Les premières créations publiques apparaîtront ici. Créez la vôtre !" : "The first public creations will appear here. Make yours!"}</p>
      )}
      {compact && items.length > 6 && <Link className="feed-more" href="/feed">{language === "FR" ? "Voir tout le mur" : "View the full wall"} ↗</Link>}
    </div>
  );
}
