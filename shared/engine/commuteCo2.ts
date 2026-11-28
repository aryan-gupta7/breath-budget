import type { CommuteCo2Card, CommuteCo2Row, Range, Span } from '../schemas/plan.js';
import type { MemberT } from '../schemas/profile.js';
import { EF_PAX, EF_VEHICLE, OCC_AUTO, OCC_CARPOOL, WALK_CYCLE_MAX_KM } from './constants.js';

/**
 * P0 commute CO2 card: kg CO2 per week now vs metro, bus, carpool, walk or cycle.
 * Pure arithmetic on the emission constants: kg/week = km one way x 2 x days x g per pax-km / 1000.
 * No dose model, no exposure claim (spec 5.2 and 5.7).
 */
export const CARD_MODES = ['two_wheeler', 'auto', 'car_ac', 'car_open'] as const;
export type CardMode = (typeof CARD_MODES)[number];

export const isCardMode = (m: string): m is CardMode =>
  (CARD_MODES as readonly string[]).includes(m);

/** g per passenger-km as {min, central, max} for the current mode. */
export const gramsPerPaxKm = (mode: CardMode, carOccupancy: number): Span => {
  switch (mode) {
    case 'two_wheeler': {
      const e = EF_VEHICLE.two_wheeler;
      return { min: e.min, central: e.central, max: e.max };
    }
    case 'auto': {
      const e = EF_VEHICLE.auto;
      return { min: e.min / OCC_AUTO, central: e.central / OCC_AUTO, max: e.max / OCC_AUTO };
    }
    case 'car_ac':
    case 'car_open': {
      const e = EF_VEHICLE.car;
      const o = Math.max(1, carOccupancy);
      return { min: e.min / o, central: e.central / o, max: e.max / o };
    }
  }
};

const scale = (s: Span, factor: number): Span => ({
  min: s.min * factor,
  central: s.central * factor,
  max: s.max * factor,
});

/** Saving with envelope pairing: low = now_min - alt_max, central, high = now_max - alt_min. */
const saving = (now: Span, alt: Span): Range => ({
  low: now.min - alt.max,
  central: now.central - alt.central,
  high: now.max - alt.min,
});

export function commuteCo2Card(m: MemberT, carpoolOccupancy = OCC_CARPOOL): CommuteCo2Card | null {
  const c = m.commute;
  if (c === null || !isCardMode(c.mode) || c.km <= 0 || c.daysPerWeek <= 0) return null;
  const kmPerWeek = c.km * 2 * c.daysPerWeek;
  const toKg = (gPerKm: Span): Span => scale(gPerKm, kmPerWeek / 1000);
  const nowG = gramsPerPaxKm(c.mode, c.carOccupancy);
  const nowKg = toKg(nowG);
  const rows: CommuteCo2Row[] = [];
  const push = (alt: CommuteCo2Row['alt'], altG: Span, saved?: Range): void => {
    const altKg = toKg(altG);
    const savedKg = saved ?? saving(nowKg, altKg);
    rows.push({ alt, altKg, savedKg, crossesZero: savedKg.low < 0 });
  };
  push('metro', EF_PAX.metro);
  push('bus', EF_PAX.bus);
  const isCar = c.mode === 'car_ac' || c.mode === 'car_open';
  if (isCar && c.carOccupancy < carpoolOccupancy) {
    // same vehicle on both sides: the vehicle EF cancels, only the occupancy changes
    const e = EF_VEHICLE.car;
    const share = 1 / c.carOccupancy - 1 / carpoolOccupancy;
    const altG = scale({ min: e.min, central: e.central, max: e.max }, 1 / carpoolOccupancy);
    const k = kmPerWeek / 1000;
    push('carpool', altG, {
      low: e.min * share * k,
      central: e.central * share * k,
      high: e.max * share * k,
    });
  }
  if (c.km <= WALK_CYCLE_MAX_KM) push('walk_cycle', { min: 0, central: 0, max: 0 });
  return { memberId: m.id, baseMode: c.mode, kmPerWeek, carOccupancy: c.carOccupancy, nowKg, rows };
}

/** carbon_effect word for the LLM payload and the CO2 token: saves when no range crosses zero. */
export const carbonEffectOf = (card: CommuteCo2Card): 'saves' | 'unclear' =>
  card.rows.every((r) => !r.crossesZero) ? 'saves' : 'unclear';
