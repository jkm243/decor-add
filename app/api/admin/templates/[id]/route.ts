import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Accès interdit." }, { status: 401 });

  let payload: { isActive?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof payload.isActive !== "boolean") {
    return NextResponse.json({ error: "État du cadre invalide." }, { status: 400 });
  }

  try {
    await prisma.template.update({
      where: { id: context.params.id },
      data: { isActive: payload.isActive },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Cadre introuvable." }, { status: 404 });
    }
    throw error;
  }
  return NextResponse.json({ success: true });
}
