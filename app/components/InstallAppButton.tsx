"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/app/components/LanguageProvider";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Bouton « Installer l’application » du pied de page.
 * Utilise l’invite native du navigateur quand elle existe (Chrome, Edge, Android),
 * sinon affiche les instructions (iPhone/iPad, navigateurs sans invite).
 */
export default function InstallAppButton() {
  const { language } = useLanguage();
  const isFrench = language === "FR";
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setShowHelp(false);
      setInstalled(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (isStandalone || installed) return null;

  async function install() {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setPromptEvent(null);
      if (choice.outcome === "accepted") setShowHelp(false);
      return;
    }
    setShowHelp((open) => !open);
  }

  return (
    <span className="footer-install">
      <button className="footer-install-btn" type="button" onClick={() => void install()}>
        ⤓ {isFrench ? "Installer l’application" : "Install the app"}
      </button>
      {showHelp && (
        <span className="footer-install-help" role="status">
          {isFrench
            ? "Sur iPhone / iPad : touche Partager puis « Sur l’écran d’accueil ». Sur ordinateur : menu du navigateur puis « Installer l’application »."
            : "On iPhone / iPad: tap Share then “Add to Home Screen”. On desktop: browser menu then “Install app”."}
        </span>
      )}
    </span>
  );
}
