import type { HouseholdT, MemberT } from '../../shared/schemas/profile.js';

export const newMember = (id: string, over: Partial<MemberT> = {}): MemberT => ({
  id,
  ageGroup: 'adult',
  conditions: [],
  awayFromHome: false,
  commute: null,
  cooksOrPresent: 'sometimes',
  maskFit: 'casual',
  ...over,
});

export const DEFAULT_HOUSEHOLD: HouseholdT = {
  members: [newMember('m1')],
  homeAreaM2: 30,
  bedroomAreaM2: 12,
  windowHabit: 'closed',
  cookingFuel: 'lpg_png',
  cookMinutesPerDay: 90,
  kitchenExhaust: 'none',
  purifier: { owned: false, runsInBedroomAtNight: false },
  indoorBurning: [],
  lpgCylindersPerMonth: 1,
  region: 'delhi_ncr',
};

/** The demo household: a toddler at home and a parent on a two-wheeler (spec fixtures E0 and E2). */
export const EXAMPLE_HOUSEHOLD: HouseholdT = {
  ...DEFAULT_HOUSEHOLD,
  members: [
    newMember('m1', { ageGroup: 'under5', cooksOrPresent: 'no' }),
    newMember('m2', {
      ageGroup: 'adult',
      awayFromHome: true,
      commute: {
        mode: 'two_wheeler',
        km: 10,
        daysPerWeek: 5,
        accessWalkMin: 10,
        waitMin: 5,
        carOccupancy: 1,
        alternatives: [],
      },
    }),
  ],
};

/** Delhi-NCR box (assumption: an approximation of the region) and a coarse India box. */
export function regionFor(lat: number, lon: number): HouseholdT['region'] {
  if (lat >= 28.1 && lat <= 29.0 && lon >= 76.7 && lon <= 77.8) return 'delhi_ncr';
  if (lat >= 6 && lat <= 37.5 && lon >= 68 && lon <= 97.5) return 'other_india';
  return 'other';
}
