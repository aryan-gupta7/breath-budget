import { BANDS, type BandId } from '../../shared/aqi/bands.js';

const GLYPHS: Record<(typeof BANDS)[BandId]['glyph'], string> = {
  circle: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z',
  square: 'M5 5h14v14H5z',
  diamond: 'M12 3l9 9-9 9-9-9z',
  triangle: 'M12 4l9 16H3z',
  hexagon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z',
  octagon: 'M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z',
};

/** Colour + glyph + text label, so the band is never conveyed by colour alone (WCAG 1.4.1). */
export function AqiChip({ band, label }: { band: BandId; label?: string }) {
  const b = BANDS[band];
  return (
    <span className={`aqi-chip aqi-chip--${band}`}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d={GLYPHS[b.glyph]} fill="currentColor" />
      </svg>
      <span>{label ?? b.label}</span>
    </span>
  );
}
