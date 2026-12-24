/**
 * Compteur partagé des échecs de code PIN (par utilisateur), utilisé à la fois
 * par l'accès « Mes créations » et par la reconnexion depuis l'éditeur.
 */
export const MAX_PIN_ATTEMPTS = 10;
export const PIN_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

type AttemptStore = Map<string, { count: number; resetAt: number }>;

function attemptStore(): AttemptStore {
  const holder = globalThis as typeof globalThis & { __decoraddPinAttempts?: AttemptStore };
  holder.__decoraddPinAttempts ??= new Map();
  return holder.__decoraddPinAttempts;
}

export function isPinLocked(userId: string) {
  const now = Date.now();
  const record = attemptStore().get(userId);
  if (record && record.resetAt > now && record.count >= MAX_PIN_ATTEMPTS) {
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { locked: false, retryAfterSec: 0 };
}

export function recordPinFailure(userId: string) {
  const store = attemptStore();
  const now = Date.now();
  const record = store.get(userId);
  if (record && record.resetAt > now) {
    record.count += 1;
  } else {
    store.set(userId, { count: 1, resetAt: now + PIN_ATTEMPT_WINDOW_MS });
  }
}

export function clearPinFailures(userId: string) {
  attemptStore().delete(userId);
}
