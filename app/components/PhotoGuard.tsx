"use client";

import { useEffect } from "react";

/**
 * Décourage la copie des photos de personnes affichées sur le site :
 * clic droit, glisser-déposer et appui long sont neutralisés dans les zones
 * marquées `data-photo-protect`. Le reste du site (textes, interface) reste
 * librement capturable. Aucune page web ne peut empêcher une capture d'écran
 * système ni la photo d'un écran avec un autre appareil.
 */
export default function PhotoGuard() {
  useEffect(() => {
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

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("dragstart", blockDrag);
    document.addEventListener("copy", blockCopy);
    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("dragstart", blockDrag);
      document.removeEventListener("copy", blockCopy);
    };
  }, []);

  return null;
}
