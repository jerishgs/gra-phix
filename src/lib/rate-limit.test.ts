import { beforeEach, describe, expect, it } from 'vitest'
import { checkRateLimit, clientIpFromHeaders, resetRateLimitForTests } from './rate-limit'

describe('checkRateLimit', () => {
  beforeEach(() => resetRateLimitForTests())

  it('allows up to the limit then blocks within the window', () => {
    const t = 1_000_000
    const results = Array.from({ length: 6 }, () => checkRateLimit('ip-a', { limit: 5, now: t }))
    expect(results.slice(0, 5).every((r) => r.allowed)).toBe(true)
    expect(results[5]!.allowed).toBe(false)
    expect(results[5]!.retryAfterSeconds).toBeGreaterThan(0)
  })

  it('resets after the window passes', () => {
    const t = 1_000_000
    for (let i = 0; i < 5; i++) checkRateLimit('ip-b', { limit: 5, windowMs: 60_000, now: t })
    expect(checkRateLimit('ip-b', { limit: 5, windowMs: 60_000, now: t }).allowed).toBe(false)
    expect(checkRateLimit('ip-b', { limit: 5, windowMs: 60_000, now: t + 60_001 }).allowed).toBe(true)
  })

  it('keeps keys independent', () => {
    for (let i = 0; i < 5; i++) checkRateLimit('ip-c', { limit: 5, now: 1 })
    expect(checkRateLimit('ip-d', { limit: 5, now: 1 }).allowed).toBe(true)
  })
})

describe('clientIpFromHeaders', () => {
  it('uses the first forwarded address', () => {
    const h = new Headers({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' })
    expect(clientIpFromHeaders(h)).toBe('203.0.113.5')
  })
  it('falls back to unknown', () => {
    expect(clientIpFromHeaders(new Headers())).toBe('unknown')
  })
})
