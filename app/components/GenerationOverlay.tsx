"use client";

import { useLanguage } from "@/app/components/LanguageProvider";

/** Overlay plein écran, bloquant, affiché pendant la génération/sauvegarde. */
export default function GenerationOverlay({
  percent,
  message,
}: {
  percent: number;
  message: string;
}) {
  const { language } = useLanguage();
  const safe = Math.max(0, Math.min(100, Math.round(percent)));
  const isFrench = language === "FR";

  return (
    <div
      className="generation-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-label={isFrench ? "Génération en cours" : "Generation in progress"}
      aria-busy="true"
    >
      <div className="generation-overlay-card">
        <div className="generation-brand">✦ DECOR-ADD</div>
        <div className="generation-spinner" aria-hidden="true" />
        <div className="generation-percent" aria-hidden="true">{safe}%</div>
        <div
          className="generation-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={safe}
          aria-valuetext={`${safe}%`}
        >
          <span style={{ width: `${safe}%` }} />
        </div>
        <p className="generation-message" aria-live="polite">{message}</p>
        <p className="generation-warning">
          {isFrench ? "Ne ferme pas cette page" : "Do not close this page"}
        </p>
      </div>
    </div>
  );
}
