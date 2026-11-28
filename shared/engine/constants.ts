import type { AgeGroupT, CommuteModeT, IndoorBurningItem } from '../schemas/profile.js';
import type { SourceId } from './sources.js';

/**
 * ALL numeric constants of the impact engine (spec 5.3). pess = least benefit, central, opt = most
 * benefit. Tag: SRC = read from a source, DERIVED = arithmetic on sources, ASSUMPTION = our choice
 * (always shown in "Show the math"). The ranges are an envelope, not a confidence interval.
 */
export type ConstTag = 'SRC' | 'DERIVED' | 'ASSUMPTION';

export interface ConstDef {
  key: string;
  label: string;
  unit: string;
  pess: number | string;
  central: number | string;
  opt: number | string;
  tag: ConstTag;
  source: readonly SourceId[];
  note: string;
}

const def = <const T extends ConstDef>(d: T): T => d;

export const P_PENETRATION = def({
  key: 'P_PENETRATION',
  label: 'Penetration factor through leaks',
  unit: '-',
  pess: 0.6,
  central: 0.8,
  opt: 1.0,
  tag: 'ASSUMPTION',
  source: ['S-CHENZHAO', 'S-ALLEN'],
  note: 'Chen and Zhao name it the key parameter but no value was read. Applies to the leakage path only (Nazaroff). Checked through the infiltration factor 0.58 against Allen 2012 (0.62 +/- 0.21). Cancels in the purifier percentage; held at central in every scenario.',
});
export const K_DEPOSITION = def({
  key: 'K_DEPOSITION',
  label: 'Indoor deposition rate',
  unit: '1/h',
  pess: 0.19,
  central: 0.19,
  opt: 0.19,
  tag: 'SRC',
  source: ['S-CONTAM'],
  note: 'Liao et al. 2019 CONTAM input for a Delhi apartment.',
});
export const ACH_CLOSED = def({
  key: 'ACH_CLOSED',
  label: 'Air exchange, windows closed',
  unit: '1/h',
  pess: 1.0,
  central: 0.5,
  opt: 0.3,
  tag: 'ASSUMPTION',
  source: ['S-CONTAM', 'S-NAZAROFF'],
  note: 'Range anchored on Liao (0.3-4.5/h); central equals the US residential geometric mean 0.5/h (Nazaroff).',
});
export const ACH_MIXED = def({
  key: 'ACH_MIXED',
  label: 'Air exchange, windows partly open',
  unit: '1/h',
  pess: 1.5,
  central: 1.5,
  opt: 1.5,
  tag: 'SRC',
  source: ['S-CONTAM'],
  note: 'Liao annual mean air exchange 1.5/h (baseline only).',
});
export const ACH_OPEN = def({
  key: 'ACH_OPEN',
  label: 'Air exchange, windows open',
  unit: '1/h',
  pess: 3.0,
  central: 3.0,
  opt: 3.0,
  tag: 'ASSUMPTION',
  source: ['S-CONTAM'],
  note: 'Range 2-5/h; total exchange including leakage. Liao: a 1 m2 opening raised 1.5 to 3.3/h.',
});
export const A_LEAK = def({
  key: 'A_LEAK',
  label: 'Leakage part of the exchange when windows are open',
  unit: '1/h',
  pess: 0.5,
  central: 0.5,
  opt: 0.5,
  tag: 'ASSUMPTION',
  source: ['S-NAZAROFF'],
  note: 'Keeps penetration P; the rest of the open-window exchange enters with P = 1 (Nazaroff: P applies to leakage only).',
});
export const ACH_AWAY_INDOOR = def({
  key: 'ACH_AWAY_INDOOR',
  label: 'Air exchange at work or school',
  unit: '1/h',
  pess: 1.0,
  central: 1.0,
  opt: 1.0,
  tag: 'ASSUMPTION',
  source: [],
  note: 'Range 0.5-3; offices and schools are treated as closed buildings.',
});
export const CEILING_M = def({
  key: 'CEILING_M',
  label: 'Ceiling height',
  unit: 'm',
  pess: 2.5,
  central: 2.5,
  opt: 2.5,
  tag: 'ASSUMPTION',
  source: ['S-CONTAM'],
  note: 'Room volume = floor area x 2.5 m (the Liao apartment is 30 m2 and 75 m3).',
});
export const LIGHT_SHARE_INDOOR = def({
  key: 'LIGHT_SHARE_INDOOR',
  label: 'Share of awake time at home spent in light activity',
  unit: '-',
  pess: 0.4,
  central: 0.6,
  opt: 0.8,
  tag: 'ASSUMPTION',
  source: ['S-EFH'],
  note: 'Fitted with MODERATE_MIN so the daily inhaled volume lands within 10 % of EFH Table 6-1. A calibration check, not a validation.',
});
export const PURIFIER_DERATE = def({
  key: 'PURIFIER_DERATE',
  label: 'Real-world fraction of rated purifier CADR',
  unit: '-',
  pess: 0.66,
  central: 0.7,
  opt: 0.9,
  tag: 'ASSUMPTION',
  source: ['S-PURHOME'],
  note: 'Range from the in-home CADR study (66 % leaky to 90 % tight); central is our choice.',
});
export const PURIFIER_FIELD_CAP = def({
  key: 'PURIFIER_FIELD_CAP',
  label: 'Field effect of a purifier on bedroom PM2.5 (cap on the modelled reduction)',
  unit: 'fraction removed',
  pess: 0.3,
  central: 0.5,
  opt: 0.75,
  tag: 'SRC',
  source: ['S-EBRAHIM', 'S-CHEEK'],
  note: 'Central = Ebrahimifakhar 2024 field mean (49 +/- 20 %). Low 0.30 is about mean minus one SD. High 0.75 is above mean plus one SD (69 %) and sits inside the 22.6-92 % range of Cheek 2021, so 0.30-0.75 is a plausibility envelope, not mean +/- SD. Reduction = min(mass-balance value, cap).',
});
export const PURIFIER_TARGET_ACH = def({
  key: 'PURIFIER_TARGET_ACH',
  label: 'Target air changes per hour for sizing',
  unit: '1/h',
  pess: 4.8,
  central: 4.8,
  opt: 4.8,
  tag: 'SRC',
  source: ['S-ENERGYSTAR', 'S-EPAAC'],
  note: 'Recommended rated CADR = 4.8 x room volume, rounded up to the next 20 cfm.',
});
export const PURIFIER_CADR_PER_W = def({
  key: 'PURIFIER_CADR_PER_W',
  label: 'Purifier efficiency',
  unit: 'cfm per W',
  pess: 1.5,
  central: 2.18,
  opt: 3.0,
  tag: 'ASSUMPTION',
  source: ['S-UCD'],
  note: 'UC Davis measured 2.17-2.19 for a Corsi-Rosenthal box; applying it to commercial units is an assumption.',
});
export const TRANSIENT_T = def({
  key: 'TRANSIENT_T',
  label: 'Duration of the window-closing benefit',
  unit: 'h',
  pess: 24,
  central: 24,
  opt: 24,
  tag: 'ASSUMPTION',
  source: ['S-NAZAROFF'],
  note: 'Benefit of a full day of closure; the first-hours transient is included through f.',
});
export const LPG_PM_RATE = def({
  key: 'LPG_PM_RATE',
  label: 'LPG stove PM2.5 emission rate',
  unit: 'mg/min',
  pess: 0.6,
  central: 0.2,
  opt: 0.06,
  tag: 'SRC',
  source: ['S-SHEN'],
  note: 'Mean 0.20 +/- 0.16 mg/min (90 % non-detects). Enters the mass balance as a source term.',
});
export const BIOMASS_KITCHEN_INCREMENT = def({
  key: 'BIOMASS_KITCHEN_INCREMENT',
  label: 'Kitchen PM2.5 increment from biomass cooking, at the reference air exchange',
  unit: 'ug/m3',
  pess: 450,
  central: 325,
  opt: 200,
  tag: 'SRC',
  source: ['S-UTKARSH', 'S-MARSHALL'],
  note: 'Field values; re-scaled to the home air exchange with the Nazaroff 1/(a+k) factor, an extrapolation. A household that cooks on biomass is therefore words-only in this app.',
});
export const BIOMASS_REF_ACH = def({
  key: 'BIOMASS_REF_ACH',
  label: 'Reference air exchange of the field kitchens',
  unit: '1/h',
  pess: 1.5,
  central: 1.5,
  opt: 1.5,
  tag: 'ASSUMPTION',
  source: ['S-CONTAM'],
  note: 'The field kitchens air exchange is unknown; the Delhi mean is the nearest sourced value.',
});
export const INDOOR_BURN_S = def({
  key: 'INDOOR_BURN_S',
  label: 'Daily-mean emission of an indoor smoke source',
  unit: 'ug/h',
  pess: 12000,
  central: 4000,
  opt: 1200,
  tag: 'ASSUMPTION',
  source: ['S-COIL'],
  note: 'Order-of-magnitude placeholders (incense 600, coil 4000, smoking 4000, biomass heating 8000 at central). Used only to fix signs and downgrade verdicts; no percentage that depends on them is ever displayed.',
});
export const COOK_PRESENCE = def({
  key: 'COOK_PRESENCE',
  label: 'Share of cooking minutes spent in the kitchen',
  unit: '-',
  pess: 0.5,
  central: 1.0,
  opt: 1.0,
  tag: 'ASSUMPTION',
  source: [],
  note: 'Cooks 1.0, sometimes present 0.5, not present 0.',
});
export const KITCHEN_VENT_FRACTION = def({
  key: 'KITCHEN_VENT_FRACTION',
  label: 'Share of the cooking increment removed by a fan or chimney',
  unit: '-',
  pess: 0.2,
  central: 0.5,
  opt: 0.6,
  tag: 'SRC',
  source: ['S-MARSHALL'],
  note: 'Chimney about 60 %, LPG-vs-biomass about 50 %; lower bound (hoodless fan) is an assumption.',
});
export const OUTDOOR_SHIFT_ADHERENCE = def({
  key: 'OUTDOOR_SHIFT_ADHERENCE',
  label: 'Share of outdoor minutes moved indoors',
  unit: '-',
  pess: 0.5,
  central: 0.75,
  opt: 1.0,
  tag: 'ASSUMPTION',
  source: ['S-MOHFW'],
  note: 'Internal only: it keeps low <= central <= high and picks the size word. The action is shown in words, never as a percentage.',
});
export const Y_OPEN_BY_AMBIENT = def({
  key: 'Y_OPEN_BY_AMBIENT',
  label: 'In-transit ratio to ambient, open modes (2-wheeler, auto, open car or bus, cycle)',
  unit: '-',
  pess: 'ambient < 100: 1.6; 100-200: 1.3; 200-300: 1.1; > 300: 1.0 (each +/- 0.2)',
  central: 'looked up from the outdoor level',
  opt: 'see pess',
  tag: 'SRC',
  source: ['S-GOEL'],
  note: 'Goel section 3.2.1, 60 tours; ratios fall non-linearly as ambient rises, so the commute dose is a step function of ambient PM2.5.',
});
export const Y_FIXED = def({
  key: 'Y_FIXED',
  label: 'In-transit ratio to ambient, other legs',
  unit: '-',
  pess: 'walk 1.4; AC bus 1.2; AC car 0.5; metro carriage 0.8; bus stop 1.2; metro station 1.3',
  central: 'all-month averages',
  opt: '+/- 0.2 envelope',
  tag: 'SRC',
  source: ['S-GOEL'],
  note: 'One 8.3 km Delhi corridor, Jan-May 2014, morning peak; the metro result rests on 5 tours. The +/- 0.2 envelope is an assumption. Goel Table 4 suggests walk, metro and station values are somewhat lower above 150 ug/m3.',
});
export const SPEED_KMH = def({
  key: 'SPEED_KMH',
  label: 'Travel speed',
  unit: 'km/h',
  pess: 'walk 4; cycle 17; 2-wheeler 24; car 20; auto 22',
  central: 'open bus 14; AC bus 20; metro 32',
  opt: '',
  tag: 'SRC',
  source: ['S-GOEL'],
  note: 'Median speeds on the Delhi corridor.',
});
export const VR_TRANSIT = def({
  key: 'VR_TRANSIT',
  label: 'Breathing rate in transit',
  unit: 'L/min',
  pess: 'walk 15; cycle 35',
  central: 'seated modes and waiting 10',
  opt: '',
  tag: 'SRC',
  source: ['S-GOEL'],
  note: 'Adult values reused for all ages (assumption).',
});
export const ACCESS_WAIT = def({
  key: 'ACCESS_WAIT',
  label: 'Access walk and wait per public transport trip',
  unit: 'min',
  pess: 10,
  central: 10,
  opt: 10,
  tag: 'SRC',
  source: ['S-GOEL'],
  note: 'Walk 10 min and wait 5 min per trip (user-editable in the profile).',
});
export const MASK_EFF_CASUAL = def({
  key: 'MASK_EFF_CASUAL',
  label: 'Mask effectiveness, casual fit (1 - total inward leakage)',
  unit: '-',
  pess: 0.2,
  central: 0.5,
  opt: 0.75,
  tag: 'ASSUMPTION',
  source: ['S-CHERRIE', 'S-N95TIL'],
  note: 'Anchored on Cherrie 2018 (consumer masks leak 3-68 %, mostly from poor fit). Cherrie did not test fitted N95s on the street.',
});
export const MASK_EFF_CHECKED = def({
  key: 'MASK_EFF_CHECKED',
  label: 'Mask effectiveness, seal-checked N95 preset',
  unit: '-',
  pess: 0.5,
  central: 0.7,
  opt: 0.9,
  tag: 'ASSUMPTION',
  source: ['S-CHERRIE', 'S-N95TIL'],
  note: 'A conservative preset, far below the best laboratory case.',
});
export const CO2_G_PER_VEHICLE_KM = def({
  key: 'CO2_G_PER_VEHICLE_KM',
  label: 'CO2 per vehicle-km',
  unit: 'g/km',
  pess: '2-wheeler 45 (30-55); petrol car 145 (105-200)',
  central: 'CNG auto 108 (100-135)',
  opt: '',
  tag: 'SRC',
  source: ['S-GHGP', 'S-TERI'],
  note: 'Tailpipe only. 2-wheeler central derived as 2.27 kg/l / 50 km/l.',
});
export const CO2_G_PER_PAX_KM = def({
  key: 'CO2_G_PER_PAX_KM',
  label: 'CO2 per passenger-km, public transport',
  unit: 'g/pax-km',
  pess: 'bus 15 (15-35)',
  central: 'metro 30 (20-55)',
  opt: 'walk or cycle 0',
  tag: 'ASSUMPTION',
  source: ['S-GHGP', 'S-TERI'],
  note: 'Bus from the India GHG Program. The metro range is an ASSUMPTION: the derived 30 relied on a TERI source whose link was dead on 28 Nov 2026.',
});
export const OCCUPANCY = def({
  key: 'OCCUPANCY',
  label: 'Occupancy used for per-person emissions',
  unit: 'persons',
  pess: 1,
  central: 2,
  opt: 3,
  tag: 'ASSUMPTION',
  source: ['S-TERI'],
  note: 'Car: the number you enter (default 1, alone). Auto 2. Carpool 3. All printed on the card.',
});
export const GRID_EF = def({
  key: 'GRID_EF',
  label: 'Grid emission factor',
  unit: 'kg CO2/kWh',
  pess: 0.76,
  central: 0.727,
  opt: 0.71,
  tag: 'SRC',
  source: ['S-CEA'],
  note: 'CEA CO2 baseline database (secondary report).',
});
export const ELECTRICITY_RS = def({
  key: 'ELECTRICITY_RS',
  label: 'Electricity tariff',
  unit: 'Rs/kWh',
  pess: 8,
  central: 7,
  opt: 6,
  tag: 'ASSUMPTION',
  source: ['S-FUEL'],
  note: 'Typical urban tariff; change in constants.ts.',
});

export const CONSTANTS = {
  P_PENETRATION,
  K_DEPOSITION,
  ACH_CLOSED,
  ACH_MIXED,
  ACH_OPEN,
  A_LEAK,
  ACH_AWAY_INDOOR,
  CEILING_M,
  LIGHT_SHARE_INDOOR,
  PURIFIER_DERATE,
  PURIFIER_FIELD_CAP,
  PURIFIER_TARGET_ACH,
  PURIFIER_CADR_PER_W,
  TRANSIENT_T,
  LPG_PM_RATE,
  BIOMASS_KITCHEN_INCREMENT,
  BIOMASS_REF_ACH,
  INDOOR_BURN_S,
  COOK_PRESENCE,
  KITCHEN_VENT_FRACTION,
  OUTDOOR_SHIFT_ADHERENCE,
  Y_OPEN_BY_AMBIENT,
  Y_FIXED,
  SPEED_KMH,
  VR_TRANSIT,
  ACCESS_WAIT,
  MASK_EFF_CASUAL,
  MASK_EFF_CHECKED,
  CO2_G_PER_VEHICLE_KM,
  CO2_G_PER_PAX_KM,
  OCCUPANCY,
  GRID_EF,
  ELECTRICITY_RS,
} as const;
export type ConstantKey = keyof typeof CONSTANTS;
export const constantDef = (key: string): ConstDef | undefined =>
  (CONSTANTS as Record<string, ConstDef>)[key];

/* ---- structured tables the engine reads (mirrored as text rows in the table above) ---- */

export interface VrSet {
  sleep: number;
  sedentary: number;
  light: number;
  moderate: number;
}
/** US EPA EFH 2011 Table 6-2 means in L/min (S-EFH). US population, not Indian. */
export const VR: Record<AgeGroupT, VrSet> = {
  under5: { sleep: 4.3, sedentary: 4.5, light: 11, moderate: 21 },
  child5to11: { sleep: 4.5, sedentary: 4.8, light: 11, moderate: 22 },
  teen12to17: { sleep: 5.0, sedentary: 5.4, light: 13, moderate: 25 },
  adult: { sleep: 4.65, sedentary: 4.5, light: 12.5, moderate: 27 },
  elderly: { sleep: 5.3, sedentary: 5.0, light: 12, moderate: 25 },
};
export const VR_ROW = def({
  key: 'VR',
  label: 'Breathing rates by age group (sleep / sedentary / light / moderate)',
  unit: 'L/min',
  pess: 'under 5: 4.3 / 4.5 / 11 / 21; 5-11: 4.5 / 4.8 / 11 / 22; 12-17: 5.0 / 5.4 / 13 / 25',
  central: 'adult: 4.65 / 4.5 / 12.5 / 27',
  opt: 'elderly: 5.3 / 5.0 / 12 / 25',
  tag: 'SRC',
  source: ['S-EFH'],
  note: 'EFH Table 6-2 means (adult = mean of the 21-<31 and 41-<51 rows). Awake indoors = 0.4 x sedentary + 0.6 x light. US data used as a proxy.',
});

/** Minutes per day at moderate activity at home, fitted to EFH Table 6-1 daily means. */
export const MODERATE_MIN: Record<AgeGroupT, number> = {
  under5: 30,
  child5to11: 120,
  teen12to17: 180,
  adult: 210,
  elderly: 120,
};
export const SLEEP_MIN: Record<AgeGroupT, number> = {
  under5: 600,
  child5to11: 540,
  teen12to17: 510,
  adult: 480,
  elderly: 480,
};
export const OUTDOOR_OTHER_MIN: Record<AgeGroupT, number> = {
  under5: 30,
  child5to11: 45,
  teen12to17: 45,
  adult: 30,
  elderly: 30,
};
export const AWAY_INDOOR_MIN: Record<AgeGroupT, number> = {
  under5: 0,
  child5to11: 360,
  teen12to17: 360,
  adult: 480,
  elderly: 0,
};
export const TIME_BUDGET_ROW = def({
  key: 'TIME_BUDGET',
  label: 'Daily time budget by age group (sleep / outdoor / away / moderate at home)',
  unit: 'min/day',
  pess: 'under 5: 600 / 30 / 0 / 30; 5-11: 540 / 45 / 360 / 120',
  central: '12-17: 510 / 45 / 360 / 180; adult: 480 / 30 / 480 / 210',
  opt: 'elderly: 480 / 30 / 0 / 120',
  tag: 'ASSUMPTION',
  source: ['S-KLEPEIS', 'S-EFH'],
  note: 'Engineering defaults, with the moderate-activity block fitted so the daily inhaled volume is within 10 % of EFH Table 6-1. No Indian time-use data was found.',
});

export const EFH_DAILY_M3: Record<AgeGroupT, number> = {
  under5: 10.1,
  child5to11: 12.0,
  teen12to17: 15.2,
  adult: 15.85,
  elderly: 12.9,
};

export const AIR_EXCHANGE = { open: 3.0, mixed: 1.5, closed: 0.5 } as const;

/** Daily-mean indoor smoke source at central, ug/h, and which room it lives in. */
export const BURN_SOURCES: Record<IndoorBurningItem, { ugPerH: number; room: 'home' | 'bedroom' }> =
  {
    incense: { ugPerH: 600, room: 'home' },
    mosquito_coil: { ugPerH: 4000, room: 'bedroom' },
    smoking: { ugPerH: 4000, room: 'home' },
    biomass_heating: { ugPerH: 8000, room: 'home' },
  };
export const BURN_MULT = { pess: 3, central: 1, opt: 0.3 } as const;

/** Goel section 3.2.1: open-mode ratio by ambient bin (C_out already rounded to 5). */
export const yOpen = (cOut: number): number => {
  if (cOut < 100) return 1.6;
  if (cOut < 200) return 1.3;
  if (cOut <= 300) return 1.1;
  return 1.0;
};
export const Y_WALK = 1.4;
export const Y_BUS_AC = 1.2;
export const Y_CAR_AC = 0.5;
export const Y_METRO_CARRIAGE = 0.8;
export const Y_BUS_STOP = 1.2;
export const Y_METRO_STATION = 1.3;
export const VR_WALK_TRANSIT = 15;
export const VR_CYCLE_TRANSIT = 35;
export const VR_SEATED_TRANSIT = 10;

export const SPEED: Record<Exclude<CommuteModeT, 'none'>, number> = {
  walk: 4,
  cycle: 17,
  two_wheeler: 24,
  auto: 22,
  car_ac: 20,
  car_open: 20,
  bus_open: 14,
  bus_ac: 20,
  metro: 32,
};

/** Tailpipe CO2 in g per vehicle-km {min, central, max} (S-GHGP). */
export const EF_VEHICLE = {
  two_wheeler: { min: 30, central: 45, max: 55 },
  car: { min: 105, central: 145, max: 200 },
  auto: { min: 100, central: 108, max: 135 },
} as const;
/** g per passenger-km {min, central, max}. */
export const EF_PAX = {
  bus: { min: 15, central: 15, max: 35 },
  metro: { min: 20, central: 30, max: 55 },
} as const;
export const OCC_AUTO = 2;
export const OCC_CARPOOL = 3;
export const WALK_CYCLE_MAX_KM = 3;

export const ENGINE_VERSION = '1.0.0';
