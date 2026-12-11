import { readdirSync } from "node:fs";
import path from "node:path";
import ArchiveGallery from "@/app/components/ArchiveGallery";
import SiteHeader from "@/app/components/SiteHeader";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";

export const metadata = {
  title: "Archives / Hall of Fame (2017–2021) — DecorAdd",
  description: "Photos souvenirs des fêtes et événements DecorAdd de 2017 à 2021.",
};

export default function ArchivesPage() {
  const archiveDirectory = path.join(process.cwd(), "public", "archives");
  const images = readdirSync(archiveDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp|avif)$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

  return (
    <main className="site-home archive-page" id="top">
      <SiteHeader active="archives" />
      <ArchiveGallery images={images} />
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
