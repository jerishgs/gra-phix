/**
 * Fixed-window in-memory rate limiter for public form endpoints.
 *
 * Best-effort protection: each serverless instance keeps its own counters, so a
 * determined attacker spread across many instances can exceed the limit. Database
 * duplicate checks and the honeypot back this up. For strict global limits, swap
 * this module for a shared store (e.g. Upstash Redis) without changing callers.
 */

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()
let lastSweep = 0

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterSeconds: number }

export function checkRateLimit(
  key: string,
  { limit = 5, windowMs = 10 * 60 * 1000, now = Date.now() }: { limit?: number; windowMs?: number; now?: number } = {},
): RateLimitResult {
  // Occasionally drop expired buckets so memory does not grow without bound.
  if (now - lastSweep > windowMs) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    lastSweep = now
  }

  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 }
  }

  if (current.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) }
  }

  current.count += 1
  return { allowed: true, remaining: limit - current.count, retryAfterSeconds: 0 }
}

/** Test helper. */
export function resetRateLimitForTests(): void {
  buckets.clear()
  lastSweep = 0
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]!.trim().slice(0, 64)
  return headers.get('x-real-ip')?.trim().slice(0, 64) || 'unknown'
}
