import { describe, expect, it } from 'vitest';
import { AirResponse, GeoResponse, ReverseResponse } from './openmeteo.js';

const hours = Array.from({ length: 24 }, (_, i) => `2026-11-28T${String(i).padStart(2, '0')}:00`);
const air = {
  latitude: 28.6,
  longitude: 77.2,
  utc_offset_seconds: 19800,
  timezone: 'Asia/Kolkata',
  current: { time: '2026-11-28T00:30', pm2_5: 255.2, pm10: 257.0, us_aqi: 238 },
  hourly: {
    time: hours,
    pm2_5: hours.map(() => 250),
    pm10: hours.map(() => 260),
    us_aqi: hours.map(() => null),
  },
};

describe('Open-Meteo schemas', () => {
  it('accepts a real-shaped air response (nulls allowed)', () => {
    expect(AirResponse.safeParse(air).success).toBe(true);
    expect(
      AirResponse.safeParse({
        ...air,
        hourly: { ...air.hourly, pm2_5: [...air.hourly.pm2_5.slice(1), null] },
      }).success,
    ).toBe(true);
  });
  it('rejects a length mismatch and malformed time strings', () => {
    expect(AirResponse.safeParse({ ...air, hourly: { ...air.hourly, pm10: [1] } }).success).toBe(
      false,
    );
    expect(
      AirResponse.safeParse({ ...air, current: { ...air.current, time: 'yesterday' } }).success,
    ).toBe(false);
  });
  it('geocoding results may be absent', () => {
    expect(GeoResponse.safeParse({ generationtime_ms: 0.03 }).success).toBe(true);
    expect(
      GeoResponse.safeParse({
        results: [{ id: 1, name: 'Delhi', latitude: 28.6, longitude: 77.2 }],
      }).success,
    ).toBe(true);
    expect(
      GeoResponse.safeParse({ results: [{ id: 1, name: 'x', latitude: 200, longitude: 0 }] })
        .success,
    ).toBe(false);
  });
  it('reverse geocode is lenient', () => {
    expect(ReverseResponse.safeParse({ city: 'New Delhi', countryName: 'India' }).success).toBe(
      true,
    );
  });
});
