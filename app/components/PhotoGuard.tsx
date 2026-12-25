"use client";

import { useEffect } from "react";

/**
 * Protection des photos de personnes et dissuasion anti-capture :
 * - clic droit, glisser-déposer, copie et appui long neutralisés dans les zones
 *   `data-photo-protect` (le contenu du site, lui, reste librement capturable) ;
 * - masquage instantané (flou + opacité 0) du canevas d'aperçu et des photos
 *   publiques dès que l'onglet perd le focus / devient caché, ou lors des
 *   raccourcis de capture (PrintScreen, Ctrl/Cmd+S, Cmd+Shift+3/4/5).
 * Aucune page web ne peut empêcher une capture matérielle (appareil photo
 * externe, capture système non signalée au navigateur).
 */
export default function PhotoGuard() {
  useEffect(() => {
    const root = document.documentElement;
    let blurred = false;
    let hidden = document.visibilityState === "hidden";
    let maskUntil = 0;
    let maskTimer: number | null = null;

    const applyMask = () => {
      const shouldMask = blurred || hidden || Date.now() < maskUntil;
      root.classList.toggle("privacy-masked", shouldMask);
    };
    const shieldFor = (milliseconds: number) => {
      maskUntil = Math.max(maskUntil, Date.now() + milliseconds);
      applyMask();
      if (maskTimer !== null) window.clearTimeout(maskTimer);
      maskTimer = window.setTimeout(() => {
        maskTimer = null;
        applyMask();
      }, milliseconds + 80);
    };

    const isProtected = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("[data-photo-protect]"));

    const blockContextMenu = (event: MouseEvent) => {
      if (isProtected(event.target)) event.preventDefault();
    };
    const blockDrag = (event: DragEvent) => {
      if (isProtected(event.target)) event.preventDefault();
    };
    const blockCopy = (event: ClipboardEvent) => {
      if (isProtected(event.target)) event.preventDefault();
    };
    const onVisibilityChange = () => {
      hidden = document.visibilityState === "hidden";
      applyMask();
    };
    const onWindowBlur = () => {
      blurred = true;
      applyMask();
    };
    const onWindowFocus = () => {
      blurred = false;
      applyMask();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      const lower = key.toLowerCase();
      const isSave = (event.ctrlKey || event.metaKey) && !event.altKey && lower === "s";
      const isPrintScreen = key === "PrintScreen";
      const isMacScreenshot = event.metaKey && event.shiftKey && ["3", "4", "5"].includes(key);
      if (!isSave && !isPrintScreen && !isMacScreenshot) return;
      if (isSave || isPrintScreen) event.preventDefault();
      // Ctrl+Shift+S (enregistrer sous) est aussi couvert par isSave.
      shieldFor(2000);
    };

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("dragstart", blockDrag);
    document.addEventListener("copy", blockCopy);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("focus", onWindowFocus);
    window.addEventListener("keydown", onKeyDown);
    applyMask();

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("dragstart", blockDrag);
      document.removeEventListener("copy", blockCopy);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("focus", onWindowFocus);
      window.removeEventListener("keydown", onKeyDown);
      if (maskTimer !== null) window.clearTimeout(maskTimer);
      root.classList.remove("privacy-masked");
    };
  }, []);

  return null;
}
