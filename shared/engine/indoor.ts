import { A_LEAK, K_DEPOSITION, P_PENETRATION, TRANSIENT_T } from './constants.js';

/**
 * Single-zone indoor mass balance after Nazaroff (2004) (S-NAZAROFF), written per unit volume:
 *   C_in = (a * P_eff * C_out + S / V) / (a + k + Q / V)
 * a = air exchange (1/h), P_eff = penetration on the incoming air, k = deposition (1/h),
 * S = source (ug/h), V = volume (m3), Q = recirculating-filter clean air delivery (m3/h).
 */
export interface MassBalance {
  /** Total air exchange, 1/h. */
  a: number;
  pEff: number;
  k: number;
  cOut: number;
  /** Indoor source, ug/h. */
  sourceUgPerH: number;
  volumeM3: number;
  /** Effective CADR, m3/h. */
  qM3h: number;
}

export const indoorConcentration = (m: MassBalance): number =>
  (m.a * m.pEff * m.cOut + m.sourceUgPerH / m.volumeM3) / (m.a + m.k + m.qM3h / m.volumeM3);

/**
 * Penetration for the whole exchange. Nazaroff: P multiplies only the leakage path. Closed =
 * all exchange through leakage (P_eff = P); open or mixed = A_LEAK at P plus the rest at 1.
 */
export const effectivePenetration = (a: number, closed: boolean): number => {
  const p = P_PENETRATION.central;
  if (closed) return p;
  const leak = A_LEAK.central;
  return (p * leak + (a - leak)) / a;
};

/** Infiltration factor with no source and no purifier: P * a / (a + k) (closed values). */
export const infiltrationFactor = (a: number, p = P_PENETRATION.central): number =>
  (p * a) / (a + K_DEPOSITION.central);

/** Reduction from a recirculating filter: (Q/V) / (a + k + Q/V); P cancels. */
export const purifierReductionModel = (qM3h: number, volumeM3: number, a: number): number => {
  const qv = qM3h / volumeM3;
  return qv / (a + K_DEPOSITION.central + qv);
};

/** Time-mean factor f after a step change in a: (1 - exp(-lambda T)) / (lambda T), lambda = a + k. */
export const transientFactor = (aNew: number, hours = TRANSIENT_T.central): number => {
  const lambda = aNew + K_DEPOSITION.central;
  return (1 - Math.exp(-lambda * hours)) / (lambda * hours);
};

/** Contribution of a source scales as 1 / (a + k); ratio of closing from aOpen to aClosed. */
export const sourceScaling = (aFrom: number, aTo: number): number =>
  (aFrom + K_DEPOSITION.central) / (aTo + K_DEPOSITION.central);
