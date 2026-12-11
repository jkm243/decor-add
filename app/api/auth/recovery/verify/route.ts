import { NextResponse } from "next/server";
import { normalizePhoneInput, validateEmail } from "@/app/lib/contact-validation";
import { prisma } from "@/app/lib/prisma";
import { verifyRecoveryCode } from "@/app/lib/recovery";
import {
  createUserSessionToken,
  sessionSecretConfigured,
  USER_SESSION_COOKIE,
  USER_SESSION_TTL_SECONDS,
} from "@/app/lib/user-session";

function normalize(email: unknown, phone: unknown, countryCode: unknown) {
  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
  let normalizedEmail: string | null = null;
  const phones: string[] = [];

  if (trimmedEmail) {
    const result = validateEmail(trimmedEmail);
    if (!result.valid) return null;
    normalizedEmail = result.value;
  }
  if (trimmedPhone) {
    const result = normalizePhoneInput({ countryCode, phone: trimmedPhone });
    if (!result.valid) return null;
    phones.push(result.value);
    if (result.value.startsWith("+")) phones.push(result.value.slice(1));
  }
  if (!normalizedEmail && phones.length === 0) return null;
  return { email: normalizedEmail, phones };
}

export async function POST(request: Request) {
  let payload: { email?: unknown; phone?: unknown; countryCode?: unknown; code?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  const contact = normalize(payload.email, payload.phone, payload.countryCode);
  if (!contact || typeof payload.code !== "string" || !/^\d{6}$/.test(payload.code)) {
    return NextResponse.json({ error: "Coordonnées ou code invalides." }, { status: 400 });
  }
  if (!sessionSecretConfigured()) return NextResponse.json({ error: "La session utilisateur n’est pas configurée." }, { status: 503 });

  const [emailMatch, phoneMatches] = await Promise.all([
    contact.email ? prisma.user.findUnique({ where: { email: contact.email } }) : null,
    contact.phones.length
      ? prisma.user.findMany({ where: { phone: { in: contact.phones } } })
      : Promise.resolve([]),
  ]);
  const phoneMatch = phoneMatches[0] ?? null;
  const user = emailMatch ?? phoneMatch;
  if (!user || !user.consentGiven || (emailMatch && phoneMatch && emailMatch.id !== phoneMatch.id)) {
    return NextResponse.json({ error: "Code invalide ou expiré." }, { status: 401 });
  }

  const code = await prisma.loginCode.findFirst({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } },
    orderBy: { createdAt: "desc" },
  });
  if (!code) return NextResponse.json({ error: "Code invalide ou expiré." }, { status: 401 });
  if (!verifyRecoveryCode(user.id, payload.code, code.codeHash)) {
    const attempts = code.attempts + 1;
    await prisma.loginCode.update({
      where: { id: code.id },
      data: { attempts, ...(attempts >= 5 ? { usedAt: new Date() } : {}) },
    });
    return NextResponse.json({ error: "Code invalide ou expiré." }, { status: 401 });
  }

  await prisma.loginCode.update({ where: { id: code.id }, data: { usedAt: new Date() } });
  const response = NextResponse.json({ success: true });
  response.cookies.set(USER_SESSION_COOKIE, createUserSessionToken(user.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: USER_SESSION_TTL_SECONDS,
  });
  return response;
}
