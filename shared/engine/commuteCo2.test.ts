import { describe, expect, it } from 'vitest';
import { commuteCo2Card, carbonEffectOf, gramsPerPaxKm } from './commuteCo2.js';
import { commuter, member } from '../../tests/fixtures/profiles.js';
import type { MemberT } from '../schemas/profile.js';

const rowOf = (card: NonNullable<ReturnType<typeof commuteCo2Card>>, alt: string) =>
  card.rows.find((r) => r.alt === alt);
const withCommute = (
  over: Partial<NonNullable<MemberT['commute']>>,
  mode: 'two_wheeler' | 'car_ac' | 'auto' = 'two_wheeler',
): MemberT => {
  const base = commuter(mode);
  return { ...base, commute: { ...base.commute!, ...over } };
};
const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 2);

describe('commute CO2 card (fixtures E2, E2c)', () => {
  it('E2: two-wheeler, 10 km, 5 days', () => {
    const c = commuteCo2Card(commuter('two_wheeler'))!;
    expect(c.kmPerWeek).toBe(100);
    near(c.nowKg.central, 4.5);
    near(c.nowKg.min, 3.0);
    near(c.nowKg.max, 5.5);
    const metro = rowOf(c, 'metro')!;
    near(metro.altKg.central, 3.0);
    near(metro.savedKg.central, 1.5);
    near(metro.savedKg.low, -2.5);
    near(metro.savedKg.high, 3.5);
    expect(metro.crossesZero).toBe(true);
    const bus = rowOf(c, 'bus')!;
    near(bus.savedKg.central, 3.0);
    near(bus.savedKg.low, -0.5);
    near(bus.savedKg.high, 4.0);
    expect(bus.crossesZero).toBe(true);
    expect(rowOf(c, 'carpool')).toBeUndefined();
    expect(rowOf(c, 'walk_cycle')).toBeUndefined();
    expect(carbonEffectOf(c)).toBe('unclear');
  });

  it('E2c: solo petrol car', () => {
    const c = commuteCo2Card(commuter('car_ac'))!;
    near(c.nowKg.central, 14.5);
    near(c.nowKg.min, 10.5);
    near(c.nowKg.max, 20.0);
    near(rowOf(c, 'metro')!.savedKg.central, 11.5);
    near(rowOf(c, 'metro')!.savedKg.low, 5.0);
    near(rowOf(c, 'metro')!.savedKg.high, 18.0);
    near(rowOf(c, 'bus')!.savedKg.central, 13.0);
    near(rowOf(c, 'bus')!.savedKg.low, 7.0);
    near(rowOf(c, 'bus')!.savedKg.high, 18.5);
    const carpool = rowOf(c, 'carpool')!;
    near(carpool.altKg.central, 4.83);
    near(carpool.altKg.min, 3.5);
    near(carpool.altKg.max, 6.67);
    near(carpool.savedKg.central, 9.67);
    near(carpool.savedKg.low, 7.0);
    near(carpool.savedKg.high, 13.33);
    expect(c.rows.every((r) => !r.crossesZero)).toBe(true);
    expect(carbonEffectOf(c)).toBe('saves');
  });

  it('auto (CNG, 2 passengers): metro dips below zero', () => {
    const c = commuteCo2Card(commuter('auto'))!;
    near(c.nowKg.central, 5.4);
    near(c.nowKg.min, 5.0);
    near(c.nowKg.max, 6.75);
    near(rowOf(c, 'metro')!.savedKg.central, 2.4);
    near(rowOf(c, 'metro')!.savedKg.low, -0.5);
    near(rowOf(c, 'metro')!.savedKg.high, 4.75);
    near(rowOf(c, 'bus')!.savedKg.central, 3.9);
    near(rowOf(c, 'bus')!.savedKg.low, 1.5);
    near(rowOf(c, 'bus')!.savedKg.high, 5.25);
  });

  it('2-wheeler at 3 km shows the walk/cycle row', () => {
    const c = commuteCo2Card(commuter('two_wheeler', 3))!;
    expect(c.kmPerWeek).toBe(30);
    near(c.nowKg.central, 1.35);
    const w = rowOf(c, 'walk_cycle')!;
    near(w.savedKg.central, 1.35);
    near(w.savedKg.low, 0.9);
    near(w.savedKg.high, 1.65);
    near(rowOf(c, 'metro')!.savedKg.central, 0.45);
    near(rowOf(c, 'metro')!.savedKg.low, -0.75);
    near(rowOf(c, 'metro')!.savedKg.high, 1.05);
  });

  it('exists only for car, 2-wheeler and auto commuters with km and days above zero', () => {
    for (const mode of ['none', 'walk', 'cycle', 'bus_open', 'bus_ac', 'metro'] as const) {
      const m = withCommute({ mode });
      expect(commuteCo2Card(m)).toBeNull();
    }
    expect(commuteCo2Card(withCommute({ km: 0 }))).toBeNull();
    expect(commuteCo2Card(withCommute({ daysPerWeek: 0 }))).toBeNull();
    expect(commuteCo2Card(member())).toBeNull();
  });

  it('carpool at occupancy 2 halves, at 3 gives one third (same vehicle)', () => {
    const m = commuter('car_ac');
    for (const [occ, f] of [
      [2, 1 / 2],
      [3, 1 / 3],
    ] as const) {
      const c = commuteCo2Card(m, occ)!;
      const cp = rowOf(c, 'carpool')!;
      near(cp.altKg.min, c.nowKg.min * f);
      near(cp.altKg.central, c.nowKg.central * f);
      near(cp.altKg.max, c.nowKg.max * f);
    }
  });

  it('property: ranges are ordered and every kg value scales linearly with km and days', () => {
    for (const mode of ['two_wheeler', 'auto', 'car_ac', 'car_open'] as const) {
      for (const km of [1, 3, 10, 40]) {
        for (let days = 1; days <= 7; days++) {
          const m = withCommute({ km, daysPerWeek: days }, mode === 'car_open' ? 'car_ac' : mode);
          const m2 =
            mode === 'car_open'
              ? { ...m, commute: { ...m.commute!, mode: 'car_open' as const } }
              : m;
          const c = commuteCo2Card(m2)!;
          expect(c.nowKg.min).toBeLessThanOrEqual(c.nowKg.central);
          expect(c.nowKg.central).toBeLessThanOrEqual(c.nowKg.max);
          const unit = (gramsPerPaxKm(mode, 1).central * 2 * km * days) / 1000;
          near(c.nowKg.central, unit);
          for (const r of c.rows) {
            expect(r.savedKg.low).toBeLessThanOrEqual(r.savedKg.central + 1e-9);
            expect(r.savedKg.central).toBeLessThanOrEqual(r.savedKg.high + 1e-9);
            expect(r.altKg.min).toBeLessThanOrEqual(r.altKg.central + 1e-9);
            expect(r.altKg.central).toBeLessThanOrEqual(r.altKg.max + 1e-9);
            expect(r.crossesZero).toBe(r.savedKg.low < 0);
          }
          if (mode === 'car_ac' || mode === 'car_open') {
            for (const r of c.rows) if (r.alt !== 'walk_cycle') expect(r.crossesZero).toBe(false);
          }
        }
      }
    }
  });

  it('a higher car occupancy lowers the per-person baseline and drops the carpool row at 3', () => {
    const base = commuter('car_ac');
    const three = { ...base, commute: { ...base.commute!, carOccupancy: 3 } };
    expect(commuteCo2Card(three)!.rows.some((r) => r.alt === 'carpool')).toBe(false);
    const two = { ...base, commute: { ...base.commute!, carOccupancy: 2 } };
    near(commuteCo2Card(two)!.nowKg.central, 7.25);
  });
});
