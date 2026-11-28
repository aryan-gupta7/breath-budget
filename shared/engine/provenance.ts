import type { ActionIdT, Plan, PlanAction } from '../schemas/plan.js';
import type { HouseholdT, MemberT } from '../schemas/profile.js';
import { CONSTANTS, constantDef, VR_ROW, TIME_BUDGET_ROW, type ConstDef } from './constants.js';
import { computeDay } from './day.js';
import { baselineScenario } from './actions/common.js';
import { SOURCES, type SourceId } from './sources.js';
import { fmtPct, fmtThousands, fmtUg } from './units.js';

/** Data behind the "Show the math" panel: generated from the constants table, not hand-written per action. */
export const ACTION_TITLES: Record<ActionIdT, string> = {
  purifier_bedroom: 'Run a HEPA purifier in the bedroom at night',
  close_windows_smog_hours: 'Keep windows closed on smog days',
  n95_commute: 'Wear a fitted N95 on your commute',
  limit_outdoor_time: 'Move errands and play indoors in the worst hours',
  commute_co2_card: 'Your commute’s emissions',
};

/** One formula string per action. */
export const FORMULAS: Record<ActionIdT, string> = {
  purifier_bedroom:
    'avoided = R x D_sleep, R = min( (Q/V) / (a + k + Q/V), field cap ), Q = rated CADR x derate, V = bedroom volume',
  close_windows_smog_hours:
    'avoided = (D_before - D_closed) x (1 - f), f = (1 - exp(-lambda T)) / (lambda T), lambda = a_closed + k, T = 24 h; C_in = (a P_eff C_out + S/V) / (a + k)',
  n95_commute:
    'avoided = eff x D_commute, eff = 1 - total inward leakage, D_commute = sum of C_out x Y x VR x t over all commute legs',
  limit_outdoor_time:
    'avoided = D_outdoor(moved minutes) - D_indoor(moved minutes), moved minutes = adherence x default outdoor minutes',
  commute_co2_card: 'kg CO2 per week = km one way x 2 x days per week x g per passenger-km / 1000',
};

/** One provenance string per module (spec 5.0). */
export const PROVENANCE: Record<ActionIdT, string> = {
  purifier_bedroom:
    'Mass balance after Nazaroff (2004) with its recirculating-filter term; CADR definition after Shaughnessy and Sextro (2006); the headline is capped at the field effect of Ebrahimifakhar et al. (2024, 49 +/- 20 %) within the 22.6-92 % range of Cheek et al. (2021). Parameters from Liao et al. (2019).',
  close_windows_smog_hours:
    'Single-zone mass balance after Nazaroff (2004): penetration applies to the leakage path only. Air exchange and deposition from Liao et al. (2019). The transient factor f is the analytic solution of the mass-balance equation after a step change in air exchange.',
  n95_commute:
    'Commute legs after Goel et al. (2015, Delhi): concentration ratio Y x ambient, dose = C x breathing rate x time. Mask effect = 1 - total inward leakage (Cherrie et al. 2018); the seal-checked preset is our assumption.',
  limit_outdoor_time:
    'MoHFW advice to limit outdoor activity; the effect is a day-model comparison with our assumed adherence, so it is shown in words only.',
  commute_co2_card:
    'Arithmetic on tailpipe emission factors (India GHG Program) and per-passenger constants; the metro range is an assumption. No dose model and no exposure claim.',
};

export const CONFIDENCE_LINE: Record<'medium' | 'low', string> = {
  medium: 'Moderate confidence: field studies and a simple room model, wide ranges.',
  low: 'Low confidence: few measurements exist for homes like yours; assumptions are labelled.',
};

export interface MathConstant {
  key: string;
  label: string;
  value: string;
  unit: string;
  tag: ConstDef['tag'];
  note: string;
  sources: { id: SourceId; label: string; url: string }[];
}

export interface MathView {
  title: string;
  formula: string;
  provenance: string;
  confidence: string;
  /** The member's low / central / high figures. */
  figures: { label: string; value: string }[];
  constants: MathConstant[];
  extras: string[];
}

const show = (v: number | string): string => (typeof v === 'number' ? String(v) : v);

const constantRow = (d: ConstDef): MathConstant => {
  const { pess, central, opt } = d;
  const same = show(pess) === show(central) && show(central) === show(opt);
  const value =
    typeof central === 'number'
      ? same
        ? show(central)
        : `${show(central)} (least favourable ${show(pess)}, most favourable ${show(opt)})`
      : [pess, central, opt]
          .map(show)
          .filter((x) => x !== '')
          .join('; ');
  return {
    key: d.key,
    label: d.label,
    value,
    unit: d.unit,
    tag: d.tag,
    note: d.note,
    sources: d.source.map((id) => ({ id, label: SOURCES[id].label, url: SOURCES[id].url })),
  };
};

export const constantRows = (keys: readonly string[]): MathConstant[] =>
  keys.flatMap((k) => {
    if (k === 'VR') return [constantRow(VR_ROW)];
    if (k === 'TIME_BUDGET') return [constantRow(TIME_BUDGET_ROW)];
    const d = constantDef(k);
    return d === undefined ? [] : [constantRow(d)];
  });

export const ALL_CONSTANT_KEYS = Object.keys(CONSTANTS);

export function buildMathView(plan: Plan, action: PlanAction, h: HouseholdT, m: MemberT): MathView {
  const figures: MathView['figures'] = [];
  const extras: string[] = [];
  if (action.id !== 'commute_co2_card') {
    if (
      action.quantified &&
      action.pctDoseAvoided !== undefined &&
      action.ugAvoided !== undefined
    ) {
      const p = action.pctDoseAvoided;
      const u = action.ugAvoided;
      figures.push(
        { label: 'Least favourable', value: `${fmtPct(p.low)} (about ${fmtUg(u.low)} ug)` },
        { label: 'Central', value: `${fmtPct(p.central)} (about ${fmtUg(u.central)} ug)` },
        { label: 'Most favourable', value: `${fmtPct(p.high)} (about ${fmtUg(u.high)} ug)` },
      );
    } else {
      figures.push({
        label: 'Size',
        value: plan.quantified
          ? `${action.sizeWord ?? 'small'} effect (the inputs it rests on are assumptions, so no percentage is shown)`
          : `${action.sizeWord ?? 'small'} effect (cannot be quantified for your home)`,
      });
    }
    figures.push({
      label: 'Baseline for this member',
      value: plan.quantified
        ? `about ${fmtThousands(Math.round(plan.baseline.ugPerDay / 10) * 10)} ug inhaled per day`
        : 'not shown for your home',
    });
  } else if (plan.commuteCo2 !== null) {
    figures.push({
      label: 'Distance',
      value: `${String(plan.commuteCo2.kmPerWeek)} km per week (round trips)`,
    });
  }

  if (action.id === 'purifier_bedroom' && action.idealModelReductionPct !== undefined) {
    extras.push(
      `Ideal-model reduction (best case, not the headline): about ${String(Math.round(action.idealModelReductionPct))} % of bedroom PM2.5. The headline uses min(model, field cap), because people run units shorter and lower than modelled.`,
      'The field-effect range 0.30 to 0.75 is a plausibility envelope, not a confidence interval: its high end lies above the meta-analysis mean plus one standard deviation and inside the 22.6-92 % range of Cheek et al. 2021.',
    );
  }
  if (action.id === 'n95_commute' || action.id === 'close_windows_smog_hours') {
    const day = computeDay(h, m, plan.cOutUgM3, baselineScenario(h));
    if (action.id === 'n95_commute') {
      for (const leg of day.legs) {
        extras.push(
          `Commute leg: ${leg.label}, ${leg.minutes.toFixed(1)} min per trip, ratio ${String(leg.y)} (${leg.basis}).`,
        );
      }
    } else {
      extras.push(
        `Your current home air exchange: ${String(day.homeAch)} per hour (${h.windowHabit} windows).`,
      );
    }
  }
  if (action.noteIds.includes('stop_source_first')) {
    extras.push(
      'A smoke source is present, so the result depends on invented emission rates and no percentage is printed.',
    );
  }
  if (action.id === 'commute_co2_card') {
    extras.push(
      'A climate effect only. It is not a change in the PM2.5 you breathe, and no dose or exposure figure is computed.',
    );
  }

  return {
    title: ACTION_TITLES[action.id],
    formula: FORMULAS[action.id],
    provenance: PROVENANCE[action.id],
    confidence: CONFIDENCE_LINE[action.confidence],
    figures,
    constants: constantRows(action.assumptions),
    extras,
  };
}
