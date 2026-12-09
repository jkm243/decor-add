import type { Metadata } from "next";
import { LanguageProvider } from "@/app/components/LanguageProvider";
import "./globals.css";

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
    <html lang="fr">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
