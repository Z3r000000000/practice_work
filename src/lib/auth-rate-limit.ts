type Bucket = { failures: number; resetAt: number };

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 12;
const buckets = new Map<string, Bucket>();

export type RateLimitResult = { ok: true } | { ok: false; retryAfterSec: number };

/** Проверка: не превышен ли лимит неудачных попыток для ключа (например IP). */
export function assertNotRateLimited(key: string): RateLimitResult {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) return { ok: true };
  if (b.failures >= MAX_FAILURES) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true };
}

/** Учесть неудачную попытку входа. */
export function recordFailedLoginAttempt(key: string): void {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || now > b.resetAt) {
    b = { failures: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, b);
  }
  b.failures += 1;
}

export function clearLoginAttempts(key: string): void {
  buckets.delete(key);
}
