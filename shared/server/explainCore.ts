import { cpcbFromMeans } from '../aqi/cpcb.js';
import { buildPlan } from '../engine/plan.js';
import { allowedActionIds, templateExplanation } from '../explain/templates.js';
import { validateModelOutput } from '../explain/validate.js';
import {
  ExplainRequest,
  jsonSchemaFor,
  type ExplainResponse,
  type FallbackReason,
} from '../schemas/llm.js';
import type { ActionIdT } from '../schemas/plan.js';
import { UpstreamError, type GeminiArgs, type ThinkingLevelName } from './gemini.js';
import { buildPayload, payloadText, SYSTEM_PROMPT } from './prompt.js';
import { clientIp, hashIp, type Limiter } from './rateLimit.js';

/** Pure core of POST /api/explain with injected dependencies (spec 8). */
export interface ExplainEnv {
  GEMINI_API_KEY?: string | undefined;
  GEMINI_MODEL?: string | undefined;
  GEMINI_THINKING_LEVEL?: string | undefined;
  IP_HASH_SALT?: string | undefined;
  ALLOWED_ORIGIN?: string | undefined;
}

export interface ExplainDeps {
  env: ExplainEnv;
  callGemini: (args: GeminiArgs) => Promise<string>;
  limiter: Limiter;
  now: () => number;
  newId: () => string;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
}

export const MAX_BODY_BYTES = 8192;
const GEMINI_TIMEOUT_MS = 9000;
const HANDLER_BUDGET_MS = 12_000;
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const LEVELS: readonly string[] = ['minimal', 'low', 'medium', 'high'];

interface ErrBody {
  error: { code: string; message: string; issues?: { path: string; message: string }[] };
  requestId: string;
}

export async function handleExplain(req: Request, deps: ExplainDeps): Promise<Response> {
  const requestId = deps.newId();
  const started = deps.now();
  const log =
    deps.log ??
    ((line: string) => {
      console.log(line);
    });
  const baseHeaders: Record<string, string> = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'x-request-id': requestId,
  };
  let source = 'none';
  let fallbackReason: string | undefined;
  let upstreamStatus: number | undefined;
  let status = 500;

  const done = (code: number, body: unknown, extra: Record<string, string> = {}): Response => {
    status = code;
    log(
      JSON.stringify({
        evt: 'explain',
        requestId,
        status,
        source,
        fallbackReason,
        upstreamStatus,
        latencyMs: deps.now() - started,
      }),
    );
    return new Response(JSON.stringify(body), {
      status: code,
      headers: { ...baseHeaders, ...extra },
    });
  };
  const fail = (
    code: number,
    errCode: string,
    message: string,
    extra: Record<string, string> = {},
    issues?: ErrBody['error']['issues'],
  ): Response => {
    const body: ErrBody = {
      error: { code: errCode, message, ...(issues === undefined ? {} : { issues }) },
      requestId,
    };
    return done(code, body, extra);
  };

  try {
    if (req.method !== 'POST')
      return fail(405, 'method_not_allowed', 'Use POST.', { allow: 'POST' });

    // origin: same host or ALLOWED_ORIGIN; a request with no Origin (curl) is accepted on purpose
    const origin = req.headers.get('origin');
    if (origin !== null) {
      let ok = false;
      try {
        const o = new URL(origin);
        const host = req.headers.get('host') ?? new URL(req.url).host;
        ok = o.host === host || origin === deps.env.ALLOWED_ORIGIN;
      } catch {
        ok = false;
      }
      if (!ok) return fail(403, 'forbidden_origin', 'Cross-origin requests are not allowed.');
    }
    const fetchSite = req.headers.get('sec-fetch-site');
    if (fetchSite !== null && fetchSite !== 'same-origin' && fetchSite !== 'none') {
      return fail(403, 'forbidden_origin', 'Cross-site requests are not allowed.');
    }

    // rate limit: counts every POST before any validation
    const key = await hashIp(clientIp(req.headers), deps.env.IP_HASH_SALT ?? 'breath-budget');
    const lim = await deps.limiter.check(key);
    const limitHeaders = {
      'ratelimit-limit': String(lim.limit),
      'ratelimit-remaining': String(lim.remaining),
    };
    if (!lim.allowed) {
      return fail(429, 'rate_limited', 'Too many requests. Try again shortly.', {
        ...limitHeaders,
        'retry-after': String(lim.retryAfterS),
      });
    }

    const ctype = req.headers.get('content-type') ?? '';
    if (!/^application\/json(\s*;.*)?$/i.test(ctype)) {
      return fail(415, 'unsupported_media_type', 'Send application/json.');
    }
    const declared = Number(req.headers.get('content-length') ?? '0');
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
      return fail(413, 'payload_too_large', 'Request body is too large.');
    }
    const bodyText = await readCapped(req, MAX_BODY_BYTES);
    if (bodyText === null) return fail(413, 'payload_too_large', 'Request body is too large.');

    let json: unknown;
    try {
      json = JSON.parse(bodyText);
    } catch {
      return fail(400, 'invalid_request', 'Request did not match the expected shape.');
    }
    const parsed = ExplainRequest.safeParse(json);
    if (!parsed.success) {
      const issues = parsed.error.issues.slice(0, 5).map((i) => ({
        path: i.path.map(String).join('.'),
        message: i.message.slice(0, 80),
      }));
      return fail(
        400,
        'invalid_request',
        'Request did not match the expected shape.',
        limitHeaders,
        issues,
      );
    }
    const reqData = parsed.data;
    const focus = reqData.profile.members.find((m) => m.id === reqData.focusMemberId);
    if (focus === undefined) {
      return fail(
        400,
        'invalid_request',
        'Request did not match the expected shape.',
        limitHeaders,
        [{ path: 'focusMemberId', message: 'Unknown member' }],
      );
    }

    // the server computes AQI and band itself and rebuilds the plan: the client cannot assert either
    const cpcb = cpcbFromMeans(reqData.air.pm25Mean24h, reqData.air.pm10Mean24h);
    const band = cpcb?.band ?? 'unknown';
    const plan = buildPlan(reqData.profile, reqData.air.cOutUgM3, reqData.focusMemberId);
    const allowed = allowedActionIds(plan);
    const bandKnown = band !== 'unknown';

    const respond = (
      src: ExplainResponse['source'],
      explanation: ExplainResponse['explanation'],
      replacedFields: string[],
      reason?: FallbackReason,
      model?: string,
    ): Response => {
      source = src;
      fallbackReason = reason;
      const body: ExplainResponse = {
        source: src,
        lang: 'en',
        ...(model === undefined ? {} : { model }),
        requestId,
        explanation,
        replacedFields,
        ...(reason === undefined ? {} : { fallbackReason: reason }),
        allowedActionIds: allowed,
      };
      return done(200, body, limitHeaders);
    };
    const rules = (reason: FallbackReason): Response =>
      respond('rules', templateExplanation(plan, bandKnown, allowed), [], reason);

    if (allowed.length === 0) return rules('no_actions');
    const apiKey = deps.env.GEMINI_API_KEY?.trim() ?? '';
    if (apiKey === '') return rules('no_key');

    const configured = deps.env.GEMINI_MODEL?.trim() ?? '';
    const model = configured === '' ? DEFAULT_MODEL : configured;
    const level = LEVELS.includes(deps.env.GEMINI_THINKING_LEVEL ?? '')
      ? (deps.env.GEMINI_THINKING_LEVEL as ThinkingLevelName)
      : 'minimal';
    const args: GeminiArgs = {
      apiKey,
      model,
      thinkingLevel: level,
      system: SYSTEM_PROMPT,
      contents: payloadText(buildPayload(reqData.profile, focus, band, plan, allowed)),
      jsonSchema: jsonSchemaFor(allowed as [ActionIdT, ...ActionIdT[]]),
      timeoutMs: GEMINI_TIMEOUT_MS,
    };

    let text: string;
    try {
      text = await callWithRetry(args, deps, started);
    } catch (err) {
      if (err instanceof UpstreamError) {
        upstreamStatus = err.status;
        return rules(
          err.kind === 'rate_limit'
            ? 'upstream_429'
            : err.kind === 'timeout'
              ? 'timeout'
              : 'upstream_error',
        );
      }
      return rules('upstream_error');
    }

    const outcome = validateModelOutput(text, plan, allowed, bandKnown);
    if (!outcome.ok) return rules(outcome.reason);
    return respond(outcome.source, outcome.explanation, outcome.replacedFields, undefined, model);
  } catch {
    // generic message only; details never include input or secrets
    return fail(500, 'internal', 'Something went wrong.');
  }
}

async function callWithRetry(
  args: GeminiArgs,
  deps: ExplainDeps,
  started: number,
): Promise<string> {
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  try {
    return await deps.callGemini(args);
  } catch (err) {
    const retryable =
      err instanceof UpstreamError &&
      (err.status === 429 || err.status === 503) &&
      err.kind !== 'timeout';
    const remaining = HANDLER_BUDGET_MS - (deps.now() - started);
    if (!retryable || remaining < 3000) throw err;
    await sleep(500);
    return deps.callGemini({ ...args, timeoutMs: Math.min(GEMINI_TIMEOUT_MS, remaining - 600) });
  }
}

/** Read the body while counting bytes; null when it exceeds the cap. */
async function readCapped(req: Request, cap: number): Promise<string | null> {
  if (req.body === null) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const r = (await reader.read()) as { done: boolean; value?: Uint8Array };
    if (r.done || r.value === undefined) break;
    const value = r.value;
    total += value.byteLength;
    if (total > cap) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    buf.set(c, off);
    off += c.byteLength;
  }
  return new TextDecoder().decode(buf);
}
