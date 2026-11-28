import { whoMultiplePm25 } from '../aqi/bands.js';
import { bandLabel } from '../aqi/bands.js';
import type { CpcbResult } from '../aqi/cpcb.js';
import { fmtKg, fmtPct, fmtThousands, fmtUg } from '../engine/units.js';
import type { CommuteCo2Row, Plan, Range } from '../schemas/plan.js';

/**
 * Token expansion (spec 7.9). Every figure the user sees in prose comes from here, filled from
 * the engine. The model never sees or writes a figure.
 */
export interface RenderCtx {
  plan: Plan;
  /** Server- or client-computed CPCB result for the air means; null when unknown. */
  cpcb: CpcbResult | null;
}

const strip = (s: string): string => s.replace(/%$/, '');

/** "7.0-18%" style endpoints; "<1" low endpoints use " to ". */
const endpoints = (low: number, high: number): string => {
  const l = fmtPct(low);
  const h = fmtPct(high);
  return l.startsWith('<') ? `${l.replace('%', '')} to ${h}` : `${strip(l)}-${h}`;
};

const moreLess = (v: number): string => {
  const f = fmtPct(Math.abs(v));
  return v < 0 ? `${f} more` : `${f} less`;
};

/** Percent range as prose (spec 5.8 rules). */
export function fmtPctRange(r: Range): string {
  const tail = " of the day's inhaled PM2.5";
  if (r.central < 0) {
    const head =
      Math.abs(r.central) < 1 ? 'less than 1% more' : `about ${fmtPct(Math.abs(r.central))} more`;
    return `${head}${tail} (range ${moreLess(r.low)} to ${moreLess(r.high)})`;
  }
  if (r.low >= 0) return `about ${fmtPct(r.central)}${tail} (range ${endpoints(r.low, r.high)})`;
  return `about ${fmtPct(r.central)}${tail} (range ${moreLess(r.low)} to ${moreLess(r.high)})`;
}

/** kg CO2 per week as a saving (positive = less CO2) with sign words. */
export function fmtSavingKg(r: Range, withUnit = false): string {
  const unit = withUnit ? ' CO2 per week' : '';
  const head =
    r.central >= 0
      ? `about ${fmtKg(r.central)} kg${unit} less`
      : `about ${fmtKg(r.central)} kg${unit} more`;
  if (r.low < 0) {
    const lowWord = `${fmtKg(r.low)} kg ${r.low < 0 ? 'more' : 'less'}`;
    const highWord = r.high >= 0 ? `${fmtKg(r.high)} kg less` : `${fmtKg(r.high)} kg more`;
    return `${head} (from ${lowWord} to ${highWord})`;
  }
  return `${head} (range ${fmtKg(r.low)}-${fmtKg(r.high)})`;
}

const ROW_LABEL: Record<CommuteCo2Row['alt'], string> = {
  metro: 'metro',
  bus: 'bus',
  carpool: 'carpool',
  walk_cycle: 'walk or cycle',
};

export const commuteRowsText = (rows: readonly CommuteCo2Row[]): string =>
  rows.map((r, i) => `${ROW_LABEL[r.alt]} ${fmtSavingKg(r.savedKg, i === 0)}`).join('; ');

export const baselineText = (ug: number): string =>
  `about ${fmtThousands(Math.round(ug / 10) * 10)} ug`;

const aqiText = (c: CpcbResult | null): string => {
  if (c === null) return 'not available';
  if (c.openEnded) return 'CPCB AQI 401 or more (estimated, modelled)';
  return `CPCB AQI about ${c.aqi} (estimated, modelled)`;
};

const TOKEN = /\{(pct|ug|co2|inr):([a-z0-9_]+)\}|\{(aqi|band|pm25|baseline_ug)\}/g;

export function renderText(text: string, ctx: RenderCtx): string {
  const { plan, cpcb } = ctx;
  return text.replace(TOKEN, (match, kind?: string, id?: string, global?: string) => {
    if (global !== undefined) {
      switch (global) {
        case 'aqi':
          return aqiText(cpcb);
        case 'band':
          return cpcb === null ? 'not available' : bandLabel(cpcb.band);
        case 'pm25':
          return `about ${fmtUg(plan.cOutUgM3)} ug/m3 PM2.5 (modelled)`;
        case 'baseline_ug':
          return baselineText(plan.baseline.ugPerDay);
      }
      return match;
    }
    const a = plan.actions.find((x) => x.id === id);
    if (a === undefined) return match;
    switch (kind) {
      case 'pct':
        return a.pctDoseAvoided !== undefined && a.quantified
          ? fmtPctRange(a.pctDoseAvoided)
          : match;
      case 'ug':
        return a.ugAvoided !== undefined && a.quantified
          ? `about ${fmtUg(a.ugAvoided.central)} ug`
          : match;
      case 'co2':
        if (id === 'commute_co2_card' && plan.commuteCo2 !== null)
          return commuteRowsText(plan.commuteCo2.rows);
        if (a.kgCO2PerWeek !== undefined) {
          const c = a.kgCO2PerWeek.central;
          return `about ${fmtKg(c)} kg CO2 per week ${c < 0 ? 'more (electricity)' : 'less'}`;
        }
        return match;
      case 'inr':
        if (a.rupeesPerWeek !== undefined) {
          const c = a.rupeesPerWeek.central;
          return `about Rs ${String(Math.abs(Math.round(c)))} a week ${c < 0 ? 'more (electricity)' : 'saved'}`;
        }
        return match;
    }
    return match;
  });
}

/** WHO comparison sentence for the air card, e.g. "about 11.4 times the WHO 24-hour guideline". */
export const whoText = (pm25Mean: number | null): string | null =>
  pm25Mean === null
    ? null
    : `about ${String(whoMultiplePm25(pm25Mean))} times the WHO 24-hour guideline (15 ug/m3)`;
