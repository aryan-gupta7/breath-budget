import { cpcbFromTrailing24, trailingMean, type CpcbResult } from '../aqi/cpcb.js';
import { dateOf, indexOfHour, nowLocal } from '../time/localTime.js';

/** Normalised air data consumed by the rest of the app (spec 3.2). */
export type AirSource = 'live' | 'cache' | 'sample' | 'demo';

export interface Place {
  label: string;
  lat: number;
  lon: number;
  tz: string;
  utcOffsetSeconds: number;
  labelSource: 'search' | 'device-reverse' | 'coords' | 'sample';
}

export interface AirBundle {
  source: AirSource;
  /** 0 for sample and demo data. */
  fetchedAtMs: number;
  place: Place;
  hourly: {
    time: string[];
    pm2_5: (number | null)[];
    pm10: (number | null)[];
    usAqi: (number | null)[];
  };
  /** Name of the sample city used, when source is sample or demo. */
  sampleCity?: string;
  /** True when the sample city is not the place the user chose. */
  nearestSample?: boolean;
}

export interface AirSummary {
  nowLocal: string;
  nowIdx: number;
  trailing24: { pm25: number | null; pm10: number | null; validHours: number };
  /** Today's mean modelled PM2.5: the engine's plan basis. */
  todayMeanPm25: number | null;
  cpcb: CpcbResult | null;
  pm25Now: number | null;
  usAqiNow: number | null;
}

/** Summary at a given clock. Returns null when `now` falls outside the hourly horizon (unusable). */
export function summarize(b: AirBundle, nowMs: number): AirSummary | null {
  const now = nowLocal(b.place.utcOffsetSeconds, nowMs);
  const idx = indexOfHour(b.hourly.time, now);
  if (idx === -1) return null;
  const from = Math.max(0, idx - 23);
  const w25 = b.hourly.pm2_5.slice(from, idx + 1);
  const w10 = b.hourly.pm10.slice(from, idx + 1);
  const a = trailingMean(w25);
  const c = trailingMean(w10);
  const today = dateOf(now);
  const todayVals = b.hourly.pm2_5.filter((_, i) => dateOf(b.hourly.time[i] ?? '') === today);
  const valid = todayVals.filter((v): v is number => v !== null && Number.isFinite(v));
  const todayMean =
    valid.length >= 12
      ? Math.round((valid.reduce((s, v) => s + v, 0) / valid.length) * 1e6) / 1e6
      : null;
  return {
    nowLocal: now,
    nowIdx: idx,
    trailing24: { pm25: a.mean, pm10: c.mean, validHours: Math.max(a.validHours, c.validHours) },
    todayMeanPm25: todayMean,
    cpcb: cpcbFromTrailing24(pad(w25), pad(w10)),
    pm25Now: b.hourly.pm2_5[idx] ?? null,
    usAqiNow: b.hourly.usAqi[idx] ?? null,
  };
}

/** Pad a short window (data starts less than 24 h before now) with nulls so the 16 h rule applies. */
const pad = (w: (number | null)[]): (number | null)[] =>
  w.length >= 24 ? w : [...Array.from({ length: 24 - w.length }, () => null), ...w];
