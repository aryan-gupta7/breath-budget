import { describe, expect, it } from 'vitest';
import { BAND_IDS, type BandId } from '../aqi/bands.js';
import { E0, E4, home, member, commuter } from '../../tests/fixtures/profiles.js';
import {
  CAQM_URL,
  HEALTH_RULES,
  MYTH_TEXT,
  TIP_TEXT,
  adviceFor,
  maskAdvice,
  showCaqmLine,
  vulnerable,
} from './rules.js';

describe('band x group advice table (MoHFW)', () => {
  const adult = member({ ageGroup: 'adult' });
  const child = member({ ageGroup: 'child5to11' });
  it.each(BAND_IDS)('has distinct non-empty text for %s', (band: BandId) => {
    expect(adviceFor(band, adult, E0).level.length).toBeGreaterThan(5);
    expect(adviceFor(band, child, E0).level.length).toBeGreaterThan(5);
  });
  it('very poor: general avoids outdoor activity, vulnerable stays indoors', () => {
    expect(adviceFor('very_poor', adult, E0).level).toContain('morning and late evening');
    expect(adviceFor('very_poor', child, E0).level).toBe(
      'Remain indoors and keep activity levels low.',
    );
    expect(adviceFor('severe', adult, E0).level).toBe('Avoid outdoor physical activities.');
    expect(adviceFor('good', adult, E0).level).toBe('No special precautions.');
  });
  it('handles an unknown band without throwing', () => {
    expect(adviceFor('unknown', adult, E0).rules).toEqual([]);
  });
});

describe('vulnerable groups', () => {
  it('children, teens, the elderly and listed conditions are vulnerable; plain adults are not', () => {
    expect(vulnerable(member({ ageGroup: 'adult' }))).toBe(false);
    for (const g of ['under5', 'child5to11', 'teen12to17', 'elderly'] as const)
      expect(vulnerable(member({ ageGroup: g }))).toBe(true);
    for (const c of ['asthma_copd', 'heart_disease', 'pregnant'] as const)
      expect(vulnerable(member({ ageGroup: 'adult', conditions: [c] }))).toBe(true);
  });
});

describe('rules appear at or above their minimum band and not below', () => {
  const m = member({ ageGroup: 'adult', conditions: ['pregnant', 'asthma_copd'] });
  it('every rule is hidden below minBand and shown at it when it applies', () => {
    const h = home({ indoorBurning: ['incense'], windowHabit: 'closed' });
    const order = [...BAND_IDS];
    for (const rule of HEALTH_RULES) {
      const idx = order.indexOf(rule.minBand);
      if (idx > 0) {
        const below = order[idx - 1]!;
        expect(adviceFor(below, m, h).rules.map((r) => r.id)).not.toContain(rule.id);
      }
      if (rule.appliesTo(m, h))
        expect(adviceFor(rule.minBand, m, h).rules.map((r) => r.id)).toContain(rule.id);
    }
  });
  it('R-SOURCE-FIRST for burning or biomass without exhaust only', () => {
    const ids = (h: Parameters<typeof adviceFor>[2]) =>
      adviceFor('moderate', member(), h).rules.map((r) => r.id);
    expect(ids(E0)).not.toContain('R-SOURCE-FIRST');
    expect(ids(home({ indoorBurning: ['smoking'] }))).toContain('R-SOURCE-FIRST');
    expect(ids(E4)).toContain('R-SOURCE-FIRST');
    expect(ids({ ...E4, kitchenExhaust: 'chimney' })).not.toContain('R-SOURCE-FIRST');
  });
  it('R-COOK applies to cooking households and not to induction', () => {
    expect(adviceFor('moderate', member(), E0).rules.map((r) => r.id)).toContain('R-COOK');
    expect(
      adviceFor('moderate', member(), home({ cookingFuel: 'induction' })).rules.map((r) => r.id),
    ).not.toContain('R-COOK');
  });
  it('R-WIN is the static MoHFW 12:00-16:00 line', () => {
    const w = adviceFor('poor', member(), E0).rules.find((r) => r.id === 'R-WIN')!;
    expect(w.text).toContain('12:00 and 16:00');
  });
});

describe('mask advice', () => {
  it('never offers an N95 to under-12s', () => {
    for (const g of ['under5', 'child5to11'] as const) {
      for (const band of BAND_IDS) {
        const a = maskAdvice(member({ ageGroup: g }), band);
        expect(a.eligible).toBe(false);
        expect(a.text).toContain('Adult N95s fit young children poorly');
      }
    }
  });
  it('offers it to adults at Poor or worse, with a doctor note for conditions', () => {
    const adult = commuter('two_wheeler');
    expect(maskAdvice(adult, 'moderate').eligible).toBe(false);
    expect(maskAdvice(adult, 'poor').eligible).toBe(true);
    const ill = { ...adult, conditions: ['asthma_copd' as const] };
    expect(maskAdvice(ill, 'severe').extra.join(' ')).toContain('Ask your doctor first');
    expect(maskAdvice(adult, 'severe').text).toContain('Paper masks');
  });
});

describe('static lines and copy', () => {
  it('shows the CAQM line only for Delhi-NCR', () => {
    expect(showCaqmLine(home({ region: 'delhi_ncr' }))).toBe(true);
    expect(showCaqmLine(home({ region: 'other' }))).toBe(false);
    expect(CAQM_URL).toBe('https://caqm.nic.in/');
  });
  it('tips and myths never carry a digit-bearing claim of benefit', () => {
    for (const t of Object.values(TIP_TEXT))
      expect(t).not.toMatch(/will (cure|prevent)|guarantee|\bsafe\b/i);
    for (const m of Object.values(MYTH_TEXT))
      expect(['Low evidence', 'Not recommended']).toContain(m.badge);
  });
});
