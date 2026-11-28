import { describe, expect, it } from 'vitest';
import { K_DEPOSITION, P_PENETRATION, yOpen } from './constants.js';
import {
  effectivePenetration,
  indoorConcentration,
  infiltrationFactor,
  purifierReductionModel,
  sourceScaling,
  transientFactor,
} from './indoor.js';

describe('indoor mass balance (Nazaroff 2004)', () => {
  it('infiltration factor table P*a/(a+k) for closed windows', () => {
    const want: [number, number][] = [
      [0.3, 0.49],
      [0.5, 0.58],
      [1.0, 0.67],
      [1.5, 0.71],
      [3.0, 0.75],
    ];
    for (const [a, f] of want) expect(infiltrationFactor(a)).toBeCloseTo(f, 2);
  });
  it('effective penetration by window state', () => {
    expect(effectivePenetration(0.5, true)).toBe(P_PENETRATION.central);
    expect(effectivePenetration(3.0, false)).toBeCloseTo(0.9667, 4);
    expect(effectivePenetration(1.5, false)).toBeCloseTo(0.9333, 4);
    const mixed = (effectivePenetration(1.5, false) * 1.5) / (1.5 + K_DEPOSITION.central);
    const open = (effectivePenetration(3.0, false) * 3.0) / (3.0 + K_DEPOSITION.central);
    expect(mixed).toBeCloseTo(0.828, 3);
    expect(open).toBeCloseTo(0.909, 3);
  });
  it('sanity check against Allen 2012: Finf 0.58 lies inside 0.41-0.83 (calibration regression)', () => {
    const f = infiltrationFactor(0.5);
    expect(f).toBeGreaterThanOrEqual(0.41);
    expect(f).toBeLessThanOrEqual(0.83);
  });
  it('purifier reduction for the E0 unit equals 0.8518', () => {
    // Q = 169.9 m3/h x 0.70, V = 30 m3
    expect(purifierReductionModel(169.9 * 0.7, 30, 0.5)).toBeCloseTo(0.8518, 3);
  });
  it('Liao 2019 benchmark: a 1.5/h, CADR 339.6 m3/h, V 75 m3 gives about 0.72 (calibration regression)', () => {
    const r = purifierReductionModel(339.6, 75, 1.5);
    expect(r).toBeCloseTo(0.728, 3);
    expect(Math.abs(r - 0.72)).toBeLessThanOrEqual(0.05);
  });
  it('transient factor', () => {
    expect(transientFactor(0.5)).toBeCloseTo(0.0604, 4);
    expect(transientFactor(1.0)).toBeCloseTo(0.035, 3);
    expect(transientFactor(0.3)).toBeCloseTo(0.085, 3);
  });
  it('source scaling when windows close (3.0 -> 0.5) is 4.623', () => {
    expect(sourceScaling(3.0, 0.5)).toBeCloseTo(4.623, 3);
  });
  it('isolated source term in a one-room box scales by exactly that factor', () => {
    const base = { k: K_DEPOSITION.central, cOut: 0, sourceUgPerH: 1000, volumeM3: 50, qM3h: 0 };
    const open = indoorConcentration({ ...base, a: 3.0, pEff: 1 });
    const closed = indoorConcentration({ ...base, a: 0.5, pEff: 1 });
    expect(closed / open).toBeCloseTo(4.623, 3);
  });
  it('LPG cooking increment is 14.49 ug/m3 (E0)', () => {
    const c = indoorConcentration({
      a: 0.5,
      pEff: 0.8,
      k: 0.19,
      cOut: 0,
      sourceUgPerH: 750,
      volumeM3: 75,
      qM3h: 0,
    });
    expect(c).toBeCloseTo(14.49, 2);
  });
});

describe('yOpen bins (Goel 3.2.1)', () => {
  it.each([
    [95, 1.6],
    [100, 1.3],
    [195, 1.3],
    [200, 1.1],
    [250, 1.1],
    [300, 1.1],
    [305, 1.0],
  ])('yOpen(%d) = %d', (c, y) => {
    expect(yOpen(c)).toBe(y);
  });
  it('never increases with ambient', () => {
    let prev = Infinity;
    for (let c = 0; c <= 500; c += 5) {
      const y = yOpen(c);
      expect(y).toBeLessThanOrEqual(prev);
      prev = y;
    }
  });
});
