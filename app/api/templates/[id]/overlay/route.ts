import { NextResponse } from "next/server";
import { createDownloadUrl, StorageNotConfiguredError } from "@/app/lib/object-storage";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { id: string } },
) {
  const template = await prisma.template.findUnique({
    where: { id: context.params.id },
    select: { objectKey: true },
  });
  if (!template?.objectKey) return NextResponse.json({ error: "Cadre introuvable." }, { status: 404 });
  try {
    return NextResponse.redirect(await createDownloadUrl(template.objectKey));
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
