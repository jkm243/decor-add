/**
 * Limiteur de débit simple en mémoire (fenêtre fixe), sans dépendance.
 * Suffisant pour amortir les rafales et les tentatives de force brute sur
 * chaque instance chaude ; le cache CDN des routes publiques absorbe le reste.
 */
type Bucket = { count: number; resetAt: number };
type Store = Map<string, Bucket>;

function getStore(): Store {
  const holder = globalThis as typeof globalThis & { __decoraddRateLimits?: Store };
  holder.__decoraddRateLimits ??= new Map();
  return holder.__decoraddRateLimits;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return (realIp || "unknown").slice(0, 64);
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const store = getStore();
  const now = Date.now();

  if (store.size > 5000) {
    for (const [entryKey, bucket] of store) {
      if (bucket.resetAt <= now) store.delete(entryKey);
    }
  }

  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export const RATE_WINDOW_10_MIN = 10 * 60 * 1000;
export const RATE_WINDOW_15_MIN = 15 * 60 * 1000;
