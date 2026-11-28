import { fmtKg } from '../../shared/engine/units.js';
import { fmtSavingKg } from '../../shared/explain/render.js';
import { TIP_TEXT } from '../../shared/health/rules.js';
import type {
  CommuteCo2Card as Card,
  CommuteCo2Row,
  PlanAction,
} from '../../shared/schemas/plan.js';
import { ACTION_TITLES } from '../../shared/engine/provenance.js';

const BASE_LABEL: Record<Card['baseMode'], string> = {
  two_wheeler: 'two-wheeler',
  auto: 'auto-rickshaw',
  car_ac: 'car',
  car_open: 'car',
};
const ALT_LABEL: Record<CommuteCo2Row['alt'], string> = {
  metro: 'By metro',
  bus: 'By bus',
  carpool: 'Carpool of three',
  walk_cycle: 'Walk or cycle',
};
const BASE_NAME: Record<Card['baseMode'], string> = {
  two_wheeler: 'a two-wheeler',
  auto: 'an auto',
  car_ac: 'a car',
  car_open: 'a car',
};

/** CO2-only card: kg per week as ranges; no dose, percentage or exposure statement (spec 5.7). */
export function CommuteCo2Card({
  card,
  action,
  onMath,
}: {
  card: Card;
  action: PlanAction | undefined;
  onMath: (a: PlanAction) => void;
}) {
  const note = (alt: CommuteCo2Row['alt'], crosses: boolean): string | null => {
    if (alt === 'walk_cycle') {
      return 'Active travel raises your inhaled dose per trip but physical activity usually outweighs it unless the air is severe; prefer quieter streets and avoid the worst hours.';
    }
    if (!crosses) return null;
    if (alt === 'metro' || alt === 'bus')
      return `Range includes zero: ${alt} is not automatically lower than ${BASE_NAME[card.baseMode]}.`;
    return 'Range includes zero.';
  };
  return (
    <section className="card commute" aria-labelledby="commute-h" data-testid="commute-card">
      <h2 id="commute-h" className="card__title">
        {ACTION_TITLES.commute_co2_card}
      </h2>
      <p className="muted small">
        About {String(card.kmPerWeek)} km per week by {BASE_LABEL[card.baseMode]}. This is a climate
        effect (and, with less local traffic, a community benefit); it is not a change in the PM2.5
        you breathe.
      </p>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">
            Estimated kilograms of CO2 per week now and by alternative
          </caption>
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">CO2 per week</th>
              <th scope="col">Compared with now</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Now, by {BASE_LABEL[card.baseMode]}</th>
              <td>
                about {fmtKg(card.nowKg.central)} kg (range {fmtKg(card.nowKg.min)}-
                {fmtKg(card.nowKg.max)})
              </td>
              <td>-</td>
            </tr>
            {card.rows.map((r) => {
              const n = note(r.alt, r.crossesZero);
              return (
                <tr key={r.alt}>
                  <th scope="row">{ALT_LABEL[r.alt]}</th>
                  <td>
                    about {fmtKg(r.altKg.central)} kg (range {fmtKg(r.altKg.min)}-
                    {fmtKg(r.altKg.max)})
                  </td>
                  <td>
                    {fmtSavingKg(r.savedKg)}
                    {n !== null && <span className="cell-note">{n}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted">
        Assumed occupancy: two-wheeler one rider; car{' '}
        {card.carOccupancy === 1 ? 'you alone' : `${String(card.carOccupancy)} people`}; auto 2
        passengers; carpool 3 people. Tailpipe emissions only; metro and carpool values are
        assumptions.
      </p>
      <p className="small">{TIP_TEXT['commute_alternatives_note']}</p>
      {action !== undefined && (
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            onMath(action);
          }}
          aria-label="Show the math: your commute's emissions"
        >
          Show the math
        </button>
      )}
    </section>
  );
}
