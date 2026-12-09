import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { createRecoveryCode, RecoveryDeliveryError, sendRecoveryCode } from "@/app/lib/recovery";
import { sessionSecretConfigured } from "@/app/lib/user-session";

function normalizeContact(email: unknown, phone: unknown) {
  const normalizedEmail = typeof email === "string" && email.trim()
    ? email.trim().toLowerCase()
    : null;
  const normalizedPhone = typeof phone === "string" && phone.trim()
    ? phone.trim().replace(/[().\s-]/g, "")
    : null;
  if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return null;
  if (normalizedPhone && !/^\+?[1-9]\d{6,14}$/.test(normalizedPhone)) return null;
  if (!normalizedEmail && !normalizedPhone) return null;
  return { email: normalizedEmail, phone: normalizedPhone };
}

export async function POST(request: Request) {
  let payload: { email?: unknown; phone?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  const contact = normalizeContact(payload.email, payload.phone);
  if (!contact) return NextResponse.json({ error: "Saisissez un email ou un téléphone valide." }, { status: 400 });
  if (!sessionSecretConfigured()) return NextResponse.json({ error: "La session utilisateur n’est pas configurée." }, { status: 503 });

  const [emailMatch, phoneMatch] = await Promise.all([
    contact.email ? prisma.user.findUnique({ where: { email: contact.email } }) : null,
    contact.phone ? prisma.user.findUnique({ where: { phone: contact.phone } }) : null,
  ]);
  if (emailMatch && phoneMatch && emailMatch.id !== phoneMatch.id) {
    return NextResponse.json({ error: "Ces coordonnées correspondent à des comptes différents." }, { status: 409 });
  }
  const user = emailMatch ?? phoneMatch;
  if (!user || !user.consentGiven) {
    return NextResponse.json({ message: "Si ce profil existe, un code de récupération sera envoyé." });
  }

  const recentCodes = await prisma.loginCode.count({
    where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) } },
  });
  if (recentCodes >= 3) {
    return NextResponse.json({ error: "Trop de demandes. Réessayez dans 15 minutes." }, { status: 429 });
  }
  const channel = contact.email ? "email" : "phone";
  const destination = contact.email ?? contact.phone!;
  const { code, codeHash } = createRecoveryCode(user.id);
  const record = await prisma.loginCode.create({
    data: { userId: user.id, codeHash, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
  });

  try {
    await sendRecoveryCode(destination, code, channel);
  } catch (error) {
    await prisma.loginCode.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    if (error instanceof RecoveryDeliveryError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
  return NextResponse.json({ message: "Code envoyé. Vérifiez votre email ou vos SMS." });
}
