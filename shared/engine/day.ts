import type { EnvId } from '../schemas/plan.js';
import type { HouseholdT, MemberT } from '../schemas/profile.js';
import {
  AIR_EXCHANGE,
  ACH_AWAY_INDOOR,
  AWAY_INDOOR_MIN,
  BIOMASS_KITCHEN_INCREMENT,
  BIOMASS_REF_ACH,
  BURN_MULT,
  BURN_SOURCES,
  CEILING_M,
  COOK_PRESENCE,
  KITCHEN_VENT_FRACTION,
  K_DEPOSITION,
  LIGHT_SHARE_INDOOR,
  LPG_PM_RATE,
  MODERATE_MIN,
  OUTDOOR_OTHER_MIN,
  P_PENETRATION,
  SLEEP_MIN,
  VR,
} from './constants.js';
import {
  commuteDosePerDay,
  commuteLegs,
  commuteMinutesPerDay,
  type CommuteLeg,
} from './commute.js';
import { effectivePenetration, indoorConcentration } from './indoor.js';
import { dose } from './units.js';

/**
 * Day model (spec 5.5): inhaled PM2.5 mass D = sum over micro-environments of C x VR x t
 * (Goel 2015 with EPA EFH breathing rates). It is inhaled mass, not deposited mass.
 */
export interface DayScenario {
  /** Total home air exchange override, 1/h (default from the window habit). */
  achHome?: number;
  /** With an override: treat the home as closed (P_eff = P). */
  homeClosed?: boolean;
  /** Multiplier on indoor smoke sources (default 1). */
  burnMult?: number;
  /** Biomass kitchen increment at the reference air exchange, ug/m3 (default 325). */
  biomassIncrement?: number;
  /** Fraction of bedroom PM2.5 removed by a purifier (0 = none). */
  bedroomReduction?: number;
  /** Outdoor minutes moved to the home, awake. */
  outdoorShiftMin?: number;
  /** Mask effectiveness applied to the commute legs (1 - leakage). */
  commuteMaskEff?: number;
}

export interface EnvResult {
  minutes: number;
  vrLMin: number;
  concUgM3: number;
  doseUg: number;
}

export interface DayResult {
  env: Record<EnvId, EnvResult>;
  totalUg: number;
  dailyVolumeM3: number;
  /** Minutes at home that the budget could not fit (clamped at 0). */
  overbookedMin: number;
  legs: CommuteLeg[];
  /** Concentrations the Show-the-math panel prints. */
  homeAch: number;
}

export const ENV_ORDER: readonly EnvId[] = [
  'sleep',
  'home_awake',
  'moderate',
  'cooking',
  'away_indoor',
  'commute',
  'outdoor_other',
];

export const homeAchFor = (h: HouseholdT): number => AIR_EXCHANGE[h.windowHabit];
export const homeVolume = (h: HouseholdT): number => h.homeAreaM2 * CEILING_M.central;
export const bedroomVolume = (h: HouseholdT): number => h.bedroomAreaM2 * CEILING_M.central;

export const indoorAwakeVr = (g: MemberT['ageGroup']): number => {
  const v = VR[g];
  return (1 - LIGHT_SHARE_INDOOR.central) * v.sedentary + LIGHT_SHARE_INDOOR.central * v.light;
};

export const cookPresence = (m: MemberT): number =>
  m.cooksOrPresent === 'cooks' ? 1.0 : m.cooksOrPresent === 'sometimes' ? 0.5 : 0;

/** Biomass increment re-expressed as a Nazaroff source: INC(a) = INC_ref (a_ref + k) / (a + k). */
export const biomassIncrementAt = (incRef: number, a: number): number =>
  (incRef * (BIOMASS_REF_ACH.central + K_DEPOSITION.central)) / (a + K_DEPOSITION.central);

export function computeDay(
  h: HouseholdT,
  m: MemberT,
  cOut: number,
  s: DayScenario = {},
): DayResult {
  const k = K_DEPOSITION.central;
  const a = s.achHome ?? homeAchFor(h);
  const closed = s.achHome === undefined ? h.windowHabit === 'closed' : (s.homeClosed ?? true);
  const pEff = effectivePenetration(a, closed);
  const burnMult = s.burnMult ?? BURN_MULT.central;
  const vHome = homeVolume(h);
  const vBed = bedroomVolume(h);

  const lpgUgPerH =
    h.cookingFuel === 'lpg_png' ? (LPG_PM_RATE.central * 1000 * h.cookMinutesPerDay) / 24 : 0;
  let burnHome = 0;
  let burnBed = 0;
  for (const item of h.indoorBurning) {
    const src = BURN_SOURCES[item];
    if (src.room === 'bedroom') burnBed += src.ugPerH * burnMult;
    else burnHome += src.ugPerH * burnMult;
  }

  const common = { a, pEff, k, cOut, qM3h: 0 } as const;
  const cHome = indoorConcentration({
    ...common,
    sourceUgPerH: lpgUgPerH + burnHome,
    volumeM3: vHome,
  });
  const cBedSs = indoorConcentration({ ...common, sourceUgPerH: burnBed, volumeM3: vBed });
  const cBed = cBedSs * (1 - (s.bedroomReduction ?? 0));
  const cAway =
    (ACH_AWAY_INDOOR.central * P_PENETRATION.central * cOut) / (ACH_AWAY_INDOOR.central + k);

  const g = m.ageGroup;
  const vr = VR[g];
  const vrIndoor = indoorAwakeVr(g);
  const legs = commuteLegs(m.commute, cOut);
  const commuteMin = commuteMinutesPerDay(legs);
  const awayMin = m.awayFromHome ? AWAY_INDOOR_MIN[g] : 0;
  const sleepMin = SLEEP_MIN[g];
  const outdoorDefault = OUTDOOR_OTHER_MIN[g];
  const shift = Math.min(s.outdoorShiftMin ?? 0, outdoorDefault);
  const moderateMin = MODERATE_MIN[g];
  const cookMin =
    h.cookingFuel === 'biomass' ? h.cookMinutesPerDay * cookPresence(m) * COOK_PRESENCE.central : 0;
  const rawHomeAwake =
    1440 - sleepMin - awayMin - commuteMin - outdoorDefault - moderateMin - cookMin;
  const homeAwakeMin = Math.max(0, rawHomeAwake) + shift;

  const vent = h.kitchenExhaust === 'none' ? 0 : KITCHEN_VENT_FRACTION.central;
  const inc = biomassIncrementAt(s.biomassIncrement ?? BIOMASS_KITCHEN_INCREMENT.central, a);
  const cCook = cHome + inc * (1 - vent);

  const mk = (minutes: number, vrLMin: number, concUgM3: number): EnvResult => ({
    minutes,
    vrLMin,
    concUgM3,
    doseUg: dose(concUgM3, vrLMin, minutes),
  });

  const commuteLitres = 2 * legs.reduce((sum, l) => sum + l.vrLMin * l.minutes, 0);
  const commuteRaw = commuteDosePerDay(legs, cOut);
  const commuteEnv: EnvResult = {
    minutes: commuteMin,
    vrLMin: commuteMin > 0 ? commuteLitres / commuteMin : 0,
    // effective concentration over the whole commute (dose-weighted ratio x ambient)
    concUgM3: commuteLitres > 0 ? (commuteRaw * 1000) / commuteLitres : 0,
    doseUg: commuteRaw * (1 - (s.commuteMaskEff ?? 0)),
  };

  const env: Record<EnvId, EnvResult> = {
    sleep: mk(sleepMin, vr.sleep, cBed),
    home_awake: mk(homeAwakeMin, vrIndoor, cHome),
    moderate: mk(moderateMin, vr.moderate, cHome),
    cooking: mk(cookMin, vr.light, cCook),
    away_indoor: mk(awayMin, vrIndoor, cAway),
    commute: commuteEnv,
    outdoor_other: mk(outdoorDefault - shift, vr.light, cOut),
  };

  let totalUg = 0;
  let volumeL = 0;
  for (const id of ENV_ORDER) {
    const e = env[id];
    totalUg += e.doseUg;
    volumeL += e.vrLMin * e.minutes;
  }
  return {
    env,
    totalUg,
    dailyVolumeM3: volumeL / 1000,
    overbookedMin: Math.max(0, -rawHomeAwake),
    legs,
    homeAch: a,
  };
}
