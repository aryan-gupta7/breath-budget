import { z } from 'zod';

/** Types of the engine output (spec 5.6). Numbers originate only in shared/aqi and shared/engine. */
export const ACTION_IDS = [
  'purifier_bedroom',
  'close_windows_smog_hours',
  'n95_commute',
  'limit_outdoor_time',
  'commute_co2_card',
] as const;
export const ActionId = z.enum(ACTION_IDS);
export type ActionIdT = z.infer<typeof ActionId>;

export type EnvId =
  'sleep' | 'home_awake' | 'moderate' | 'cooking' | 'away_indoor' | 'commute' | 'outdoor_other';

/** low = least favourable, high = most favourable (an envelope, not a confidence interval). */
export interface Range {
  low: number;
  central: number;
  high: number;
}
/** ABSOLUTE value range (min = lowest emission); not the favourable-end convention of Range. */
export interface Span {
  min: number;
  central: number;
  max: number;
}

export type Verdict = 'recommend' | 'uncertain' | 'tradeoff' | 'co2_only';
export type SizeWord = 'small' | 'moderate' | 'large';
export type NoteId =
  | 'stop_source_first'
  | 'co_closed_room'
  | 'bedroom_not_sealed'
  | 'already_running'
  | 'unit_undersized';
export type TipId =
  | 'commute_alternatives_note'
  | 'no_indoor_burning'
  | 'wet_mop_not_sweep'
  | 'hepa_vacuum'
  | 'recirculate_ac_in_car'
  | 'bedroom_airflow_no_seal'
  | 'keep_medicines_handy'
  | 'hydrate_no_regret'
  | 'check_aqi_trend'
  | 'school_indoor_breaks'
  | 'purifier_filter_care';
export type MythId =
  | 'jaggery'
  | 'steam_inhalation'
  | 'indoor_plants'
  | 'cloth_dupatta_surgical_mask'
  | 'detox_drinks_kadha'
  | 'room_fresheners_incense'
  | 'tap_water_humidifier'
  | 'ionizer_ozone_purifier';

export interface PlanAction {
  id: ActionIdT;
  memberId: string;
  rank: number | null;
  /** Top five ranked, not climate-negative, not forced by a smoke source. */
  headline: boolean;
  verdict: Verdict;
  confidence: 'medium' | 'low';
  /** false: no percentage, microgram or rupee figure may be displayed or tokenised. */
  quantified: boolean;
  sizeWord: SizeWord | null;
  pctDoseAvoided?: Range;
  ugAvoided?: Range;
  householdUgAvoided?: Range;
  kgCO2PerWeek?: Range;
  rupeesPerWeek?: Range;
  rupeesBasis?: 'net' | 'fuel_only';
  assumptions: string[];
  sources: string[];
  noteIds: NoteId[];
  /** Purifier only: the mass-balance best case, shown in Show the math, never the headline. */
  idealModelReductionPct?: number;
}

export interface CommuteCo2Row {
  alt: 'metro' | 'bus' | 'carpool' | 'walk_cycle';
  altKg: Span;
  /** low = least favourable and may be below zero. */
  savedKg: Range;
  crossesZero: boolean;
}
export interface CommuteCo2Card {
  memberId: string;
  baseMode: 'two_wheeler' | 'auto' | 'car_ac' | 'car_open';
  kmPerWeek: number;
  carOccupancy: number;
  nowKg: Span;
  rows: CommuteCo2Row[];
}

export interface Plan {
  engineVersion: string;
  memberId: string;
  cOutUgM3: number;
  /** false when indoorBurning is non-empty or cooking on biomass. */
  quantified: boolean;
  safetyCards: 'stop_source_first'[];
  baseline: { ugPerDay: number; byEnv: Record<EnvId, number>; dailyVolumeM3: number };
  actions: PlanAction[];
  commuteCo2: CommuteCo2Card | null;
  tips: TipId[];
  mythFlags: MythId[];
  excluded: { id: ActionIdT; reason: 'not_applicable' | 'age' | 'already_in_baseline' }[];
  warnings: string[];
}
