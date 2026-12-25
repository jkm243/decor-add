import { MediaType } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CloudinaryNotConfiguredError, getCloudinary } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";
import { checkRateLimit, RATE_WINDOW_10_MIN } from "@/app/lib/rate-limit";
import { DEFAULT_STORAGE_LIMIT } from "@/app/lib/storage";
import { getCurrentUserId } from "@/app/lib/user-session";
import { ensureTemplateRecord } from "@/app/lib/template-data";

type FinalizeRequest = {
  publicId?: unknown;
  templateId?: unknown;
  contentType?: unknown;
};

const MAX_MEDIA_BYTES = 100 * 1024 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Session expirée. Réenregistrez vos coordonnées." }, { status: 401 });
  }
  const finalizeLimit = checkRateLimit(`finalize:${userId}`, 120, RATE_WINDOW_10_MIN);
  if (!finalizeLimit.allowed) {
    return NextResponse.json(
      { error: "Trop d’enregistrements successifs. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(finalizeLimit.retryAfterSec) } },
    );
  }

  let payload: FinalizeRequest;
  try {
    payload = await request.json() as FinalizeRequest;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  const publicId = payload.publicId;
  if (
    typeof publicId !== "string" ||
    typeof payload.templateId !== "string" ||
    (payload.contentType !== "image/jpeg" && payload.contentType !== "video/mp4")
  ) {
    return NextResponse.json({ error: "Fichier ou cadre invalide." }, { status: 400 });
  }

  const [user, template] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { consentGiven: true } }),
    ensureTemplateRecord(payload.templateId),
  ]);
  if (!user?.consentGiven) {
    return NextResponse.json({ error: "Le consentement de campagne est requis." }, { status: 403 });
  }
  if (!template) {
    return NextResponse.json({ error: "Ce cadre n’est plus disponible." }, { status: 404 });
  }

  const folder = `decor-add/creations/${userId}/${template.id}`;
  const publicIdLeaf = publicId.split("/").pop() ?? "";
  if (!UUID_PATTERN.test(publicIdLeaf)) {
    return NextResponse.json({ error: "Identifiant Cloudinary invalide." }, { status: 400 });
  }

  try {
    const { client } = getCloudinary();
    const mediaType = payload.contentType === "video/mp4" ? MediaType.VIDEO : MediaType.IMAGE;
    const resourceType = mediaType === MediaType.VIDEO ? "video" : "image";
    const asset = await client.api.resource(publicId, { resource_type: resourceType });
    const assetFolder = asset.asset_folder ?? asset.folder;
    const expectedFormat = mediaType === MediaType.VIDEO ? "mp4" : ["jpg", "jpeg"];
    const validFormat = Array.isArray(expectedFormat)
      ? expectedFormat.includes(asset.format)
      : asset.format === expectedFormat;
    if (
      asset.public_id !== publicId ||
      assetFolder !== folder ||
      asset.resource_type !== resourceType ||
      !validFormat ||
      asset.bytes < 1 ||
      asset.bytes > MAX_MEDIA_BYTES ||
      typeof asset.secure_url !== "string" ||
      !asset.secure_url.startsWith("https://")
    ) {
      await client.uploader.destroy(publicId, {
        resource_type: resourceType,
        type: "upload",
        invalidate: true,
      });
      return NextResponse.json({ error: "Le fichier téléversé est invalide." }, { status: 400 });
    }

    const creation = await prisma.$transaction(async (transaction) => {
      const reserved = await transaction.$queryRaw<Array<{ id: string }>>`
        UPDATE "User"
        SET "storageUsed" = "storageUsed" + ${asset.bytes}
        WHERE "id" = ${userId}
          AND "consentGiven" = true
          AND "storageUsed" + ${asset.bytes} <= GREATEST("storageLimit", ${DEFAULT_STORAGE_LIMIT})
        RETURNING "id"
      `;
      if (reserved.length === 0) return null;

      return transaction.creation.create({
        data: {
          userId,
          templateId: template.id,
          mediaUrl: asset.secure_url,
          publicId,
          mediaType,
          fileSize: asset.bytes,
          isPublic: true,
        },
        select: { id: true },
      });
    });

    if (!creation) {
      await client.uploader.destroy(publicId, {
        resource_type: resourceType,
        type: "upload",
        invalidate: true,
      });
      return NextResponse.json(
        { error: "Votre espace est plein. Supprimez une ancienne création avant de continuer." },
        { status: 413 },
      );
    }
    // Le mur public et le hero (5 dernières créations) se mettent à jour tout de suite.
    revalidateTag("public-feed");
    revalidatePath("/");
    revalidatePath("/feed");
    return NextResponse.json({ creationId: creation.id }, { status: 201 });
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
