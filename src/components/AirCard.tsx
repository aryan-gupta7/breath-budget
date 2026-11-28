import { lazy, Suspense } from 'react';
import { BANDS, whoMultiplePm25, type BandId } from '../../shared/aqi/bands.js';
import { formatAqi } from '../../shared/aqi/cpcb.js';
import type { AirBundle, AirSummary } from '../../shared/data/air.js';
import { timeOf } from '../../shared/time/localTime.js';
import { AqiChip } from './AqiChip.js';

const HazeCanvas = lazy(() => import('./HazeCanvas.js'));

const round = (n: number | null): string => (n === null ? 'n/a' : String(Math.round(n)));

export function AirCard({ bundle, summary }: { bundle: AirBundle; summary: AirSummary }) {
  const c = summary.cpcb;
  const band: BandId | null = c?.band ?? null;
  const pm25 = summary.trailing24.pm25;
  const sourceLabel =
    bundle.source === 'live' || bundle.source === 'cache'
      ? bundle.place.label
      : `Sample: ${bundle.sampleCity ?? bundle.place.label}`;
  return (
    <section className="card air-card" aria-labelledby="air-h" data-band={band ?? 'unknown'}>
      <Suspense fallback={null}>
        <HazeCanvas band={band} />
      </Suspense>
      <div className="air-card__inner">
        <div className="air-card__head">
          <h2 id="air-h" className="card__title">
            Air today in {sourceLabel}
          </h2>
          <p className="muted small">
            Updated {timeOf(summary.nowLocal)} (place time). Modelled, about 45 km grid.
          </p>
        </div>
        {c === null ? (
          <p className="air-card__empty">
            Not enough data to compute AQI. Raw values are shown below.
          </p>
        ) : (
          <div className="air-card__aqi">
            <p className="air-card__number" aria-label={`CPCB AQI ${formatAqi(c)}, estimated`}>
              <span data-testid="aqi-value">{formatAqi(c)}</span>
            </p>
            <div className="air-card__meta">
              {band !== null && <AqiChip band={band} />}
              <p className="small muted">
                Estimated CPCB-style AQI (from PM2.5 and PM10, modelled), last 24 hours. Not an
                official reading.
                {c.openEnded
                  ? ' PM10 is above the published scale, so only a lower bound is shown.'
                  : ''}
                {c.approximate
                  ? ' Above 250 ug/m3 the CPCB scale needs a convention, so the value is approximate.'
                  : ''}
              </p>
            </div>
          </div>
        )}
        <dl className="stats">
          <div>
            <dt>PM2.5, last 24 h</dt>
            <dd>
              {round(pm25)} <span className="muted small">ug/m3</span>
            </dd>
          </div>
          <div>
            <dt>PM10, last 24 h</dt>
            <dd>
              {round(summary.trailing24.pm10)} <span className="muted small">ug/m3</span>
            </dd>
          </div>
          {pm25 !== null && (
            <div>
              <dt>Against WHO</dt>
              <dd>
                about {String(whoMultiplePm25(pm25))}x{' '}
                <span className="muted small">the 24 h guideline</span>
              </dd>
            </div>
          )}
          {summary.usAqiNow !== null && (
            <div>
              <dt>US AQI (provider)</dt>
              <dd>{round(summary.usAqiNow)}</dd>
            </div>
          )}
        </dl>
        {band !== null && (
          <p className="small muted">
            {BANDS[band].label} on the CPCB scale. The US scale differs, so the two numbers are not
            interchangeable.
          </p>
        )}
      </div>
    </section>
  );
}
