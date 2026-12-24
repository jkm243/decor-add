import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

/**
 * En serverless (Vercel), chaque instance garde peu de connexions : on force
 * une connexion unique par instance avec des délais courts pour éviter de
 * saturer la base lors d'un pic d'affluence.
 * NE PAS ajouter `pgbouncer=true` : le pooler Neon (hôte *-pooler) n'accepte
 * pas le mode PgBouncer de Prisma et les requêtes restent bloquées (P1017/P2024).
 */
function buildDatasourceUrl(raw: string | undefined) {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "1");
    if (!url.searchParams.has("pool_timeout")) url.searchParams.set("pool_timeout", "10");
    if (!url.searchParams.has("connect_timeout")) url.searchParams.set("connect_timeout", "10");
    url.searchParams.delete("pgbouncer");
    return url.toString();
  } catch {
    return raw;
  }
}

const datasourceUrl = buildDatasourceUrl(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
  });

// Réutilise le client dans toutes les instances chaudes (y compris en production).
globalForPrisma.prisma = prisma;
