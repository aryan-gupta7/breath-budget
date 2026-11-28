import { addDays, dateOf, nowLocal } from '../time/localTime.js';
import type { AirBundle, Place } from './air.js';
import raw from './sample.json' with { type: 'json' };

/** Bundled SAMPLE snapshot: illustrative placeholders, always labelled (spec 3.7). */
export interface SampleCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
  tz: string;
  utcOffsetSeconds: number;
  pm25Mean: number;
  pm10Mean: number;
  amplitude: number;
  isDemoPreset?: boolean;
}

const cities = raw.cities as SampleCity[];
const diurnal = raw.diurnal;

export const SAMPLE_CITIES: readonly SampleCity[] = cities.filter((c) => c.isDemoPreset !== true);
const demo = cities.find((c) => c.isDemoPreset === true);
if (demo === undefined) throw new Error('demo preset missing from sample.json');
export const DEMO_PRESET: SampleCity = demo;

const haversineKm = (a: { lat: number; lon: number }, b: { lat: number; lon: number }): number => {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

/** Nearest of the five sample cities (never the demo preset). */
export const nearestSampleCity = (p: { lat: number; lon: number }): SampleCity =>
  SAMPLE_CITIES.reduce((best, c) => (haversineKm(p, c) < haversineKm(p, best) ? c : best));

/** Deterministic 72-hour bundle aligned to the place's "today": yesterday, today, tomorrow. */
export function expandSample(city: SampleCity, place: Place, nowMs: number): AirBundle {
  const today = dateOf(nowLocal(city.utcOffsetSeconds, nowMs));
  const start = addDays(today, -1);
  const time: string[] = [];
  const pm25: number[] = [];
  const pm10: number[] = [];
  for (let i = 0; i < 72; i++) {
    const day = addDays(start, Math.floor(i / 24));
    const h = i % 24;
    time.push(`${day}T${String(h).padStart(2, '0')}:00`);
    const shape = 1 + city.amplitude * ((diurnal[h] ?? 1) - 1);
    pm25.push(city.pm25Mean * shape);
    pm10.push(city.pm10Mean * shape);
  }
  const isDemo = city.isDemoPreset === true;
  return {
    source: isDemo ? 'demo' : 'sample',
    fetchedAtMs: 0,
    place: { ...place, tz: city.tz, utcOffsetSeconds: city.utcOffsetSeconds },
    hourly: { time, pm2_5: pm25, pm10, usAqi: time.map(() => null) },
    sampleCity: city.name,
    nearestSample:
      !isDemo && (place.labelSource !== 'sample' || nearestSampleCity(place).id !== city.id),
  };
}

export const demoPlace = (): Place => ({
  label: DEMO_PRESET.name,
  lat: DEMO_PRESET.lat,
  lon: DEMO_PRESET.lon,
  tz: DEMO_PRESET.tz,
  utcOffsetSeconds: DEMO_PRESET.utcOffsetSeconds,
  labelSource: 'sample',
});
