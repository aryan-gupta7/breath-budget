import type { Range } from '../../schemas/plan.js';
import type { HouseholdT, MemberT } from '../../schemas/profile.js';
import { PURIFIER_DERATE, PURIFIER_FIELD_CAP, PURIFIER_TARGET_ACH } from '../constants.js';
import { bedroomVolume, homeAchFor, type DayResult, type DayScenario } from '../day.js';
import { purifierReductionModel } from '../indoor.js';
import { cfmToM3h, m3hToCfm } from '../units.js';

export interface ActionCtx {
  h: HouseholdT;
  m: MemberT;
  /** Outdoor PM2.5 already rounded to the nearest 5. */
  cOut: number;
  /** Baseline day with the household's current habits. */
  base: DayResult;
}

/** What an action contributes before the plan assembles verdicts, ranks and display rules. */
export interface ActionOutput {
  /** Micrograms avoided for this member over the day (+ = less inhaled). */
  ug: Range;
  kg?: Range;
  inr?: Range;
  rupeesBasis?: 'net' | 'fuel_only';
  assumptions: string[];
  sources: string[];
  noteIds: ('bedroom_not_sealed' | 'unit_undersized' | 'already_running')[];
  idealModelReductionPct?: number;
  /** Per-member avoided micrograms for home-scope actions (summed into householdUgAvoided). */
  perMemberUg?: (m: MemberT) => Range;
}

export type ActionEval =
  | { kind: 'ok'; out: ActionOutput }
  | { kind: 'excluded'; reason: 'not_applicable' | 'age' | 'already_in_baseline' };

/** low = min, high = max of the three evaluated values; central is kept (low <= central <= high). */
export const rangeOf = (low: number, central: number, high: number): Range => ({
  low: Math.min(low, central, high),
  central,
  high: Math.max(low, central, high),
});

/** Recommended rated CADR: 4.8 x room volume, rounded up to the next 20 cfm (units are sold in cfm). */
export const recommendedRatedCfm = (bedroomM3: number): number =>
  Math.ceil(m3hToCfm(PURIFIER_TARGET_ACH.central * bedroomM3) / 20 - 1e-9) * 20;

export const ratedCadrM3h = (h: HouseholdT): number => {
  const owned = h.purifier.owned ? h.purifier.ratedCadrM3h : undefined;
  return owned ?? cfmToM3h(recommendedRatedCfm(bedroomVolume(h)));
};

export const purifierRunsAtNight = (h: HouseholdT): boolean =>
  h.purifier.owned && h.purifier.runsInBedroomAtNight;

/** Bedroom reduction of a unit: min(mass balance, field cap) for one scenario. */
export const bedroomReduction = (
  h: HouseholdT,
  a: number,
  derate: number,
  cap: number,
  ratedM3h = ratedCadrM3h(h),
): { reduction: number; model: number } => {
  const model = purifierReductionModel(ratedM3h * derate, bedroomVolume(h), a);
  return { reduction: Math.min(model, cap), model };
};

/** Scenario with the household's own running purifier re-evaluated at the scenario's air exchange. */
export const withOwnedPurifier = (h: HouseholdT, s: DayScenario): DayScenario => {
  if (!purifierRunsAtNight(h)) return s;
  const a = s.achHome ?? homeAchFor(h);
  const { reduction } = bedroomReduction(h, a, PURIFIER_DERATE.central, PURIFIER_FIELD_CAP.central);
  return { ...s, bedroomReduction: reduction };
};

export const baselineScenario = (h: HouseholdT): DayScenario => withOwnedPurifier(h, {});
