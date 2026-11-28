import type { CommuteT } from '../schemas/profile.js';
import {
  SPEED,
  VR_CYCLE_TRANSIT,
  VR_SEATED_TRANSIT,
  VR_WALK_TRANSIT,
  Y_BUS_AC,
  Y_BUS_STOP,
  Y_CAR_AC,
  Y_METRO_CARRIAGE,
  Y_METRO_STATION,
  Y_WALK,
  yOpen,
} from './constants.js';
import { dose } from './units.js';

/** Commute exposure legs after Goel et al. 2015 (S-GOEL): C_leg = Y x C_out, D = C x VR x t. */
export interface CommuteLeg {
  label: string;
  minutes: number;
  /** Ratio of in-transit concentration to ambient. */
  y: number;
  vrLMin: number;
  /** Which Goel ratio entry was used, shown in Show the math. */
  basis: string;
}

const hasTransitAccess = (mode: CommuteT['mode']): boolean =>
  mode === 'bus_open' || mode === 'bus_ac' || mode === 'metro';

/** Legs of ONE trip. Returns [] for no commute. */
export function commuteLegs(c: CommuteT | null, cOut: number): CommuteLeg[] {
  if (c === null || c.mode === 'none' || c.km <= 0) return [];
  const mode = c.mode;
  const minutes = (c.km / SPEED[mode]) * 60;
  const open = yOpen(cOut);
  const openBasis = `open-mode ratio ${open} (Goel 3.2.1 bin for ambient ${cOut})`;
  const legs: CommuteLeg[] = [];
  if (hasTransitAccess(mode)) {
    legs.push({
      label: 'walk to the stop',
      minutes: c.accessWalkMin,
      y: Y_WALK,
      vrLMin: VR_WALK_TRANSIT,
      basis: 'walk ratio 1.4',
    });
    legs.push({
      label: mode === 'metro' ? 'wait at the station' : 'wait at the bus stop',
      minutes: c.waitMin,
      y: mode === 'metro' ? Y_METRO_STATION : Y_BUS_STOP,
      vrLMin: VR_SEATED_TRANSIT,
      basis: mode === 'metro' ? 'metro station ratio 1.3' : 'bus stop ratio 1.2',
    });
  }
  switch (mode) {
    case 'walk':
      legs.push({
        label: 'walk',
        minutes,
        y: Y_WALK,
        vrLMin: VR_WALK_TRANSIT,
        basis: 'walk ratio 1.4',
      });
      break;
    case 'cycle':
      legs.push({ label: 'cycle', minutes, y: open, vrLMin: VR_CYCLE_TRANSIT, basis: openBasis });
      break;
    case 'car_ac':
      legs.push({
        label: 'AC car',
        minutes,
        y: Y_CAR_AC,
        vrLMin: VR_SEATED_TRANSIT,
        basis: 'AC car ratio 0.5',
      });
      break;
    case 'bus_ac':
      legs.push({
        label: 'AC bus',
        minutes,
        y: Y_BUS_AC,
        vrLMin: VR_SEATED_TRANSIT,
        basis: 'AC bus ratio 1.2',
      });
      break;
    case 'metro':
      legs.push({
        label: 'metro carriage',
        minutes,
        y: Y_METRO_CARRIAGE,
        vrLMin: VR_SEATED_TRANSIT,
        basis: 'metro carriage ratio 0.8 (5 tours, 9 trips)',
      });
      break;
    case 'two_wheeler':
    case 'auto':
    case 'car_open':
    case 'bus_open':
      legs.push({
        label: mode.replace('_', ' '),
        minutes,
        y: open,
        vrLMin: VR_SEATED_TRANSIT,
        basis: openBasis,
      });
      break;
  }
  return legs;
}

export const legDose = (leg: CommuteLeg, cOut: number): number =>
  dose(leg.y * cOut, leg.vrLMin, leg.minutes);

/** Two trips a day. */
export const commuteMinutesPerDay = (legs: readonly CommuteLeg[]): number =>
  2 * legs.reduce((s, l) => s + l.minutes, 0);
export const commuteDosePerDay = (legs: readonly CommuteLeg[], cOut: number): number =>
  2 * legs.reduce((s, l) => s + legDose(l, cOut), 0);
