import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { createDownloadUrl, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const creation = await prisma.creation.findUnique({
    where: { id: context.params.id },
    select: { id: true, userId: true, objectKey: true, isPublic: true },
  });
  if (!creation?.objectKey) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });

  const userId = await getCurrentUserId();
  const isAdmin = await hasAdminSession();
  if (!creation.isPublic && creation.userId !== userId && !isAdmin) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 403 });
  }

  if (new URL(request.url).searchParams.get("download") === "1") {
    await prisma.creation.update({
      where: { id: creation.id },
      data: { downloadCount: { increment: 1 } },
    });
  }

  try {
    const url = await createDownloadUrl(creation.objectKey, "inline");
    return NextResponse.redirect(url);
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
