/**
 * Suivi d'événements GA4 côté client.
 * Sans risque : si le script Google Analytics n'est pas chargé (pas de
 * NEXT_PUBLIC_GA_ID, développement local, bloqueur de publicité), la fonction
 * ne fait rien.
 */

export type TrackParams = Record<string, string | number | boolean>;

type GtagFunction = (command: "event", eventName: string, params?: TrackParams) => void;

declare global {
  interface Window {
    gtag?: GtagFunction;
  }
}

export function trackEvent(eventName: string, params?: TrackParams): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", eventName, params);
}
