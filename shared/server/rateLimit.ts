/**
 * Best-effort per-instance limiter (spec 8.4). Serverless instances do not share memory, so this
 * is a courtesy against casual abuse, not a security boundary: the real protection is the
 * per-request caps, the provider quota and the rules fallback.
 */
export interface LimitResult {
  allowed: boolean;
  retryAfterS: number;
  limit: number;
  remaining: number;
}
export interface Limiter {
  check(key: string): Promise<LimitResult>;
}

const MAX_KEYS = 5000;

interface Bucket {
  minute: number;
  minuteCount: number;
  day: number;
  dayCount: number;
}

export function createMemoryLimiter(opts: {
  perMin: number;
  perDay: number;
  now: () => number;
}): Limiter {
  const buckets = new Map<string, Bucket>();
  return {
    check(key: string): Promise<LimitResult> {
      return Promise.resolve(run(key));
    },
  };
  function run(key: string): LimitResult {
    const t = opts.now();
    const minute = Math.floor(t / 60_000);
    const day = Math.floor(t / 86_400_000);
    let b = buckets.get(key);
    if (b === undefined) {
      if (buckets.size >= MAX_KEYS) {
        const oldest = buckets.keys().next();
        if (oldest.done !== true) buckets.delete(oldest.value);
      }
      b = { minute, minuteCount: 0, day, dayCount: 0 };
      buckets.set(key, b);
    }
    if (b.minute !== minute) {
      b.minute = minute;
      b.minuteCount = 0;
    }
    if (b.day !== day) {
      b.day = day;
      b.dayCount = 0;
    }
    b.minuteCount += 1;
    b.dayCount += 1;
    const remaining = Math.max(0, opts.perMin - b.minuteCount);
    if (b.minuteCount > opts.perMin) {
      return {
        allowed: false,
        retryAfterS: Math.max(1, 60 - Math.floor((t % 60_000) / 1000)),
        limit: opts.perMin,
        remaining: 0,
      };
    }
    if (b.dayCount > opts.perDay) {
      return { allowed: false, retryAfterS: 3600, limit: opts.perMin, remaining: 0 };
    }
    return { allowed: true, retryAfterS: 0, limit: opts.perMin, remaining };
  }
}

/** First 16 hex chars of sha256(salt + ip): the limiter key. The raw IP is never stored or logged. */
export async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest).slice(0, 8))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const clientIp = (h: Headers): string => {
  const v = h.get('x-vercel-forwarded-for') ?? h.get('x-forwarded-for');
  const first = v?.split(',')[0]?.trim();
  return first !== undefined && first !== '' ? first : 'unknown';
};
