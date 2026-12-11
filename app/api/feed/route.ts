import { NextResponse } from "next/server";
import { getOptimizedMediaUrl, getVideoPosterUrl } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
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
  return NextResponse.json(creations.map((item) => ({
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
  })), {
    headers: { "Cache-Control": "no-store" },
  });
}
