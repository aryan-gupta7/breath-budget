import { callGemini } from '../shared/server/gemini.js';
import { handleExplain, type ExplainDeps } from '../shared/server/explainCore.js';
import { createMemoryLimiter } from '../shared/server/rateLimit.js';

/** Vercel adapter only: Request in, Response out. All logic lives in shared/server/explainCore.ts. */
const num = (v: string | undefined, d: number): number => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

let limiter: ExplainDeps['limiter'] | undefined;

const realDeps = (): ExplainDeps => {
  limiter ??= createMemoryLimiter({
    perMin: num(process.env['RATE_LIMIT_PER_MIN'], 6),
    perDay: num(process.env['RATE_LIMIT_PER_DAY'], 40),
    now: Date.now,
  });
  return {
    env: {
      GEMINI_API_KEY: process.env['GEMINI_API_KEY'],
      GEMINI_MODEL: process.env['GEMINI_MODEL'],
      GEMINI_THINKING_LEVEL: process.env['GEMINI_THINKING_LEVEL'],
      IP_HASH_SALT: process.env['IP_HASH_SALT'],
      ALLOWED_ORIGIN: process.env['ALLOWED_ORIGIN'],
    },
    callGemini,
    limiter,
    now: Date.now,
    newId: () => crypto.randomUUID().slice(0, 8),
  };
};

export const POST = (request: Request): Promise<Response> => handleExplain(request, realDeps());

const methodNotAllowed = (request: Request): Promise<Response> =>
  handleExplain(request, realDeps());
export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const OPTIONS = (): Response =>
  new Response(null, { status: 204, headers: { allow: 'POST, OPTIONS' } });
