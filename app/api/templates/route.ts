import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { featuredTemplates } from "@/app/lib/templates";

export const dynamic = "force-dynamic";

export async function GET() {
  const [templates, storedCount] = await Promise.all([
    prisma.template.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, title: true, category: true, description: true, overlayUrl: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.template.count(),
  ]);

  const result = storedCount === 0
    ? featuredTemplates
    : templates.map((template) => ({ ...template, image: template.overlayUrl }));

  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
