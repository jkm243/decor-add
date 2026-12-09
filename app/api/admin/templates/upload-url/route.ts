import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { createUploadUrl, StorageNotConfiguredError } from "@/app/lib/object-storage";

const MAX_TEMPLATE_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Accès interdit." }, { status: 401 });

  let payload: { contentType?: unknown; fileSize?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (
    payload.contentType !== "image/png" ||
    typeof payload.fileSize !== "number" ||
    !Number.isSafeInteger(payload.fileSize) ||
    payload.fileSize < 1 ||
    payload.fileSize > MAX_TEMPLATE_BYTES
  ) {
    return NextResponse.json({ error: "Choisissez un fichier PNG transparent de 10 Mo maximum." }, { status: 400 });
  }

  const objectKey = `templates/${randomUUID()}.png`;
  try {
    const upload = await createUploadUrl(objectKey, "image/png", { "uploaded-by-admin": "true" }, payload.fileSize);
    return NextResponse.json({ ...upload, objectKey });
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
