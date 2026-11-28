import type { HouseholdT, MemberT } from '../../shared/schemas/profile.js';

/** Personas of the spec's worked examples (5.8). Flat 250 ug/m3 = the demo preset. */
export const C_OUT = 250;

export const member = (over: Partial<MemberT> = {}): MemberT => ({
  id: 'm1',
  ageGroup: 'under5',
  conditions: [],
  awayFromHome: false,
  commute: null,
  cooksOrPresent: 'no',
  maskFit: 'casual',
  ...over,
});

export const home = (over: Partial<HouseholdT> = {}): HouseholdT => ({
  members: [member()],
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
  ...over,
});

const commuter = (mode: 'two_wheeler' | 'car_ac' | 'auto' | 'metro', km = 10): MemberT =>
  member({
    ageGroup: 'adult',
    awayFromHome: true,
    cooksOrPresent: 'sometimes',
    commute: {
      mode,
      km,
      daysPerWeek: 5,
      accessWalkMin: 10,
      waitMin: 5,
      carOccupancy: 1,
      alternatives: [],
    },
  });

export const E0 = home();
export const E0b = home({ windowHabit: 'open' });
export const E1 = home({ members: [member({ ageGroup: 'child5to11' })] });
export const E1b = home({ members: [member({ ageGroup: 'child5to11' })], windowHabit: 'open' });
export const E2 = home({ members: [commuter('two_wheeler')] });
export const E2c = home({ members: [commuter('car_ac')] });
export const E3 = E2;
export const E4 = home({
  members: [member({ ageGroup: 'adult', cooksOrPresent: 'cooks' })],
  cookingFuel: 'biomass',
  cookMinutesPerDay: 120,
});
export const E4open = { ...E4, windowHabit: 'open' } as HouseholdT;
export const E1sCoil = home({
  members: [member({ ageGroup: 'child5to11' })],
  windowHabit: 'open',
  indoorBurning: ['mosquito_coil'],
});
export const E1sHeating = home({
  members: [member({ ageGroup: 'child5to11' })],
  windowHabit: 'open',
  indoorBurning: ['biomass_heating'],
});

export { commuter };
