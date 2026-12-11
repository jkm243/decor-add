"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageProvider";

export default function ArchiveGallery({
  images,
  compact = false,
}: {
  images: string[];
  compact?: boolean;
}) {
  const { language } = useLanguage();
  const copy = language === "FR"
    ? {
        eyebrow: "ARCHIVES / HALL OF FAME · 2017–2021",
        title: "Les souvenirs",
        accent: "restent.",
        description: "Un retour en images sur les fêtes et les moments partagés au fil des années.",
        all: "Voir toutes les photos",
        count: `${images.length} photos`,
        back: "Retour à l’accueil",
        imageAlt: (index: number) => `Souvenir d’archive ${index + 1}`,
      }
    : {
        eyebrow: "ARCHIVES / HALL OF FAME · 2017–2021",
        title: "Good times",
        accent: "stay.",
        description: "A look back at the celebrations and moments shared over the years.",
        all: "Explore all photos",
        count: `${images.length} photos`,
        back: "Back to home",
        imageAlt: (index: number) => `Archive memory ${index + 1}`,
      };

  return (
    <section className={`archive-section ${compact ? "archive-preview" : "archive-full"}`} id={compact ? "archives" : undefined}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">[04] {copy.eyebrow}</p>
          <h2>{copy.title} <span>{copy.accent}</span></h2>
          <p className="section-description">{copy.description}</p>
        </div>
        {compact
          ? <Link className="text-link" href="/archives">{copy.all} <span>→</span></Link>
          : <span className="item-count">{copy.count}</span>}
      </div>
      <div className="archive-grid">
        {images.map((image, index) => (
          <figure className="archive-card" key={image}>
            <Image
              src={`/archives/${encodeURIComponent(image)}`}
              alt={copy.imageAlt(index)}
              fill
              sizes={compact ? "(max-width: 600px) 44vw, (max-width: 850px) 22vw, 135px" : "(max-width: 600px) 44vw, (max-width: 900px) 30vw, 250px"}
              quality={70}
            />
            <figcaption>{String(index + 1).padStart(2, "0")}</figcaption>
          </figure>
        ))}
      </div>
      {!compact && <Link className="archive-back-link" href="/">{copy.back} <span>←</span></Link>}
    </section>
  );
}
