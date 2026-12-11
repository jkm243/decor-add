import { prisma } from "@/app/lib/prisma";

export async function getAdminStats() {
  const [
    creationCount,
    mediaTotals,
    leadCount,
    storageTotals,
    templateCount,
    messageCount,
    newMessageCount,
    resolvedMessageCount,
  ] = await Promise.all([
    prisma.creation.count(),
    prisma.creation.aggregate({
      _sum: { downloadCount: true, shareCount: true },
    }),
    prisma.user.count({
      where: { OR: [{ email: { not: null } }, { phone: { not: null } }] },
    }),
    prisma.user.aggregate({ _sum: { storageUsed: true, storageLimit: true } }),
    prisma.template.count(),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "RESOLVED" } }),
  ]);

  return {
    creationCount,
    downloadCount: mediaTotals._sum.downloadCount ?? 0,
    shareCount: mediaTotals._sum.shareCount ?? 0,
    leadCount,
    storageUsed: storageTotals._sum.storageUsed ?? 0,
    storageLimit: storageTotals._sum.storageLimit ?? 0,
    templateCount,
    messageCount,
    newMessageCount,
    resolvedMessageCount,
  };
}
