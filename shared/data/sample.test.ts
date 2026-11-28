import { describe, expect, it } from 'vitest';
import { cpcbFromTrailing24, trailingMean } from '../aqi/cpcb.js';
import { summarize } from './air.js';
import {
  DEMO_PRESET,
  SAMPLE_CITIES,
  demoPlace,
  expandSample,
  nearestSampleCity,
} from './sample.js';

const NOW = Date.UTC(2026, 10, 28, 4, 30); // 10:00 IST
const placeFor = (c: (typeof SAMPLE_CITIES)[number]) => ({
  label: c.name,
  lat: c.lat,
  lon: c.lon,
  tz: c.tz,
  utcOffsetSeconds: c.utcOffsetSeconds,
  labelSource: 'sample' as const,
});

describe('sample snapshot', () => {
  it('expands to 72 hours aligned to the place today', () => {
    const b = expandSample(SAMPLE_CITIES[0]!, placeFor(SAMPLE_CITIES[0]!), NOW);
    expect(b.hourly.time).toHaveLength(72);
    expect(b.hourly.time[0]).toBe('2026-11-27T00:00');
    expect(b.hourly.time[24]).toBe('2026-11-28T00:00');
    expect(b.hourly.time[71]).toBe('2026-11-29T23:00');
    expect(b.source).toBe('sample');
  });
  it('overall CPCB AQI of the five cities is 339 / 316 / 323 / 107 / 62', () => {
    const want = [
      ['delhi', 339, 'very_poor', 'pm25'],
      ['lucknow', 316, 'very_poor', 'pm25'],
      ['patna', 323, 'very_poor', 'pm25'],
      ['mumbai', 107, 'moderate', 'pm10'],
      ['bengaluru', 62, 'satisfactory', 'pm10'],
    ] as const;
    for (const [id, aqi, band, dom] of want) {
      const c = SAMPLE_CITIES.find((x) => x.id === id)!;
      const b = expandSample(c, placeFor(c), NOW);
      const s = summarize(b, NOW)!;
      expect(s.cpcb).toMatchObject({ aqi, band, dominant: dom });
      expect(Math.abs((s.trailing24.pm25 ?? 0) / c.pm25Mean - 1)).toBeLessThan(0.005);
    }
  });
  it('the demo preset is flat 250 / 260: 400 very_poor, today and trailing means exactly 250', () => {
    const b = expandSample(DEMO_PRESET, demoPlace(), NOW);
    expect(b.source).toBe('demo');
    const s = summarize(b, NOW)!;
    expect(s.cpcb).toMatchObject({
      aqi: 400,
      band: 'very_poor',
      dominant: 'pm25',
      approximate: false,
    });
    expect(s.cpcb?.sub.pm10?.value).toBe(210);
    expect(s.trailing24.pm25).toBe(250);
    expect(s.todayMeanPm25).toBe(250);
    expect(trailingMean(b.hourly.pm2_5.slice(0, 24)).mean).toBe(250);
    expect(cpcbFromTrailing24(b.hourly.pm2_5.slice(0, 24), b.hourly.pm10.slice(0, 24))?.aqi).toBe(
      400,
    );
  });
  it('picks the nearest city and never the demo preset', () => {
    expect(nearestSampleCity({ lat: 28.46, lon: 77.03 }).id).toBe('delhi'); // Gurugram
    expect(SAMPLE_CITIES.some((c) => c.isDemoPreset === true)).toBe(false);
  });
  it('marks a non-matching sample city as nearest, not your location', () => {
    const b = expandSample(
      SAMPLE_CITIES[0]!,
      { ...placeFor(SAMPLE_CITIES[0]!), labelSource: 'search', lat: 28.46, lon: 77.03 },
      NOW,
    );
    expect(b.nearestSample).toBe(true);
  });
  it('returns null outside the horizon', () => {
    const b = expandSample(SAMPLE_CITIES[0]!, placeFor(SAMPLE_CITIES[0]!), NOW);
    expect(summarize(b, NOW + 5 * 86_400_000)).toBeNull();
  });
});
