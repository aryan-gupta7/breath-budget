import type { Place } from '../../shared/data/air.js';
import { reverseForDeviceFix } from './geocode.js';

/** Geolocation state machine: idle -> requesting -> granted | denied | unavailable | timeout (spec 3.8). */
export type GeoState = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable' | 'timeout';

export interface GeoOutcome {
  state: Exclude<GeoState, 'idle' | 'requesting'>;
  place?: Place;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Only called from a button press; never on page load. Coordinates are rounded at once. */
export function locateDevice(
  geo: Geolocation | undefined = typeof navigator === 'undefined'
    ? undefined
    : navigator.geolocation,
): Promise<GeoOutcome> {
  if (geo === undefined) return Promise.resolve({ state: 'unavailable' });
  return new Promise((resolve) => {
    geo.getCurrentPosition(
      (pos) => {
        const lat = round2(pos.coords.latitude);
        const lon = round2(pos.coords.longitude);
        void reverseForDeviceFix(lat, lon).then((name) => {
          resolve({
            state: 'granted',
            place: {
              label: name ?? `Your location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
              lat,
              lon,
              tz: 'UTC',
              utcOffsetSeconds: 0,
              labelSource: name === null ? 'coords' : 'device-reverse',
            },
          });
        });
      },
      (err) => {
        resolve({
          state:
            err.code === err.PERMISSION_DENIED
              ? 'denied'
              : err.code === err.TIMEOUT
                ? 'timeout'
                : 'unavailable',
        });
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
    );
  });
}
