import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { App } from './App.js';
import { LiveRegionProvider } from './components/LiveRegion.js';

const mount = () =>
  render(
    <LiveRegionProvider>
      <App />
    </LiveRegionProvider>,
  );

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  // the API is absent: the app must still be complete (rule-based explanation)
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response('not found', { status: 404 }))),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('App flow (jsdom)', () => {
  it('demo preset leads to the plan; focus member switch, math dialog, about and theme toggle work', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    expect(
      screen.getByRole('heading', { name: /Which choices cut the most smog/ }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Demo preset/ }));

    expect(
      await screen.findByRole('heading', { name: /Your plan for Member 1/ }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('aqi-value')).toHaveTextContent('400');
    expect(screen.getByText(/DEMO PRESET: fixed illustrative Delhi values/)).toBeInTheDocument();
    expect(screen.getByTestId('baseline')).toHaveTextContent('about 1,600 ug');
    expect(screen.getByTestId('plan-basis')).toHaveTextContent('Plan basis');
    expect(await screen.findByTestId('ai-badge')).toHaveTextContent(/Rule-based explanation/);
    expect(screen.queryByTestId('commute-card')).toBeNull();

    // parent as focus member: N95 and the commute card
    await user.click(screen.getByLabelText(/Member 2/));
    expect(
      await screen.findByRole('heading', { name: /Your plan for Member 2/ }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('fig-n95_commute')).toHaveTextContent('about 2.8%');
    expect(screen.getByTestId('commute-card')).toBeInTheDocument();

    // Show the math (lazy dialog)
    await user.click(screen.getByRole('button', { name: /Show the math: Wear a fitted N95/ }));
    const dialog = await screen.findByRole('dialog', { name: /The math/ });
    expect(within(dialog).getByText(/open-mode ratio 1.1/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Close dialog' }));

    // about and theme
    await user.click(screen.getAllByRole('button', { name: 'About' })[0]!);
    expect(await screen.findByRole('dialog', { name: 'About and methods' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Close dialog' })[0]!);
    await user.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(document.documentElement.dataset['theme']).toBe('dark');
    await user.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('edit household, submit, clear my data returns to the start', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Delhi' }));
    expect(await screen.findByRole('heading', { name: 'Your household' })).toBeInTheDocument();
    expect(screen.getByText(/SAMPLE DATA: illustrative numbers for Delhi/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show my plan' }));
    expect(await screen.findByRole('heading', { name: /Your plan for/ })).toBeInTheDocument();
    expect(window.localStorage.getItem('bb:v1:profile')).not.toBeNull();
    await user.click(screen.getAllByRole('button', { name: 'Settings' })[0]!);
    await user.click(await screen.findByRole('button', { name: 'Clear my data' }));
    expect(
      await screen.findByRole('heading', { name: /Which choices cut the most smog/ }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('bb:v1:profile')).toBeNull();
  });
});
