import { NextResponse } from "next/server";
import { deleteStoredObject, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";

export async function DELETE(
  _request: Request,
  context: { params: { id: string } },
) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Session expirée." }, { status: 401 });

  const creation = await prisma.creation.findFirst({
    where: { id: context.params.id, userId },
    select: { id: true, objectKey: true, fileSize: true },
  });
  if (!creation) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });

  try {
    if (creation.objectKey) await deleteStoredObject(creation.objectKey);
    await prisma.$transaction([
      prisma.creation.delete({ where: { id: creation.id } }),
      prisma.user.update({
        where: { id: userId },
        data: { storageUsed: { decrement: creation.fileSize } },
      }),
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
