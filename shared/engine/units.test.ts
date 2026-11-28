import { describe, expect, it } from 'vitest';
import {
  cfmToM3h,
  dose,
  fmtKg,
  fmtPct,
  fmtThousands,
  fmtUg,
  lMinToM3h,
  m3hToCfm,
  roundTo5,
} from './units.js';

describe('unit conversions', () => {
  it('converts breathing rates and CADR', () => {
    expect(lMinToM3h(10)).toBeCloseTo(0.6, 10);
    expect(lMinToM3h(15)).toBeCloseTo(0.9, 10);
    expect(lMinToM3h(4.5)).toBeCloseTo(0.27, 10);
    expect(cfmToM3h(100)).toBeCloseTo(169.9, 1);
    expect(cfmToM3h(165)).toBeCloseTo(280.3, 1);
    expect(cfmToM3h(239)).toBeCloseTo(406.1, 1);
    expect(m3hToCfm(169.9)).toBeCloseTo(100, 2);
  });
  it('computes the inhaled dose', () => {
    expect(dose(250, 10, 25)).toBeCloseTo(62.5, 10);
  });
  it('rounds to 5', () => {
    expect(roundTo5(252)).toBe(250);
    expect(roundTo5(253)).toBe(255);
    expect(roundTo5(0)).toBe(0);
  });
});

describe('number formatting', () => {
  it('fmtPct', () => {
    expect(fmtPct(0.4)).toBe('<1%');
    expect(fmtPct(4.14)).toBe('4.1%');
    expect(fmtPct(17.51)).toBe('18%');
    expect(fmtPct(2.76)).toBe('2.8%');
    expect(fmtPct(11.67)).toBe('12%');
    expect(fmtPct(-2.26)).toBe('−2.3%');
    expect(fmtPct(-0.4)).toBe('−<1%');
  });
  it('fmtUg', () => {
    expect(fmtUg(246.5)).toBe('250');
    expect(fmtUg(106.25)).toBe('110');
    expect(fmtUg(186.96)).toBe('190');
    expect(fmtUg(675)).toBe('680');
    expect(fmtUg(8.46)).toBe('8.5');
    expect(fmtUg(42.4)).toBe('42');
  });
  it('fmtKg and thousands', () => {
    expect(fmtKg(4.8333)).toBe('4.8');
    expect(fmtKg(6.667)).toBe('6.7');
    expect(fmtKg(18.5)).toBe('18.5');
    expect(fmtKg(-2.5)).toBe('2.5');
    expect(fmtThousands(1600)).toBe('1,600');
  });
});
