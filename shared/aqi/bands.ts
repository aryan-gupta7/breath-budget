/** CPCB AQI bands: ids, English labels, chip colours and the WHO comparison (spec 4.3, 4.4). */
export const BAND_IDS = [
  'good',
  'satisfactory',
  'moderate',
  'poor',
  'very_poor',
  'severe',
] as const;
export type BandId = (typeof BAND_IDS)[number];
export type BandOrUnknown = BandId | 'unknown';

export interface BandInfo {
  id: BandId;
  label: string;
  /** Inclusive AQI range of the band. */
  min: number;
  max: number;
  chipBg: string;
  chipText: string;
  /** Name of the leading shape glyph so state is never colour-only. */
  glyph: 'circle' | 'square' | 'diamond' | 'triangle' | 'hexagon' | 'octagon';
}

export const BANDS: Record<BandId, BandInfo> = {
  good: {
    id: 'good',
    label: 'Good',
    min: 0,
    max: 50,
    chipBg: '#1E7B34',
    chipText: '#FFFFFF',
    glyph: 'circle',
  },
  satisfactory: {
    id: 'satisfactory',
    label: 'Satisfactory',
    min: 51,
    max: 100,
    chipBg: '#B7E4A6',
    chipText: '#10270C',
    glyph: 'square',
  },
  moderate: {
    id: 'moderate',
    label: 'Moderate',
    min: 101,
    max: 200,
    chipBg: '#FFE45C',
    chipText: '#2B2400',
    glyph: 'diamond',
  },
  poor: {
    id: 'poor',
    label: 'Poor',
    min: 201,
    max: 300,
    chipBg: '#FFB067',
    chipText: '#2B1700',
    glyph: 'triangle',
  },
  very_poor: {
    id: 'very_poor',
    label: 'Very Poor',
    min: 301,
    max: 400,
    chipBg: '#C62828',
    chipText: '#FFFFFF',
    glyph: 'hexagon',
  },
  severe: {
    id: 'severe',
    label: 'Severe',
    min: 401,
    max: 500,
    chipBg: '#7B1113',
    chipText: '#FFFFFF',
    glyph: 'octagon',
  },
};

/** Position of a band on the scale (0 = good ... 5 = severe), for "at or above" rules. */
export const bandRank = (band: BandOrUnknown): number =>
  band === 'unknown' ? -1 : BAND_IDS.indexOf(band);

export const bandAtLeast = (band: BandOrUnknown, min: BandId): boolean =>
  bandRank(band) >= bandRank(min);

export const bandLabel = (band: BandOrUnknown): string =>
  band === 'unknown' ? 'not available' : BANDS[band].label;

/** Band for an already rounded integer AQI: the band is never taken from an unrounded value. */
export const bandForAqi = (aqiInt: number): BandId => {
  if (aqiInt <= 50) return 'good';
  if (aqiInt <= 100) return 'satisfactory';
  if (aqiInt <= 200) return 'moderate';
  if (aqiInt <= 300) return 'poor';
  if (aqiInt <= 400) return 'very_poor';
  return 'severe';
};

/** WHO 2021 24 h air quality guidelines (S-WHO). */
export const WHO_PM25_24H = 15;
export const WHO_PM10_24H = 45;

/** How many times the WHO 24 h PM2.5 guideline a concentration is, to one decimal. */
export const whoMultiplePm25 = (c: number): number => Math.round((c / WHO_PM25_24H) * 10) / 10;
