import { NextResponse } from "next/server";
import { checkRateLimit, clientIp, RATE_WINDOW_15_MIN } from "@/app/lib/rate-limit";
import {
  ADMIN_COOKIE,
  createAdminToken,
  adminCredentialsConfigured,
  SESSION_TTL_SECONDS,
  verifyAdminCredentials,
} from "@/app/lib/admin-auth";

export async function POST(request: Request) {
  const limit = checkRateLimit(`admin-login:${clientIp(request)}`, 10, RATE_WINDOW_15_MIN);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives de connexion. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  if (!adminCredentialsConfigured()) {
    return NextResponse.json(
      { error: "L’accès admin n’est pas configuré sur le serveur." },
      { status: 503 },
    );
  }

  let payload: { email?: unknown; password?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (
    typeof payload.email !== "string" ||
    typeof payload.password !== "string" ||
    !verifyAdminCredentials(payload.email, payload.password)
  ) {
    return NextResponse.json(
      { error: "Email ou mot de passe incorrect." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(
    ADMIN_COOKIE,
    createAdminToken(payload.email),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  );
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
