import { MediaType } from "@prisma/client";
import { NextResponse } from "next/server";
import { deleteStoredObject, inspectObject, maxMediaBytes, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";
import { ensureTemplateRecord } from "@/app/lib/template-data";

type FinalizeRequest = {
  objectKey?: unknown;
  templateId?: unknown;
};

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Session expirée. Réenregistrez vos coordonnées." }, { status: 401 });

  let payload: FinalizeRequest;
  try {
    payload = (await request.json()) as FinalizeRequest;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (
    typeof payload.objectKey !== "string" ||
    typeof payload.templateId !== "string" ||
    !payload.objectKey.startsWith(`creations/${userId}/`)
  ) {
    return NextResponse.json({ error: "Fichier ou cadre invalide." }, { status: 400 });
  }

  const [user, template] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { consentGiven: true } }),
    ensureTemplateRecord(payload.templateId),
  ]);
  if (!user?.consentGiven) return NextResponse.json({ error: "Le consentement de campagne est requis." }, { status: 403 });
  if (!template) return NextResponse.json({ error: "Ce cadre n’est plus disponible." }, { status: 404 });

  try {
    const object = await inspectObject(payload.objectKey);
    if (
      object.size < 1 ||
      object.size > maxMediaBytes() ||
      object.metadata["user-id"] !== userId ||
      object.metadata["template-id"] !== template.id
    ) {
      await deleteStoredObject(payload.objectKey);
      return NextResponse.json({ error: "Le fichier téléversé est invalide." }, { status: 400 });
    }
    if (object.contentType !== "image/jpeg" && object.contentType !== "video/mp4" && object.contentType !== "video/webm") {
      await deleteStoredObject(payload.objectKey);
      return NextResponse.json({ error: "Format de fichier non pris en charge." }, { status: 415 });
    }

    const creation = await prisma.$transaction(async (transaction) => {
      const reserved = await transaction.$queryRaw<Array<{ id: string }>>`
        UPDATE "User"
        SET "storageUsed" = "storageUsed" + ${object.size}
        WHERE "id" = ${userId}
          AND "consentGiven" = true
          AND "storageUsed" + ${object.size} <= "storageLimit"
        RETURNING "id"
      `;
      if (reserved.length === 0) return null;

      const created = await transaction.creation.create({
        data: {
          userId,
          templateId: template.id,
          mediaUrl: "",
          objectKey: payload.objectKey as string,
          mediaType: object.contentType.startsWith("video/") ? MediaType.VIDEO : MediaType.IMAGE,
          fileSize: object.size,
          isPublic: true,
        },
        select: { id: true },
      });
      return transaction.creation.update({
        where: { id: created.id },
        data: { mediaUrl: `/api/creations/${created.id}/media` },
        select: { id: true },
      });
    });

    if (!creation) {
      await deleteStoredObject(payload.objectKey);
      return NextResponse.json(
        { error: "Votre espace est plein. Supprimez une ancienne création avant de continuer." },
        { status: 413 },
      );
    }
    return NextResponse.json({ creationId: creation.id }, { status: 201 });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
