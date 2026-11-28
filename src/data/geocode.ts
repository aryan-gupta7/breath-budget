import { GeoResponse, ReverseResponse } from '../../shared/schemas/openmeteo.js';
import type { Place } from '../../shared/data/air.js';
import { fetchJson, type FetchDeps } from './fetchJson.js';

export interface PlaceResult {
  id: number;
  label: string;
  lat: number;
  lon: number;
  tz: string;
}

export const MIN_QUERY = 2;

export const searchUrl = (q: string, worldwide: boolean): string =>
  `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json${worldwide ? '' : '&countryCode=IN'}`;

/** Result label: name, admin1, country code. */
export const labelOf = (r: {
  name: string;
  admin1?: string | undefined;
  country_code?: string | undefined;
}): string =>
  [r.name, r.admin1, r.country_code]
    .filter((x): x is string => x !== undefined && x !== '')
    .join(', ');

export type SearchOutcome = { kind: 'ok'; results: PlaceResult[] } | { kind: 'error' };

export async function searchPlaces(
  query: string,
  worldwide: boolean,
  signal?: AbortSignal,
  deps?: FetchDeps,
): Promise<SearchOutcome | null> {
  const q = query.trim();
  if (q.length < MIN_QUERY) return null;
  const res = await fetchJson(searchUrl(q, worldwide), GeoResponse, {
    ...(signal === undefined ? {} : { signal }),
    ...(deps === undefined ? {} : { deps }),
    noDedupe: true,
  });
  if (signal?.aborted === true) return null;
  if (!res.ok) return { kind: 'error' };
  return {
    kind: 'ok',
    results: (res.data.results ?? []).map((r) => ({
      id: r.id,
      label: labelOf(r),
      lat: r.latitude,
      lon: r.longitude,
      tz: r.timezone ?? 'UTC',
    })),
  };
}

export const placeFromResult = (r: PlaceResult): Place => ({
  label: r.label,
  lat: Math.round(r.lat * 100) / 100,
  lon: Math.round(r.lon * 100) / 100,
  tz: r.tz,
  utcOffsetSeconds: 0,
  labelSource: 'search',
});

/**
 * BigDataCloud reverse geocoding: ONLY from the browser, ONLY for coordinates the device just
 * returned in this same user action (S-BDC). Never for searched places, stored coordinates or samples.
 */
export async function reverseForDeviceFix(
  lat: number,
  lon: number,
  deps?: FetchDeps,
): Promise<string | null> {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&localityLanguage=en`;
  const res = await fetchJson(url, ReverseResponse, { ...(deps === undefined ? {} : { deps }) });
  if (!res.ok) return null;
  const name = res.data.city ?? res.data.locality;
  if (name === undefined || name === '') return null;
  return [name, res.data.principalSubdivision]
    .filter((x): x is string => x !== undefined && x !== '')
    .join(', ');
}
