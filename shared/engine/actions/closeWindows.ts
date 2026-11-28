import type { HouseholdT, MemberT } from '../../schemas/profile.js';
import { ACH_CLOSED, BIOMASS_KITCHEN_INCREMENT, BURN_MULT } from '../constants.js';
import { computeDay, type DayScenario } from '../day.js';
import { transientFactor } from '../indoor.js';
import { rangeOf, withOwnedPurifier, type ActionCtx, type ActionEval } from './common.js';

interface Scn {
  aNew: number;
  burnMult: number;
  biomassIncrement: number;
}
const CENTRAL: Scn = {
  aNew: ACH_CLOSED.central,
  burnMult: BURN_MULT.central,
  biomassIncrement: BIOMASS_KITCHEN_INCREMENT.central,
};
/** Unfavourable end: strongest sources and the leakiest closed state; favourable: the opposite. */
const LOW: Scn = {
  aNew: ACH_CLOSED.pess,
  burnMult: BURN_MULT.pess,
  biomassIncrement: BIOMASS_KITCHEN_INCREMENT.pess,
};
const HIGH: Scn = {
  aNew: ACH_CLOSED.opt,
  burnMult: BURN_MULT.opt,
  biomassIncrement: BIOMASS_KITCHEN_INCREMENT.opt,
};

/** avoided = (D_before - D_closed_steady) x (1 - f), f the time-mean transient factor (spec 5.7). */
export function avoidedByClosing(h: HouseholdT, m: MemberT, cOut: number, s: Scn): number {
  const common: DayScenario = { burnMult: s.burnMult, biomassIncrement: s.biomassIncrement };
  const before = computeDay(h, m, cOut, withOwnedPurifier(h, common));
  const after = computeDay(
    h,
    m,
    cOut,
    withOwnedPurifier(h, { ...common, achHome: s.aNew, homeClosed: true }),
  );
  return (before.totalUg - after.totalUg) * (1 - transientFactor(s.aNew));
}

export function closeWindows(ctx: ActionCtx): ActionEval {
  const { h, m, cOut } = ctx;
  if (h.windowHabit === 'closed') return { kind: 'excluded', reason: 'not_applicable' };
  const range = (member: MemberT) =>
    rangeOf(
      avoidedByClosing(h, member, cOut, LOW),
      avoidedByClosing(h, member, cOut, CENTRAL),
      avoidedByClosing(h, member, cOut, HIGH),
    );
  return {
    kind: 'ok',
    out: {
      ug: range(m),
      perMemberUg: range,
      assumptions: [
        'ACH_CLOSED',
        'ACH_OPEN',
        'ACH_MIXED',
        'A_LEAK',
        'P_PENETRATION',
        'K_DEPOSITION',
        'TRANSIENT_T',
      ],
      sources: ['S-NAZAROFF', 'S-CONTAM', 'S-MOHFW'],
      noteIds: [],
    },
  };
}
