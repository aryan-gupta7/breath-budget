import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BANDS, BAND_IDS } from '../../shared/aqi/bands.js';

/** Contrast gate (spec 11.4): tokens are read from the CSS files themselves, so a token change fails the build. */
const read = (p: string): string => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = `${read('../../src/components/arc/foundation.css')}\n${read('../../src/styles/tokens.css')}`;

type Theme = 'light' | 'dark';
const vars = (theme: Theme): Record<string, string> => {
  const out: Record<string, string> = {};
  const blocks = css.split('}');
  for (const b of blocks) {
    const i = b.indexOf('{');
    if (i < 0) continue;
    const sel = b
      .slice(0, i)
      .trim()
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .trim();
    const isRoot = sel === ':root';
    const isDark = /^:root\[data-theme=['"]dark['"]\]$/.test(sel);
    const isGreen = /^:root\[data-accent=['"]green['"]\]$/.test(sel);
    const isDarkGreen = /^:root\[data-theme=['"]dark['"]\]\[data-accent=['"]green['"]\]$/.test(sel);
    const applies = isRoot || isGreen || (theme === 'dark' && (isDark || isDarkGreen));
    if (!applies) continue;
    for (const m of b.slice(i + 1).matchAll(/--([\w-]+)\s*:\s*([^;]+);/g))
      out[m[1]!] = (m[2]!).trim();
  }
  return out;
};

const resolve = (v: Record<string, string>, name: string): string => {
  let val = v[name] ?? '';
  for (let n = 0; n < 6; n++) {
    const m = /^var\(--([\w-]+)\)$/.exec(val);
    if (m === null) break;
    val = v[m[1]!] ?? '';
  }
  return val;
};

const lin = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (color: string): number => {
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  if (hex !== null) {
    const n = parseInt(hex[1]!, 16);
    return (
      0.2126 * lin(((n >> 16) & 255) / 255) +
      0.7152 * lin(((n >> 8) & 255) / 255) +
      0.0722 * lin((n & 255) / 255)
    );
  }
  const ok = /^oklch\(\s*([\d.]+)%\s+0\s+0\s*\)$/.exec(color);
  if (ok !== null) return (Number(ok[1]) / 100) ** 3; // achromatic oklch: Y = L^3
  throw new Error(`cannot parse colour: ${color}`);
};
const ratio = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe.each(['light', 'dark'] as const)('contrast tokens (%s)', (theme) => {
  const v = vars(theme);
  const c = (n: string): string => resolve(v, n);
  const page = c('background');

  it('AQI chip text on its background is at least 4.5:1 for all six bands (both themes)', () => {
    for (const id of BAND_IDS) {
      expect(ratio(c(`band-${id}-fg`), c(`band-${id}-bg`)), id).toBeGreaterThanOrEqual(4.5);
      expect(c(`band-${id}-bg`).toLowerCase()).toBe(BANDS[id].chipBg.toLowerCase());
      expect(c(`band-${id}-fg`).toLowerCase()).toBe(BANDS[id].chipText.toLowerCase());
    }
  });
  it('chip and field borders reach 3:1 against the page (WCAG 1.4.11)', () => {
    expect(ratio(c('chip-border'), page)).toBeGreaterThanOrEqual(3);
    expect(ratio(c('field-border'), page)).toBeGreaterThanOrEqual(3);
    expect(ratio(c('field-border'), c('surface'))).toBeGreaterThanOrEqual(3);
  });
  it('body, secondary text, links and errors are at least 4.5:1', () => {
    for (const bg of ['background', 'surface', 'surface-muted']) {
      expect(ratio(c('foreground'), c(bg))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(c('text-secondary'), c(bg)), `secondary on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(ratio(c('link'), page)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(c('link'), c('surface'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(c('error'), page)).toBeGreaterThanOrEqual(4.5);
  });
  it('banner text on banner backgrounds is at least 4.5:1', () => {
    expect(ratio(c('warn-fg'), c('warn-bg'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(c('info-fg'), c('info-bg'))).toBeGreaterThanOrEqual(4.5);
  });
  it('selected pills (page colour on accent-strong) are at least 4.5:1', () => {
    expect(ratio(page, c('accent-strong'))).toBeGreaterThanOrEqual(4.5);
  });
});
