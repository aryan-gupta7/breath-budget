import { bandForAqi, type BandId } from './bands.js';

/**
 * CPCB National AQI sub-index for PM2.5 and PM10 (24 h means).
 * Breakpoints and the 16 h rule: IES Arthapedia / CPCB (S-IES). Conventions that are
 * not CPCB-published are flagged below and in the UI ("~" and ">= 401").
 */

/** [BP_lo, BP_hi, I_lo, I_hi]; integer bands so no real-valued gap is left after rounding C. */
export const PM25_BANDS = [
  [0, 30, 0, 50],
  [31, 60, 51, 100],
  [61, 90, 101, 200],
  [91, 120, 201, 300],
  [121, 250, 301, 400],
  [251, 380, 401, 500],
] as const;
export const PM10_BANDS = [
  [0, 50, 0, 50],
  [51, 100, 51, 100],
  [101, 250, 101, 200],
  [251, 350, 201, 300],
  [351, 430, 301, 400],
] as const;

/** CPCB needs at least this many valid hourly values in a 24 h window (S-IES). */
export const MIN_VALID_HOURS = 16;
/** Convention (not CPCB-published): PM2.5 at 380 ug/m3 maps to AQI 500 and anything above clamps. */
export const PM25_SEVERE_TOP = 380;
export const PM25_CONVENTION_ABOVE = 250;
export const PM10_OPEN_ENDED_ABOVE = 430;

export type Pollutant = 'pm25' | 'pm10';

export interface SubIndex {
  value: number;
  /** PM10 above 430: no published anchor, the value 401 only means "401 or more". */
  openEnded: boolean;
  /** PM2.5 above 250: the 500 anchor at 380 is an implementation convention. */
  usesConvention: boolean;
}

export interface CpcbResult {
  aqi: number;
  band: BandId;
  dominant: Pollutant;
  sub: { pm25: SubIndex | null; pm10: SubIndex | null };
  /** True when the overall AQI is only known to be "401 or more" (PM10 above 430). */
  openEnded: boolean;
  /** True when the PM2.5 value uses the above-250 convention, so the UI shows "~". */
  approximate: boolean;
  validHours: number;
  estimated: true;
}

/** Round to 6 decimals first so float-sum noise (250.49999999999997) cannot flip a half-integer. */
export const roundConcentration = (c: number): number => Math.round(Math.round(c * 1e6) / 1e6);

const interpolate = (
  bands: readonly (readonly [number, number, number, number])[],
  cInt: number,
): number | null => {
  for (const [bpLo, bpHi, iLo, iHi] of bands) {
    if (cInt >= bpLo && cInt <= bpHi) {
      return Math.round(((iHi - iLo) / (bpHi - bpLo)) * (cInt - bpLo) + iLo);
    }
  }
  return null;
};

export function subIndex(pollutant: Pollutant, cUgM3: number | null | undefined): SubIndex | null {
  if (cUgM3 === null || cUgM3 === undefined || !Number.isFinite(cUgM3) || cUgM3 < 0) return null;
  const c = roundConcentration(cUgM3);
  if (pollutant === 'pm25') {
    if (c > PM25_SEVERE_TOP) return { value: 500, openEnded: false, usesConvention: true };
    const value = interpolate(PM25_BANDS, c);
    return value === null
      ? null
      : { value, openEnded: false, usesConvention: c > PM25_CONVENTION_ABOVE };
  }
  if (c > PM10_OPEN_ENDED_ABOVE) return { value: 401, openEnded: true, usesConvention: false };
  const value = interpolate(PM10_BANDS, c);
  return value === null ? null : { value, openEnded: false, usesConvention: false };
}

/** Round the raw sub-index maximum first, then choose the band from that integer. */
export function finalizeAqi(rawSubIndexMax: number): { aqi: number; band: BandId } {
  const aqi = Math.min(500, Math.max(0, Math.round(rawSubIndexMax)));
  return { aqi, band: bandForAqi(aqi) };
}

/** Overall index from two 24 h means. Returns null when neither pollutant has a usable mean. */
export function cpcbFromMeans(
  pm25Mean: number | null | undefined,
  pm10Mean: number | null | undefined,
  validHours = 24,
): CpcbResult | null {
  const sub25 = subIndex('pm25', pm25Mean);
  const sub10 = subIndex('pm10', pm10Mean);
  if (sub25 === null && sub10 === null) return null;
  const v25 = sub25?.value ?? -1;
  const v10 = sub10?.value ?? -1;
  const dominant: Pollutant = v25 >= v10 ? 'pm25' : 'pm10';
  const winner = dominant === 'pm25' ? sub25 : sub10;
  const { aqi, band } = finalizeAqi(Math.max(v25, v10));
  return {
    aqi,
    band,
    dominant,
    sub: { pm25: sub25, pm10: sub10 },
    openEnded: winner?.openEnded === true,
    approximate: winner?.usesConvention === true,
    validHours,
    estimated: true,
  };
}

export interface Trailing24 {
  mean: number | null;
  validHours: number;
}

/** Mean of the valid values among the 24 hourly entries; null when fewer than 16 are valid. */
export function trailingMean(values: readonly (number | null)[]): Trailing24 {
  const valid = values.filter((v): v is number => v !== null && Number.isFinite(v) && v >= 0);
  if (valid.length < MIN_VALID_HOURS) return { mean: null, validHours: valid.length };
  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  return { mean: Math.round(mean * 1e6) / 1e6, validHours: valid.length };
}

/** 24 hourly values per pollutant (the trailing window ending at the current local hour). */
export function cpcbFromTrailing24(
  pm25: readonly (number | null)[],
  pm10: readonly (number | null)[],
): CpcbResult | null {
  const a = trailingMean(pm25);
  const b = trailingMean(pm10);
  return cpcbFromMeans(a.mean, b.mean, Math.max(a.validHours, b.validHours));
}

/** Display text for an AQI value: "400", "~401" (convention) or ">= 401" (open ended). */
export function formatAqi(r: Pick<CpcbResult, 'aqi' | 'openEnded' | 'approximate'>): string {
  if (r.openEnded) return '>= 401';
  return `${r.approximate ? '~' : ''}${r.aqi}`;
}
