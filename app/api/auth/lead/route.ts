import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { normalizePhoneInput, validateEmail } from "@/app/lib/contact-validation";
import { hashPin, isValidPinFormat } from "@/app/lib/pin";
import { prisma } from "@/app/lib/prisma";
import { checkRateLimit, clientIp, RATE_WINDOW_10_MIN } from "@/app/lib/rate-limit";
import {
  createUserSessionToken,
  getCurrentUserId,
  sessionSecretConfigured,
  USER_SESSION_COOKIE,
  USER_SESSION_TTL_SECONDS,
} from "@/app/lib/user-session";

type LeadPayload = {
  email?: unknown;
  phone?: unknown;
  countryCode?: unknown;
  consentGiven?: unknown;
  pin?: unknown;
};

function trimmed(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const limit = checkRateLimit(`lead:${clientIp(request)}`, 120, RATE_WINDOW_10_MIN);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Trop de demandes envoyées. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let payload: LeadPayload;
  try {
    payload = (await request.json()) as LeadPayload;
  } catch {
    return NextResponse.json({ error: "Corps de requête JSON invalide." }, { status: 400 });
  }

  const rawEmail = trimmed(payload.email);
  const rawPhone = trimmed(payload.phone);
  const rawPin = trimmed(payload.pin);

  if (!rawEmail && !rawPhone) {
    return NextResponse.json({ error: "Saisissez un email ou un numéro de téléphone." }, { status: 400 });
  }

  let pin: string | null = null;
  if (rawPin) {
    if (!isValidPinFormat(rawPin)) {
      return NextResponse.json(
        { error: "Le code PIN doit contenir exactement 4 chiffres." },
        { status: 400 },
      );
    }
    pin = rawPin;
  }

  let email: string | null = null;
  let phone: string | null = null;

  if (rawEmail) {
    const emailResult = validateEmail(rawEmail);
    if (!emailResult.valid) {
      return NextResponse.json({ error: emailResult.message ?? "Adresse email invalide." }, { status: 400 });
    }
    email = emailResult.value;
  }

  if (rawPhone) {
    const phoneResult = normalizePhoneInput({ countryCode: payload.countryCode, phone: rawPhone });
    if (!phoneResult.valid) {
      return NextResponse.json({ error: phoneResult.message ?? "Numéro de téléphone invalide." }, { status: 400 });
    }
    phone = phoneResult.value;
  }

  if (payload.consentGiven !== true) {
    return NextResponse.json(
      { error: "Votre accord à la campagne est nécessaire pour continuer." },
      { status: 400 },
    );
  }
  if (!sessionSecretConfigured()) {
    return NextResponse.json({ error: "La session utilisateur n’est pas configurée." }, { status: 503 });
  }

  const sessionUserId = await getCurrentUserId();
  const [emailMatch, phoneMatch] = await Promise.all([
    email ? prisma.user.findUnique({ where: { email }, select: { id: true } }) : null,
    phone ? prisma.user.findUnique({ where: { phone }, select: { id: true } }) : null,
  ]);
  if (emailMatch && phoneMatch && emailMatch.id !== phoneMatch.id) {
    return NextResponse.json(
      { error: "Cet email et ce téléphone appartiennent à deux profils différents." },
      { status: 409 },
    );
  }

  const matchedUserId = emailMatch?.id ?? phoneMatch?.id;
  if (matchedUserId && matchedUserId !== sessionUserId) {
    return NextResponse.json(
      { error: "Ce contact est déjà associé à un autre compte. Connectez-vous depuis votre session habituelle." },
      { status: 409 },
    );
  }

  // Le code PIN est optionnel : il n'est enregistré que si le profil n'en a pas encore.
  const existingProfile = sessionUserId
    ? await prisma.user.findUnique({ where: { id: sessionUserId }, select: { pinHash: true } })
    : null;
  const pinHashToSet = pin && !existingProfile?.pinHash ? await hashPin(pin) : null;

  let user;
  try {
    user = sessionUserId
      ? await prisma.user.update({
          where: { id: sessionUserId },
          data: {
            email,
            phone,
            consentGiven: true,
            consentDate: new Date(),
            ...(pinHashToSet ? { pinHash: pinHashToSet } : {}),
          },
          select: { id: true },
        })
      : await prisma.user.create({
          data: {
            email,
            phone,
            consentGiven: true,
            consentDate: new Date(),
            pinHash: pinHashToSet,
          },
          select: { id: true },
        });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Session expirée. Actualisez la page puis réessayez." }, { status: 401 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Ce contact est déjà associé à un autre compte." }, { status: 409 });
    }
    throw error;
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
