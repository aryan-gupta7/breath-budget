import { z } from 'zod';

/** Household profile (spec 5.4). Strict everywhere, no free text: the API reuses this schema. */
export const AgeGroup = z.enum(['under5', 'child5to11', 'teen12to17', 'adult', 'elderly']);
export const Condition = z.enum(['asthma_copd', 'heart_disease', 'pregnant']);
export const CommuteMode = z.enum([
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
]);

export const Commute = z.strictObject({
  mode: CommuteMode,
  km: z.number().min(0).max(80),
  daysPerWeek: z.number().int().min(0).max(7),
  accessWalkMin: z.number().min(0).max(60).default(10),
  waitMin: z.number().min(0).max(60).default(5),
  /** People in the car including the member (car modes only; used by the CO2 card). */
  carOccupancy: z.number().min(1).max(6).default(1),
  /** P1: the P0 form does not show it. */
  alternatives: z
    .array(z.enum(['metro', 'bus_ac', 'carpool', 'walk_cycle']))
    .max(4)
    .default([]),
  transitFarePerTripInr: z.number().min(0).max(500).optional(),
});

export const Member = z.strictObject({
  id: z.string().regex(/^m[0-9]{1,2}$/),
  ageGroup: AgeGroup,
  conditions: z.array(Condition).max(3),
  awayFromHome: z.boolean(),
  commute: Commute.nullable(),
  cooksOrPresent: z.enum(['no', 'sometimes', 'cooks']),
  maskFit: z.enum(['casual', 'checked']).default('casual'),
});

/** P0 cap (round-3 cut); 8 in P1. Tests are parameterised by this constant. */
export const MAX_MEMBERS = 2;

export const Household = z.strictObject({
  members: z.array(Member).min(1).max(MAX_MEMBERS),
  homeAreaM2: z.number().min(10).max(300),
  bedroomAreaM2: z.number().min(5).max(60),
  windowHabit: z.enum(['open', 'mixed', 'closed']),
  cookingFuel: z.enum(['lpg_png', 'induction', 'biomass']),
  cookMinutesPerDay: z.number().int().min(0).max(360),
  kitchenExhaust: z.enum(['none', 'fan', 'chimney']),
  purifier: z.strictObject({
    owned: z.boolean(),
    ratedCadrM3h: z.number().min(20).max(1500).optional(),
    runsInBedroomAtNight: z.boolean(),
  }),
  indoorBurning: z.array(z.enum(['incense', 'mosquito_coil', 'smoking', 'biomass_heating'])).max(4),
  lpgCylindersPerMonth: z.number().min(0).max(4).default(1),
  region: z.enum(['delhi_ncr', 'other_india', 'other']),
});

export type AgeGroupT = z.infer<typeof AgeGroup>;
export type ConditionT = z.infer<typeof Condition>;
export type CommuteModeT = z.infer<typeof CommuteMode>;
export type CommuteT = z.infer<typeof Commute>;
export type MemberT = z.infer<typeof Member>;
export type HouseholdT = z.infer<typeof Household>;
export type IndoorBurningItem = HouseholdT['indoorBurning'][number];
export type WindowHabit = HouseholdT['windowHabit'];
