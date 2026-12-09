import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { deleteStoredObject, hasPngSignature, inspectObject, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";

type CreateTemplateRequest = {
  objectKey?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
};

function makeSlug(title: string) {
  const base = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `${base || "cadre"}-${randomUUID().slice(0, 8)}`;
}

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Accès interdit." }, { status: 401 });

  let payload: CreateTemplateRequest;
  try {
    payload = (await request.json()) as CreateTemplateRequest;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (
    typeof payload.objectKey !== "string" ||
    !/^templates\/[0-9a-f-]+\.png$/i.test(payload.objectKey) ||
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
    const object = await inspectObject(payload.objectKey);
    if (
      object.contentType !== "image/png" ||
      object.size < 1 ||
      object.size > 10 * 1024 * 1024 ||
      object.metadata["uploaded-by-admin"] !== "true" ||
      !(await hasPngSignature(payload.objectKey))
    ) {
      await deleteStoredObject(payload.objectKey);
      return NextResponse.json({ error: "Le cadre téléversé est invalide." }, { status: 400 });
    }

    const created = await prisma.template.create({
      data: {
        slug: makeSlug(payload.title.trim()),
        title: payload.title.trim(),
        category: payload.category.trim(),
        description: typeof payload.description === "string" ? payload.description.trim() : "",
        overlayUrl: "",
        objectKey: payload.objectKey,
        isActive: true,
      },
      select: { id: true },
    });
    await prisma.template.update({
      where: { id: created.id },
      data: { overlayUrl: `/api/templates/${created.id}/overlay` },
    });
    return NextResponse.json({ templateId: created.id }, { status: 201 });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
