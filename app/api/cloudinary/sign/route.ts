import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { getCloudinary, CloudinaryNotConfiguredError } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";
import { checkRateLimit, clientIp, RATE_WINDOW_10_MIN } from "@/app/lib/rate-limit";
import { effectiveStorageLimit } from "@/app/lib/storage";
import { getCurrentUserId } from "@/app/lib/user-session";
import { ensureTemplateRecord } from "@/app/lib/template-data";

const MAX_CREATION_BYTES = 100 * 1024 * 1024;
const MAX_TEMPLATE_BYTES = 10 * 1024 * 1024;

type SignRequest = {
  kind?: unknown;
  templateId?: unknown;
  contentType?: unknown;
  fileSize?: unknown;
};

function isValidFileSize(value: unknown, maximum: number): value is number {
  return typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= maximum;
}

export async function POST(request: Request) {
  let payload: SignRequest;
  try {
    payload = await request.json() as SignRequest;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }

  try {
    const { client, cloudName, apiKey, apiSecret } = getCloudinary();
    const timestamp = Math.floor(Date.now() / 1000);

    if (payload.kind === "template") {
      if (!(await hasAdminSession())) {
        return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
      }
      const adminLimit = checkRateLimit(`sign-template:${clientIp(request)}`, 60, RATE_WINDOW_10_MIN);
      if (!adminLimit.allowed) {
        return NextResponse.json(
          { error: "Trop de préparations de téléversement. Réessayez dans quelques minutes." },
          { status: 429, headers: { "Retry-After": String(adminLimit.retryAfterSec) } },
        );
      }
      if (
        payload.contentType !== "image/png" ||
        !isValidFileSize(payload.fileSize, MAX_TEMPLATE_BYTES)
      ) {
        return NextResponse.json(
          { error: "Choisissez un fichier PNG transparent de 10 Mo maximum." },
          { status: 400 },
        );
      }

      const folder = "decor-add/templates";
      const publicId = randomUUID();
      const params = { folder, public_id: publicId, timestamp, overwrite: false };
      return NextResponse.json({
        ...params,
        signature: client.utils.api_sign_request(params, apiSecret),
        api_key: apiKey,
        cloud_name: cloudName,
      });
    }

    if (payload.kind !== "creation") {
      return NextResponse.json({ error: "Type de téléversement invalide." }, { status: 400 });
    }

    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Connectez-vous avant d’enregistrer votre création." }, { status: 401 });
    }
    const userLimit = checkRateLimit(`sign:${userId}`, 120, RATE_WINDOW_10_MIN);
    const ipLimit = checkRateLimit(`sign-ip:${clientIp(request)}`, 600, RATE_WINDOW_10_MIN);
    if (!userLimit.allowed || !ipLimit.allowed) {
      const retry = Math.max(userLimit.retryAfterSec, ipLimit.retryAfterSec);
      return NextResponse.json(
        { error: "Trop de préparations de téléversement. Réessayez dans quelques minutes." },
        { status: 429, headers: { "Retry-After": String(retry) } },
      );
    }
    if (
      typeof payload.templateId !== "string" ||
      (payload.contentType !== "image/jpeg" && payload.contentType !== "video/mp4") ||
      !isValidFileSize(payload.fileSize, MAX_CREATION_BYTES)
    ) {
      return NextResponse.json(
        { error: "Fichier invalide. Choisissez un JPG ou une vidéo MP4 de 100 Mo maximum." },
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
    if (!user?.consentGiven) {
      return NextResponse.json({ error: "Le consentement de campagne est requis." }, { status: 403 });
    }
    if (!template) {
      return NextResponse.json({ error: "Ce cadre n’est plus disponible." }, { status: 404 });
    }
    if (user.storageUsed + payload.fileSize > effectiveStorageLimit(user.storageLimit)) {
      return NextResponse.json(
        { error: "Votre espace est plein. Supprimez une ancienne création avant de continuer." },
        { status: 413 },
      );
    }

    const folder = `decor-add/creations/${userId}/${template.id}`;
    const publicId = randomUUID();
    const params = { folder, public_id: publicId, timestamp, overwrite: false };
    return NextResponse.json({
      ...params,
      signature: client.utils.api_sign_request(params, apiSecret),
      api_key: apiKey,
      cloud_name: cloudName,
      templateId: template.id,
    });
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
