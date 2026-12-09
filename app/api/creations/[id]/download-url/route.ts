import { NextResponse } from "next/server";
import { createDownloadUrl, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";

export async function POST(
  _request: Request,
  context: { params: { id: string } },
) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Connectez-vous pour télécharger cette création." }, { status: 401 });
  const creation = await prisma.creation.findFirst({
    where: { id: context.params.id, userId },
    select: { objectKey: true },
  });
  if (!creation?.objectKey) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });

  try {
    const extension = creation.objectKey.split(".").pop() === "webm" ? "webm" : creation.objectKey.split(".").pop() === "mp4" ? "mp4" : "jpg";
    const url = await createDownloadUrl(creation.objectKey, "attachment", `mes-voeux.${extension}`);
    await prisma.creation.update({
      where: { id: context.params.id },
      data: { downloadCount: { increment: 1 } },
    });
    return NextResponse.json({ url });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
