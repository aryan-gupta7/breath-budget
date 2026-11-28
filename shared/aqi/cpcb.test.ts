import { describe, expect, it } from 'vitest';
import { bandForAqi, BANDS, bandAtLeast, whoMultiplePm25, bandLabel, bandRank } from './bands.js';
import {
  cpcbFromMeans,
  cpcbFromTrailing24,
  finalizeAqi,
  formatAqi,
  subIndex,
  trailingMean,
} from './cpcb.js';

const aqi25 = (c: number) => subIndex('pm25', c)?.value;
const aqi10 = (c: number) => subIndex('pm10', c)?.value;

describe('PM2.5 sub-index vectors (spec 4.5)', () => {
  it.each([
    [250, 400],
    [250.0000001, 400],
    [250.4, 400],
    [250.49999, 400],
    [249.5, 400],
    [249.49, 399],
    [250.5, 401],
    [250.6, 401],
    [251, 401],
    [185, 350],
    [150, 323],
    [170.8, 339],
    [255.2, 404],
    [315, 450],
    [380, 500],
    [500, 500],
    [0, 0],
    [30, 50],
    [31, 51],
    [30.4, 50],
    [30.5, 51],
    [45, 75],
    [60, 100],
    [61, 101],
    [90, 200],
    [91, 201],
    [120, 300],
    [121, 301],
  ])('PM2.5 %d -> %d', (c, expected) => {
    expect(aqi25(c)).toBe(expected);
  });

  it('flags the above-250 convention only when C rounds above 250', () => {
    expect(subIndex('pm25', 250)?.usesConvention).toBe(false);
    expect(subIndex('pm25', 250.4)?.usesConvention).toBe(false);
    expect(subIndex('pm25', 250.5)?.usesConvention).toBe(true);
    expect(subIndex('pm25', 255.2)?.usesConvention).toBe(true);
  });

  it('returns null for NaN, negative, null and undefined', () => {
    expect(subIndex('pm25', Number.NaN)).toBeNull();
    expect(subIndex('pm25', -5)).toBeNull();
    expect(subIndex('pm25', null)).toBeNull();
    expect(subIndex('pm10', undefined)).toBeNull();
    expect(subIndex('pm10', Number.POSITIVE_INFINITY)).toBeNull();
  });
});

describe('PM10 sub-index vectors', () => {
  it.each([
    [172.6, 149],
    [430, 400],
    [430.4, 400],
    [0, 0],
    [50, 50],
    [51, 51],
    [100, 100],
    [101, 101],
    [250, 200],
    [251, 201],
    [350, 300],
    [351, 301],
  ])('PM10 %d -> %d', (c, expected) => {
    expect(aqi10(c)).toBe(expected);
  });

  it('is open ended above 430 (no invented anchor)', () => {
    expect(subIndex('pm10', 430.5)).toEqual({ value: 401, openEnded: true, usesConvention: false });
    expect(subIndex('pm10', 900)?.openEnded).toBe(true);
  });
});

describe('finalizeAqi: round first, then band', () => {
  it('bands from the rounded integer', () => {
    expect(finalizeAqi(400.49)).toEqual({ aqi: 400, band: 'very_poor' });
    expect(finalizeAqi(400.5)).toEqual({ aqi: 401, band: 'severe' });
  });
  it('clamps to 0-500', () => {
    expect(finalizeAqi(-3).aqi).toBe(0);
    expect(finalizeAqi(900).aqi).toBe(500);
  });
  it('covers every band edge', () => {
    const edges: [number, string][] = [
      [50, 'good'],
      [51, 'satisfactory'],
      [100, 'satisfactory'],
      [101, 'moderate'],
      [200, 'moderate'],
      [201, 'poor'],
      [300, 'poor'],
      [301, 'very_poor'],
      [400, 'very_poor'],
      [401, 'severe'],
    ];
    for (const [aqi, band] of edges) expect(bandForAqi(aqi)).toBe(band);
  });
});

describe('overall AQI from 24 h means', () => {
  it('PM2.5 171 and PM10 173: max sub-index, dominant pm25', () => {
    const r = cpcbFromMeans(171, 173);
    expect(r).toMatchObject({ aqi: 339, band: 'very_poor', dominant: 'pm25' });
    expect(r?.sub.pm10?.value).toBe(149);
  });
  it('demo preset 250 / 260 is 400 very_poor without a tilde', () => {
    const r = cpcbFromMeans(250, 260);
    expect(r).toMatchObject({ aqi: 400, band: 'very_poor', dominant: 'pm25', approximate: false });
    expect(r?.sub.pm10?.value).toBe(210);
    expect(formatAqi(r!)).toBe('400');
  });
  it('shows a tilde above 250 and ">= 401" for open-ended PM10', () => {
    expect(formatAqi(cpcbFromMeans(255.2, 100)!)).toBe('~404');
    const open = cpcbFromMeans(100, 500)!;
    expect(formatAqi(open)).toBe('>= 401');
    expect(open.band).toBe('severe');
    expect(open.dominant).toBe('pm10');
  });
  it('is PM10 dominant for Mumbai-like air', () => {
    expect(cpcbFromMeans(55, 110)).toMatchObject({ aqi: 107, band: 'moderate', dominant: 'pm10' });
  });
  it('returns null when neither pollutant is usable', () => {
    expect(cpcbFromMeans(null, null)).toBeNull();
  });
  it('uses the one pollutant that exists', () => {
    expect(cpcbFromMeans(150, null)).toMatchObject({ aqi: 323, dominant: 'pm25' });
  });
});

describe('24 h window rules', () => {
  const flat = (v: number, n = 24) => Array.from({ length: n }, () => v);
  it('mean of 24 values summing to 6012 (float noise) rounds to 251 -> severe', () => {
    const vals = [...flat(250.5, 23), 250.5];
    const r = cpcbFromTrailing24(vals, flat(100));
    expect(r?.aqi).toBe(401);
    // float sum noise case: values that sum to 250.49999999999997
    const noisy = flat(0.1, 24).map((_, i) => (i === 0 ? 250.5 * 24 - 0.1 * 23 : 0.1));
    expect(trailingMean(noisy).mean).toBe(250.5);
  });
  it('needs 16 valid hours', () => {
    const fifteen = [...flat(100, 15), ...flat(NaN, 9)].map((v) => (Number.isNaN(v) ? null : v));
    const sixteen = [...flat(100, 16), ...flat(NaN, 8)].map((v) => (Number.isNaN(v) ? null : v));
    expect(trailingMean(fifteen)).toEqual({ mean: null, validHours: 15 });
    expect(trailingMean(sixteen).mean).toBe(100);
    expect(cpcbFromTrailing24(fifteen, fifteen)).toBeNull();
  });
  it('flat 250 gives exactly 250', () => {
    expect(trailingMean(flat(250)).mean).toBe(250);
  });
});

describe('bands helpers', () => {
  it('orders and labels bands', () => {
    expect(bandRank('good')).toBe(0);
    expect(bandRank('unknown')).toBe(-1);
    expect(bandAtLeast('very_poor', 'poor')).toBe(true);
    expect(bandAtLeast('moderate', 'poor')).toBe(false);
    expect(bandLabel('very_poor')).toBe('Very Poor');
    expect(bandLabel('unknown')).toBe('not available');
    expect(BANDS.severe.max).toBe(500);
  });
  it('WHO multiple to one decimal', () => {
    expect(whoMultiplePm25(171)).toBe(11.4);
    expect(whoMultiplePm25(250)).toBe(16.7);
  });
});
