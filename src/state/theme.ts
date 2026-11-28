import { safeStorage } from '../data/cache.js';

export type ThemePref = 'system' | 'light' | 'dark';
const KEY = 'bb:v1:theme';

export const readThemePref = (): ThemePref => {
  const v = safeStorage()?.getItem(KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
};

export const systemPrefersDark = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches;

export const effectiveTheme = (pref: ThemePref): 'light' | 'dark' =>
  pref === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : pref;

/** Sets data-theme (the Arc foundation reads it) and remembers the preference. */
export function applyTheme(pref: ThemePref): void {
  document.documentElement.dataset['theme'] = effectiveTheme(pref);
  try {
    if (pref === 'system') safeStorage()?.removeItem(KEY);
    else safeStorage()?.setItem(KEY, pref);
  } catch {
    /* ignore */
  }
}
