import { NextResponse } from "next/server";
import { CloudinaryNotConfiguredError, getCloudinary } from "@/app/lib/cloudinary";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { id: string } },
) {
  const template = await prisma.template.findUnique({
    where: { id: context.params.id },
    select: { publicId: true, overlayUrl: true },
  });
  if (!template) return NextResponse.json({ error: "Cadre introuvable." }, { status: 404 });
  if (!template.publicId) {
    if (template.overlayUrl.startsWith("https://")) {
      return NextResponse.redirect(template.overlayUrl, 302);
    }
    return NextResponse.json({ error: "Cadre introuvable." }, { status: 404 });
  }

  try {
    const { client } = getCloudinary();
    return NextResponse.redirect(client.url(template.publicId, {
      secure: true,
      resource_type: "image",
    }), 302);
  } catch (error) {
    if (error instanceof CloudinaryNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
