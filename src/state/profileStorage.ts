import { z } from 'zod';
import { Household, type HouseholdT } from '../../shared/schemas/profile.js';
import { Place } from './placeSchema.js';
import type { Place as PlaceT } from '../../shared/data/air.js';
import { safeStorage } from '../data/cache.js';

const PROFILE_KEY = 'bb:v1:profile';
const PLACE_KEY = 'bb:v1:place';
const Saved = z.object({ household: Household, focusId: z.string().regex(/^m[0-9]{1,2}$/) });

export interface SavedProfile {
  household: HouseholdT;
  focusId: string;
}

/** zod-validated read: anything invalid is discarded. */
export function loadProfile(): SavedProfile | null {
  try {
    const raw = safeStorage()?.getItem(PROFILE_KEY);
    if (raw === null || raw === undefined) return null;
    const p = Saved.safeParse(JSON.parse(raw));
    return p.success ? p.data : null;
  } catch {
    return null;
  }
}

export function saveProfile(p: SavedProfile): void {
  try {
    safeStorage()?.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch {
    /* storage is optional */
  }
}

export function loadPlace(): PlaceT | null {
  try {
    const raw = safeStorage()?.getItem(PLACE_KEY);
    if (raw === null || raw === undefined) return null;
    const p = Place.safeParse(JSON.parse(raw));
    return p.success ? p.data : null;
  } catch {
    return null;
  }
}

export function savePlace(p: PlaceT): void {
  try {
    safeStorage()?.setItem(PLACE_KEY, JSON.stringify(p));
  } catch {
    /* storage is optional */
  }
}
