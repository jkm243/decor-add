import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { CloudinaryNotConfiguredError, getCloudinary } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";
import { checkRateLimit, clientIp, RATE_WINDOW_10_MIN } from "@/app/lib/rate-limit";
import { getCurrentUserId } from "@/app/lib/user-session";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const creation = await prisma.creation.findUnique({
    where: { id: context.params.id },
    select: { id: true, userId: true, publicId: true, mediaUrl: true, mediaType: true, isPublic: true },
  });
  if (!creation?.publicId) {
    return NextResponse.json({ error: "Création introuvable." }, { status: 404 });
  }

  const userId = await getCurrentUserId();
  const isAdmin = await hasAdminSession();
  if (!creation.isPublic && creation.userId !== userId && !isAdmin) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";
  if (download) {
    const limit = checkRateLimit(`download:${clientIp(request)}`, 300, RATE_WINDOW_10_MIN);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Trop de téléchargements successifs. Réessayez dans quelques minutes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
      );
    }
    await prisma.creation.update({
      where: { id: creation.id },
      data: { downloadCount: { increment: 1 } },
    });
  }

  try {
    if (!download) return NextResponse.redirect(creation.mediaUrl, 302);
    const { client } = getCloudinary();
    const url = client.url(creation.publicId, {
      secure: true,
      resource_type: creation.mediaType === "VIDEO" ? "video" : "image",
      flags: "attachment",
    });
    return NextResponse.redirect(url, 302);
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
