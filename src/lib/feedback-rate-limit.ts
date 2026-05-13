type Bucket = { count: number; resetAt: number };

const WINDOW_MS = 60 * 60 * 1000; // 1 ч
const MAX_SUBMISSIONS = 15;
const buckets = new Map<string, Bucket>();

export type FeedbackRateResult = { ok: true } | { ok: false; retryAfterSec: number };

/** Лимит отправок заявок с одного IP за окно времени. */
export function assertFeedbackRateLimit(key: string): FeedbackRateResult {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) return { ok: true };
  if (b.count >= MAX_SUBMISSIONS) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  return { ok: true };
}

export function recordFeedbackSubmission(key: string): void {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || now > b.resetAt) {
    b = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, b);
  }
  b.count += 1;
}
