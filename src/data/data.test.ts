import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { cacheKey, clearAll, FRESH_MS, readCache, writeCache, type StorageLike } from './cache.js';
import { fetchJson, resetFetchGuard, type FetchDeps } from './fetchJson.js';
import { airUrl, loadAir } from './airBundle.js';
import { labelOf, reverseForDeviceFix, searchPlaces, searchUrl } from './geocode.js';
import type { Place } from '../../shared/data/air.js';

const NOW = Date.UTC(2026, 10, 28, 4, 30);
const hours = Array.from({ length: 72 }, (_, i) => {
  const d = i < 24 ? '27' : i < 48 ? '28' : '29';
  return `2026-11-${d}T${String(i % 24).padStart(2, '0')}:00`;
});
const liveBody = {
  latitude: 28.6,
  longitude: 77.2,
  utc_offset_seconds: 19800,
  timezone: 'Asia/Kolkata',
  current: { time: '2026-11-28T10:00', pm2_5: 250, pm10: 260, us_aqi: 238 },
  hourly: {
    time: hours,
    pm2_5: hours.map(() => 250),
    pm10: hours.map(() => 260),
    us_aqi: hours.map(() => 238),
  },
};
const place: Place = {
  label: 'Delhi, Delhi, IN',
  lat: 28.61,
  lon: 77.21,
  tz: 'UTC',
  utcOffsetSeconds: 0,
  labelSource: 'search',
};

const mkStorage = (): StorageLike & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
};
const resp = (body: unknown, status = 200, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), { status, headers });
const deps = (fn: typeof fetch, now = NOW): FetchDeps => ({
  fetch: fn,
  sleep: () => Promise.resolve(),
  now: () => now,
});

beforeEach(() => {
  resetFetchGuard();
});

describe('fetchJson', () => {
  const schema = z.object({ a: z.number() });
  it('retries once on 5xx', async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(resp({}, 503))
      .mockResolvedValueOnce(resp({ a: 1 }));
    const r = await fetchJson('https://x.test/1', schema, { deps: deps(f) });
    expect(r).toEqual({ ok: true, data: { a: 1 } });
    expect(f).toHaveBeenCalledTimes(2);
  });
  it('waits and retries once on 429 with a short retry-after, but not with a long one', async () => {
    const sleep = vi.fn(() => Promise.resolve());
    const f = vi
      .fn()
      .mockResolvedValueOnce(resp({}, 429, { 'retry-after': '2' }))
      .mockResolvedValueOnce(resp({ a: 1 }));
    expect(
      (await fetchJson('https://x.test/2', schema, { deps: { fetch: f, sleep, now: () => NOW } }))
        .ok,
    ).toBe(true);
    expect(sleep).toHaveBeenCalledWith(2000);
    const g = vi.fn().mockResolvedValue(resp({}, 429, { 'retry-after': '60' }));
    const r = await fetchJson('https://x.test/3', schema, {
      deps: { fetch: g, sleep, now: () => NOW },
    });
    expect(r).toEqual({ ok: false, failure: { kind: 'http', status: 429 } });
    expect(g).toHaveBeenCalledTimes(1);
  });
  it('does not retry a 400 and reports schema failures', async () => {
    const f = vi.fn().mockResolvedValue(resp({ error: true }, 400));
    expect(await fetchJson('https://x.test/4', schema, { deps: deps(f) })).toEqual({
      ok: false,
      failure: { kind: 'http', status: 400 },
    });
    expect(f).toHaveBeenCalledTimes(1);
    const g = vi.fn().mockResolvedValue(resp({ a: 'nope' }));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await fetchJson('https://x.test/5', schema, { deps: deps(g) })).toEqual({
      ok: false,
      failure: { kind: 'schema' },
    });
  });
  it('aborts on timeout', async () => {
    const f = vi.fn(
      (_u: string, init?: RequestInit) =>
        new Promise<Response>((_res, rej) => {
          init?.signal?.addEventListener('abort', () => {
            rej(new Error('abort'));
          });
        }),
    );
    const r = await fetchJson('https://x.test/6', schema, {
      timeoutMs: 5,
      deps: deps(f as unknown as typeof fetch),
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.failure.kind).toBe('timeout');
  });
  it('de-duplicates concurrent identical calls', async () => {
    const f = vi.fn().mockResolvedValue(resp({ a: 1 }));
    const [a, b] = await Promise.all([
      fetchJson('https://x.test/7', schema, { deps: deps(f) }),
      fetchJson('https://x.test/7', schema, { deps: deps(f) }),
    ]);
    expect(a).toEqual(b);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('limits to 6 calls per 10 s', async () => {
    const f = vi.fn().mockImplementation(() => Promise.resolve(resp({ a: 1 })));
    let last: Awaited<ReturnType<typeof fetchJson>> | undefined;
    for (let i = 0; i < 7; i++)
      last = await fetchJson(`https://x.test/g${String(i)}`, schema, { deps: deps(f) });
    expect(last).toEqual({ ok: false, failure: { kind: 'http', status: 429 } });
  });
});

describe('cache', () => {
  const bundle = () => ({
    source: 'live' as const,
    fetchedAtMs: NOW,
    place,
    hourly: { time: hours, pm2_5: [], pm10: [], usAqi: [] },
  });
  it('rounds the key to 2 decimals', () => {
    expect(cacheKey(28.6139, 77.209)).toBe('bb:v1:air:28.61:77.21');
  });
  it('fresh within 30 min, stale up to 24 h, deleted after', () => {
    const s = mkStorage();
    const key = cacheKey(28.61, 77.21);
    writeCache(s, key, bundle(), NOW);
    expect(readCache(s, key, FRESH_MS, NOW + 10 * 60_000)).not.toBeNull();
    expect(readCache(s, key, FRESH_MS, NOW + 2 * 3_600_000)).toBeNull();
    expect(readCache(s, key, 24 * 3_600_000, NOW + 2 * 3_600_000)).not.toBeNull();
    expect(readCache(s, key, 24 * 3_600_000, NOW + 25 * 3_600_000)).toBeNull();
    expect(s.map.has(key)).toBe(false);
  });
  it('keeps at most 6 entries (LRU) and discards corrupted json and other versions', () => {
    const s = mkStorage();
    for (let i = 0; i < 8; i++) writeCache(s, cacheKey(10 + i, 70), bundle(), NOW);
    expect([...s.map.keys()].filter((k) => k.startsWith('bb:v1:air:')).length).toBe(6);
    s.map.set('bb:v1:air:1.00:1.00', '{not json');
    expect(readCache(s, 'bb:v1:air:1.00:1.00', FRESH_MS, NOW)).toBeNull();
    s.map.set('bb:v1:air:2.00:2.00', JSON.stringify({ v: 2, fetchedAt: NOW, bundle: bundle() }));
    expect(readCache(s, 'bb:v1:air:2.00:2.00', FRESH_MS, NOW)).toBeNull();
  });
  it('survives storage that throws', () => {
    const bad: StorageLike = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    };
    expect(() => {
      writeCache(bad, 'k', bundle(), NOW);
    }).not.toThrow();
    expect(readCache(bad, 'k', FRESH_MS, NOW)).toBeNull();
    expect(readCache(null, 'k', FRESH_MS, NOW)).toBeNull();
  });
  it('clearAll removes only bb: keys', () => {
    const store = new Map<string, string>([
      ['bb:v1:profile', '1'],
      ['other', '2'],
    ]);
    const s = {
      get length() {
        return store.size;
      },
      key: (i: number) => [...store.keys()][i] ?? null,
      removeItem: (k: string) => store.delete(k),
    } as unknown as Storage;
    clearAll(s);
    expect([...store.keys()]).toEqual(['other']);
  });
});

describe('loadAir chain: live -> cache -> sample', () => {
  it('returns live data and caches it; a second call within 30 min makes no request', async () => {
    const s = mkStorage();
    const f = vi.fn().mockImplementation(() => Promise.resolve(resp(liveBody)));
    const a = await loadAir(place, { fetchDeps: deps(f), now: () => NOW, storage: s });
    expect(a.source).toBe('live');
    expect(a.place.utcOffsetSeconds).toBe(19800);
    expect(f.mock.calls[0]?.[0]).toBe(airUrl(28.61, 77.21));
    const b = await loadAir(place, {
      fetchDeps: deps(f),
      now: () => NOW + 10 * 60_000,
      storage: s,
    });
    expect(b.source).toBe('live');
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('serves a stale cache when the live call fails', async () => {
    const s = mkStorage();
    const ok = vi.fn().mockImplementation(() => Promise.resolve(resp(liveBody)));
    await loadAir(place, { fetchDeps: deps(ok), now: () => NOW, storage: s });
    resetFetchGuard();
    const down = vi.fn().mockRejectedValue(new Error('offline'));
    const b = await loadAir(place, {
      fetchDeps: deps(down, NOW + 2 * 3_600_000),
      now: () => NOW + 2 * 3_600_000,
      storage: s,
    });
    expect(b.source).toBe('cache');
    expect(b.fetchedAtMs).toBe(NOW);
  });
  it('falls back to the labelled sample when nothing else works', async () => {
    const down = vi.fn().mockRejectedValue(new Error('offline'));
    const b = await loadAir(place, { fetchDeps: deps(down), now: () => NOW, storage: mkStorage() });
    expect(b.source).toBe('sample');
    expect(b.sampleCity).toBe('Delhi');
  });
  it('treats data outside the horizon as unusable', async () => {
    const f = vi.fn().mockImplementation(() => Promise.resolve(resp(liveBody)));
    const b = await loadAir(place, {
      fetchDeps: deps(f),
      now: () => NOW + 10 * 86_400_000,
      storage: null,
    });
    expect(b.source).toBe('sample');
  });
});

describe('geocoding', () => {
  it('builds the search url with country filter and encodes the query', () => {
    expect(searchUrl('New Delhi', false)).toContain('countryCode=IN');
    expect(searchUrl('a&b', true)).not.toContain('countryCode');
    expect(searchUrl('a&b', true)).toContain('a%26b');
    expect(labelOf({ name: 'Delhi', admin1: 'Delhi', country_code: 'IN' })).toBe(
      'Delhi, Delhi, IN',
    );
  });
  it('makes no request under two characters', async () => {
    const f = vi.fn();
    expect(
      await searchPlaces(' d ', false, undefined, deps(f as unknown as typeof fetch)),
    ).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });
  it('maps results, empty results and failures', async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(
        resp({
          results: [
            {
              id: 1,
              name: 'Delhi',
              latitude: 28.65,
              longitude: 77.23,
              country_code: 'IN',
              admin1: 'Delhi',
              timezone: 'Asia/Kolkata',
            },
          ],
        }),
      )
      .mockResolvedValueOnce(resp({ generationtime_ms: 0.03 }))
      .mockResolvedValue(resp({}, 400));
    const a = await searchPlaces('Delhi', false, undefined, deps(f));
    expect(a).toEqual({
      kind: 'ok',
      results: [{ id: 1, label: 'Delhi, Delhi, IN', lat: 28.65, lon: 77.23, tz: 'Asia/Kolkata' }],
    });
    expect(
      await searchPlaces('Zzzz', false, undefined, deps(f as unknown as typeof fetch)),
    ).toEqual({ kind: 'ok', results: [] });
    expect(
      await searchPlaces('Fail', false, undefined, deps(f as unknown as typeof fetch)),
    ).toEqual({ kind: 'error' });
  });
  it('reverse geocodes a device fix and falls back to null', async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(resp({ city: 'New Delhi', principalSubdivision: 'Delhi' }))
      .mockResolvedValue(resp({}, 402));
    expect(await reverseForDeviceFix(28.61, 77.21, deps(f as unknown as typeof fetch))).toBe(
      'New Delhi, Delhi',
    );
    expect(await reverseForDeviceFix(28.61, 77.21, deps(f as unknown as typeof fetch))).toBeNull();
    expect(String(f.mock.calls[0]?.[0])).toContain('latitude=28.61&longitude=77.21');
  });
});
