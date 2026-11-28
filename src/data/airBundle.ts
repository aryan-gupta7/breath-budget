import { summarize, type AirBundle, type Place } from '../../shared/data/air.js';
import { expandSample, nearestSampleCity } from '../../shared/data/sample.js';
import { AirResponse, type AirResponseT } from '../../shared/schemas/openmeteo.js';
import {
  cacheKey,
  FRESH_MS,
  MAX_STALE_MS,
  readCache,
  writeCache,
  type StorageLike,
} from './cache.js';
import { fetchJson, realFetchDeps, type FetchDeps } from './fetchJson.js';

export interface LoadDeps {
  fetchDeps: FetchDeps;
  now: () => number;
  storage: StorageLike | null;
}

const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export const airUrl = (lat: number, lon: number): string =>
  `${AIR_URL}?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=us_aqi,pm2_5,pm10&hourly=pm2_5,pm10,us_aqi&past_days=1&forecast_days=2&timezone=auto`;

const toBundle = (place: Place, r: AirResponseT, now: number): AirBundle => ({
  source: 'live',
  fetchedAtMs: now,
  place: { ...place, tz: r.timezone, utcOffsetSeconds: r.utc_offset_seconds },
  hourly: {
    time: r.hourly.time,
    pm2_5: r.hourly.pm2_5,
    pm10: r.hourly.pm10,
    usAqi: r.hourly.us_aqi,
  },
});

/** Usable only if "now" falls inside the hourly horizon. */
const usable = (b: AirBundle, now: number): boolean => summarize(b, now) !== null;

/** live -> localStorage cache (stale banner) -> bundled SAMPLE. Weather (P1) is not fetched in P0. */
export async function loadAir(place: Place, deps: Partial<LoadDeps> = {}): Promise<AirBundle> {
  const d: LoadDeps = {
    fetchDeps: deps.fetchDeps ?? realFetchDeps,
    now: deps.now ?? (() => Date.now()),
    storage: deps.storage ?? null,
  };
  const now = d.now();
  const key = cacheKey(place.lat, place.lon);
  const fresh = readCache(d.storage, key, FRESH_MS, now);
  if (fresh !== null && usable(fresh, now)) return { ...fresh, source: 'live' };

  const res = await fetchJson(airUrl(place.lat, place.lon), AirResponse, { deps: d.fetchDeps });
  if (res.ok) {
    const bundle = toBundle(place, res.data, now);
    if (usable(bundle, now)) {
      writeCache(d.storage, key, bundle, now);
      return bundle;
    }
  }
  const stale = readCache(d.storage, key, MAX_STALE_MS, now);
  if (stale !== null && usable(stale, now)) return { ...stale, source: 'cache' };
  const city = nearestSampleCity(place);
  return expandSample(city, { ...place, labelSource: place.labelSource }, now);
}
