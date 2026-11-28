import type { Page } from '@playwright/test';

/** Mocked Open-Meteo and API responses so tests never touch the network. */
const day = (d: string): string[] =>
  Array.from({ length: 24 }, (_, h) => `2026-11-${d}T${String(h).padStart(2, '0')}:00`);
const times = [...day('27'), ...day('28'), ...day('29')];

export const airBody = {
  latitude: 28.6,
  longitude: 77.2,
  utc_offset_seconds: 19800,
  timezone: 'Asia/Kolkata',
  current: { time: '2026-11-28T10:00', pm2_5: 250, pm10: 260, us_aqi: 238 },
  hourly: {
    time: times,
    pm2_5: times.map(() => 250),
    pm10: times.map(() => 260),
    us_aqi: times.map(() => 238),
  },
};

export const geoBody = {
  results: [
    {
      id: 1273294,
      name: 'Delhi',
      latitude: 28.65195,
      longitude: 77.23149,
      country_code: 'IN',
      timezone: 'Asia/Kolkata',
      admin1: 'Delhi',
      country: 'India',
    },
  ],
};

export async function setup(
  page: Page,
): Promise<{ explainCalls: () => number; csp: () => string[] }> {
  await page.clock.setFixedTime(new Date('2026-11-28T04:30:00Z')); // 10:00 IST
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      (window as unknown as { __csp: string[] }).__csp.push(
        `${e.violatedDirective} ${e.blockedURI}`,
      );
    });
  });
  await page.route('https://geocoding-api.open-meteo.com/**', (r) => r.fulfill({ json: geoBody }));
  await page.route('https://air-quality-api.open-meteo.com/**', (r) =>
    r.fulfill({ json: airBody }),
  );
  await page.route('https://api.bigdatacloud.net/**', (r) =>
    r.fulfill({ json: { city: 'New Delhi', principalSubdivision: 'Delhi' } }),
  );
  let calls = 0;
  await page.route('**/api/explain', async (route) => {
    calls += 1;
    await route.fulfill({ status: 404, body: 'not found' });
  });
  return { explainCalls: () => calls, csp: () => [] };
}

export const cspViolations = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
