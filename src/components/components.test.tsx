import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { BAND_IDS, BANDS } from '../../shared/aqi/bands.js';
import { buildPlan, findAction } from '../../shared/engine/plan.js';
import { E0, E2, E2c, E4, E1sHeating, commuter, home } from '../../tests/fixtures/profiles.js';
import { ActionCard } from './ActionCard.js';
import { AqiChip } from './AqiChip.js';
import { CommuteCo2Card } from './CommuteCo2Card.js';
import { ExplanationCard } from './ExplanationCard.js';
import { LiveRegionProvider, useAnnounce } from './LiveRegion.js';
import { StatusBanner } from './StatusBanner.js';
import { HouseholdForm } from './HouseholdForm.js';
import { LocationPicker } from './LocationPicker.js';
import { DEFAULT_HOUSEHOLD } from '../state/defaults.js';
import type { AirBundle } from '../../shared/data/air.js';
import type { HouseholdT } from '../../shared/schemas/profile.js';
import * as geocode from '../data/geocode.js';
import * as geolocate from '../data/geolocate.js';

afterEach(cleanup);

describe('AqiChip', () => {
  it('renders the text label for all six bands and hides the glyph from assistive tech', async () => {
    for (const id of BAND_IDS) {
      const { container, unmount } = render(<AqiChip band={id} />);
      expect(screen.getByText(BANDS[id].label)).toBeInTheDocument();
      expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      expect(await axe(container)).toHaveNoViolations();
      unmount();
    }
  });
});

const bundle = (over: Partial<AirBundle>): AirBundle => ({
  source: 'live',
  fetchedAtMs: Date.UTC(2026, 10, 28, 2, 30),
  place: {
    label: 'Delhi',
    lat: 28.6,
    lon: 77.2,
    tz: 'Asia/Kolkata',
    utcOffsetSeconds: 19800,
    labelSource: 'search',
  },
  hourly: { time: [], pm2_5: [], pm10: [], usAqi: [] },
  ...over,
});

describe('StatusBanner', () => {
  const now = Date.UTC(2026, 10, 28, 4, 30);
  it('is a status region with stale, sample, demo and offline copy', () => {
    const { rerender } = render(
      <StatusBanner bundle={bundle({ source: 'cache' })} offline={false} nowMs={now} />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(/Showing data saved at 08:00 \(2 h ago\)/);
    rerender(
      <StatusBanner
        bundle={bundle({ source: 'sample', sampleCity: 'Delhi', nearestSample: true })}
        offline={false}
        nowMs={now}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      /SAMPLE DATA: illustrative numbers for Delhi.*nearest sample city, not your location/,
    );
    rerender(<StatusBanner bundle={bundle({ source: 'demo' })} offline={false} nowMs={now} />);
    expect(screen.getByRole('status')).toHaveTextContent(
      /DEMO PRESET: fixed illustrative Delhi values \(250 ug\/m3/,
    );
    rerender(<StatusBanner bundle={bundle({})} offline nowMs={now} />);
    expect(screen.getByRole('status')).toHaveTextContent('You are offline');
  });
});

describe('ActionCard', () => {
  const plan0 = buildPlan(E0, 250, 'm1');
  it('shows the range and verdict text, and opens Show the math', async () => {
    const onMath = vi.fn();
    const a = findAction(plan0, 'purifier_bedroom')!;
    const { container } = render(
      <ActionCard action={a} plan={plan0} why="Because." howSure="Moderate." onMath={onMath} />,
    );
    expect(screen.getByTestId('fig-purifier_bedroom')).toHaveTextContent(
      "about 12% of the day's inhaled PM2.5 (range 7.0-18%)",
    );
    expect(screen.getByText('Expected to help')).toBeInTheDocument();
    expect(screen.getByText(/more \(electricity\)/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Show the math/ }));
    expect(onMath).toHaveBeenCalledWith(a);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('the qualitative variant never prints a percentage', () => {
    const a = findAction(plan0, 'limit_outdoor_time')!;
    render(
      <ActionCard action={a} plan={plan0} why={undefined} howSure={undefined} onMath={vi.fn()} />,
    );
    expect(screen.getByTestId('fig-limit_outdoor_time')).toHaveTextContent('a small effect');
    expect(screen.getByTestId('fig-limit_outdoor_time').textContent).not.toMatch(/%/);
  });
  it('an unquantified plan says it cannot be quantified; a trade-off says it may increase exposure', () => {
    const p = buildPlan(E4, 250, 'm1');
    const a = p.actions[0]!;
    render(<ActionCard action={a} plan={p} why={undefined} howSure={undefined} onMath={vi.fn()} />);
    expect(screen.getByTestId(`fig-${a.id}`)).toHaveTextContent(
      'cannot put a number on for your home',
    );
    cleanup();
    const ph = buildPlan(E1sHeating, 250, 'm1');
    const t = findAction(ph, 'close_windows_smog_hours')!;
    render(
      <ActionCard action={t} plan={ph} why={undefined} howSure={undefined} onMath={vi.fn()} />,
    );
    expect(screen.getByText('May increase exposure')).toBeInTheDocument();
    expect(screen.getByTestId('fig-close_windows_smog_hours')).toHaveTextContent(
      'May increase your exposure',
    );
    expect(screen.getByText(/carbon monoxide/)).toBeInTheDocument();
  });
});

describe('CommuteCo2Card', () => {
  it('E2: a captioned table, zero-crossing wording and no dose language', async () => {
    const p = buildPlan(E2, 250, 'm1');
    const { container } = render(
      <CommuteCo2Card
        card={p.commuteCo2!}
        action={findAction(p, 'commute_co2_card')}
        onMath={vi.fn()}
      />,
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(container.querySelector('caption')).not.toBeNull();
    const metro = screen.getByRole('row', { name: /By metro/ });
    expect(metro).toHaveTextContent(
      'Range includes zero: metro is not automatically lower than a two-wheeler',
    );
    const text = container.textContent ?? '';
    expect(text).not.toMatch(/%|\bug\b/);
    expect(text).not.toMatch(/(lower|lowers|reduce|reduces) (your|the) (exposure|PM2\.5)/i);
    expect(text).toContain('not a change in the PM2.5 you breathe');
    expect(within(container).queryByText(/Active travel/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('E2c: car rows are all above zero and carpool appears; the walk note only for short trips', () => {
    const p = buildPlan(E2c, 250, 'm1');
    const { container } = render(
      <CommuteCo2Card card={p.commuteCo2!} action={undefined} onMath={vi.fn()} />,
    );
    expect(container.textContent).not.toContain('Range includes zero');
    expect(screen.getByRole('row', { name: /Carpool of three/ })).toBeInTheDocument();
    cleanup();
    const short = buildPlan(home({ members: [commuter('two_wheeler', 3)] }), 250, 'm1');
    render(<CommuteCo2Card card={short.commuteCo2!} action={undefined} onMath={vi.fn()} />);
    expect(screen.getByText(/Active travel raises your inhaled dose/)).toBeInTheDocument();
  });
});

describe('ExplanationCard', () => {
  it('renders hostile text as literal text, never as HTML', () => {
    const evil = '<img src=x onerror=alert(1)>';
    const { container } = render(
      <ExplanationCard
        explanation={{ headline: evil, household_note: evil, actions: [], caveat: evil }}
        meta={{ kind: 'llm' }}
        loading={false}
        render={(t) => t}
      />,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain(evil);
  });
  it('labels the source and is busy while loading', () => {
    const ex = {
      headline: 'Headline text here',
      household_note: 'Note text',
      actions: [],
      caveat: 'Caveat text here',
    };
    const { rerender } = render(
      <ExplanationCard
        explanation={ex}
        meta={{ kind: 'rules', reason: 'no_key' }}
        loading
        render={(t) => t}
      />,
    );
    expect(screen.getByTestId('ai-badge')).toHaveTextContent(
      'Rule-based explanation (no AI key configured)',
    );
    expect(screen.getByText('Writing explanation...')).toBeInTheDocument();
    rerender(
      <ExplanationCard
        explanation={ex}
        meta={{ kind: 'mixed' }}
        loading={false}
        render={(t) => t}
      />,
    );
    expect(screen.getByTestId('ai-badge')).toHaveTextContent(
      'Partly AI-written, partly rule-based',
    );
  });
});

describe('LiveRegionProvider', () => {
  it('announces messages in the polite region', async () => {
    const Probe = () => {
      const { announce } = useAnnounce();
      return (
        <button
          onClick={() => {
            announce('Dark theme on');
          }}
        >
          go
        </button>
      );
    };
    render(
      <LiveRegionProvider>
        <Probe />
      </LiveRegionProvider>,
    );
    await userEvent.click(screen.getByText('go'));
    expect(screen.getByTestId('live-polite')).toHaveTextContent('Dark theme on');
  });
});

describe('HouseholdForm', () => {
  const Harness = ({
    initial = DEFAULT_HOUSEHOLD,
    onSubmit = vi.fn(),
  }: {
    initial?: HouseholdT;
    onSubmit?: () => void;
  }) => {
    const [h, setH] = (require_react).useState(initial);
    const ref = (require_react).useRef<HTMLDivElement>(null);
    return <HouseholdForm value={h} onChange={setH} onSubmit={onSubmit} summaryRef={ref} />;
  };
  it('labels fields, flags an invalid area with aria-invalid and a message, and focuses the error summary', async () => {
    const onSubmit = vi.fn();
    const { container } = render(<Harness onSubmit={onSubmit} />);
    const area = screen.getByLabelText(/Home floor area/);
    await userEvent.clear(area);
    await userEvent.type(area, '5');
    await userEvent.click(screen.getByRole('button', { name: 'Show my plan' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(area).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByText('Enter a value between 10 and 300 m2.').length).toBeGreaterThan(0);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(screen.getByRole('alert')).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('submits a valid household', async () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Show my plan' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  it('adds and removes a second member and caps at two', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Add a second member' }));
    expect(screen.getByRole('group', { name: 'Member 2' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add a second member' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Remove member 2' }));
    expect(screen.queryByRole('group', { name: 'Member 2' })).toBeNull();
  });
  it('shows commute fields only for members who are away, and occupancy only for cars', async () => {
    render(<Harness />);
    expect(screen.queryByLabelText(/Distance one way/)).toBeNull();
    await userEvent.click(screen.getByLabelText(/Away from home/));
    await userEvent.selectOptions(screen.getByLabelText('How do they travel'), 'car_ac');
    expect(screen.getByLabelText(/Distance one way/)).toBeInTheDocument();
    expect(screen.getByLabelText(/People in the car/)).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('How do they travel'), 'metro');
    expect(screen.queryByLabelText(/People in the car/)).toBeNull();
  });
});

import * as require_react from 'react';

describe('LocationPicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  const mount = () => {
    const onPlace = vi.fn();
    const utils = render(
      <LiveRegionProvider>
        <LocationPicker onPlace={onPlace} onSample={vi.fn()} onDemo={vi.fn()} busy={false} />
      </LiveRegionProvider>,
    );
    return { onPlace, ...utils };
  };

  it('makes no request for one character and one request after 300 ms for two', async () => {
    const spy = vi.spyOn(geocode, 'searchPlaces').mockResolvedValue({
      kind: 'ok',
      results: [{ id: 1, label: 'Delhi, Delhi, IN', lat: 28.65, lon: 77.23, tz: 'Asia/Kolkata' }],
    });
    mount();
    const input = screen.getByLabelText('Or search for a city');
    fireEvent.change(input, { target: { value: 'D' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(spy).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'De' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(spy).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(150);
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: 'Delhi, Delhi, IN' })).toBeInTheDocument();
    expect(screen.getByTestId('search-status')).toHaveTextContent('1 place found');
  });

  it('shows the empty-result message with the query as text and clears with Escape', async () => {
    vi.spyOn(geocode, 'searchPlaces').mockResolvedValue({ kind: 'ok', results: [] });
    mount();
    const input = screen.getByLabelText('Or search for a city');
    fireEvent.change(input, { target: { value: '<b>x</b>' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });
    expect(screen.getByTestId('search-status')).toHaveTextContent(
      'No places found for "<b>x</b>". Check the spelling or try "Search worldwide".',
    );
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.getByTestId('search-status')).toHaveTextContent('');
  });

  it('a search failure offers the sample cities', async () => {
    vi.spyOn(geocode, 'searchPlaces').mockResolvedValue({ kind: 'error' });
    mount();
    fireEvent.change(screen.getByLabelText('Or search for a city'), { target: { value: 'Pune' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });
    expect(screen.getByTestId('search-status')).toHaveTextContent(
      'Search is unavailable. Choose a sample city below.',
    );
    expect(screen.getByRole('button', { name: 'Lucknow' })).toBeInTheDocument();
  });

  it('selects a result and passes a place', async () => {
    vi.spyOn(geocode, 'searchPlaces').mockResolvedValue({
      kind: 'ok',
      results: [{ id: 1, label: 'Delhi, Delhi, IN', lat: 28.65, lon: 77.23, tz: 'Asia/Kolkata' }],
    });
    const { onPlace } = mount();
    fireEvent.change(screen.getByLabelText('Or search for a city'), { target: { value: 'Delhi' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Delhi, Delhi, IN' }));
    expect(onPlace).toHaveBeenCalledWith(
      expect.objectContaining({ label: 'Delhi, Delhi, IN', lat: 28.65, labelSource: 'search' }),
    );
  });

  it('denied geolocation shows a message and moves focus to the search input; granted passes the place', async () => {
    const locate = vi.spyOn(geolocate, 'locateDevice').mockResolvedValueOnce({ state: 'denied' });
    const { onPlace } = mount();
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(
      screen.getAllByText('Location not shared. Search for your city instead.').length,
    ).toBeGreaterThan(0);
    expect(screen.getByLabelText('Or search for a city')).toHaveFocus();
    expect(onPlace).not.toHaveBeenCalled();
    locate.mockResolvedValueOnce({
      state: 'granted',
      place: {
        label: 'New Delhi',
        lat: 28.61,
        lon: 77.21,
        tz: 'UTC',
        utcOffsetSeconds: 0,
        labelSource: 'device-reverse',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(onPlace).toHaveBeenCalledWith(expect.objectContaining({ label: 'New Delhi' }));
  });
});
