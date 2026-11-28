/** Unit conversions, dose and number formatting (spec 5.2, 5.8). */

/** L/min -> m3/h. 10 L/min = 0.6 m3/h. */
export const lMinToM3h = (lMin: number): number => (lMin * 60) / 1000;
/** cfm -> m3/h (1 ft3 = 0.0283168 m3). 100 cfm = 169.9 m3/h. */
export const cfmToM3h = (cfm: number): number => cfm * 1.699;
export const m3hToCfm = (m3h: number): number => m3h / 1.699;

/** Inhaled dose in ug: concentration (ug/m3) x breathing rate (L/min) x minutes. */
export const dose = (cUgM3: number, vrLMin: number, minutes: number): number =>
  (cUgM3 * vrLMin * minutes) / 1000;

/** Round to the nearest 5 (the plan basis; also makes client and server plans identical). */
export const roundTo5 = (x: number): number => Math.round(x / 5) * 5;

const MINUS = '−';

/** Percentage: |x| < 1 -> "<1%", 1-10 one decimal, >= 10 integer; U+2212 minus. */
export function fmtPct(x: number): string {
  const sign = x < 0 ? MINUS : '';
  const a = Math.abs(x);
  if (a < 1) return `${sign}<1%`;
  const body = a < 10 ? a.toFixed(1) : String(Math.round(a));
  return `${sign}${body}%`;
}

/** Micrograms: < 10 one decimal, < 100 integer, >= 100 to the nearest 10. */
export function fmtUg(x: number): string {
  const a = Math.abs(x);
  const sign = x < 0 ? MINUS : '';
  if (a < 10) return `${sign}${a.toFixed(1)}`;
  if (a < 100) return `${sign}${String(Math.round(a))}`;
  return `${sign}${String(Math.round(a / 10) * 10)}`;
}

/** Thousands separator for printed totals ("1,600"). */
export const fmtThousands = (n: number): string => n.toLocaleString('en-US');

/** Kilograms to one decimal. */
export const fmtKg = (x: number): string => Math.abs(x).toFixed(1);
