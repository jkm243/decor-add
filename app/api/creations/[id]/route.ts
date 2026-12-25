import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { deleteCloudinaryAsset, CloudinaryNotConfiguredError } from "@/app/lib/cloudinary";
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
    select: { id: true, publicId: true, mediaType: true, fileSize: true },
  });
  if (!creation) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });

  try {
    if (creation.publicId) {
      await deleteCloudinaryAsset(
        creation.publicId,
        creation.mediaType === "VIDEO" ? "video" : "image",
      );
    }
    await prisma.$transaction([
      prisma.creation.delete({ where: { id: creation.id } }),
      prisma.user.update({
        where: { id: userId },
        data: { storageUsed: { decrement: creation.fileSize } },
      }),
    ]);
    // La suppression retire la création du mur et le hero reprend la photo d'avant.
    revalidateTag("public-feed");
    revalidatePath("/");
    revalidatePath("/feed");
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
