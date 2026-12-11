"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/app/components/LanguageProvider";

const PAGE_SIZE = 24;

export default function ArchiveGallery({
  images,
  compact = false,
}: {
  images: string[];
  compact?: boolean;
}) {
  const { language } = useLanguage();
  const isFrench = language === "FR";
  const copy = isFrench
    ? {
        eyebrow: "ARCHIVES / HALL OF FAME · 2017–2021",
        title: "Les souvenirs",
        accent: "restent.",
        description: "Un retour en images sur les fêtes et les moments partagés au fil des années. Ouvrez une photo pour la voir en grand et la télécharger.",
        all: "Voir toutes les photos",
        count: `${images.length} photos`,
        back: "Retour à l’accueil",
        imageAlt: (index: number) => `Souvenir d’archive ${index + 1}`,
        download: "Télécharger",
        open: "Agrandir",
        more: "Voir plus de photos",
        shown: (shown: number, total: number) => `${shown} sur ${total} photos affichées`,
        close: "Fermer la visionneuse",
        previous: "Photo précédente",
        next: "Photo suivante",
      }
    : {
        eyebrow: "ARCHIVES / HALL OF FAME · 2017–2021",
        title: "Good times",
        accent: "stay.",
        description: "A look back at the celebrations and moments shared over the years. Open a photo to view it large and download it.",
        all: "Explore all photos",
        count: `${images.length} photos`,
        back: "Back to home",
        imageAlt: (index: number) => `Archive memory ${index + 1}`,
        download: "Download",
        open: "Enlarge",
        more: "Load more photos",
        shown: (shown: number, total: number) => `${shown} of ${total} photos shown`,
        close: "Close viewer",
        previous: "Previous photo",
        next: "Next photo",
      };

  const [visibleCount, setVisibleCount] = useState(() => (compact ? images.length : Math.min(PAGE_SIZE, images.length)));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleImages = useMemo(() => images.slice(0, visibleCount), [images, visibleCount]);
  const activeImage = activeIndex === null ? null : images[activeIndex];

  const step = useCallback((direction: 1 | -1) => {
    setActiveIndex((current) => {
      if (current === null) return current;
      return (current + direction + images.length) % images.length;
    });
  }, [images.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    }
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex, step]);

  return (
    <section className={`archive-section ${compact ? "archive-preview" : "archive-full"}`} id={compact ? "archives" : undefined}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">[04] {copy.eyebrow}</p>
          <h2 data-reveal>{copy.title} <span>{copy.accent}</span></h2>
          <p className="section-description">{copy.description}</p>
        </div>
        {compact
          ? <Link className="text-link" href="/archives">{copy.all} <span>→</span></Link>
          : <span className="item-count">{copy.count}</span>}
      </div>
      <div className={compact ? "archive-grid archive-grid-compact" : "archive-grid"}>
        {visibleImages.map((image, index) => {
          const source = `/archives/${encodeURIComponent(image)}`;
          return (
            <figure className="archive-card" key={image} data-reveal>
              <button className="archive-open" type="button" onClick={() => setActiveIndex(index)} aria-label={`${copy.open} — ${copy.imageAlt(index)}`}>
                <Image
                  src={source}
                  alt={copy.imageAlt(index)}
                  fill
                  sizes={compact ? "(max-width: 600px) 44vw, (max-width: 850px) 22vw, 135px" : "(max-width: 600px) 44vw, (max-width: 900px) 30vw, 250px"}
                  quality={72}
                />
              </button>
              <a className="archive-download" href={source} download={image} aria-label={`${copy.download} — ${copy.imageAlt(index)}`}>
                ↓ <span>{copy.download}</span>
              </a>
              <figcaption>{String(index + 1).padStart(2, "0")}</figcaption>
            </figure>
          );
        })}
      </div>

      {!compact && visibleCount < images.length && (
        <div className="archive-more-row">
          <p className="section-description">{copy.shown(visibleCount, images.length)}</p>
          <button className="button button-outline" type="button" onClick={() => setVisibleCount((current) => Math.min(current + PAGE_SIZE, images.length))}>
            {copy.more} <span>↓</span>
          </button>
        </div>
      )}

      {!compact && <Link className="archive-back-link" href="/">{copy.back} <span>←</span></Link>}

      {activeImage && (
        <div className="archive-lightbox" role="dialog" aria-modal="true" aria-label={copy.imageAlt(activeIndex ?? 0)}>
          <button className="archive-lightbox-backdrop" type="button" onClick={() => setActiveIndex(null)} aria-label={copy.close} />
          <div className="archive-lightbox-body">
            <button className="archive-lightbox-close" type="button" onClick={() => setActiveIndex(null)} aria-label={copy.close}>×</button>
            <button className="archive-lightbox-nav prev" type="button" onClick={() => step(-1)} aria-label={copy.previous}>←</button>
            <figure>
              <Image
                src={`/archives/${encodeURIComponent(activeImage)}`}
                alt={copy.imageAlt(activeIndex ?? 0)}
                width={1600}
                height={1067}
                sizes="92vw"
                quality={88}
                priority
              />
              <figcaption>
                <span>{copy.imageAlt(activeIndex ?? 0)} · {String((activeIndex ?? 0) + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
                <a className="button button-primary" href={`/archives/${encodeURIComponent(activeImage)}`} download={activeImage}>
                  {copy.download} <span>↓</span>
                </a>
              </figcaption>
            </figure>
            <button className="archive-lightbox-nav next" type="button" onClick={() => step(1)} aria-label={copy.next}>→</button>
          </div>
        </div>
      )}
    </section>
  );
}
