import { describe, expect, it } from 'vitest';
import { E0, E1, E2, E4, home, member } from '../../tests/fixtures/profiles.js';
import { EFH_DAILY_M3 } from './constants.js';
import { computeDay } from './day.js';
import type { AgeGroupT } from '../schemas/profile.js';

const C = 250;
const minutesSum = (h: typeof E0) =>
  Object.values(computeDay(h, h.members[0]!, C).env).reduce((s, e) => s + e.minutes, 0);

describe('day model', () => {
  it('minutes sum to 1440 for every persona', () => {
    for (const h of [E0, E1, E2, E4]) expect(minutesSum(h)).toBeCloseTo(1440, 6);
  });

  it('E0 environment doses match the hand calculation (spec 5.8)', () => {
    const d = computeDay(E0, E0.members[0]!, C);
    expect(d.env.sleep.concUgM3).toBeCloseTo(144.93, 2);
    expect(d.env.sleep.doseUg).toBeCloseTo(373.91, 1);
    expect(d.env.home_awake.concUgM3).toBeCloseTo(159.42, 2);
    expect(d.env.home_awake.doseUg).toBeCloseTo(1044.52, 1);
    expect(d.env.moderate.doseUg).toBeCloseTo(100.43, 1);
    expect(d.env.outdoor_other.doseUg).toBeCloseTo(82.5, 2);
    expect(d.totalUg).toBeCloseTo(1601.37, 1);
    expect(d.env.home_awake.minutes).toBe(780);
  });

  it('E2 commuter: 2-wheeler dose 137.5 ug and baseline 2490.59 ug', () => {
    const d = computeDay(E2, E2.members[0]!, C);
    expect(d.env.commute.minutes).toBe(50);
    expect(d.env.commute.doseUg).toBeCloseTo(137.5, 6);
    expect(d.env.away_indoor.concUgM3).toBeCloseTo(168.07, 2);
    expect(d.totalUg).toBeCloseTo(2490.59, 1);
    expect(d.env.home_awake.minutes).toBe(190);
  });

  it('metro trip is 106.25 ug with 10 min walking and 5 min waiting', () => {
    const h = home({
      members: [
        member({
          ageGroup: 'adult',
          awayFromHome: true,
          commute: {
            mode: 'metro',
            km: 10,
            daysPerWeek: 5,
            accessWalkMin: 10,
            waitMin: 5,
            carOccupancy: 1,
            alternatives: [],
          },
        }),
      ],
    });
    const d = computeDay(h, h.members[0]!, C);
    expect(d.env.commute.doseUg).toBeCloseTo(212.5, 6);
    expect(d.env.commute.minutes).toBeCloseTo(67.5, 6);
  });

  it('biomass kitchen increment is rescaled by 2.449 when windows are closed (E4)', () => {
    const d = computeDay(E4, E4.members[0]!, C);
    expect(d.env.cooking.concUgM3 - d.env.home_awake.concUgM3).toBeCloseTo(796.0, 0);
    expect(d.totalUg).toBeCloseTo(3459.08, 1);
    expect(d.env.cooking.minutes).toBe(120);
  });

  it('calibration regression: daily inhaled volume within 10 % of EFH Table 6-1', () => {
    // Two parameters (LIGHT_SHARE_INDOOR, MODERATE_MIN) were fitted to these means,
    // so this is a calibration check and not an independent validation.
    const groups: AgeGroupT[] = ['under5', 'child5to11', 'teen12to17', 'adult', 'elderly'];
    for (const g of groups) {
      const h = home({ members: [member({ ageGroup: g })] });
      const v = computeDay(h, h.members[0]!, C).dailyVolumeM3;
      expect(Math.abs(v / EFH_DAILY_M3[g] - 1)).toBeLessThanOrEqual(0.1);
    }
    const commuteDay = computeDay(E2, E2.members[0]!, C).dailyVolumeM3;
    expect(Math.abs(commuteDay / EFH_DAILY_M3.adult - 1)).toBeLessThanOrEqual(0.1);
  });

  it('clamps an overbooked day at zero home time', () => {
    const h = home({
      members: [
        member({
          ageGroup: 'adult',
          awayFromHome: true,
          commute: {
            mode: 'bus_open',
            km: 80,
            daysPerWeek: 5,
            accessWalkMin: 60,
            waitMin: 60,
            carOccupancy: 1,
            alternatives: [],
          },
        }),
      ],
    });
    const d = computeDay(h, h.members[0]!, C);
    expect(d.overbookedMin).toBeGreaterThan(0);
    expect(d.env.home_awake.minutes).toBe(0);
  });
});
