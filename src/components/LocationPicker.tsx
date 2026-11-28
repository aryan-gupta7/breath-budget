import { useEffect, useId, useRef, useState } from 'react';
import type { Place } from '../../shared/data/air.js';
import { SAMPLE_CITIES } from '../../shared/data/sample.js';
import { MIN_QUERY, placeFromResult, searchPlaces, type PlaceResult } from '../data/geocode.js';
import { locateDevice, type GeoState } from '../data/geolocate.js';
import { Button } from './ui/Button.js';
import { useAnnounce } from './LiveRegion.js';

interface Props {
  onPlace: (p: Place) => void;
  onSample: (cityId: string) => void;
  onDemo: () => void;
  busy: boolean;
}

/** City search is a labelled input plus a plain list of buttons (deliberately not an ARIA combobox). */
export function LocationPicker({ onPlace, onSample, onDemo, busy }: Props) {
  const { announce } = useAnnounce();
  const inputId = useId();
  const worldId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [worldwide, setWorldwide] = useState(false);
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [status, setStatus] = useState('');
  const [searchFailed, setSearchFailed] = useState(false);
  const [geo, setGeo] = useState<GeoState>('idle');
  const active = q.trim().length >= MIN_QUERY;

  useEffect(() => {
    const term = q.trim();
    if (term.length < MIN_QUERY) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      void searchPlaces(term, worldwide, ctl.signal).then((out) => {
        if (out === null || ctl.signal.aborted) return;
        if (out.kind === 'error') {
          setSearchFailed(true);
          setResults([]);
          setStatus('Search is unavailable. Choose a sample city below.');
          return;
        }
        setSearchFailed(false);
        setResults(out.results);
        const msg =
          out.results.length === 0
            ? `No places found for "${term}". Check the spelling or try "Search worldwide".`
            : `${String(out.results.length)} place${out.results.length === 1 ? '' : 's'} found`;
        setStatus(msg);
        announce(msg);
      });
    }, 300);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q, worldwide, announce]);

  const useMyLocation = (): void => {
    setGeo('requesting');
    announce('Requesting your location');
    void locateDevice().then((out) => {
      setGeo(out.state);
      if (out.state === 'granted' && out.place !== undefined) {
        onPlace(out.place);
      } else {
        const msg = 'Location not shared. Search for your city instead.';
        setStatus(msg);
        announce(msg);
        inputRef.current?.focus();
      }
    });
  };

  return (
    <div className="picker">
      <div className="picker__row">
        <Button
          type="button"
          variant="primary"
          onClick={useMyLocation}
          disabled={busy || geo === 'requesting'}
        >
          {geo === 'requesting' ? 'Finding you...' : 'Use my location'}
        </Button>
        <Button type="button" variant="secondary" onClick={onDemo} disabled={busy}>
          Demo preset (Delhi, 250 ug/m3 severe day)
        </Button>
      </div>
      <p className="muted small">
        Your device location is rounded to about 1 km and never leaves your browser except to look
        up the air for it.
      </p>

      <div className="field">
        <label htmlFor={inputId}>Or search for a city</label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          autoComplete="off"
          value={q}
          placeholder="For example Delhi or Lucknow"
          onChange={(e) => {
            setQ(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setResults([]);
              setStatus('');
            }
          }}
        />
      </div>
      <div className="check">
        <input
          id={worldId}
          type="checkbox"
          checked={worldwide}
          onChange={(e) => {
            setWorldwide(e.target.checked);
          }}
        />
        <label htmlFor={worldId}>Search worldwide</label>
      </div>
      <p role="status" className="small muted" data-testid="search-status">
        {active || geo !== 'idle' ? status : ''}
      </p>
      {active && results.length > 0 && (
        <ul className="results" aria-label="Search results">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="result"
                disabled={busy}
                onClick={() => {
                  onPlace(placeFromResult(r));
                  setResults([]);
                }}
              >
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      <fieldset className="samples">
        <legend className="small muted">
          {searchFailed ? 'Choose a sample city' : 'Or try a sample city (illustrative values)'}
        </legend>
        <div className="chips">
          {SAMPLE_CITIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="chip-btn"
              disabled={busy}
              onClick={() => {
                onSample(c.id);
              }}
            >
              {c.name}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
