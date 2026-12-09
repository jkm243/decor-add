import type { Metadata } from "next";
import Script from "next/script";
import "../style.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Afro-Latino Carnaval — Создай свое промо-видео",
  description:
    "Персонализируйте фото или видео в стиле Afro-Latino Carnaval.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        {children}
        <Script src="/script.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
