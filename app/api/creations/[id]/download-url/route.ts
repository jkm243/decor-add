import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";

export async function POST(
  request: Request,
  context: { params: { id: string } },
) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Connectez-vous pour télécharger cette création." }, { status: 401 });
  const creation = await prisma.creation.findFirst({
    where: { id: context.params.id, userId },
    select: { publicId: true },
  });
  if (!creation?.publicId) return NextResponse.json({ error: "Création introuvable." }, { status: 404 });

  const url = new URL(`/api/creations/${context.params.id}/media?download=1`, request.url);
  return NextResponse.json({ url: url.toString() });
}
