import { NextResponse } from "next/server";
import { createDownloadUrl, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";

export async function POST(
  _request: Request,
  context: { params: { id: string } },
) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Connectez-vous pour partager cette création." }, { status: 401 });
  const creation = await prisma.creation.findFirst({
    where: { id: context.params.id, userId },
    select: { objectKey: true },
  });
  if (!creation?.objectKey) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });

  try {
    return NextResponse.json({ url: await createDownloadUrl(creation.objectKey, "inline") });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}

export async function PATCH(
  _request: Request,
  context: { params: { id: string } },
) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  const result = await prisma.creation.updateMany({
    where: { id: context.params.id, userId },
    data: { shareCount: { increment: 1 } },
  });
  if (result.count === 0) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });
  return NextResponse.json({ success: true });
}
