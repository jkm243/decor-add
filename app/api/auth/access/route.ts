import { NextResponse } from "next/server";
import { normalizePhoneInput, validateEmail } from "@/app/lib/contact-validation";
import { verifyPin } from "@/app/lib/pin";
import { clearPinFailures, isPinLocked, recordPinFailure } from "@/app/lib/pin-attempts";
import { prisma } from "@/app/lib/prisma";
import { checkRateLimit, clientIp, RATE_WINDOW_10_MIN } from "@/app/lib/rate-limit";
import {
  createUserSessionToken,
  sessionSecretConfigured,
  USER_SESSION_COOKIE,
  USER_SESSION_TTL_SECONDS,
} from "@/app/lib/user-session";

type AccessPayload = {
  email?: unknown;
  phone?: unknown;
  countryCode?: unknown;
  pin?: unknown;
};

function trimmed(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const limit = checkRateLimit(`access:${clientIp(request)}`, 120, RATE_WINDOW_10_MIN);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let payload: AccessPayload;
  try {
    payload = (await request.json()) as AccessPayload;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const rawEmail = trimmed(payload.email);
  const rawPhone = trimmed(payload.phone);
  const pin = trimmed(payload.pin);

  if (!rawEmail && !rawPhone) {
    return NextResponse.json({ error: "Saisissez votre email ou votre numéro de téléphone." }, { status: 400 });
  }

  let email: string | null = null;
  if (rawEmail) {
    const result = validateEmail(rawEmail);
    if (!result.valid) return NextResponse.json({ error: result.message }, { status: 400 });
    email = result.value;
  }

  const phones: string[] = [];
  if (rawPhone) {
    const result = normalizePhoneInput({ countryCode: payload.countryCode, phone: rawPhone });
    if (!result.valid) return NextResponse.json({ error: result.message }, { status: 400 });
    phones.push(result.value);
    if (result.value.startsWith("+")) phones.push(result.value.slice(1));
  }

  if (!sessionSecretConfigured()) {
    return NextResponse.json({ error: "La session utilisateur n’est pas configurée." }, { status: 503 });
  }

  const [emailUser, phoneUsers] = await Promise.all([
    email ? prisma.user.findUnique({ where: { email } }) : null,
    phones.length ? prisma.user.findMany({ where: { phone: { in: phones } } }) : Promise.resolve([]),
  ]);
  const phoneUser = phoneUsers[0] ?? null;

  if (emailUser && phoneUser && emailUser.id !== phoneUser.id) {
    return NextResponse.json(
      { error: "Ces coordonnées correspondent à des comptes différents." },
      { status: 409 },
    );
  }

  const user = emailUser ?? phoneUser;
  if (!user) {
    return NextResponse.json(
      { error: "Aucune création trouvée pour ces coordonnées." },
      { status: 404 },
    );
  }

  if (user.pinHash) {
    const lock = isPinLocked(user.id);
    if (lock.locked) {
      return NextResponse.json(
        { error: "Trop de tentatives. Réessayez dans quelques minutes.", pinRequired: true },
        { status: 429, headers: { "Retry-After": String(lock.retryAfterSec) } },
      );
    }

    const pinOk = /^\d{4}$/.test(pin) ? await verifyPin(pin, user.pinHash) : false;
    if (!pinOk) {
      recordPinFailure(user.id);
      return NextResponse.json(
        { error: "Veuillez saisir votre code PIN à 4 chiffres.", pinRequired: true },
        { status: 401 },
      );
    }
    clearPinFailures(user.id);
  }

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
