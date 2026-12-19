import { randomUUID } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { CloudinaryNotConfiguredError, getCloudinary } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";

type CreateTemplateRequest = {
  publicId?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
};

const MAX_TEMPLATE_BYTES = 10 * 1024 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function makeSlug(title: string) {
  const base = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `${base || "cadre"}-${randomUUID().slice(0, 8)}`;
}

export async function POST(request: Request) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  let payload: CreateTemplateRequest;
  try {
    payload = await request.json() as CreateTemplateRequest;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (
    typeof payload.publicId !== "string" ||
    !UUID_PATTERN.test(payload.publicId.split("/").pop() ?? "") ||
    typeof payload.title !== "string" ||
    payload.title.trim().length < 2 ||
    payload.title.trim().length > 100 ||
    typeof payload.category !== "string" ||
    payload.category.trim().length < 2 ||
    payload.category.trim().length > 40 ||
    (payload.description !== undefined &&
      (typeof payload.description !== "string" || payload.description.length > 240))
  ) {
    return NextResponse.json({ error: "Informations du cadre invalides." }, { status: 400 });
  }

  try {
    const { client } = getCloudinary();
    const asset = await client.api.resource(payload.publicId, { resource_type: "image" });
    const assetFolder = asset.asset_folder ?? asset.folder;
    if (
      asset.public_id !== payload.publicId ||
      assetFolder !== "decor-add/templates" ||
      asset.resource_type !== "image" ||
      asset.format !== "png" ||
      asset.bytes < 1 ||
      asset.bytes > MAX_TEMPLATE_BYTES ||
      typeof asset.secure_url !== "string" ||
      !asset.secure_url.startsWith("https://")
    ) {
      await client.uploader.destroy(payload.publicId, {
        resource_type: "image",
        type: "upload",
        invalidate: true,
      });
      return NextResponse.json({ error: "Le cadre téléversé est invalide." }, { status: 400 });
    }

    const template = await prisma.template.create({
      data: {
        slug: makeSlug(payload.title.trim()),
        title: payload.title.trim(),
        category: payload.category.trim(),
        description: typeof payload.description === "string" ? payload.description.trim() : "",
        overlayUrl: asset.secure_url,
        publicId: payload.publicId,
        fileSize: asset.bytes,
        isActive: true,
      },
      select: { id: true },
    });
    revalidateTag("templates");
    return NextResponse.json({ templateId: template.id }, { status: 201 });
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
