import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { normalizePhoneInput, validateEmail } from "@/app/lib/contact-validation";
import { hashPin, isValidPinFormat, verifyPin } from "@/app/lib/pin";
import { clearPinFailures, isPinLocked, recordPinFailure } from "@/app/lib/pin-attempts";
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

type UserMatch = { id: string; pinHash: string | null };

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
      {
        error: "Cochez l’accord de publication pour continuer. Vous pourrez supprimer votre visuel à tout moment depuis « Mes créations ».",
        consentRequired: true,
      },
      { status: 400 },
    );
  }
  if (!sessionSecretConfigured()) {
    return NextResponse.json({ error: "La session utilisateur n’est pas configurée." }, { status: 503 });
  }

  const sessionUserId = await getCurrentUserId();

  // Le téléphone peut exister avec ou sans « + » selon l'ancienneté du compte.
  const phoneVariants = phone
    ? phone.startsWith("+")
      ? [phone, phone.slice(1)]
      : [phone]
    : [];
  const [emailMatch, phoneMatches] = await Promise.all([
    email
      ? prisma.user.findUnique({ where: { email }, select: { id: true, pinHash: true } })
      : Promise.resolve(null),
    phoneVariants.length
      ? prisma.user.findMany({ where: { phone: { in: phoneVariants } }, select: { id: true, pinHash: true } })
      : Promise.resolve([]),
  ]);
  const phoneMatch: UserMatch | null = phoneMatches[0] ?? null;

  if (emailMatch && phoneMatch && emailMatch.id !== phoneMatch.id) {
    return NextResponse.json(
      {
        error: "Cet email et ce téléphone correspondent à deux comptes différents. Utilisez un seul de ces deux contacts pour continuer.",
        accountConflict: true,
      },
      { status: 409 },
    );
  }

  const matched: UserMatch | null = emailMatch ?? phoneMatch ?? null;
  type Connection = "existing" | "session" | "created";
  let connection: Connection;
  let targetUserId: string | null = null;

  if (matched) {
    // Un compte existe déjà avec ce contact : on reconnecte l'utilisateur au
    // lieu de le renvoyer vers « Mes créations ».
    connection = "existing";
    targetUserId = matched.id;

    // S'il est déjà connecté en tant que ce même compte, aucune vérification
    // supplémentaire : on génère directement.
    if (matched.id !== sessionUserId && matched.pinHash) {
      const lock = isPinLocked(matched.id);
      if (lock.locked) {
        return NextResponse.json(
          { error: "Trop de tentatives. Réessayez dans quelques minutes.", pinRequired: true },
          { status: 429, headers: { "Retry-After": String(lock.retryAfterSec) } },
        );
      }

      const pinOk = /^\d{4}$/.test(pin ?? "") ? await verifyPin(pin as string, matched.pinHash) : false;
      if (!pinOk) {
        recordPinFailure(matched.id);
        return NextResponse.json(
          {
            error: pin
              ? "Code PIN incorrect. Réessayez."
              : "Ce compte existe déjà. Saisissez votre code PIN à 4 chiffres pour vous reconnecter et générer votre visuel.",
            pinRequired: true,
            pinInvalid: Boolean(pin),
          },
          { status: 401 },
        );
      }
      clearPinFailures(matched.id);
    }
  } else if (sessionUserId) {
    // Déjà connecté : on complète simplement le profil courant, sans redemander
    // d'informations de connexion.
    connection = "session";
    targetUserId = sessionUserId;
  } else {
    // Aucun compte : on en crée un nouveau dans la foulée.
    connection = "created";
  }

  try {
    if (connection === "created") {
      const created = await prisma.user.create({
        data: {
          email,
          phone,
          consentGiven: true,
          consentDate: new Date(),
          pinHash: pin ? await hashPin(pin) : null,
        },
        select: { id: true },
      });
      targetUserId = created.id;
    } else if (targetUserId) {
      const profile = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { pinHash: true },
      });
      if (!profile) {
        return NextResponse.json(
          { error: "Session expirée. Actualisez la page puis réessayez." },
          { status: 401 },
        );
      }
      // Le code PIN n'est enregistré que si le profil n'en a pas encore ;
      // un compte protégé conserve son PIN existant.
      const pinHashToSet = pin && !profile.pinHash ? await hashPin(pin) : null;
      await prisma.user.update({
        where: { id: targetUserId },
        data: {
          ...(email ? { email } : {}),
          ...(phone ? { phone } : {}),
          consentGiven: true,
          consentDate: new Date(),
          ...(pinHashToSet ? { pinHash: pinHashToSet } : {}),
        },
      });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json(
        { error: "Session expirée. Actualisez la page puis réessayez." },
        { status: 401 },
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Ce contact vient d’être associé à un compte. Appuyez de nouveau pour vous reconnecter." },
        { status: 409 },
      );
    }
    throw error;
  }

  if (!targetUserId) {
    return NextResponse.json(
      { error: "Impossible d’enregistrer votre profil pour le moment. Réessayez." },
      { status: 500 },
    );
  }

  const response = NextResponse.json({
    success: true,
    existing: connection !== "created",
    connected: connection,
  });
  response.cookies.set(USER_SESSION_COOKIE, createUserSessionToken(targetUserId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: USER_SESSION_TTL_SECONDS,
  });
  return response;
}
