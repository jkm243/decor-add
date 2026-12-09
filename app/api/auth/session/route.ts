import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/user-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ authenticated: false });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, consentGiven: true },
  });
  return NextResponse.json({ authenticated: user?.consentGiven === true });
}
