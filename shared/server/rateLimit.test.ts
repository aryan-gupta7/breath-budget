import { describe, expect, it } from 'vitest';
import { clientIp, createMemoryLimiter, hashIp } from './rateLimit.js';

describe('memory limiter', () => {
  it('limits per minute and resets next minute', async () => {
    let t = 0;
    const l = createMemoryLimiter({ perMin: 2, perDay: 100, now: () => t });
    expect((await l.check('a')).allowed).toBe(true);
    expect((await l.check('a')).allowed).toBe(true);
    const r = await l.check('a');
    expect(r.allowed).toBe(false);
    expect(r.retryAfterS).toBeGreaterThan(0);
    t += 61_000;
    expect((await l.check('a')).allowed).toBe(true);
  });
  it('limits per day', async () => {
    let t = 0;
    const l = createMemoryLimiter({ perMin: 100, perDay: 3, now: () => t });
    for (let i = 0; i < 3; i++) {
      t += 61_000;
      expect((await l.check('a')).allowed).toBe(true);
    }
    t += 61_000;
    expect((await l.check('a')).allowed).toBe(false);
  });
  it('evicts the oldest key beyond the cap', async () => {
    const l = createMemoryLimiter({ perMin: 1, perDay: 5, now: () => 0 });
    for (let i = 0; i < 5100; i++) await l.check(`k${String(i)}`);
    // k0 was evicted, so it gets a fresh bucket and is allowed again
    expect((await l.check('k0')).allowed).toBe(true);
  });
  it('hashes the ip and picks the first forwarded hop', async () => {
    const h = await hashIp('1.2.3.4', 'salt');
    expect(h).toMatch(/^[0-9a-f]{16}$/);
    expect(h).not.toContain('1.2.3.4');
    expect(await hashIp('1.2.3.4', 'other')).not.toBe(h);
    expect(clientIp(new Headers({ 'x-forwarded-for': '5.6.7.8, 9.9.9.9' }))).toBe('5.6.7.8');
    expect(
      clientIp(new Headers({ 'x-vercel-forwarded-for': '2.2.2.2', 'x-forwarded-for': '5.6.7.8' })),
    ).toBe('2.2.2.2');
    expect(clientIp(new Headers())).toBe('unknown');
  });
});
