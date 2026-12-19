import { Prisma } from "@prisma/client";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { deleteCloudinaryAsset, CloudinaryNotConfiguredError } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Accès interdit." }, { status: 401 });

  let payload: { isActive?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof payload.isActive !== "boolean") {
    return NextResponse.json({ error: "État du cadre invalide." }, { status: 400 });
  }

  try {
    await prisma.template.update({
      where: { id: context.params.id },
      data: { isActive: payload.isActive },
    });
    revalidateTag("templates");
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Cadre introuvable." }, { status: 404 });
    }
    throw error;
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Accès interdit." }, { status: 401 });

  const template = await prisma.template.findUnique({
    where: { id: context.params.id },
    select: {
      id: true,
      publicId: true,
      overlayUrl: true,
      _count: { select: { creations: true } },
    },
  });
  if (!template) return NextResponse.json({ error: "Cadre introuvable." }, { status: 404 });
  if (template._count.creations > 0) {
    return NextResponse.json(
      { error: "Ce cadre possède déjà des créations : désactivez-le plutôt que de le supprimer." },
      { status: 409 },
    );
  }

  try {
    if (template.publicId) {
      await deleteCloudinaryAsset(template.publicId, "image");
    }
    await prisma.template.delete({ where: { id: template.id } });
    revalidateTag("templates");
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json(
        { error: "Ce cadre est encore utilisé par des créations : désactivez-le plutôt." },
        { status: 409 },
      );
    }
    throw error;
  }

  return NextResponse.json({ success: true });
}
