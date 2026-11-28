import type { AirBundle } from '../../shared/data/air.js';
import { timeOf, nowLocal } from '../../shared/time/localTime.js';

/** Banner for stale, sample, demo or offline data (role status; spec 3.5). */
export function StatusBanner({
  bundle,
  offline,
  nowMs,
}: {
  bundle: AirBundle | null;
  offline: boolean;
  nowMs: number;
}) {
  const items: { key: string; tone: 'warn' | 'info'; text: string }[] = [];
  if (offline)
    items.push({ key: 'offline', tone: 'warn', text: 'You are offline: showing saved data.' });
  if (bundle?.source === 'cache') {
    const hours = Math.max(1, Math.round((nowMs - bundle.fetchedAtMs) / 3_600_000));
    const savedAt = timeOf(nowLocal(bundle.place.utcOffsetSeconds, bundle.fetchedAtMs));
    items.push({
      key: 'stale',
      tone: 'warn',
      text: `Showing data saved at ${savedAt} (${String(hours)} h ago) because the live service could not be reached. Estimates may be out of date.`,
    });
  }
  if (bundle?.source === 'sample') {
    items.push({
      key: 'sample',
      tone: 'warn',
      text: `SAMPLE DATA: illustrative numbers for ${bundle.sampleCity ?? 'a sample city'}, not live measurements.${bundle.nearestSample === true ? ' (nearest sample city, not your location)' : ''} Your estimates below use these sample values.`,
    });
  }
  if (bundle?.source === 'demo') {
    items.push({
      key: 'demo',
      tone: 'info',
      text: 'DEMO PRESET: fixed illustrative Delhi values (250 ug/m3 every hour), not live data. Figures in the video and README come from this preset.',
    });
  }
  return (
    <div className="banners" role="status">
      {items.map((i) => (
        <p key={i.key} className={`banner banner--${i.tone}`}>
          {i.text}
        </p>
      ))}
    </div>
  );
}
