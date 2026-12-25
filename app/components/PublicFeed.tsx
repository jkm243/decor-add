"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/app/components/LanguageProvider";
import type { PublicFeedItem } from "@/app/lib/public-data";

type FeedCreation = PublicFeedItem;

export default function PublicFeed({
  compact = false,
  initialItems,
}: {
  compact?: boolean;
  initialItems?: FeedCreation[];
}) {
  const { language } = useLanguage();
  const [items, setItems] = useState<FeedCreation[]>(initialItems ?? []);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(Boolean(initialItems));

  useEffect(() => {
    if (initialItems) return;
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
  }, [initialItems]);

  const visibleItems = compact ? items.slice(0, 8) : items;
  if (!loaded) return null;

  return (
    <div className="public-feed-wrap">
      {error && <p className="template-load-error" role="alert">{language === "FR" ? error : "The public wall is temporarily unavailable."}</p>}
      {visibleItems.length ? (
        <div className="public-feed-grid">
          {visibleItems.map((item) => (
            <a className="public-feed-card" href={item.mediaUrl} target="_blank" rel="noreferrer" key={item.id} data-photo-protect>
              {item.mediaType === "VIDEO"
                ? <video src={item.mediaUrl} poster={item.previewUrl} muted playsInline preload="metadata" crossOrigin="anonymous" />
                : <Image src={item.previewUrl} alt={`Création ${item.templateTitle}`} width={800} height={1422} loading="lazy" unoptimized crossOrigin="anonymous" />}
              <span className="feed-card-open" aria-hidden="true">↗</span>
              <span className="feed-card-label"><strong>{item.templateTitle}</strong><small>{new Date(item.createdAt).toLocaleDateString()}</small></span>
            </a>
          ))}
        </div>
      ) : (
        <div className="feed-empty feed-empty-invite">
          <span aria-hidden="true">✦</span>
          <p>{language === "FR"
            ? "Les portes viennent d’ouvrir ! Sois le premier à afficher ton visuel sur le mur de la campagne."
            : "The doors have just opened! Be the first to feature your visual on the campaign wall."}</p>
          <Link className="button button-primary" href="/galerie">
            {language === "FR" ? "Découvrir la galerie" : "Explore the gallery"} <span>↗</span>
          </Link>
        </div>
      )}
      {compact && items.length > 8 && <Link className="feed-more" href="/feed">{language === "FR" ? "Voir tout le mur" : "View the full wall"} ↗</Link>}
    </div>
  );
}
