import type { Metadata } from "next";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@next/third-parties/google";
import { LanguageProvider } from "@/app/components/LanguageProvider";
import ScrollReveal from "@/app/components/ScrollReveal";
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
  title: "DecorAdd — Vos vœux de Noël et du Nouvel An",
  description:
    "Personnalisez et partagez vos photos et vidéos avec les cadres festifs de la campagne.",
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
        <LanguageProvider>
          <ScrollReveal />
          {children}
        </LanguageProvider>
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  );
}
