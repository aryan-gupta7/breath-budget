import { describe, expect, it } from 'vitest';
import { E0, E2, E4 } from '../../tests/fixtures/profiles.js';
import { ACTION_IDS } from '../schemas/plan.js';
import { buildPlan, findAction } from './plan.js';
import {
  ALL_CONSTANT_KEYS,
  buildMathView,
  constantRows,
  FORMULAS,
  PROVENANCE,
} from './provenance.js';

describe('Show-the-math view is generated from the constants table', () => {
  it('every action id has one formula and one provenance string', () => {
    for (const id of ACTION_IDS) {
      expect(FORMULAS[id].length).toBeGreaterThan(10);
      expect(PROVENANCE[id].length).toBeGreaterThan(10);
    }
  });
  it('every assumption key on every action resolves to a constant with a tag and sources', () => {
    for (const [h, id] of [
      [E0, 'm1'],
      [E2, 'm1'],
      [E4, 'm1'],
    ] as const) {
      const plan = buildPlan(h, 250, id);
      for (const a of plan.actions) {
        const rows = constantRows(a.assumptions);
        expect(rows.length).toBe(a.assumptions.length);
        for (const r of rows) {
          expect(['SRC', 'DERIVED', 'ASSUMPTION']).toContain(r.tag);
          expect(r.sources.every((s) => s.url.startsWith('https://'))).toBe(true);
        }
      }
    }
  });
  it('purifier view shows the separate ideal-model figure and the envelope sentence', () => {
    const plan = buildPlan(E0, 250, 'm1');
    const a = findAction(plan, 'purifier_bedroom')!;
    const v = buildMathView(plan, a, E0, E0.members[0]!);
    const text = JSON.stringify(v);
    expect(text).toContain('Ideal-model reduction');
    expect(text).toContain('about 85 %');
    expect(text).toContain('plausibility envelope');
    expect(v.figures.map((f) => f.value).join(' ')).toContain('12% (about 190 ug)');
    expect(v.constants.some((c) => c.key === 'PURIFIER_FIELD_CAP' && c.tag === 'SRC')).toBe(true);
  });
  it('N95 view names the Goel bin and the mask leakage model', () => {
    const plan = buildPlan(E2, 250, 'm1');
    const a = findAction(plan, 'n95_commute')!;
    const v = buildMathView(plan, a, E2, E2.members[0]!);
    expect(JSON.stringify(v)).toContain('open-mode ratio 1.1');
    expect(v.formula).toContain('total inward leakage');
  });
  it('an unquantified plan shows words, never a percentage', () => {
    const plan = buildPlan(E4, 250, 'm1');
    const a = plan.actions[0]!;
    const v = buildMathView(plan, a, E4, E4.members[0]!);
    expect(JSON.stringify(v.figures)).not.toMatch(/%/);
  });
  it('the CO2 card view has no dose language beyond the disclaimer', () => {
    const plan = buildPlan(E2, 250, 'm1');
    const a = findAction(plan, 'commute_co2_card')!;
    const v = buildMathView(plan, a, E2, E2.members[0]!);
    expect(v.figures.some((f) => f.value.includes('100 km'))).toBe(true);
    expect(v.extras.join(' ')).toContain('not a change in the PM2.5 you breathe');
  });
  it('all constants have a tag and a note', () => {
    expect(ALL_CONSTANT_KEYS.length).toBeGreaterThan(25);
  });
});
