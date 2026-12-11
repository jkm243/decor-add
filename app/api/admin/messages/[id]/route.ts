import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";

const STATUSES = ["NEW", "IN_PROGRESS", "RESOLVED"] as const;
type MessageStatusValue = (typeof STATUSES)[number];

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  let payload: { status?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (typeof payload.status !== "string" || !STATUSES.includes(payload.status as MessageStatusValue)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  try {
    await prisma.contactMessage.update({
      where: { id: context.params.id },
      data: {
        status: payload.status as MessageStatusValue,
        handledAt: payload.status === "RESOLVED" ? new Date() : null,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
    }
    throw error;
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } },
) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  try {
    await prisma.contactMessage.delete({ where: { id: context.params.id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
    }
    throw error;
  }

  return NextResponse.json({ success: true });
}
