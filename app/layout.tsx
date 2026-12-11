import type { Metadata } from "next";
import localFont from "next/font/local";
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
  return (
    <html lang="fr" className={saira.variable}>
      <body className={saira.className}>
        <noscript>
          <style>{`[data-reveal]{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <LanguageProvider>
          <ScrollReveal />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
