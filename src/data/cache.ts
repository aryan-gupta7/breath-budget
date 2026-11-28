import type { AirBundle } from '../../shared/data/air.js';

/** localStorage cache of air bundles (spec 3.5). All access is guarded: the app works without it. */
export const FRESH_MS = 30 * 60 * 1000;
export const MAX_STALE_MS = 24 * 60 * 60 * 1000;
const PREFIX = 'bb:v1:air:';
const INDEX = 'bb:v1:index';
const MAX_ENTRIES = 6;
const VERSION = 1;

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const cacheKey = (lat: number, lon: number): string =>
  `${PREFIX}${lat.toFixed(2)}:${lon.toFixed(2)}`;

const readIndex = (s: StorageLike): string[] => {
  try {
    const v: unknown = JSON.parse(s.getItem(INDEX) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

export function writeCache(
  s: StorageLike | null,
  key: string,
  bundle: AirBundle,
  now: number,
): void {
  if (s === null) return;
  try {
    const entry = JSON.stringify({ v: VERSION, fetchedAt: now, bundle });
    s.setItem(key, entry);
    const idx = readIndex(s).filter((k) => k !== key);
    idx.push(key);
    while (idx.length > MAX_ENTRIES) {
      const old = idx.shift();
      if (old !== undefined) s.removeItem(old);
    }
    s.setItem(INDEX, JSON.stringify(idx));
  } catch {
    /* private mode or quota: caching is optional */
  }
}

export function readCache(
  s: StorageLike | null,
  key: string,
  maxAgeMs: number,
  now: number,
): AirBundle | null {
  if (s === null) return null;
  try {
    const raw = s.getItem(key);
    if (raw === null) return null;
    const e = JSON.parse(raw) as { v?: unknown; fetchedAt?: unknown; bundle?: AirBundle };
    if (e.v !== VERSION || typeof e.fetchedAt !== 'number' || e.bundle === undefined) {
      s.removeItem(key);
      return null;
    }
    const age = now - e.fetchedAt;
    if (age > MAX_STALE_MS) {
      s.removeItem(key);
      return null;
    }
    return age <= maxAgeMs ? { ...e.bundle, fetchedAtMs: e.fetchedAt } : null;
  } catch {
    try {
      s.removeItem(key);
    } catch {
      /* ignore */
    }
    return null;
  }
}

export const safeStorage = (): StorageLike | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** "Clear my data": every bb: key. */
export function clearAll(s: Storage | null): void {
  if (s === null) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k?.startsWith('bb:') === true) keys.push(k);
    }
    keys.forEach((k) => {
      s.removeItem(k);
    });
  } catch {
    /* ignore */
  }
}
