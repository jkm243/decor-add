import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback) as (
  password: string | Buffer,
  salt: string | Buffer,
  keylen: number,
) => Promise<Buffer>;

const PIN_PATTERN = /^\d{4}$/;
const KEY_LENGTH = 32;

export function isValidPinFormat(value: unknown): value is string {
  return typeof value === "string" && PIN_PATTERN.test(value);
}

/**
 * Hachage asynchrone (scrypt natif) pour ne pas bloquer la boucle d'événements
 * quand plusieurs connexions arrivent en même temps.
 */
export async function hashPin(pin: string) {
  if (!isValidPinFormat(pin)) throw new Error("PIN must contain exactly 4 digits.");
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(pin, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export async function verifyPin(pin: string, storedHash: string | null | undefined) {
  if (!storedHash || !isValidPinFormat(pin)) return false;
  const [scheme, salt, hash] = storedHash.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  let expected: Buffer;
  try {
    expected = Buffer.from(hash, "hex");
  } catch {
    return false;
  }
  if (expected.length !== KEY_LENGTH) return false;
  const actual = await scrypt(pin, salt, KEY_LENGTH);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
