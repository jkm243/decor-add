import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/app/lib/prisma";
import { featuredTemplates } from "@/app/lib/templates";

type TemplateLookup = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  overlayUrl: string;
  isActive?: boolean;
  image?: string;
  setupWarning?: string;
};

async function loadTemplate(id: string): Promise<TemplateLookup | null> {
  let record;
  try {
    record = await prisma.template.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      select: { id: true, slug: true, title: true, category: true, description: true, overlayUrl: true, isActive: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2021" || error.code === "P2022")
    ) {
      const fallback = featuredTemplates.find((template) => template.id === id || template.slug === id);
      return fallback
        ? { ...fallback, setupWarning: "La base doit être migrée avant de pouvoir enregistrer des créations." }
        : null;
    }
    // Base momentanément injoignable : on garde l'éditeur utilisable avec un
    // cadre de secours plutôt que de renvoyer une erreur 500 à l'utilisateur.
    const fallback = featuredTemplates.find((template) => template.id === id || template.slug === id);
    if (fallback) return fallback;
    throw error;
  }

  if (record) return record.isActive ? { ...record, image: record.overlayUrl } : null;
  return featuredTemplates.find((template) => template.id === id || template.slug === id) ?? null;
}

/** Cache partagé : la fiche d'un cadre n'est relue en base qu'une fois par fenêtre. */
const getTemplateCached = unstable_cache(loadTemplate, ["decoradd-template-v1"], {
  revalidate: 120,
  tags: ["templates"],
});

export async function findActiveTemplate(id: string) {
  return getTemplateCached(id);
}

export async function ensureTemplateRecord(id: string) {
  const existing = await prisma.template.findFirst({ where: { OR: [{ id }, { slug: id }] } });
  if (existing) return existing.isActive ? existing : null;

  const fallback = featuredTemplates.find((template) => template.id === id || template.slug === id);
  if (!fallback) return null;

  return prisma.template.upsert({
    where: { slug: fallback.slug },
    update: {
      title: fallback.title,
      category: fallback.category,
      description: fallback.description,
      overlayUrl: fallback.overlayUrl,
      isActive: true,
    },
    create: {
      slug: fallback.slug,
      title: fallback.title,
      category: fallback.category,
      description: fallback.description,
      overlayUrl: fallback.overlayUrl,
      isActive: true,
    },
  });
}
