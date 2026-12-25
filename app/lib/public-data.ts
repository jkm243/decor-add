import { unstable_cache } from "next/cache";
import { prisma } from "@/app/lib/prisma";
import { getOptimizedMediaUrl, getVideoPosterUrl } from "@/app/lib/cloudinary";
import { featuredTemplates } from "@/app/lib/templates";

/* ------------------------------------------------------------------ */
/* Galerie publique (accueil + /galerie)                               */
/* ------------------------------------------------------------------ */

export type GalleryItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string;
  overlayUrl: string;
  creationCount: number;
  badge: "BESTSELLER" | "NOUVEAU" | null;
};

type GalleryPayload = { all: GalleryItem[]; home: GalleryItem[] };

const HOME_LIMIT = 6;
const NEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

function decorate(
  items: Omit<GalleryItem, "badge">[],
  newestIds: string[],
  bestsellerIds: string[],
): GalleryItem[] {
  return items.map((item) => ({
    ...item,
    badge: bestsellerIds.includes(item.id)
      ? "BESTSELLER"
      : newestIds.includes(item.id)
        ? "NOUVEAU"
        : null,
  }));
}

async function loadGallery(): Promise<GalleryPayload> {
  const [templates, storedCount] = await Promise.all([
    prisma.template.findMany({
      where: { isActive: true },
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        description: true,
        overlayUrl: true,
        createdAt: true,
        _count: { select: { creations: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.template.count(),
  ]);

  if (storedCount === 0) {
    const fallback: GalleryItem[] = featuredTemplates.map((template, index) => ({
      ...template,
      creationCount: 0,
      badge: index === 0 ? "BESTSELLER" : index < 3 ? "NOUVEAU" : null,
    }));
    return { all: fallback, home: fallback.slice(0, HOME_LIMIT) };
  }

  const now = Date.now();
  const bestsellerIds = [...templates]
    .filter((template) => template._count.creations > 0)
    .sort((a, b) => b._count.creations - a._count.creations)
    .slice(0, 3)
    .map((template) => template.id);
  const newestIds = templates
    .filter((template) => now - template.createdAt.getTime() < NEW_WINDOW_MS)
    .slice(0, 3)
    .map((template) => template.id);

  const allItems = decorate(
    templates.map((template) => ({
      id: template.id,
      slug: template.slug,
      title: template.title,
      category: template.category,
      description: template.description,
      image: template.overlayUrl,
      overlayUrl: template.overlayUrl,
      creationCount: template._count.creations,
    })),
    newestIds,
    bestsellerIds,
  );

  // Accueil : bestsellers d'abord, puis nouveautés, sans doublon.
  const curated: GalleryItem[] = [];
  const seen = new Set<string>();
  for (const id of [...bestsellerIds, ...newestIds]) {
    const item = allItems.find((candidate) => candidate.id === id);
    if (item && !seen.has(id)) {
      curated.push(item);
      seen.add(id);
    }
  }
  for (const item of allItems) {
    if (curated.length >= HOME_LIMIT) break;
    if (!seen.has(item.id)) {
      curated.push(item);
      seen.add(item.id);
    }
  }

  return { all: allItems, home: curated.slice(0, HOME_LIMIT) };
}

/** Cache Next (Data Cache) : la base n'est interrogée qu'une fois par fenêtre. */
export const getGallery = unstable_cache(loadGallery, ["decoradd-gallery-v1"], {
  revalidate: 120,
  tags: ["templates"],
});

/* ------------------------------------------------------------------ */
/* Mur public                                                          */
/* ------------------------------------------------------------------ */

export type PublicFeedItem = {
  id: string;
  mediaUrl: string;
  previewUrl: string;
  mediaType: "IMAGE" | "VIDEO";
  createdAt: string;
  templateTitle: string;
};

async function loadFeed(): Promise<PublicFeedItem[]> {
  const creations = await prisma.creation.findMany({
    where: { isPublic: true, publicId: { not: null } },
    take: 48,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      publicId: true,
      mediaUrl: true,
      mediaType: true,
      createdAt: true,
      template: { select: { title: true } },
    },
  });
  return creations.map((item) => ({
    id: item.id,
    mediaUrl: item.mediaUrl,
    previewUrl: item.publicId
      ? item.mediaType === "VIDEO"
        ? getVideoPosterUrl(item.publicId)
        : getOptimizedMediaUrl(item.publicId, "image")
      : item.mediaUrl,
    mediaType: item.mediaType,
    createdAt: item.createdAt.toISOString(),
    templateTitle: item.template.title,
  }));
}

export const getPublicFeedItems = unstable_cache(loadFeed, ["decoradd-feed-v1"], {
  revalidate: 30,
  tags: ["public-feed"],
});
