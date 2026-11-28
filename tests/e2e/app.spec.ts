import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { cspViolations, setup } from './helpers.js';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function searchDelhi(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByLabel('Or search for a city').fill('Delhi');
  await page.getByRole('button', { name: 'Delhi, Delhi, IN' }).click();
  await expect(page.getByRole('heading', { name: 'Your household' })).toBeVisible();
}

async function examplePlan(page: Page): Promise<void> {
  await searchDelhi(page);
  await page.getByRole('button', { name: /Use the example household/ }).click();
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await expect(page.getByRole('heading', { name: /Your plan for/ })).toBeVisible();
}

test('1. happy path: search, household, ranked plan, commute card, safety card, math, no CSP violations', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text());
  });
  await setup(page);
  await examplePlan(page);

  // AQI chip text and the modelled note
  await expect(page.getByText('Very Poor').first()).toBeVisible();
  await expect(page.getByTestId('aqi-value')).toHaveText('400');
  await expect(page.getByText(/Modelled, about 45 km grid/)).toBeVisible();

  // toddler: purifier rank 1 with the range, outdoor time in words only
  const purifier = page.locator('[data-action="purifier_bedroom"]');
  await expect(purifier.getByTestId('fig-purifier_bedroom')).toContainText('about 12%');
  await expect(purifier.getByTestId('fig-purifier_bedroom')).toContainText('7.0-18%');
  await expect(purifier.getByLabel('Rank 1')).toBeVisible();
  const outdoor = page.locator('[data-action="limit_outdoor_time"]');
  await expect(outdoor.getByTestId('fig-limit_outdoor_time')).toContainText('a small effect');
  await expect(outdoor.getByTestId('fig-limit_outdoor_time')).not.toContainText('%');
  await expect(page.getByTestId('after-value')).toContainText('about 1,410 ug');
  await expect(page.getByTestId('baseline')).toHaveText('about 1,600 ug');

  // Show the math: ideal-model figure is separate, constants are tagged
  await purifier.getByRole('button', { name: /Show the math/ }).click();
  const dialog = page.getByRole('dialog', { name: /The math/ });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('about 85 %');
  await expect(dialog).toContainText('plausibility envelope');
  await expect(dialog.getByText('ASSUMPTION').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  // the parent as focus member: N95 range and the CO2-only commute card
  await page.getByLabel('Member 2 (adult)').check();
  await expect(
    page.locator('[data-action="n95_commute"]').getByTestId('fig-n95_commute'),
  ).toContainText('about 2.8%');
  const card = page.getByTestId('commute-card');
  await expect(card).toContainText("Your commute's emissions".replace("'", '’'));
  await expect(card).toContainText('Range includes zero: metro is not automatically lower');
  await expect(card).not.toContainText('%');
  await expect(card).toContainText('not a change in the PM2.5 you breathe');

  // chulha household: safety card, no percentage anywhere in the action cards
  await page.getByRole('button', { name: 'Edit household' }).click();
  await page.getByLabel('Cooking fuel').selectOption('biomass');
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await expect(page.getByTestId('safety-card')).toBeVisible();
  await expect(page.getByTestId('unquantified-note')).toBeVisible();
  for (const fig of await page.locator('[data-testid^="fig-"]').allTextContents())
    expect(fig).not.toContain('%');

  expect(await cspViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('5. no key: rule-based badge and full plan; API down falls back to local templates silently', async ({
  page,
}) => {
  await setup(page);
  await page.route('**/api/explain', (r) =>
    r.fulfill({
      json: {
        source: 'rules',
        lang: 'en',
        requestId: 'abc',
        fallbackReason: 'no_key',
        replacedFields: [],
        allowedActionIds: ['purifier_bedroom'],
        explanation: {
          headline: 'Air today is {band}. Here is what would help your household most.',
          household_note:
            'On a day like this, the person you selected is estimated to inhale {baseline_ug} of PM2.5.',
          actions: [
            {
              action_id: 'purifier_bedroom',
              why: 'A purifier helps: {pct:purifier_bedroom}.',
              how_sure: 'Moderate confidence: based on field studies and a simple room model.',
            },
          ],
          caveat: 'These are model-based estimates, not medical advice.',
        },
      },
    }),
  );
  await examplePlan(page);
  await expect(page.getByTestId('ai-badge')).toContainText(
    'Rule-based explanation (no AI key configured)',
  );
  await expect(page.locator('[data-action="purifier_bedroom"]')).toBeVisible();
  await expect(page.getByTestId('fig-purifier_bedroom')).toContainText('about 12%');

  // network failure: still a complete plan, no error dialog
  await page.route('**/api/explain', (r) => r.abort());
  await page.getByRole('button', { name: 'Edit household' }).click();
  await page.getByLabel('Cooking time').fill('45');
  await page.getByRole('button', { name: 'Show my plan' }).click();
  await expect(page.getByTestId('ai-badge')).toContainText('Rule-based explanation');
  await expect(page.locator('[data-action="purifier_bedroom"]')).toBeVisible();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
});

test('7. keyboard: the skip link is the first stop and moves focus to the main content', async ({
  page,
}) => {
  await setup(page);
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  // the focus ring is drawn (not removed) on keyboard focus
  await page.keyboard.press('Tab');
  const width = await page.evaluate(() => getComputedStyle(document.activeElement ?? document.body).outlineWidth);
  expect(parseFloat(width)).toBeGreaterThanOrEqual(2);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`8. axe: form, plan and dialog open have no violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await setup(page);
    await searchDelhi(page);
    await page.getByRole('button', { name: /Use the example household/ }).click();
    const run = async (state: string): Promise<void> => {
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(
        results.violations.map(
          (v) => `${state}: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
        ),
      ).toEqual([]);
    };
    await run('form');
    await page.getByRole('button', { name: 'Show my plan' }).click();
    await expect(page.getByRole('heading', { name: /Your plan for/ })).toBeVisible();
    await run('plan');
    await page
      .locator('[data-action="purifier_bedroom"]')
      .getByRole('button', { name: /Show the math/ })
      .click();
    await expect(page.getByRole('dialog', { name: /The math/ })).toBeVisible();
    await run('dialog');
  });
}
