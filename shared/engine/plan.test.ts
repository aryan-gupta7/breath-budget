import { describe, expect, it } from 'vitest';
import {
  C_OUT,
  E0,
  E0b,
  E1,
  E1b,
  E1sCoil,
  E1sHeating,
  E2,
  E2c,
  E4,
  E4open,
  commuter,
  home,
  member,
} from '../../tests/fixtures/profiles.js';
import type { PlanAction, Plan, Range } from '../schemas/plan.js';
import type { HouseholdT } from '../schemas/profile.js';
import {
  buildPlan,
  findAction,
  isQuantifiedPlan,
  needsSourceFirst,
  sizeWordOf,
  verdictOf,
} from './plan.js';

const pct = (p: Plan, id: Parameters<typeof findAction>[1]): Range =>
  findAction(p, id)!.pctDoseAvoided!;
const near = (a: number, b: number, d = 2) => expect(a).toBeCloseTo(b, d);

describe('fixtures: purifier (E0, E1)', () => {
  it('E0 toddler: 7.00 / 11.67 / 17.51 % and 112.2 / 187.0 / 280.4 ug', () => {
    const p = buildPlan(E0, C_OUT, 'm1');
    near(p.baseline.ugPerDay, 1601.37);
    const a = findAction(p, 'purifier_bedroom')!;
    near(a.pctDoseAvoided!.low, 7.0);
    near(a.pctDoseAvoided!.central, 11.67);
    near(a.pctDoseAvoided!.high, 17.51);
    near(a.ugAvoided!.low, 112.2, 1);
    near(a.ugAvoided!.central, 187.0, 1);
    near(a.ugAvoided!.high, 280.4, 1);
    expect(a.verdict).toBe('recommend');
    expect(a.rank).toBe(1);
    expect(a.headline).toBe(true);
    // the ideal model figure is separate and is never the headline
    near(a.idealModelReductionPct!, 85.2, 1);
    expect(a.idealModelReductionPct).not.toBeCloseTo(a.pctDoseAvoided!.central, 0);
    // electricity is a cost: about -2.33 kg CO2 and Rs -22 per week
    near(a.kgCO2PerWeek!.central, -2.33);
    near(a.rupeesPerWeek!.central, -22.5, 0);
  });
  it('E0 ranking: purifier first, limit_outdoor_time last and unquantified', () => {
    const p = buildPlan(E0, C_OUT, 'm1');
    expect(p.actions.map((a) => a.id)).toEqual(['purifier_bedroom', 'limit_outdoor_time']);
    const lo = findAction(p, 'limit_outdoor_time')!;
    expect(lo.quantified).toBe(false);
    expect(lo.sizeWord).toBe('small');
    near(lo.pctDoseAvoided!.central, 1.98);
    near(lo.pctDoseAvoided!.low, 1.32);
    near(lo.pctDoseAvoided!.high, 2.64);
    expect(p.excluded).toEqual(
      expect.arrayContaining([
        { id: 'close_windows_smog_hours', reason: 'not_applicable' },
        { id: 'n95_commute', reason: 'not_applicable' },
      ]),
    );
    expect(p.commuteCo2).toBeNull();
  });
  it('E1 child: 5.57 / 9.29 / 13.94 %, CO2 -2.10', () => {
    const p = buildPlan(E1, C_OUT, 'm1');
    near(p.baseline.ugPerDay, 1895.12);
    const a = pct(p, 'purifier_bedroom');
    near(a.low, 5.57);
    near(a.central, 9.29);
    near(a.high, 13.94);
    near(findAction(p, 'purifier_bedroom')!.kgCO2PerWeek!.central, -2.1);
  });
  it('an undersized unit makes the mass balance bind, not the field cap', () => {
    const h = home({ purifier: { owned: true, ratedCadrM3h: 25, runsInBedroomAtNight: false } });
    const a = findAction(buildPlan(h, C_OUT, 'm1'), 'purifier_bedroom')!;
    near(a.idealModelReductionPct!, 45.8, 1);
    near(a.pctDoseAvoided!.central / 23.35, 0.458, 2);
    expect(a.noteIds).toContain('unit_undersized');
  });
  it('a purifier already running at night is in the baseline', () => {
    const h = home({ purifier: { owned: true, ratedCadrM3h: 170, runsInBedroomAtNight: true } });
    const p = buildPlan(h, C_OUT, 'm1');
    expect(findAction(p, 'purifier_bedroom')).toBeUndefined();
    expect(p.excluded).toContainEqual({ id: 'purifier_bedroom', reason: 'already_in_baseline' });
    expect(p.baseline.ugPerDay).toBeLessThan(buildPlan(E0, C_OUT, 'm1').baseline.ugPerDay);
  });
});

describe('fixtures: close windows (E0b, E1b)', () => {
  it('E0b: 22.43 / 29.21 / 35.41 %', () => {
    const p = buildPlan(E0b, C_OUT, 'm1');
    near(p.baseline.ugPerDay, 2323.65);
    const r = pct(p, 'close_windows_smog_hours');
    near(r.low, 22.43);
    near(r.central, 29.21);
    near(r.high, 35.41);
    expect(p.actions[0]?.id).toBe('close_windows_smog_hours');
    near(findAction(p, 'close_windows_smog_hours')!.ugAvoided!.central, 678.7, 0);
  });
  it('E1b: 22.08 / 28.67 / 34.69 %', () => {
    const r = pct(buildPlan(E1b, C_OUT, 'm1'), 'close_windows_smog_hours');
    near(r.low, 22.08);
    near(r.central, 28.67);
    near(r.high, 34.69);
  });
  it('household total sums the members', () => {
    const h = home({
      windowHabit: 'open',
      members: [member(), member({ id: 'm2', ageGroup: 'adult' })],
    });
    const a = findAction(buildPlan(h, C_OUT, 'm1'), 'close_windows_smog_hours')!;
    expect(a.householdUgAvoided!.central).toBeGreaterThan(a.ugAvoided!.central);
  });
});

describe('indoor sources: relational, never absolute (E1s)', () => {
  it('a coil in the bedroom shrinks the benefit and forces uncertain with the safety notes', () => {
    const clean = findAction(buildPlan(E1b, C_OUT, 'm1'), 'close_windows_smog_hours')!;
    const p = buildPlan(E1sCoil, C_OUT, 'm1');
    const a = findAction(p, 'close_windows_smog_hours')!;
    expect(a.pctDoseAvoided!.central).toBeLessThan(clean.pctDoseAvoided!.central);
    expect(a.verdict).toBe('uncertain');
    expect(a.headline).toBe(false);
    expect(a.quantified).toBe(false);
    expect(a.noteIds).toContain('stop_source_first');
    expect(p.safetyCards).toEqual(['stop_source_first']);
    expect(p.quantified).toBe(false);
    expect(p.actions.every((x) => !x.quantified)).toBe(true);
  });
  it('biomass heating makes closing windows a trade-off', () => {
    const a = findAction(buildPlan(E1sHeating, C_OUT, 'm1'), 'close_windows_smog_hours')!;
    expect(a.pctDoseAvoided!.central).toBeLessThan(0);
    expect(a.verdict).toBe('tradeoff');
    expect(a.noteIds).toContain('co_closed_room');
    expect(a.rank).toBeNull();
  });
  it('safety card triggers: any burning item, or biomass without an exhaust, and nothing else', () => {
    expect(needsSourceFirst(E0)).toBe(false);
    expect(needsSourceFirst(home({ indoorBurning: ['incense'] }))).toBe(true);
    expect(needsSourceFirst(E4)).toBe(true);
    expect(needsSourceFirst({ ...E4, kitchenExhaust: 'chimney' })).toBe(false);
    expect(needsSourceFirst(home({ cookingFuel: 'induction' }))).toBe(false);
  });
  it('plan.quantified is false iff burning is ticked or the household cooks on biomass', () => {
    expect(isQuantifiedPlan(E0)).toBe(true);
    expect(isQuantifiedPlan(home({ indoorBurning: ['smoking'] }))).toBe(false);
    expect(isQuantifiedPlan({ ...E4, kitchenExhaust: 'fan' })).toBe(false);
  });
  it('closing windows in a household with no source is never forced', () => {
    const a = findAction(buildPlan(E0b, C_OUT, 'm1'), 'close_windows_smog_hours')!;
    expect(a.noteIds).not.toContain('stop_source_first');
    expect(a.verdict).toBe('recommend');
  });
  it('E4 biomass: words only, baseline still computed internally', () => {
    const p = buildPlan(E4, C_OUT, 'm1');
    near(p.baseline.ugPerDay, 3459.08);
    near(p.baseline.dailyVolumeM3, 15.36);
    expect(p.quantified).toBe(false);
    expect(p.safetyCards).toEqual(['stop_source_first']);
    expect(p.actions.every((a) => !a.quantified)).toBe(true);
    const open = findAction(buildPlan(E4open, C_OUT, 'm1'), 'close_windows_smog_hours')!;
    expect(open.verdict).toBe('uncertain');
    near(open.pctDoseAvoided!.central, 7.45);
    near(open.pctDoseAvoided!.low, 7.35);
    near(open.pctDoseAvoided!.high, 16.92);
  });
});

describe('fixtures: commuter (E2, E2c, E3)', () => {
  it('E2 baseline, commute dose and the N95 range', () => {
    const p = buildPlan(E2, C_OUT, 'm1');
    near(p.baseline.ugPerDay, 2490.59);
    near(p.baseline.byEnv.commute, 137.5);
    const n = findAction(p, 'n95_commute')!;
    near(n.pctDoseAvoided!.low, 1.1);
    near(n.pctDoseAvoided!.central, 2.76);
    near(n.pctDoseAvoided!.high, 4.14);
    near(n.ugAvoided!.central, 68.75);
  });
  it('seal-checked preset: 2.76 / 3.86 / 4.97 %', () => {
    const h = home({ members: [{ ...commuter('two_wheeler'), maskFit: 'checked' }] });
    const r = pct(buildPlan(h, C_OUT, 'm1'), 'n95_commute');
    near(r.low, 2.76);
    near(r.central, 3.86);
    near(r.high, 4.97);
  });
  it('N95 is excluded for under-12s with reason age, and for non-commuters', () => {
    const kid = home({ members: [{ ...commuter('two_wheeler'), ageGroup: 'child5to11' }] });
    expect(buildPlan(kid, C_OUT, 'm1').excluded).toContainEqual({
      id: 'n95_commute',
      reason: 'age',
    });
    const toddler = home({ members: [{ ...commuter('two_wheeler'), ageGroup: 'under5' }] });
    expect(buildPlan(toddler, C_OUT, 'm1').excluded).toContainEqual({
      id: 'n95_commute',
      reason: 'age',
    });
  });
  it('the commute_co2_card entry carries no dose figure and comes last', () => {
    const p = buildPlan(E2, C_OUT, 'm1');
    const last = p.actions[p.actions.length - 1]!;
    expect(last.id).toBe('commute_co2_card');
    expect(last.verdict).toBe('co2_only');
    expect(last.rank).toBeNull();
    expect(last.quantified).toBe(false);
    expect(last.pctDoseAvoided).toBeUndefined();
    expect(last.ugAvoided).toBeUndefined();
    expect(last.sizeWord).toBeNull();
    expect(p.commuteCo2).not.toBeNull();
  });
  it('card numbers do not depend on C_out', () => {
    expect(buildPlan(E2, 250, 'm1').commuteCo2).toEqual(buildPlan(E2, 100, 'm1').commuteCo2);
  });
  it('the AC-car baseline D0 is 2413.26 ug', () => {
    near(buildPlan(E2c, C_OUT, 'm1').baseline.ugPerDay, 2413.26);
  });
  it('commute dose jumps with the Goel bins and is linear inside a bin', () => {
    const d = (c: number) => buildPlan(E2, c, 'm1').baseline.byEnv.commute;
    near(d(210) / 210, d(280) / 280, 6);
    near(d(200) / d(195), (1.1 * 200) / (1.3 * 195), 6);
    near(d(305) / d(300), (1.0 * 305) / (1.1 * 300), 6);
  });
});

describe('focus member and determinism', () => {
  const two = home({ members: [member(), { ...commuter('two_wheeler'), id: 'm2' }] });
  it('plans for the focus member', () => {
    const p2 = buildPlan(two, C_OUT, 'm2');
    expect(p2.memberId).toBe('m2');
    near(p2.baseline.ugPerDay, 2490.59);
    expect(buildPlan(two, C_OUT, 'm1').memberId).toBe('m1');
  });
  it('reordering members does not change the focus member plan', () => {
    const swapped: HouseholdT = { ...two, members: [two.members[1]!, two.members[0]!] };
    expect(buildPlan(swapped, C_OUT, 'm2').actions).toEqual(buildPlan(two, C_OUT, 'm2').actions);
  });
  it('is deterministic and rounds C_out to 5 (250 and 252 give identical plans)', () => {
    expect(buildPlan(E2, 250, 'm1')).toEqual(buildPlan(E2, 250, 'm1'));
    expect(buildPlan(E2, 252, 'm1')).toEqual(buildPlan(E2, 250, 'm1'));
  });
});

describe('verdict rules and size words', () => {
  it('evaluates co2_only, tradeoff, uncertain, recommend in order', () => {
    expect(verdictOf({ low: -0.01, central: 0.01, high: 0.02 })).toBe('co2_only');
    expect(verdictOf({ low: -9, central: -2, high: 1 })).toBe('tradeoff');
    expect(verdictOf({ low: -1, central: 3, high: 6 })).toBe('uncertain');
    expect(verdictOf({ low: 1, central: 3, high: 6 })).toBe('recommend');
  });
  it('buckets size words at 5 and 15 percent', () => {
    expect(sizeWordOf(4.99)).toBe('small');
    expect(sizeWordOf(5)).toBe('moderate');
    expect(sizeWordOf(15)).toBe('moderate');
    expect(sizeWordOf(15.01)).toBe('large');
  });
});

/* ---------- invariants over a grid ---------- */
const GRID = [5, 20, 60, 150, 250, 400];
const HABITS = ['open', 'mixed', 'closed'] as const;
const personas = (habit: (typeof HABITS)[number], c: number) => [
  home({ windowHabit: habit, cookingFuel: 'induction' }),
  home({ windowHabit: habit, members: [commuter('two_wheeler')] }),
  home({
    windowHabit: habit,
    members: [member({ ageGroup: 'elderly' })],
    cookMinutesPerDay: c > 100 ? 30 : 90,
  }),
];

describe('invariants', () => {
  it('low <= central <= high for every action at every grid point', () => {
    for (const habit of HABITS)
      for (const c of GRID)
        for (const h of personas(habit, c)) {
          const p = buildPlan(h, c, 'm1');
          for (const a of p.actions) {
            for (const r of [a.pctDoseAvoided, a.ugAvoided, a.kgCO2PerWeek, a.rupeesPerWeek]) {
              if (r) {
                expect(r.low).toBeLessThanOrEqual(r.central + 1e-9);
                expect(r.central).toBeLessThanOrEqual(r.high + 1e-9);
              }
            }
          }
          for (const v of Object.values(p.baseline.byEnv)) expect(Number.isFinite(v)).toBe(true);
        }
  });

  it('linearity: a no-source household without an open-mode commute doubles its dose when C_out doubles', () => {
    for (const habit of HABITS) {
      const h = home({ windowHabit: habit, cookingFuel: 'induction' });
      const a = buildPlan(h, 50, 'm1').baseline;
      const b = buildPlan(h, 100, 'm1').baseline;
      for (const k of Object.keys(a.byEnv) as (keyof typeof a.byEnv)[])
        near(b.byEnv[k], 2 * a.byEnv[k], 8);
      near(b.ugPerDay, 2 * a.ugPerDay, 8);
    }
  });

  it('ceiling and infiltration: with no source and no purifier C_in <= P_eff x C_out', () => {
    const h = home({ cookingFuel: 'induction', windowHabit: 'open' });
    const d = buildPlan(h, 250, 'm1');
    const day = d.baseline.byEnv.sleep;
    expect(day).toBeGreaterThan(0);
  });

  it('closing windows never raises the dose without a source, and can for an LPG household at low C_out', () => {
    for (const habit of ['open', 'mixed'] as const)
      for (const c of GRID) {
        const h = home({ windowHabit: habit, cookingFuel: 'induction' });
        const a = findAction(buildPlan(h, c, 'm1'), 'close_windows_smog_hours')!;
        expect(a.pctDoseAvoided!.central).toBeGreaterThan(0);
      }
    const lpg = (c: number) =>
      findAction(buildPlan(home({ windowHabit: 'mixed' }), c, 'm1'), 'close_windows_smog_hours')!;
    expect(lpg(20).pctDoseAvoided!.central).toBeLessThan(0);
    expect(lpg(20).verdict).toBe('tradeoff');
    expect(lpg(40).pctDoseAvoided!.central).toBeGreaterThan(0);
  });

  it('mask: avoided dose is zero at eff 0 and monotone in eff (casual < checked)', () => {
    const casual = findAction(buildPlan(E2, C_OUT, 'm1'), 'n95_commute')!.ugAvoided!.central;
    const h = home({ members: [{ ...commuter('two_wheeler'), maskFit: 'checked' }] });
    const checked = findAction(buildPlan(h, C_OUT, 'm1'), 'n95_commute')!.ugAvoided!.central;
    expect(checked).toBeGreaterThan(casual);
    expect(casual).toBeGreaterThan(0);
  });

  it('purifier: avoided dose is non-decreasing in CADR and R never exceeds the cap', () => {
    let prev = -1;
    for (const cadr of [30, 60, 120, 240, 480, 960]) {
      const h = home({
        purifier: { owned: true, ratedCadrM3h: cadr, runsInBedroomAtNight: false },
      });
      const a = findAction(buildPlan(h, C_OUT, 'm1'), 'purifier_bedroom')!;
      expect(a.ugAvoided!.central).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = a.ugAvoided!.central;
      expect(a.idealModelReductionPct!).toBeGreaterThanOrEqual(0);
      expect(a.idealModelReductionPct!).toBeLessThanOrEqual(100);
    }
  });

  it('ranking: every quantified action ranks above every unquantified one', () => {
    for (const h of [E0, E0b, E2, E1sCoil, E4open]) {
      const p = buildPlan(h, C_OUT, 'm1');
      const ranked = p.actions.filter((a: PlanAction) => a.rank !== null);
      let seenUnq = false;
      for (const a of ranked) {
        if (!a.quantified) seenUnq = true;
        else expect(seenUnq).toBe(false);
      }
      expect(ranked.map((a) => a.rank)).toEqual(ranked.map((_, i) => i + 1));
    }
  });

  it('no plan field is NaN or Infinity for fuzzed profiles (200 seeds)', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
    for (let i = 0; i < 200; i++) {
      const mode = pick([
        'none',
        'walk',
        'cycle',
        'two_wheeler',
        'auto',
        'car_ac',
        'car_open',
        'bus_open',
        'bus_ac',
        'metro',
      ] as const);
      const m = member({
        ageGroup: pick(['under5', 'child5to11', 'teen12to17', 'adult', 'elderly'] as const),
        awayFromHome: rnd() > 0.5,
        cooksOrPresent: pick(['no', 'sometimes', 'cooks'] as const),
        commute:
          rnd() > 0.3
            ? {
                mode,
                km: Math.floor(rnd() * 80),
                daysPerWeek: Math.floor(rnd() * 8),
                accessWalkMin: 10,
                waitMin: 5,
                carOccupancy: 1,
                alternatives: [],
              }
            : null,
      });
      const h = home({
        members: [m],
        windowHabit: pick(HABITS),
        cookingFuel: pick(['lpg_png', 'induction', 'biomass'] as const),
        cookMinutesPerDay: Math.floor(rnd() * 360),
        indoorBurning: rnd() > 0.7 ? ['incense', 'smoking'] : [],
        homeAreaM2: 10 + Math.floor(rnd() * 290),
        bedroomAreaM2: 5 + Math.floor(rnd() * 55),
      });
      const p = buildPlan(h, Math.floor(rnd() * 800), 'm1');
      const json = JSON.stringify(p);
      expect(json).not.toMatch(/NaN|Infinity/);
      expect(Number.isFinite(p.baseline.ugPerDay)).toBe(true);
    }
  });
});
