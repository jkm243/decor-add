import { NextResponse } from "next/server";
import { normalizePhoneInput, validateEmail } from "@/app/lib/contact-validation";
import { prisma } from "@/app/lib/prisma";
import { checkRateLimit, clientIp, RATE_WINDOW_10_MIN } from "@/app/lib/rate-limit";

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  countryCode?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
};

const SUBJECTS = ["Réclamation", "Question", "Suggestion", "Problème technique", "Partenariat", "Autre"] as const;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const limit = checkRateLimit(`contact:${clientIp(request)}`, 30, RATE_WINDOW_10_MIN);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Trop de messages envoyés. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let payload: ContactPayload;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }

  // Champ piège invisible : un robot le remplit, un humain ne le voit pas.
  if (text(payload.website)) {
    return NextResponse.json({ success: true }, { status: 201 });
  }

  const name = text(payload.name);
  const subject = text(payload.subject);
  const message = text(payload.message);
  const rawEmail = text(payload.email);
  const rawPhone = text(payload.phone);

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Indiquez votre nom (2 à 80 caractères)." }, { status: 400 });
  }
  if (!SUBJECTS.includes(subject as (typeof SUBJECTS)[number])) {
    return NextResponse.json({ error: "Choisissez un sujet de message." }, { status: 400 });
  }
  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json({ error: "Votre message doit contenir entre 10 et 2000 caractères." }, { status: 400 });
  }
  if (!rawEmail && !rawPhone) {
    return NextResponse.json({ error: "Laissez un email ou un téléphone pour vous répondre." }, { status: 400 });
  }

  let email: string | null = null;
  if (rawEmail) {
    const result = validateEmail(rawEmail);
    if (!result.valid) return NextResponse.json({ error: result.message }, { status: 400 });
    email = result.value;
  }

  let phone: string | null = null;
  if (rawPhone) {
    const result = normalizePhoneInput({ countryCode: payload.countryCode, phone: rawPhone });
    if (!result.valid) return NextResponse.json({ error: result.message }, { status: 400 });
    phone = result.value;
  }

  const recent = await prisma.contactMessage.count({
    where: {
      createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
      OR: [
        ...(email ? [{ email }] : []),
        ...(phone ? [{ phone }] : []),
      ],
    },
  });
  if (recent >= 3) {
    return NextResponse.json(
      { error: "Trop de messages envoyés récemment. Réessayez dans quelques minutes." },
      { status: 429 },
    );
  }

  const record = await prisma.contactMessage.create({
    data: { name, email, phone, subject, message },
    select: { id: true },
  });

  return NextResponse.json({ success: true, messageId: record.id }, { status: 201 });
}
