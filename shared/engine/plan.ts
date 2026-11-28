import {
  ACTION_IDS,
  type ActionIdT,
  type EnvId,
  type MythId,
  type NoteId,
  type Plan,
  type PlanAction,
  type Range,
  type SizeWord,
  type TipId,
  type Verdict,
} from '../schemas/plan.js';
import type { HouseholdT, MemberT } from '../schemas/profile.js';
import { closeWindows } from './actions/closeWindows.js';
import {
  baselineScenario,
  type ActionCtx,
  type ActionEval,
  type ActionOutput,
} from './actions/common.js';
import { limitOutdoor } from './actions/limitOutdoor.js';
import { n95Commute } from './actions/n95Commute.js';
import { purifierBedroom } from './actions/purifierBedroom.js';
import { ENGINE_VERSION } from './constants.js';
import { commuteCo2Card } from './commuteCo2.js';
import { computeDay, ENV_ORDER } from './day.js';
import { roundTo5 } from './units.js';

/** Safety-card trigger (rules, not an engine action): smoke source indoors, or biomass with no exhaust. */
export const needsSourceFirst = (h: HouseholdT): boolean =>
  h.indoorBurning.length > 0 || (h.cookingFuel === 'biomass' && h.kitchenExhaust === 'none');

/** Carbon monoxide risk: charcoal, wood, coal or dung burned indoors. */
export const hasCombustionSource = (h: HouseholdT): boolean =>
  h.indoorBurning.includes('biomass_heating') ||
  (h.cookingFuel === 'biomass' && h.kitchenExhaust === 'none');

/** A plan is words-only when invented or extrapolated source rates would sit in the denominator. */
export const isQuantifiedPlan = (h: HouseholdT): boolean =>
  h.indoorBurning.length === 0 && h.cookingFuel !== 'biomass';

export const sizeWordOf = (pctCentral: number): SizeWord => {
  const a = Math.abs(pctCentral);
  return a < 5 ? 'small' : a <= 15 ? 'moderate' : 'large';
};

const ZERO_PCT_POINTS = 0.05;

export const verdictOf = (r: Range): Verdict => {
  if (Math.abs(r.central) < ZERO_PCT_POINTS) return 'co2_only';
  if (r.central < 0) return 'tradeoff';
  if (r.low <= 0) return 'uncertain';
  return 'recommend';
};

const scaleRange = (r: Range, f: number): Range => ({
  low: r.low * f,
  central: r.central * f,
  high: r.high * f,
});

interface Candidate {
  id: Exclude<ActionIdT, 'commute_co2_card'>;
  run: (c: ActionCtx) => ActionEval;
  confidence: 'medium' | 'low';
  alwaysUnquantified: boolean;
}
const CANDIDATES: Candidate[] = [
  { id: 'purifier_bedroom', run: purifierBedroom, confidence: 'medium', alwaysUnquantified: false },
  {
    id: 'close_windows_smog_hours',
    run: closeWindows,
    confidence: 'medium',
    alwaysUnquantified: false,
  },
  { id: 'n95_commute', run: n95Commute, confidence: 'low', alwaysUnquantified: false },
  { id: 'limit_outdoor_time', run: limitOutdoor, confidence: 'low', alwaysUnquantified: true },
];
const ID_ORDER = new Map<ActionIdT, number>(ACTION_IDS.map((id, i) => [id, i]));

const MYTHS: MythId[] = [
  'jaggery',
  'steam_inhalation',
  'indoor_plants',
  'cloth_dupatta_surgical_mask',
  'detox_drinks_kadha',
  'room_fresheners_incense',
  'tap_water_humidifier',
  'ionizer_ozone_purifier',
];

function selectTips(h: HouseholdT, m: MemberT, hasPurifierAction: boolean): TipId[] {
  const tips: TipId[] = [];
  if (h.members.some((x) => x.commute !== null && x.commute.mode !== 'none'))
    tips.push('commute_alternatives_note');
  tips.push('no_indoor_burning', 'wet_mop_not_sweep', 'hepa_vacuum');
  if (hasPurifierAction || h.windowHabit === 'closed' || h.purifier.owned)
    tips.push('bedroom_airflow_no_seal');
  if (h.purifier.owned || hasPurifierAction) tips.push('purifier_filter_care');
  if (m.commute?.mode === 'car_ac' || m.commute?.mode === 'car_open')
    tips.push('recirculate_ac_in_car');
  if (m.ageGroup === 'child5to11' || m.ageGroup === 'teen12to17' || m.ageGroup === 'under5')
    tips.push('school_indoor_breaks');
  if (m.conditions.length > 0) tips.push('keep_medicines_handy');
  tips.push('check_aqi_trend', 'hydrate_no_regret');
  return tips;
}

/**
 * Build the plan for one focus member. cOut is today's mean modelled PM2.5, rounded to 5 inside, so
 * client and server produce identical plans from the same payload. Deterministic and pure.
 */
export function buildPlan(h: HouseholdT, cOutUgM3: number, focusMemberId: string): Plan {
  const m = h.members.find((x) => x.id === focusMemberId) ?? h.members[0];
  if (m === undefined) throw new Error('household has no members');
  const cOut = roundTo5(Math.max(0, cOutUgM3));
  const baseDay = computeDay(h, m, cOut, baselineScenario(h));
  const d0 = baseDay.totalUg;
  const ctx: ActionCtx = { h, m, cOut, base: baseDay };
  const quantifiedPlan = isQuantifiedPlan(h);
  const safety = needsSourceFirst(h);

  const excluded: Plan['excluded'] = [];
  const actions: PlanAction[] = [];
  for (const cand of CANDIDATES) {
    const ev = cand.run(ctx);
    if (ev.kind === 'excluded') {
      excluded.push({ id: cand.id, reason: ev.reason });
      continue;
    }
    actions.push(toAction(cand, ev.out, ctx, d0, quantifiedPlan, safety));
  }

  const card = commuteCo2Card(m);
  if (card === null) {
    if (m.commute !== null && m.commute.mode !== 'none')
      excluded.push({ id: 'commute_co2_card', reason: 'not_applicable' });
  }

  // Ranking: quantified recommend/uncertain by central desc (tie: larger low); then the unquantified
  // ones by ActionId so an invented rate never decides an on-screen position; trade-offs unranked.
  const group = (a: PlanAction): number =>
    a.verdict === 'recommend' || a.verdict === 'uncertain' ? (a.quantified ? 0 : 1) : 2;
  actions.sort((a, b) => {
    const ga = group(a);
    const gb = group(b);
    if (ga !== gb) return ga - gb;
    if (ga === 0) {
      const dc = (b.pctDoseAvoided?.central ?? 0) - (a.pctDoseAvoided?.central ?? 0);
      if (dc !== 0) return dc;
      return (b.pctDoseAvoided?.low ?? 0) - (a.pctDoseAvoided?.low ?? 0);
    }
    return (ID_ORDER.get(a.id) ?? 0) - (ID_ORDER.get(b.id) ?? 0);
  });
  let rank = 0;
  for (const a of actions) {
    if (group(a) < 2) {
      rank += 1;
      a.rank = rank;
      a.headline = a.headline && rank <= 5;
    } else {
      a.rank = null;
      a.headline = false;
    }
  }
  if (card !== null) {
    actions.push({
      id: 'commute_co2_card',
      memberId: m.id,
      rank: null,
      headline: false,
      verdict: 'co2_only',
      confidence: 'low',
      quantified: false,
      sizeWord: null,
      assumptions: ['CO2_G_PER_VEHICLE_KM', 'CO2_G_PER_PAX_KM', 'OCCUPANCY'],
      sources: ['S-GHGP', 'S-TERI', 'S-CEPEDA'],
      noteIds: [],
    });
  }

  const byEnv = {} as Record<EnvId, number>;
  for (const id of ENV_ORDER) byEnv[id] = baseDay.env[id].doseUg;

  const warnings: string[] = [];
  if (baseDay.overbookedMin > 0) warnings.push('time_budget_overbooked');

  return {
    engineVersion: ENGINE_VERSION,
    memberId: m.id,
    cOutUgM3: cOut,
    quantified: quantifiedPlan,
    safetyCards: safety ? ['stop_source_first'] : [],
    baseline: { ugPerDay: d0, byEnv, dailyVolumeM3: baseDay.dailyVolumeM3 },
    actions,
    commuteCo2: card,
    tips: selectTips(
      h,
      m,
      actions.some((a) => a.id === 'purifier_bedroom'),
    ),
    mythFlags: MYTHS,
    excluded,
    warnings,
  };
}

function toAction(
  cand: Candidate,
  out: ActionOutput,
  ctx: ActionCtx,
  d0: number,
  quantifiedPlan: boolean,
  safety: boolean,
): PlanAction {
  const pct = scaleRange(out.ug, 100 / d0);
  let verdict = verdictOf(pct);
  const notes: NoteId[] = [...out.noteIds];
  let quantified = quantifiedPlan && !cand.alwaysUnquantified;
  let headline = true;

  const climateNegative = (out.kg?.central ?? 0) < 0 && cand.id !== 'purifier_bedroom';
  if (climateNegative) headline = false;

  if (cand.id === 'close_windows_smog_hours' && safety) {
    // closing windows with a smoke source running can make the air worse: never a recommendation
    notes.push('stop_source_first');
    if (hasCombustionSource(ctx.h)) notes.push('co_closed_room');
    if (verdict === 'recommend') verdict = 'uncertain';
    headline = false;
    quantified = false;
  }

  const action: PlanAction = {
    id: cand.id,
    memberId: ctx.m.id,
    rank: null,
    headline,
    verdict,
    confidence: cand.confidence,
    quantified,
    sizeWord: sizeWordOf(pct.central),
    pctDoseAvoided: pct,
    ugAvoided: out.ug,
    assumptions: out.assumptions,
    sources: out.sources,
    noteIds: notes,
  };
  if (out.kg !== undefined) action.kgCO2PerWeek = out.kg;
  if (out.inr !== undefined) action.rupeesPerWeek = out.inr;
  if (out.rupeesBasis !== undefined) action.rupeesBasis = out.rupeesBasis;
  if (out.idealModelReductionPct !== undefined)
    action.idealModelReductionPct = out.idealModelReductionPct;
  if (out.perMemberUg !== undefined) {
    const f = out.perMemberUg;
    const members = ctx.h.members.map((x) => f(x));
    action.householdUgAvoided = {
      low: members.reduce((s, r) => s + r.low, 0),
      central: members.reduce((s, r) => s + r.central, 0),
      high: members.reduce((s, r) => s + r.high, 0),
    };
  }
  return action;
}

export const findAction = (plan: Plan, id: ActionIdT): PlanAction | undefined =>
  plan.actions.find((a) => a.id === id);

export type { Verdict };
