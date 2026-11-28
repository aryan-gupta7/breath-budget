import { z } from 'zod';
import { ActionId, type ActionIdT } from './plan.js';
import { Household } from './profile.js';

/** Request body of POST /api/explain (spec 8.2). Strict: unknown keys are rejected. */
export const ExplainRequest = z.strictObject({
  lang: z.enum(['en', 'hi']),
  focusMemberId: z.string().regex(/^m[0-9]{1,2}$/),
  air: z.strictObject({
    cOutUgM3: z.number().min(0).max(1000),
    pm25Mean24h: z.number().min(0).max(2000).nullable(),
    pm10Mean24h: z.number().min(0).max(2000).nullable(),
  }),
  profile: Household,
});
export type ExplainRequestT = z.infer<typeof ExplainRequest>;

/** Shape we accept back from the model: lengths are checked per field, not by the shape. */
export const LlmShape = z.strictObject({
  headline: z.string(),
  household_note: z.string(),
  actions: z.array(z.strictObject({ action_id: z.string(), why: z.string() })).max(12),
  caveat: z.string(),
});
export type LlmShapeT = z.infer<typeof LlmShape>;

export const LIMITS = { headline: 140, household_note: 360, why: 260, caveat: 220 } as const;

/** Output schema sent to Gemini (structured output): the allowed ids are a per-request enum. */
export const buildLlmOutput = (allowed: readonly [ActionIdT, ...ActionIdT[]]) =>
  z.strictObject({
    headline: z.string().min(10).max(LIMITS.headline),
    household_note: z.string().min(20).max(LIMITS.household_note),
    actions: z
      .array(
        z.strictObject({
          action_id: z.enum(allowed),
          why: z.string().min(10).max(LIMITS.why),
        }),
      )
      .min(1)
      .max(5),
    caveat: z.string().min(10).max(LIMITS.caveat),
  });

/** zod emits a "$schema" key that Gemini's schema subset may reject, so it is stripped. */
export const jsonSchemaFor = (allowed: readonly [ActionIdT, ...ActionIdT[]]): unknown => {
  const schema: Record<string, unknown> = { ...z.toJSONSchema(buildLlmOutput(allowed)) };
  delete schema['$schema'];
  return schema;
};

/** Text of an explanation, with unexpanded figure tokens. how_sure is rule-written, never by the model. */
export interface Explanation {
  headline: string;
  household_note: string;
  actions: { action_id: ActionIdT; why: string; how_sure: string }[];
  caveat: string;
}

export type FallbackReason =
  'no_key' | 'no_actions' | 'upstream_429' | 'upstream_error' | 'timeout' | 'invalid_output';

export interface ExplainResponse {
  source: 'llm' | 'mixed' | 'rules';
  lang: 'en';
  model?: string;
  requestId: string;
  explanation: Explanation;
  replacedFields: string[];
  fallbackReason?: FallbackReason;
  allowedActionIds: ActionIdT[];
}

/** Client-side check of the API response (the server is ours, but the wire is untrusted). */
export const ExplainResponseSchema = z.object({
  source: z.enum(['llm', 'mixed', 'rules']),
  lang: z.string(),
  model: z.string().max(80).optional(),
  requestId: z.string().max(64),
  explanation: z.strictObject({
    headline: z.string().max(400),
    household_note: z.string().max(800),
    actions: z
      .array(
        z.strictObject({
          action_id: ActionId,
          why: z.string().max(600),
          how_sure: z.string().max(300),
        }),
      )
      .max(6),
    caveat: z.string().max(400),
  }),
  replacedFields: z.array(z.string().max(40)).max(24),
  fallbackReason: z
    .enum(['no_key', 'no_actions', 'upstream_429', 'upstream_error', 'timeout', 'invalid_output'])
    .optional(),
  allowedActionIds: z.array(ActionId).max(6),
});
