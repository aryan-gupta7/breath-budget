import { MASK_EFF_CASUAL, MASK_EFF_CHECKED } from '../constants.js';
import { rangeOf, type ActionCtx, type ActionEval } from './common.js';

const N95_GROUPS = new Set(['teen12to17', 'adult', 'elderly']);
const MODES = new Set([
  'two_wheeler',
  'auto',
  'bus_open',
  'bus_ac',
  'car_open',
  'cycle',
  'walk',
  'metro',
]);

/**
 * Mask on the commute legs only: avoided = eff x D_commute with eff = 1 - total inward leakage
 * (Cherrie 2018). Never for under-12s.
 */
export function n95Commute(ctx: ActionCtx): ActionEval {
  const { m, base } = ctx;
  const c = m.commute;
  if (c === null || !MODES.has(c.mode) || c.km <= 0)
    return { kind: 'excluded', reason: 'not_applicable' };
  if (!N95_GROUPS.has(m.ageGroup)) return { kind: 'excluded', reason: 'age' };
  const eff = m.maskFit === 'checked' ? MASK_EFF_CHECKED : MASK_EFF_CASUAL;
  const d = base.env.commute.doseUg;
  return {
    kind: 'ok',
    out: {
      ug: rangeOf(eff.pess * d, eff.central * d, eff.opt * d),
      assumptions: [
        m.maskFit === 'checked' ? 'MASK_EFF_CHECKED' : 'MASK_EFF_CASUAL',
        'Y_OPEN_BY_AMBIENT',
        'Y_FIXED',
        'SPEED_KMH',
        'VR_TRANSIT',
        'ACCESS_WAIT',
      ],
      sources: ['S-CHERRIE', 'S-N95TIL', 'S-GOEL', 'S-MOHFW'],
      noteIds: [],
    },
  };
}
