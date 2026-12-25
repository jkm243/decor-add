"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import CreationActions from "@/app/components/CreationActions";
import { useLanguage } from "@/app/components/LanguageProvider";

export type OwnedCreation = {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  fileSize: number;
  templateTitle: string;
  createdAt: string;
};

function formatBytes(bytes: number, language: "FR" | "EN") {
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${language === "FR" ? "Mo" : "MB"}`;
}

export default function MyCreations({
  initialCreations,
  storageUsed,
  storageLimit,
}: {
  initialCreations: OwnedCreation[];
  storageUsed: number;
  storageLimit: number;
}) {
  const { language } = useLanguage();
  const [creations, setCreations] = useState(initialCreations);
  const [used, setUsed] = useState(storageUsed);
  const [error, setError] = useState("");
  const percent = storageLimit ? Math.min((used / storageLimit) * 100, 100) : 0;

  async function removeCreation(creation: OwnedCreation) {
    if (!window.confirm(language === "FR" ? "Supprimer cette création et libérer l’espace utilisé ?" : "Delete this creation and free up storage?")) return;
    setError("");
    try {
      const response = await fetch(`/api/creations/${creation.id}`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? (language === "FR" ? "Suppression impossible." : "Delete failed."));
        return;
      }
      setCreations((current) => current.filter((item) => item.id !== creation.id));
      setUsed((current) => Math.max(0, current - creation.fileSize));
    } catch {
      setError(language === "FR" ? "Connexion impossible. Réessayez." : "Network error. Please try again.");
    }
  }

  return (
    <section className="my-creations-content">
      <div className="storage-summary">
        <div><p className="eyebrow">{language === "FR" ? "VOTRE ESPACE" : "YOUR STORAGE"}</p><h2>{formatBytes(used, language)} <span>/ {formatBytes(storageLimit, language)}</span></h2></div>
        <div className="storage-track"><i style={{ width: `${percent}%` }} /></div>
        <p>{language === "FR" ? "Supprimez vos anciennes créations pour libérer de l’espace." : "Delete older creations to free up space."}</p>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {creations.length ? (
        <div className="my-creations-grid">
          {creations.map((creation) => (
            <article className="my-creation-card" key={creation.id}>
              <Link href={`/creation/${creation.id}`} className="my-creation-media" data-photo-protect>
                {creation.mediaType === "VIDEO"
                  ? <video src={creation.mediaUrl} muted playsInline preload="metadata" crossOrigin="anonymous" />
                  : <Image src={creation.mediaUrl} alt={creation.templateTitle} width={720} height={1280} loading="lazy" unoptimized crossOrigin="anonymous" />}
              </Link>
              <div className="my-creation-meta"><strong>{creation.templateTitle}</strong><span>{new Date(creation.createdAt).toLocaleDateString(language === "FR" ? "fr-FR" : "en-US")} · {formatBytes(creation.fileSize, language)}</span></div>
              <CreationActions creationId={creation.id} title={creation.templateTitle} mediaType={creation.mediaType} />
              <button className="table-action danger-action" type="button" onClick={() => void removeCreation(creation)}>{language === "FR" ? "Supprimer cette création" : "Delete this creation"}</button>
            </article>
          ))}
        </div>
      ) : <p className="feed-empty">{language === "FR" ? "Aucune création pour le moment." : "No creations yet."} <Link href="/">{language === "FR" ? "Choisissez un cadre festif" : "Choose a festive frame"} ↗</Link></p>}
    </section>
  );
}
