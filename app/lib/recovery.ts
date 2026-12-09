import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export class RecoveryDeliveryError extends Error {}

export function createRecoveryCode(userId: string) {
  const code = String(randomInt(100000, 1000000));
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  const codeHash = createHmac("sha256", secret).update(`${userId}:${code}`).digest("hex");
  return { code, codeHash };
}

export function verifyRecoveryCode(userId: string, code: string, storedHash: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return false;
  const actual = createHmac("sha256", secret).update(`${userId}:${code}`).digest();
  const expected = Buffer.from(storedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function sendRecoveryCode(destination: string, code: string, channel: "email" | "phone") {
  if (channel === "email") {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RECOVERY_EMAIL_FROM;
    if (!apiKey || !from) {
      throw new RecoveryDeliveryError("La récupération par email nécessite RESEND_API_KEY et RECOVERY_EMAIL_FROM.");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [destination],
        subject: "Votre code de connexion DecorAdd",
        text: `Votre code de connexion est ${code}. Il expire dans 10 minutes.`,
      }),
    });
    if (!response.ok) throw new RecoveryDeliveryError("L’envoi de l’email de récupération a échoué.");
    return;
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!accountSid || !authToken || !from) {
    throw new RecoveryDeliveryError("La récupération par SMS nécessite les identifiants Twilio.");
  }

  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const form = new URLSearchParams({
    To: destination,
    From: from,
    Body: `Votre code de connexion DecorAdd est ${code}. Il expire dans 10 minutes.`,
  });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  });
  if (!response.ok) throw new RecoveryDeliveryError("L’envoi du SMS de récupération a échoué.");
}
