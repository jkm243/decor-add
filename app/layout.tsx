import { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@next/third-parties/google";
import { LanguageProvider } from "@/app/components/LanguageProvider";
import ScrollReveal from "@/app/components/ScrollReveal";
import PhotoGuard from "@/app/components/PhotoGuard";
import PwaRegister from "@/app/components/PwaRegister";
import "./globals.css";

const saira = localFont({
  src: "./fonts/Saira-latin.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-saira",
  display: "swap",
});

const manrope = localFont({
  src: "./fonts/Manrope-latin.woff2",
  weight: "400 800",
  style: "normal",
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://decor-add.com"),
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "DecorAdd",
    statusBarStyle: "black-translucent",
  },
  title: "DecorAdd 2026 — Créez vos vœux de Noël & Nouvel An en photo et vidéo",
  description:
    "Personnalisez gratuitement vos photos et vidéos avec nos cadres exclusifs de Noël et du Nouvel An 2027. Création instantanée sur mobile et partage direct WhatsApp & Instagram. Une création JKM Conception.",
  keywords: [
    "cadre photo noël 2026",
    "vœux nouvel an 2027",
    "montage vidéo fêtes en ligne",
    "decor-add",
    "JKM Conception",
  ],
  openGraph: {
    title: "DecorAdd 2026 — Créez vos vœux de Noël & Nouvel An en photo et vidéo",
    description:
      "Personnalisez gratuitement vos photos et vidéos avec nos cadres exclusifs de Noël et du Nouvel An 2027. Création instantanée sur mobile et partage direct WhatsApp & Instagram. Une création JKM Conception.",
    url: "https://decor-add.com",
    siteName: "DecorAdd by JKM Conception",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DecorAdd 2026 — Créez vos vœux de Noël & Nouvel An en photo et vidéo",
    description:
      "Personnalisez gratuitement vos photos et vidéos avec nos cadres exclusifs de Noël et du Nouvel An 2027. Création instantanée sur mobile et partage direct WhatsApp & Instagram. Une création JKM Conception.",
  },
};

export const viewport: Viewport = {
  themeColor: "#360a0d",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DecorAdd",
  url: "https://decor-add.com",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "All",
  browser: "Requires JavaScript. Requires HTML5 canvas.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  creator: {
    "@type": "Organization",
    name: "JKM Conception",
    url: "https://jkmconception.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="fr" className={`${saira.variable} ${manrope.variable}`}>
      <body className={saira.className}>
        <noscript>
          <style>{`[data-reveal]{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <ScrollReveal />
          <PhotoGuard />
          <PwaRegister />
          {children}
        </LanguageProvider>
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  );
}
