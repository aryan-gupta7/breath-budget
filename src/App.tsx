import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type BandOrUnknown } from '../shared/aqi/bands.js';
import { summarize, type AirBundle, type Place } from '../shared/data/air.js';
import { DEMO_PRESET, SAMPLE_CITIES, demoPlace, expandSample } from '../shared/data/sample.js';
import { buildPlan } from '../shared/engine/plan.js';
import { buildMathView, type MathView } from '../shared/engine/provenance.js';
import { renderText } from '../shared/explain/render.js';
import { allowedActionIds, templateExplanation } from '../shared/explain/templates.js';
import type { ExplainRequestT, ExplainResponse } from '../shared/schemas/llm.js';
import type { PlanAction } from '../shared/schemas/plan.js';
import type { HouseholdT } from '../shared/schemas/profile.js';
import { ActionCard } from './components/ActionCard.js';
import { AirCard } from './components/AirCard.js';
import { Button } from './components/ui/Button.js';
import { BudgetSummary, memberLabel } from './components/BudgetSummary.js';
import { CommuteCo2Card } from './components/CommuteCo2Card.js';
import {
  ExplanationCard,
  metaFromResponse,
  type ExplanationMeta,
} from './components/ExplanationCard.js';
import { HealthCard } from './components/HealthCard.js';
import { HouseholdForm } from './components/HouseholdForm.js';
import { useAnnounce } from './components/LiveRegion.js';
import { LocationPicker } from './components/LocationPicker.js';
import { SafetyCard } from './components/SafetyCard.js';
import { StatusBanner } from './components/StatusBanner.js';
import { TipsAndMyths } from './components/TipsAndMyths.js';
import { loadAir } from './data/airBundle.js';
import { safeStorage } from './data/cache.js';
import { fetchExplanation, memoGet, memoKey, memoSet } from './explain/client.js';
import { DEFAULT_HOUSEHOLD, EXAMPLE_HOUSEHOLD, regionFor } from './state/defaults.js';
import { loadPlace, loadProfile, savePlace, saveProfile } from './state/profileStorage.js';
import { applyTheme, effectiveTheme, readThemePref } from './state/theme.js';

const MathPanel = lazy(() => import('./components/MathPanel.js'));
const AboutDialog = lazy(() => import('./components/AboutDialog.js'));
const SettingsDialog = lazy(() => import('./components/SettingsDialog.js'));

type Step = 'place' | 'household' | 'plan';
const STEPS: { id: Step; label: string }[] = [
  { id: 'place', label: 'Place' },
  { id: 'household', label: 'Household' },
  { id: 'plan', label: 'Plan' },
];

export function App() {
  const { announce } = useAnnounce();
  const saved = useMemo(() => loadProfile(), []);
  const [household, setHousehold] = useState<HouseholdT>(saved?.household ?? DEFAULT_HOUSEHOLD);
  const [focusId, setFocusId] = useState(saved?.focusId ?? 'm1');
  const [place, setPlace] = useState<Place | null>(null);
  const [bundle, setBundle] = useState<AirBundle | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>('place');
  const [profileSaved, setProfileSaved] = useState(saved !== null);
  const [fetched, setFetched] = useState<{ key: string; resp: ExplainResponse | null } | null>(
    null,
  );
  const [offline, setOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  );
  const [math, setMath] = useState<MathView | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dark, setDark] = useState(() => effectiveTheme(readThemePref()) === 'dark');
  const planHeadingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const placeHeadingRef = useRef<HTMLHeadingElement>(null);
  const householdHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const on = (): void => {
      setOffline(false);
    };
    const off = (): void => {
      setOffline(true);
    };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const summary = useMemo(
    () => (bundle === null ? null : summarize(bundle, nowMs)),
    [bundle, nowMs],
  );
  const cOut = summary === null ? null : (summary.todayMeanPm25 ?? summary.trailing24.pm25);
  const focus = household.members.find((m) => m.id === focusId) ?? household.members[0];
  const focusIdSafe = focus?.id ?? 'm1';
  const plan = useMemo(
    () => (cOut === null || focus === undefined ? null : buildPlan(household, cOut, focusIdSafe)),
    [household, cOut, focus, focusIdSafe],
  );
  const band: BandOrUnknown = summary?.cpcb?.band ?? 'unknown';

  const goStep = useCallback((s: Step) => {
    setStep(s);
    setTimeout(() => {
      (s === 'plan'
        ? planHeadingRef
        : s === 'household'
          ? householdHeadingRef
          : placeHeadingRef
      ).current?.focus();
    }, 50);
  }, []);

  const afterAir = useCallback(
    (b: AirBundle, p: Place, openPlan: boolean, adoptRegion: boolean) => {
      setBundle(b);
      setPlace(p);
      setNowMs(Date.now());
      if (adoptRegion && !profileSaved)
        setHousehold((h) => ({ ...h, region: regionFor(p.lat, p.lon) }));
      if (p.labelSource !== 'sample') savePlace(p);
      announce(`Air quality loaded for ${p.label}`);
      goStep(openPlan ? 'plan' : 'household');
    },
    [announce, goStep, profileSaved],
  );

  const choosePlace = useCallback(
    (p: Place) => {
      setLoading(true);
      announce(`Loading air quality for ${p.label}...`);
      void loadAir(p, { storage: safeStorage() }).then((b) => {
        setLoading(false);
        afterAir(
          b,
          b.place.label === p.label ? { ...b.place, label: p.label } : p,
          profileSaved,
          true,
        );
      });
    },
    [afterAir, announce, profileSaved],
  );

  // a saved place reopens straight on the plan
  useEffect(() => {
    const p = loadPlace();
    if (p !== null && saved !== null)
      void Promise.resolve().then(() => {
        choosePlace(p);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseSample = (id: string): void => {
    const city = SAMPLE_CITIES.find((c) => c.id === id);
    if (city === undefined) return;
    const p: Place = {
      label: city.name,
      lat: city.lat,
      lon: city.lon,
      tz: city.tz,
      utcOffsetSeconds: city.utcOffsetSeconds,
      labelSource: 'sample',
    };
    afterAir(expandSample(city, p, Date.now()), p, profileSaved, true);
  };
  const chooseDemo = (): void => {
    const p = demoPlace();
    if (!profileSaved) {
      setHousehold(EXAMPLE_HOUSEHOLD);
      setFocusId('m1');
    }
    afterAir(expandSample(DEMO_PRESET, p, Date.now()), p, true, false);
  };

  const submitHousehold = (): void => {
    saveProfile({ household, focusId: focusIdSafe });
    setProfileSaved(true);
    goStep('plan');
  };

  // explanation: rules first and always visible; the API upgrades it when a key is configured
  const request: ExplainRequestT | null = useMemo(() => {
    if (summary === null || cOut === null) return null;
    return {
      lang: 'en',
      focusMemberId: focusIdSafe,
      air: {
        cOutUgM3: cOut,
        pm25Mean24h: summary.trailing24.pm25,
        pm10Mean24h: summary.trailing24.pm10,
      },
      profile: household,
    };
  }, [summary, cOut, focusIdSafe, household]);
  const reqKey = request === null ? '' : memoKey(request);

  const cachedResp = request === null ? undefined : memoGet(reqKey);
  const fetchedResp = fetched !== null && fetched.key === reqKey ? fetched.resp : undefined;
  const explain: ExplainResponse | null = cachedResp ?? fetchedResp ?? null;
  const explainLoading =
    step === 'plan' &&
    request !== null &&
    !offline &&
    cachedResp === undefined &&
    fetchedResp === undefined;

  useEffect(() => {
    if (step !== 'plan' || request === null || offline || memoGet(reqKey) !== undefined) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      void fetchExplanation(request, ctl.signal).then((r) => {
        if (ctl.signal.aborted) return;
        if (r !== null) memoSet(reqKey, r);
        setFetched({ key: reqKey, resp: r });
      });
    }, 400);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [step, reqKey, request, offline]);

  const local = useMemo(
    () =>
      plan === null ? null : templateExplanation(plan, band !== 'unknown', allowedActionIds(plan)),
    [plan, band],
  );
  const explanation =
    explain !== null && (explain.source === 'llm' || explain.source === 'mixed')
      ? explain.explanation
      : local;
  const meta: ExplanationMeta = offline
    ? { kind: 'rules', reason: 'offline' }
    : metaFromResponse(explainLoading ? null : explain);
  const render = useCallback(
    (t: string) => (plan === null ? t : renderText(t, { plan, cpcb: summary?.cpcb ?? null })),
    [plan, summary],
  );

  const openMath = (a: PlanAction): void => {
    if (plan === null || focus === undefined) return;
    setMath(buildMathView(plan, a, household, focus));
  };

  const toggleTheme = (): void => {
    const next = dark ? 'light' : 'dark';
    applyTheme(next);
    setDark(next === 'dark');
    announce(`${next === 'dark' ? 'Dark' : 'Light'} theme on`);
  };

  const ranked = plan?.actions.filter((a) => a.rank !== null) ?? [];
  const tradeoffs =
    plan?.actions.filter((a) => a.rank === null && a.id !== 'commute_co2_card') ?? [];
  const co2Action = plan?.actions.find((a) => a.id === 'commute_co2_card');
  const topQuantified = ranked.find((a) => a.quantified && a.ugAvoided !== undefined);
  const stepIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="app" data-theme-dark={dark}>
      <a className="skip" href="#main">
        Skip to main content
      </a>
      <header className="header">
        <div className="header__inner">
          <div className="brand">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="9" fill="currentColor" className="brand__bg" />
              <path
                d="M8 12c4 0 4-3 8-3s4 3 8 3M8 18c4 0 4-3 8-3s4 3 8 3M8 24c4 0 4-3 8-3s4 3 8 3"
                fill="none"
                stroke="var(--background)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <h1>Breath Budget</h1>
          </div>
          <div className="header__actions">
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setAboutOpen(true);
              }}
            >
              About
            </button>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setSettingsOpen(true);
              }}
            >
              Settings
            </button>
            <button type="button" className="text-btn" aria-pressed={dark} onClick={toggleTheme}>
              Dark theme
            </button>
          </div>
        </div>
        <nav aria-label="Progress" className="steps">
          <ol>
            {STEPS.map((s, i) => (
              <li
                key={s.id}
                aria-current={s.id === step ? 'step' : undefined}
                className={i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''}
              >
                <span className="steps__n" aria-hidden="true">
                  {i + 1}
                </span>
                {s.label}
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="main">
        {step === 'place' && (
          <section aria-labelledby="place-h" className="hero">
            <h2 id="place-h" ref={placeHeadingRef} tabIndex={-1}>
              Which choices cut the most smog from your family&apos;s day?
            </h2>
            <p className="lead">
              Pick a place. We estimate how much PM2.5 each person inhales, then rank simple actions
              by the share of it they could avoid. Choose to see today&apos;s air.
            </p>
            <p role="status" className="small muted" aria-live="polite">
              {loading ? 'Loading air quality...' : 'Choose a place to see today’s air.'}
            </p>
            <LocationPicker
              onPlace={choosePlace}
              onSample={chooseSample}
              onDemo={chooseDemo}
              busy={loading}
            />
          </section>
        )}

        {step !== 'place' && place !== null && (
          <p className="summary-line">
            <span>
              <strong>Place:</strong> {place.label}
            </span>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                goStep('place');
              }}
            >
              Change place
            </button>
          </p>
        )}

        <StatusBanner bundle={bundle} offline={offline} nowMs={nowMs} />

        {step === 'household' && (
          <section aria-labelledby="household-h" className="card">
            <h2 id="household-h" ref={householdHeadingRef} tabIndex={-1} className="card__title">
              Your household
            </h2>
            <p className="muted">Answer a few questions. It takes about a minute.</p>
            <HouseholdForm
              value={household}
              onChange={setHousehold}
              onSubmit={submitHousehold}
              summaryRef={summaryRef}
            />
          </section>
        )}

        {step === 'plan' &&
          bundle !== null &&
          summary !== null &&
          plan !== null &&
          explanation !== null && (
            <div className="plan" aria-busy={loading}>
              <h2 id="plan-h" ref={planHeadingRef} tabIndex={-1} className="plan__title">
                Your plan for {memberLabel(household, focusIdSafe)}
              </h2>
              <p className="summary-line">
                <span>Based on your household answers.</span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    goStep('household');
                  }}
                >
                  Edit household
                </button>
              </p>
              <AirCard bundle={bundle} summary={summary} />
              <BudgetSummary
                plan={plan}
                household={household}
                focusId={focusIdSafe}
                onFocus={(id) => {
                  setFocusId(id);
                  saveProfile({ household, focusId: id });
                  announce(`Plan updated for ${memberLabel(household, id)}`);
                }}
                top={topQuantified}
              />
              {plan.safetyCards.includes('stop_source_first') && <SafetyCard />}
              <ExplanationCard
                explanation={explanation}
                meta={meta}
                loading={explainLoading}
                render={render}
              />
              <section aria-labelledby="actions-h" className="actions">
                <h2 id="actions-h" className="section-title">
                  What to do, ranked
                </h2>
                {ranked.map((a) => {
                  const e = explanation.actions.find((x) => x.action_id === a.id);
                  return (
                    <ActionCard
                      key={a.id}
                      action={a}
                      plan={plan}
                      why={e === undefined ? undefined : render(e.why)}
                      howSure={e?.how_sure}
                      onMath={openMath}
                    />
                  );
                })}
                <p className="small muted">
                  Percentages are per action and overlap; they do not add up. Estimates from a
                  simple model. Not medical advice.
                </p>
              </section>
              {plan.commuteCo2 !== null && (
                <CommuteCo2Card card={plan.commuteCo2} action={co2Action} onMath={openMath} />
              )}
              {tradeoffs.length > 0 && (
                <section aria-labelledby="trade-h" className="actions">
                  <h2 id="trade-h" className="section-title">
                    Trade-offs and low-evidence options
                  </h2>
                  {tradeoffs.map((a) => {
                    const e = explanation.actions.find((x) => x.action_id === a.id);
                    return (
                      <ActionCard
                        key={a.id}
                        action={a}
                        plan={plan}
                        why={e === undefined ? undefined : render(e.why)}
                        howSure={e?.how_sure}
                        onMath={openMath}
                      />
                    );
                  })}
                </section>
              )}
              {focus !== undefined && (
                <HealthCard
                  band={band}
                  member={focus}
                  household={household}
                  label={memberLabel(household, focusIdSafe)}
                />
              )}
              <TipsAndMyths plan={plan} />
            </div>
          )}
        {step === 'plan' && (bundle === null || summary === null || plan === null) && (
          <section className="card" aria-labelledby="noplan-h">
            <h2 id="noplan-h" className="card__title">
              {loading ? 'Loading your plan...' : 'We need air data first'}
            </h2>
            <p>
              {loading ? 'Fetching today’s air quality.' : 'Choose a place to see today’s air.'}
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                goStep('place');
              }}
            >
              Choose a place
            </Button>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>
          Air quality: modelled data from{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
            Open-Meteo.com
          </a>{' '}
          (CC BY 4.0), based on Copernicus Atmosphere Monitoring Service (CAMS) ENSEMBLE, about 45
          km resolution; not station readings. Weather: Open-Meteo.com. Place search: Open-Meteo /
          GeoNames. Place name for your device location: BigDataCloud. CPCB AQI is computed here
          from CPCB breakpoints and is not an official CPCB reading. Non-commercial educational
          demo.
        </p>
        <p>Estimates from a simple model with wide ranges. Not medical advice.</p>
        <p>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setAboutOpen(true);
            }}
          >
            About and methods
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setSettingsOpen(true);
            }}
          >
            Settings
          </button>
        </p>
      </footer>

      <Suspense fallback={null}>
        {math !== null && (
          <MathPanel
            view={math}
            onClose={() => {
              setMath(null);
            }}
          />
        )}
        {aboutOpen && (
          <AboutDialog
            open={aboutOpen}
            onClose={() => {
              setAboutOpen(false);
            }}
          />
        )}
        {settingsOpen && (
          <SettingsDialog
            open={settingsOpen}
            onClose={() => {
              setSettingsOpen(false);
            }}
            onCleared={() => {
              setHousehold(DEFAULT_HOUSEHOLD);
              setFocusId('m1');
              setProfileSaved(false);
              setBundle(null);
              setPlace(null);
              goStep('place');
              announce('Saved data cleared');
            }}
          />
        )}
      </Suspense>
    </div>
  );
}
