import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const USER_SESSION_COOKIE = "decoradd_session";
export const USER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function constantTimeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function sessionSecretConfigured() {
  return getSecret() !== null;
}

export function createUserSessionToken(userId: string) {
  const secret = getSecret();
  if (!secret) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  const payload = Buffer.from(
    JSON.stringify({ userId, expiresAt: Date.now() + USER_SESSION_TTL_SECONDS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyUserSessionToken(token: string | undefined) {
  const secret = getSecret();
  if (!secret || !token) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra || !constantTimeEqual(signature, sign(payload, secret))) {
    return null;
  }

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      userId?: unknown;
      expiresAt?: unknown;
    };
    return typeof session.userId === "string" &&
      typeof session.expiresAt === "number" &&
      session.expiresAt > Date.now()
      ? session.userId
      : null;
  } catch {
    return null;
  }
}

export async function getCurrentUserId() {
  const cookieStore = await cookies();
  return verifyUserSessionToken(cookieStore.get(USER_SESSION_COOKIE)?.value);
}
