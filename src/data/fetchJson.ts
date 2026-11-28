import type { ZodType } from 'zod';

/** Typed fetch failure so the UI can pick the right banner. */
export interface FetchFailure {
  kind: 'network' | 'http' | 'timeout' | 'schema';
  status?: number;
}
export type FetchResult<T> = { ok: true; data: T } | { ok: false; failure: FetchFailure };

export interface FetchDeps {
  fetch: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
}

export const realFetchDeps: FetchDeps = {
  fetch: (...args) => fetch(...args),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  now: () => Date.now(),
};

const inflight = new Map<string, Promise<FetchResult<unknown>>>();
const recentCalls: number[] = [];
const WINDOW_MS = 10_000;
const MAX_CALLS = 6;

/** Per-session guard: at most 6 calls per rolling 10 s protects the shared per-IP budget. */
const allowCall = (now: number): boolean => {
  while (recentCalls.length > 0 && now - (recentCalls[0] ?? 0) > WINDOW_MS) recentCalls.shift();
  if (recentCalls.length >= MAX_CALLS) return false;
  recentCalls.push(now);
  return true;
};
export const resetFetchGuard = (): void => {
  recentCalls.length = 0;
  inflight.clear();
};

interface Opts {
  timeoutMs?: number;
  signal?: AbortSignal;
  deps?: FetchDeps;
  /** Skip the in-flight de-duplication (used by search, which aborts its own requests). */
  noDedupe?: boolean;
}

async function once(
  url: string,
  deps: FetchDeps,
  timeoutMs: number,
  outer?: AbortSignal,
): Promise<Response | FetchFailure> {
  const ctl = new AbortController();
  const timer = setTimeout(() => {
    ctl.abort();
  }, timeoutMs);
  const onAbort = (): void => {
    ctl.abort();
  };
  outer?.addEventListener('abort', onAbort);
  try {
    return await deps.fetch(url, { signal: ctl.signal });
  } catch {
    return outer?.aborted === true
      ? { kind: 'network' }
      : ctl.signal.aborted
        ? { kind: 'timeout' }
        : { kind: 'network' };
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener('abort', onAbort);
  }
}

/** GET + zod validation. One retry on network error or 5xx; 429 waits once if retry-after <= 10 s. */
export async function fetchJson<T>(
  url: string,
  schema: ZodType<T>,
  opts: Opts = {},
): Promise<FetchResult<T>> {
  const deps = opts.deps ?? realFetchDeps;
  if (opts.noDedupe !== true) {
    const existing = inflight.get(url);
    if (existing !== undefined) return existing as Promise<FetchResult<T>>;
  }
  const run = (async (): Promise<FetchResult<T>> => {
    if (!allowCall(deps.now())) return { ok: false, failure: { kind: 'http', status: 429 } };
    const timeoutMs = opts.timeoutMs ?? 8000;
    let res = await once(url, deps, timeoutMs, opts.signal);
    const retryable = (r: Response | FetchFailure): boolean =>
      'kind' in r ? r.kind === 'network' : r.status >= 500;
    if (retryable(res) && opts.signal?.aborted !== true) {
      await deps.sleep(400 + Math.floor(Math.random() * 400));
      res = await once(url, deps, timeoutMs, opts.signal);
    } else if (!('kind' in res) && res.status === 429) {
      const wait = Number(res.headers.get('retry-after') ?? 'NaN');
      if (Number.isFinite(wait) && wait <= 10) {
        await deps.sleep(wait * 1000);
        res = await once(url, deps, timeoutMs, opts.signal);
      }
    }
    if ('kind' in res) return { ok: false, failure: res };
    if (!res.ok) return { ok: false, failure: { kind: 'http', status: res.status } };
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      return { ok: false, failure: { kind: 'schema' } };
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      console.error('Unexpected response shape from', new URL(url).host);
      return { ok: false, failure: { kind: 'schema' } };
    }
    return { ok: true, data: parsed.data };
  })();
  if (opts.noDedupe !== true) {
    inflight.set(url, run);
    void run.finally(() => inflight.delete(url));
  }
  return run;
}
