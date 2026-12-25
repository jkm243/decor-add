import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DecorAdd — Vos vœux de Noël & Nouvel An en photo et vidéo",
    short_name: "DecorAdd",
    description:
      "Personnalisez gratuitement vos photos et vidéos avec nos cadres exclusifs de Noël et du Nouvel An 2027. Une création JKM Conception.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#360a0d",
    theme_color: "#360a0d",
    lang: "fr",
    dir: "ltr",
    categories: ["photo", "lifestyle", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
