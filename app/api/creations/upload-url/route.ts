import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/app/lib/user-session";
import {
  createUploadUrl,
  isAllowedCreationType,
  maxMediaBytes,
  StorageNotConfiguredError,
} from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";
import { ensureTemplateRecord } from "@/app/lib/template-data";

type UploadRequest = {
  templateId?: unknown;
  contentType?: unknown;
  fileSize?: unknown;
};

const extensionForType: Record<string, string> = {
  "image/jpeg": "jpg",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Connectez-vous avant d’enregistrer votre création." }, { status: 401 });

  let payload: UploadRequest;
  try {
    payload = (await request.json()) as UploadRequest;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (
    typeof payload.templateId !== "string" ||
    typeof payload.contentType !== "string" ||
    !isAllowedCreationType(payload.contentType) ||
    typeof payload.fileSize !== "number" ||
    !Number.isSafeInteger(payload.fileSize) ||
    payload.fileSize < 1 ||
    payload.fileSize > maxMediaBytes()
  ) {
    return NextResponse.json(
      { error: "Fichier invalide. Choisissez un JPG ou une vidéo MP4/WebM de 50 Mo maximum." },
      { status: 400 },
    );
  }

  const [user, template] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { consentGiven: true, storageUsed: true, storageLimit: true },
    }),
    ensureTemplateRecord(payload.templateId),
  ]);
  if (!user?.consentGiven) return NextResponse.json({ error: "Le consentement de campagne est requis." }, { status: 403 });
  if (!template) return NextResponse.json({ error: "Ce cadre n’est plus disponible." }, { status: 404 });
  if (user.storageUsed + payload.fileSize > user.storageLimit) {
    return NextResponse.json(
      { error: "Votre espace est plein. Supprimez une ancienne création avant de continuer." },
      { status: 413 },
    );
  }

  const objectKey = `creations/${userId}/${randomUUID()}.${extensionForType[payload.contentType]}`;
  try {
    const upload = await createUploadUrl(objectKey, payload.contentType, {
      "user-id": userId,
      "template-id": template.id,
    }, payload.fileSize);
    return NextResponse.json({ ...upload, objectKey, templateId: template.id });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
