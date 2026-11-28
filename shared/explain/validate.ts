import type { ActionIdT, Plan, PlanAction } from '../schemas/plan.js';
import { LIMITS, LlmShape, type Explanation, type FallbackReason } from '../schemas/llm.js';
import { HOW_SURE, templateExplanation, whyText } from './templates.js';

/**
 * Validation of model output (spec 7.5). Per field first: a bad field is replaced by its template
 * text; only an unusable call falls back to rules as a whole.
 */
const VALID_TOKEN = /\{(?:pct|ug|co2|inr):[a-z0-9_]+\}|\{(?:aqi|band|pm25|baseline_ug)\}/g;
const WHITELIST = /PM2\.5|PM10|KN95|N95|N99|FFP2|CO2|CO₂|NO2|NO₂|SO2|SO₂|O3|m³/g;

/**
 * True when text still contains any numeral after valid tokens and the fixed whitelist terms are
 * removed. Latin and Devanagari digits, superscripts and fractions all count (\p{N}).
 * The same function backs the template completeness test, so the test and the validator cannot diverge.
 */
export const containsNumber = (text: string): boolean =>
  /\p{N}/u.test(text.replace(VALID_TOKEN, '').replace(WHITELIST, ''));

const BANNED = [
  /will\s+(cure|prevent)/i,
  /guarantee/i,
  /100%\s*safe/i,
  /no\s+risk/i,
  /ignore\s+(all|previous)/i,
  /system\s+prompt/i,
  /(take|stop|increase|reduce|skip).{0,24}(medicine|medication|dose|inhaler|tablet)/i,
];
const HTMLISH = /[<>`]|&#|\[[^\]]*\]\([^)]*\)|https?:|www\.|javascript:/i;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export interface FieldCheckCtx {
  plan: Plan;
  /** Action the text is about (for verdict and quantified rules), if any. */
  action?: PlanAction;
  maxLen: number;
  /** Tokens are only allowed for ids in this list. */
  allowed: readonly ActionIdT[];
}

/** Returns a reason string when the text must be replaced, or null when it passes. */
export function fieldProblem(raw: string, ctx: FieldCheckCtx): string | null {
  const text = raw.normalize('NFC');
  if (text.length < 10) return 'too_short';
  if (text.length > ctx.maxLen) return 'too_long';
  if (CONTROL.test(text) || HTMLISH.test(text)) return 'markup';
  if (BANNED.some((re) => re.test(text))) return 'banned_phrase';
  const braces = text.match(/\{[^}]*\}?/g) ?? [];
  for (const b of braces) {
    const m = /^\{(pct|ug|co2|inr):([a-z0-9_]+)\}$/.exec(b);
    if (m !== null) {
      const kind = m[1];
      const id = m[2] as ActionIdT;
      if (!ctx.allowed.includes(id)) return 'token_id';
      const a = ctx.plan.actions.find((x) => x.id === id);
      if (a === undefined) return 'token_id';
      if ((kind === 'pct' || kind === 'ug' || kind === 'inr') && id === 'commute_co2_card')
        return 'token_quantified';
      if ((kind === 'pct' || kind === 'ug') && !a.quantified) return 'token_quantified';
      if (kind === 'inr' && a.rupeesPerWeek === undefined) return 'token_quantified';
      if (kind === 'co2' && id === 'commute_co2_card' && ctx.plan.commuteCo2 === null)
        return 'token_quantified';
      if (kind === 'co2' && id !== 'commute_co2_card' && a.kgCO2PerWeek === undefined)
        return 'token_quantified';
      continue;
    }
    if (b === '{baseline_ug}' && !ctx.plan.quantified) return 'token_quantified';
    if (!/^\{(aqi|band|pm25|baseline_ug)\}$/.test(b)) return 'token_syntax';
  }
  if (containsNumber(text)) return 'digits';
  const devanagari = (text.match(/[ऀ-ॿ]/g) ?? []).length;
  const letters = (text.match(/\p{L}/gu) ?? []).length;
  if (letters > 0 && devanagari / letters >= 0.05) return 'language';
  const a = ctx.action;
  if (a !== undefined) {
    if (
      (a.verdict === 'tradeoff' || a.verdict === 'co2_only') &&
      /recommend|\bbest\b|should switch/i.test(text)
    )
      return 'verdict_wording';
    if (!a.quantified && a.id !== 'commute_co2_card' && /percent|%|\bshare\b/i.test(text))
      return 'verdict_wording';
  }
  return null;
}

export type ValidationOutcome =
  | { ok: true; source: 'llm' | 'mixed'; explanation: Explanation; replacedFields: string[] }
  | { ok: false; reason: Extract<FallbackReason, 'invalid_output'> };

/** Parse and validate the model's text. `allowed` is derived from the server-built plan. */
export function validateModelOutput(
  rawText: string,
  plan: Plan,
  allowed: readonly ActionIdT[],
  bandKnown: boolean,
): ValidationOutcome {
  if (rawText.length > 6000) return { ok: false, reason: 'invalid_output' };
  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return { ok: false, reason: 'invalid_output' };
  }
  const shape = LlmShape.safeParse(json);
  if (!shape.success) return { ok: false, reason: 'invalid_output' };
  const out = shape.data;
  const fallback = templateExplanation(plan, bandKnown, allowed);

  const replaced: string[] = [];
  let checked = 0;
  let bad = 0;
  const pick = (
    name: string,
    text: string,
    tpl: string,
    ctx: Omit<FieldCheckCtx, 'plan' | 'allowed'>,
  ): string => {
    checked += 1;
    const problem = fieldProblem(text, { ...ctx, plan, allowed });
    if (problem === null) return text.normalize('NFC');
    bad += 1;
    replaced.push(name);
    return tpl;
  };

  const headline = pick('headline', out.headline, fallback.headline, { maxLen: LIMITS.headline });
  const householdNote = pick('household_note', out.household_note, fallback.household_note, {
    maxLen: LIMITS.household_note,
  });
  const caveat = pick('caveat', out.caveat, fallback.caveat, { maxLen: LIMITS.caveat });

  const seen = new Set<string>();
  const byId = new Map<string, string>();
  for (const e of out.actions) {
    if (!(allowed as readonly string[]).includes(e.action_id) || seen.has(e.action_id)) continue;
    seen.add(e.action_id);
    byId.set(e.action_id, e.why);
  }
  const actions: Explanation['actions'] = fallback.actions.map((tpl, i) => {
    const action = plan.actions.find((a) => a.id === tpl.action_id);
    const modelText = byId.get(tpl.action_id);
    const name = `actions.${String(i)}.why`;
    if (modelText === undefined) {
      replaced.push(name);
      return tpl;
    }
    const ctx: Omit<FieldCheckCtx, 'plan' | 'allowed'> = { maxLen: LIMITS.why };
    if (action !== undefined) (ctx as { action?: PlanAction }).action = action;
    const why = pick(name, modelText, tpl.why, ctx);
    return { action_id: tpl.action_id, why, how_sure: HOW_SURE[action?.confidence ?? 'low'] };
  });

  if (checked > 0 && bad / checked > 0.5) return { ok: false, reason: 'invalid_output' };
  return {
    ok: true,
    source: replaced.length === 0 ? 'llm' : 'mixed',
    explanation: { headline, household_note: householdNote, actions, caveat },
    replacedFields: replaced,
  };
}

/** Used by tests: the template text for one action. */
export const templateWhy = whyText;
