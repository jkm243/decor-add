"use client";

import { useState } from "react";
import { useLanguage } from "@/app/components/LanguageProvider";
import GenerationOverlay from "@/app/components/GenerationOverlay";
import { trackEvent } from "@/app/lib/analytics";

type Props = {
  creationId: string;
  title: string;
  mediaType: "IMAGE" | "VIDEO";
};

export default function CreationActions({ creationId, title, mediaType }: Props) {
  const { language } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloadOverlay, setDownloadOverlay] = useState<{ percent: number; message: string } | null>(null);
  const filename = `mes-voeux.${mediaType === "IMAGE" ? "jpg" : "mp4"}`;
  const publicLink = typeof window === "undefined" ? "" : `${window.location.origin}/api/creations/${creationId}/media`;

  async function fetchUrl(endpoint: string) {
    const response = await fetch(endpoint, { method: "POST" });
    const result = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !result.url) throw new Error(result.error ?? (language === "FR" ? "Action indisponible." : "Action unavailable."));
    return result.url;
  }

  async function saveToDevice() {
    setError("");
    setBusy(true);
    setDownloadOverlay({
      percent: 30,
      message: language === "FR" ? "Préparation de votre visuel..." : "Preparing your visual...",
    });
    try {
      const url = await fetchUrl(`/api/creations/${creationId}/download-url`);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      trackEvent("creation_downloaded", { media_type: mediaType });
      setDownloadOverlay({
        percent: 100,
        message: language === "FR" ? "C'est prêt ! Lancement du téléchargement..." : "It's ready! Starting the download...",
      });
      await new Promise((resolve) => setTimeout(resolve, 650));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : language === "FR" ? "Téléchargement impossible." : "Download failed.");
    } finally {
      setBusy(false);
      setDownloadOverlay(null);
    }
  }

  async function countShare() {
    const response = await fetch(`/api/creations/${creationId}/share-url`, { method: "PATCH" });
    if (!response.ok) throw new Error(language === "FR" ? "Le partage n’a pas pu être comptabilisé." : "The share could not be recorded.");
  }

  async function nativeShare() {
    setError("");
    setBusy(true);
    try {
      const url = await fetchUrl(`/api/creations/${creationId}/share-url`);
      const response = await fetch(url);
      if (!response.ok) throw new Error(language === "FR" ? "Impossible de préparer le fichier à partager." : "Could not prepare the file to share.");
      const contentType = response.headers.get("content-type") ?? (mediaType === "IMAGE" ? "image/jpeg" : "video/mp4");
      const realFilename = mediaType === "IMAGE" ? "mes-voeux.jpg" : `mes-voeux.${contentType.includes("webm") ? "webm" : "mp4"}`;
      const file = new File([await response.blob()], realFilename, { type: contentType });
      if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
        throw new Error(language === "FR" ? "Le partage de fichier n’est pas disponible dans ce navigateur. Utilisez les boutons de secours." : "File sharing is not available in this browser. Use the fallback buttons.");
      }
      await navigator.share({
        files: [file],
        title: language === "FR" ? "Mes vœux !" : "My wishes!",
        text: `${language === "FR" ? "Mes vœux de Noël et du Nouvel An" : "My Christmas and New Year wishes"} — ${publicLink}`,
      });
      trackEvent("social_share_clicked", { platform: "native_share", media_type: mediaType });
      await countShare();
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : language === "FR" ? "Partage impossible." : "Sharing failed.");
    } finally {
      setBusy(false);
    }
  }

  async function fallbackShare(service: "whatsapp" | "facebook" | "copy") {
    setError("");
    const text = `${language === "FR" ? "Mes vœux de Noël et du Nouvel An" : "My Christmas and New Year wishes"}: ${publicLink}`;
    if (service === "copy") {
      try {
        await navigator.clipboard.writeText(publicLink);
        setError(language === "FR" ? "Lien copié." : "Link copied.");
        trackEvent("social_share_clicked", { platform: "copy_link", media_type: mediaType });
      } catch {
        setError(language === "FR" ? "Impossible de copier le lien." : "Could not copy the link.");
      }
      return;
    }
    const url = service === "whatsapp"
      ? `https://wa.me/?text=${encodeURIComponent(text)}`
      : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicLink)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    trackEvent("social_share_clicked", { platform: service, media_type: mediaType });
    try {
      await countShare();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : language === "FR" ? "Le partage n’a pas pu être comptabilisé." : "The share could not be recorded.");
    }
  }

  return (
    <div className="creation-actions">
      <button className="button button-primary" type="button" disabled={busy} onClick={() => void saveToDevice()}>
        {busy ? (language === "FR" ? "Préparation…" : "Preparing…") : language === "FR" ? "Enregistrer sur mon téléphone" : "Save to my phone"} <span>↓</span>
      </button>
      <button className="button button-outline" type="button" disabled={busy} onClick={() => void nativeShare()}>
        {language === "FR" ? "Partager mes vœux" : "Share my wishes"} <span>↗</span>
      </button>
      <div className="fallback-share">
        <button type="button" onClick={() => void fallbackShare("whatsapp")}>WhatsApp Web</button>
        <button type="button" onClick={() => void fallbackShare("facebook")}>Facebook</button>
        <button type="button" onClick={() => void fallbackShare("copy")}>{language === "FR" ? "Copier le lien" : "Copy link"}</button>
      </div>
      {error && <p className="form-error" role="status">{error}</p>}
      {downloadOverlay && <GenerationOverlay percent={downloadOverlay.percent} message={downloadOverlay.message} />}
    </div>
  );
}
