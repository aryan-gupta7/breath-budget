import { OUTDOOR_OTHER_MIN, OUTDOOR_SHIFT_ADHERENCE } from '../constants.js';
import { computeDay } from '../day.js';
import {
  baselineScenario,
  rangeOf,
  withOwnedPurifier,
  type ActionCtx,
  type ActionEval,
} from './common.js';

/**
 * Move a share of the outdoor minutes (errands, play) indoors. Qualitative display only: the
 * adherence and the default outdoor minutes are our assumptions (spec 5.6 display rule).
 */
export function limitOutdoor(ctx: ActionCtx): ActionEval {
  const { h, m, cOut, base } = ctx;
  const outdoor = OUTDOOR_OTHER_MIN[m.ageGroup];
  if (outdoor <= 0) return { kind: 'excluded', reason: 'not_applicable' };
  const avoided = (adherence: number): number => {
    const scen = withOwnedPurifier(h, {
      ...baselineScenario(h),
      outdoorShiftMin: adherence * outdoor,
    });
    return base.totalUg - computeDay(h, m, cOut, scen).totalUg;
  };
  return {
    kind: 'ok',
    out: {
      ug: rangeOf(
        avoided(OUTDOOR_SHIFT_ADHERENCE.pess),
        avoided(OUTDOOR_SHIFT_ADHERENCE.central),
        avoided(OUTDOOR_SHIFT_ADHERENCE.opt),
      ),
      assumptions: ['OUTDOOR_SHIFT_ADHERENCE', 'ACH_CLOSED', 'P_PENETRATION'],
      sources: ['S-MOHFW'],
      noteIds: [],
    },
  };
}
