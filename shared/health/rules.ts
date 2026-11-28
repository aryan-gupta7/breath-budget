import { bandAtLeast, type BandId, type BandOrUnknown } from '../aqi/bands.js';
import type { HouseholdT, MemberT } from '../schemas/profile.js';

/**
 * Health guidance (spec 6): deterministic rules from the MoHFW/NCDC Health Advisory on Air
 * Pollution 2024 (S-MOHFW). Never produced by an LLM. Not medical advice.
 */
export const HEALTH_FOOTER =
  'General information based on the Government of India advisory (Nov 2024). Not medical advice. If you have symptoms (breathlessness, chest pain, wheeze, giddiness, red or watery eyes) or a heart or lung condition, contact a doctor.';

export const vulnerable = (m: MemberT): boolean =>
  m.ageGroup !== 'adult' || m.conditions.length > 0;

export const extraSensitive = (m: MemberT): boolean => m.ageGroup === 'under5';

type Group = 'general' | 'vulnerable';
const ADVICE: Record<BandId, Record<Group, string>> = {
  good: { general: 'No special precautions.', vulnerable: 'No special precautions.' },
  satisfactory: {
    general: 'No special precautions.',
    vulnerable: 'Do less prolonged or strenuous outdoor physical exertion.',
  },
  moderate: {
    general: 'Do less prolonged or strenuous outdoor physical exertion.',
    vulnerable: 'Avoid prolonged or strenuous outdoor physical exertion.',
  },
  poor: {
    general: 'Avoid outdoor physical exertion.',
    vulnerable: 'Avoid outdoor physical activities.',
  },
  very_poor: {
    general: 'Avoid outdoor physical activities, especially in the morning and late evening.',
    vulnerable: 'Remain indoors and keep activity levels low.',
  },
  severe: {
    general: 'Avoid outdoor physical activities.',
    vulnerable: 'Remain indoors and keep activity levels low.',
  },
};

export interface HealthRule {
  id: string;
  minBand: BandId;
  appliesTo: (m: MemberT, h: HouseholdT) => boolean;
  text: string;
  source: string;
}

const cooksIndoors = (h: HouseholdT): boolean =>
  h.cookingFuel !== 'induction' && h.cookMinutesPerDay > 0;

export const HEALTH_RULES: readonly HealthRule[] = [
  {
    id: 'R-WIN',
    minBand: 'poor',
    appliesTo: () => true,
    text: 'Do not open external doors and windows in the morning and late evening. Ventilate only if necessary, between 12:00 and 16:00.',
    source: 'S-MOHFW',
  },
  {
    id: 'R-SOURCE-FIRST',
    minBand: 'satisfactory',
    appliesTo: (_m, h) =>
      h.indoorBurning.length > 0 || (h.cookingFuel === 'biomass' && h.kitchenExhaust === 'none'),
    text: 'Stop or move the smoke source (incense, coil, smoking, wood, charcoal or an angithi) before you close windows: in a closed room its concentration is several times higher. Never burn charcoal, wood or coal in a closed room (carbon monoxide). Keep a window or exhaust open when cooking on solid fuel.',
    source: 'S-MOHFW',
  },
  {
    id: 'R-COOK',
    minBand: 'moderate',
    appliesTo: (_m, h) => cooksIndoors(h),
    text: 'Use a clean fuel, ventilate the kitchen with a window and an exhaust fan or hood, and keep children and the elderly away from cooking smoke. Never burn wood or charcoal in a closed room (carbon monoxide risk).',
    source: 'S-MOHFW',
  },
  {
    id: 'R-INDOOR-SRC',
    minBand: 'satisfactory',
    appliesTo: () => true,
    text: 'Avoid mosquito coils, incense and sprays indoors, and avoid hawan indoors when the air is poor.',
    source: 'S-MOHFW',
  },
  {
    id: 'R-BED-CO2',
    minBand: 'poor',
    appliesTo: (_m, h) => h.windowHabit === 'closed' || !h.purifier.owned,
    text: 'Run a purifier with the bedroom door mostly closed, but do not seal the room: a purifier removes particles, not CO2, and several sleepers in a sealed room raise CO2 quickly. Keep a small gap at the door or a small vent open and do not tape up vents.',
    source: 'S-STROM',
  },
  {
    id: 'R-EXTRA-U5',
    minBand: 'moderate',
    appliesTo: (m) => extraSensitive(m),
    text: 'Keep outdoor time minimal and prefer a room with a purifier. Do not use masks for children this young.',
    source: 'S-MOHFW',
  },
  {
    id: 'R-PREG',
    minBand: 'moderate',
    appliesTo: (m) => m.conditions.includes('pregnant'),
    text: 'Avoid prolonged outdoor exposure, and ask your doctor before using an N95 (it makes breathing harder).',
    source: 'S-MOHFW',
  },
  {
    id: 'R-CHRONIC',
    minBand: 'moderate',
    appliesTo: (m) =>
      m.conditions.includes('asthma_copd') || m.conditions.includes('heart_disease'),
    text: 'Keep prescribed medicines handy, watch for worsening symptoms, and seek medical advice if they get worse.',
    source: 'S-MOHFW',
  },
  {
    id: 'R-SYMPTOMS',
    minBand: 'satisfactory',
    appliesTo: () => true,
    text: 'See a doctor for breathlessness, giddiness, cough, chest discomfort, or red or watery eyes.',
    source: 'S-MOHFW',
  },
  {
    id: 'R-NOREGRET',
    minBand: 'satisfactory',
    appliesTo: () => true,
    text: 'A balanced diet with fruit, vegetables and enough water is good general health advice. It is not protection against smog.',
    source: 'S-MOHFW',
  },
];

export interface MaskAdvice {
  /** Whether an N95 suggestion is shown at all. */
  eligible: boolean;
  text: string;
  extra: string[];
}

const MASK_ELIGIBLE = new Set(['teen12to17', 'adult', 'elderly']);

export function maskAdvice(m: MemberT, band: BandOrUnknown): MaskAdvice {
  const extra: string[] = [];
  if (m.ageGroup === 'under5' || m.ageGroup === 'child5to11') {
    return {
      eligible: false,
      text: 'Adult N95s fit young children poorly. Prefer staying indoors in a room with a purifier. A child-sized certified respirator may be used only if it fits and an adult supervises. Do not mask infants.',
      extra,
    };
  }
  if (m.conditions.length > 0) extra.push('Ask your doctor first: N95s make breathing harder.');
  extra.push('Look for NIOSH N95, EN FFP2 or BIS-certified respirators.');
  const eligible = MASK_ELIGIBLE.has(m.ageGroup) && bandAtLeast(band, 'poor');
  return {
    eligible,
    text: eligible
      ? 'A well-fitted N95 or N99 can help for short trips: check the seal and keep the area under the seal free of a beard. Paper masks, handkerchiefs, scarves, dupattas and cloth masks are not effective against PM2.5. Masks reduce but do not remove exposure.'
      : 'Masks are mainly useful when the air is Poor or worse, for short unavoidable trips. Paper masks, handkerchiefs, scarves, dupattas and cloth masks are not effective against PM2.5.',
    extra,
  };
}

export interface HealthAdvice {
  group: Group;
  level: string;
  rules: { id: string; text: string; source: string }[];
  mask: MaskAdvice;
}

export function adviceFor(band: BandOrUnknown, m: MemberT, h: HouseholdT): HealthAdvice {
  const group: Group = vulnerable(m) ? 'vulnerable' : 'general';
  const level =
    band === 'unknown'
      ? 'Air quality is not available, so no band advice can be shown.'
      : ADVICE[band][group];
  const rules = HEALTH_RULES.filter((r) => bandAtLeast(band, r.minBand) && r.appliesTo(m, h)).map(
    ({ id, text, source }) => ({ id, text, source }),
  );
  return { group, level, rules, mask: maskAdvice(m, band) };
}

/** Delhi-NCR only: a static pointer, no stage is computed from an estimated AQI. */
export const CAQM_LINE =
  'Delhi-NCR: the Commission for Air Quality Management (CAQM) orders GRAP curbs by stage. Check the current stage and its rules at https://caqm.nic.in/';
export const CAQM_URL = 'https://caqm.nic.in/';
export const showCaqmLine = (h: HouseholdT): boolean => h.region === 'delhi_ncr';

/* Tips and myths (no numbers). */
export const TIP_TEXT: Record<string, string> = {
  commute_alternatives_note:
    'Metro, bus or carpool instead of a solo car is usually the big carbon saving. For a two-wheeler or an auto the saving can be small or even negative, and swapping a two-wheeler for the metro may not lower your particle exposure because walking to and waiting at stations adds dose.',
  no_indoor_burning:
    'No incense, mosquito coils, anghiti or charcoal in closed rooms, and no smoking indoors when the air is poor.',
  wet_mop_not_sweep:
    'Wet-mop floors instead of sweeping, so dust is not stirred back into the air.',
  hepa_vacuum: 'If you vacuum, use a HEPA-filter vacuum.',
  recirculate_ac_in_car:
    'In a car, keep windows closed with the AC on recirculate, and refresh the air briefly now and then because CO2 builds up in a closed cabin.',
  bedroom_airflow_no_seal:
    'A purifier does not remove CO2. Keep the bedroom door mostly closed but not sealed, with a small gap or vent open.',
  keep_medicines_handy: 'Keep prescribed medicines handy and follow your doctor’s advice.',
  hydrate_no_regret:
    'Drinking enough water and eating fruit and vegetables is a no-regret habit. It is not protection against smog.',
  check_aqi_trend: 'Check how the air is changing through the day before planning outdoor time.',
  school_indoor_breaks:
    'Ask the school to keep breaks indoors and close classroom windows on poor days.',
  purifier_filter_care:
    'Keep the purifier running and change its filter on schedule. Avoid ionizers and ozone generators.',
};

export const MYTH_TEXT: Record<
  string,
  { title: string; badge: 'Low evidence' | 'Not recommended'; reason: string }
> = {
  jaggery: {
    title: 'Jaggery protects the lungs',
    badge: 'Low evidence',
    reason: 'No human evidence that jaggery protects against air pollution.',
  },
  steam_inhalation: {
    title: 'Steam inhalation clears pollution',
    badge: 'Low evidence',
    reason: 'No evidence for pollution, and a burn risk, especially for children.',
  },
  indoor_plants: {
    title: 'Indoor plants clean smog',
    badge: 'Low evidence',
    reason:
      'Chamber studies found plants remove very little; PM2.5 was not tested, so there is no evidence they help against smog.',
  },
  cloth_dupatta_surgical_mask: {
    title: 'Cloth, dupatta or surgical masks block PM2.5',
    badge: 'Not recommended',
    reason: 'They fit loosely and are not effective against fine particles (MoHFW).',
  },
  detox_drinks_kadha: {
    title: 'Detox drinks or kadha',
    badge: 'Low evidence',
    reason: 'No evidence that they protect against air pollution.',
  },
  room_fresheners_incense: {
    title: 'Room fresheners, incense or sprays',
    badge: 'Not recommended',
    reason: 'They add particles and chemicals to indoor air.',
  },
  tap_water_humidifier: {
    title: 'Ultrasonic humidifier with tap water',
    badge: 'Not recommended',
    reason: 'It can add fine particles to the air.',
  },
  ionizer_ozone_purifier: {
    title: 'Ionizer or ozone purifiers',
    badge: 'Not recommended',
    reason: 'They can produce ozone, a lung irritant. Choose a true HEPA purifier.',
  },
};
