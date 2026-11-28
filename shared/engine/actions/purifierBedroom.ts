import {
  ELECTRICITY_RS,
  GRID_EF,
  PURIFIER_CADR_PER_W,
  PURIFIER_DERATE,
  PURIFIER_FIELD_CAP,
  SLEEP_MIN,
} from '../constants.js';
import { homeAchFor } from '../day.js';
import { m3hToCfm } from '../units.js';
import {
  bedroomReduction,
  purifierRunsAtNight,
  ratedCadrM3h,
  rangeOf,
  type ActionCtx,
  type ActionEval,
} from './common.js';

/**
 * Bedroom purifier: R = min(mass-balance reduction, field cap); avoided = R x the sleeping dose.
 * Recirculating-filter term of Nazaroff 2004 capped by the field mean of Ebrahimifakhar 2024.
 */
export function purifierBedroom(ctx: ActionCtx): ActionEval {
  const { h, m, base } = ctx;
  if (purifierRunsAtNight(h)) return { kind: 'excluded', reason: 'already_in_baseline' };
  const a = homeAchFor(h);
  const rated = ratedCadrM3h(h);
  const sleepDose = base.env.sleep.doseUg;
  const ev = (derate: number, cap: number) => bedroomReduction(h, a, derate, cap, rated);
  const lo = ev(PURIFIER_DERATE.pess, PURIFIER_FIELD_CAP.pess);
  const ce = ev(PURIFIER_DERATE.central, PURIFIER_FIELD_CAP.central);
  const hi = ev(PURIFIER_DERATE.opt, PURIFIER_FIELD_CAP.opt);

  // electricity: W = rated cfm / (cfm per W); kWh/week = W x sleep hours x 7 / 1000
  const cfm = m3hToCfm(rated);
  const sleepH = SLEEP_MIN[m.ageGroup] / 60;
  const kwh = (cfmPerW: number) => ((cfm / cfmPerW) * sleepH * 7) / 1000;
  const kgOf = (cfmPerW: number, ef: number) => -kwh(cfmPerW) * ef;
  const inrOf = (cfmPerW: number, tariff: number) => -kwh(cfmPerW) * tariff;

  return {
    kind: 'ok',
    out: {
      ug: rangeOf(lo.reduction * sleepDose, ce.reduction * sleepDose, hi.reduction * sleepDose),
      kg: rangeOf(
        kgOf(PURIFIER_CADR_PER_W.pess, GRID_EF.pess),
        kgOf(PURIFIER_CADR_PER_W.central, GRID_EF.central),
        kgOf(PURIFIER_CADR_PER_W.opt, GRID_EF.opt),
      ),
      inr: rangeOf(
        inrOf(PURIFIER_CADR_PER_W.pess, ELECTRICITY_RS.pess),
        inrOf(PURIFIER_CADR_PER_W.central, ELECTRICITY_RS.central),
        inrOf(PURIFIER_CADR_PER_W.opt, ELECTRICITY_RS.opt),
      ),
      rupeesBasis: 'net',
      assumptions: [
        'PURIFIER_DERATE',
        'PURIFIER_FIELD_CAP',
        'PURIFIER_TARGET_ACH',
        'P_PENETRATION',
        'K_DEPOSITION',
        'ACH_CLOSED',
        'PURIFIER_CADR_PER_W',
        'GRID_EF',
      ],
      sources: [
        'S-NAZAROFF',
        'S-SHAUGH',
        'S-EBRAHIM',
        'S-CHEEK',
        'S-PURHOME',
        'S-ENERGYSTAR',
        'S-STROM',
      ],
      noteIds:
        ce.model < PURIFIER_FIELD_CAP.central
          ? ['bedroom_not_sealed', 'unit_undersized']
          : ['bedroom_not_sealed'],
      idealModelReductionPct: ce.model * 100,
    },
  };
}
