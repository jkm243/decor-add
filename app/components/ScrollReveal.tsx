"use client";

import { useEffect } from "react";

/**
 * Anime à l'entrée du viewport tous les éléments marqués `data-reveal`.
 * Observe aussi le DOM pour couvrir les grilles chargées en asynchrone.
 */
export default function ScrollReveal() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();

    function reveal(element: Element) {
      element.classList.add("is-revealed");
    }

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      document.querySelectorAll("[data-reveal]").forEach(reveal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    function scan(root: ParentNode) {
      root.querySelectorAll("[data-reveal]").forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          reveal(element);
        } else {
          observer.observe(element);
        }
      });
    }

    scan(document);
    const mutation = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (element.matches("[data-reveal]") && !seen.has(element)) {
              seen.add(element);
              observer.observe(element);
            }
            scan(element);
          }
        });
      }
    });
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, []);

  return null;
}
