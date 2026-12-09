import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "decoradd_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

function getAdminConfig() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!email || !password || !secret || secret.length < 32) {
    return null;
  }

  return { email, password, secret };
}

export function adminCredentialsConfigured() {
  return getAdminConfig() !== null;
}

function signPayload(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function constantTimeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function verifyAdminCredentials(email: string, password: string) {
  const config = getAdminConfig();
  if (!config) return false;

  return (
    constantTimeEqual(email.trim().toLowerCase(), config.email) &&
    constantTimeEqual(password, config.password)
  );
}

export function createAdminToken(email: string) {
  const config = getAdminConfig();
  if (!config) throw new Error("Admin credentials are not configured.");

  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
    }),
  ).toString("base64url");

  return `${payload}.${signPayload(payload, config.secret)}`;
}

export function verifyAdminToken(token: string | undefined) {
  const config = getAdminConfig();
  if (!config || !token) return false;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;

  const expectedSignature = signPayload(payload, config.secret);
  if (!constantTimeEqual(signature, expectedSignature)) return false;

  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { email?: unknown; expiresAt?: unknown };

    return (
      session.email === config.email &&
      typeof session.expiresAt === "number" &&
      session.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminToken(cookieStore.get(ADMIN_COOKIE)?.value);
}

export { SESSION_TTL_SECONDS };
