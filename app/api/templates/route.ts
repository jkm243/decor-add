import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { featuredTemplates } from "@/app/lib/templates";

export const dynamic = "force-dynamic";

type GalleryItem = {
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

const HOME_LIMIT = 6;
const NEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

function decorate(items: Omit<GalleryItem, "badge">[], newestIds: string[], bestsellerIds: string[]): GalleryItem[] {
  return items.map((item) => ({
    ...item,
    badge: bestsellerIds.includes(item.id)
      ? "BESTSELLER"
      : newestIds.includes(item.id)
        ? "NOUVEAU"
        : null,
  }));
}

export async function GET(request: Request) {
  const scope = new URL(request.url).searchParams.get("scope") === "home" ? "home" : "all";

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
    return NextResponse.json(scope === "home" ? fallback.slice(0, HOME_LIMIT) : fallback, {
      headers: { "Cache-Control": "no-store" },
    });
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

  if (scope === "all") {
    return NextResponse.json(allItems, { headers: { "Cache-Control": "no-store" } });
  }

  // Accueil : les bestsellers d'abord, puis les nouveautés, sans doublon.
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

  return NextResponse.json(curated.slice(0, HOME_LIMIT), { headers: { "Cache-Control": "no-store" } });
}
