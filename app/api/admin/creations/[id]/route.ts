import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { deleteCloudinaryAsset, CloudinaryNotConfiguredError } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  let payload: { isPublic?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (typeof payload.isPublic !== "boolean") {
    return NextResponse.json({ error: "Visibilité invalide." }, { status: 400 });
  }

  try {
    await prisma.creation.update({
      where: { id: context.params.id },
      data: { isPublic: payload.isPublic },
    });
    revalidateTag("public-feed");
    revalidatePath("/");
    revalidatePath("/feed");
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Création introuvable." }, { status: 404 });
    }
    throw error;
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  const creation = await prisma.creation.findUnique({
    where: { id: context.params.id },
    select: { id: true, userId: true, publicId: true, mediaType: true, fileSize: true },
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
        where: { id: creation.userId },
        data: { storageUsed: { decrement: creation.fileSize } },
      }),
    ]);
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
