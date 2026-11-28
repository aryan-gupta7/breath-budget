import { ACTION_TITLES } from '../../shared/engine/provenance.js';
import { fmtKg, fmtUg } from '../../shared/engine/units.js';
import { fmtPctRange } from '../../shared/explain/render.js';
import type { NoteId, Plan, PlanAction, Verdict } from '../../shared/schemas/plan.js';
import { Badge } from './ui/Badge.js';

const VERDICT: Record<
  Verdict,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }
> = {
  recommend: { label: 'Expected to help', tone: 'success' },
  uncertain: { label: 'Benefit uncertain', tone: 'warning' },
  tradeoff: { label: 'May increase exposure', tone: 'danger' },
  co2_only: { label: 'Carbon only', tone: 'neutral' },
};

const NOTE_TEXT: Record<NoteId, string> = {
  stop_source_first: 'Close windows only after the smoke source is stopped or moved outside.',
  co_closed_room: 'Burning charcoal, wood or coal in a closed room risks carbon monoxide.',
  bedroom_not_sealed:
    'Keep the door mostly closed but not sealed: a purifier removes particles, not CO2.',
  unit_undersized:
    'Your unit is smaller than the recommended size, so its modelled effect is lower.',
  already_running:
    'A purifier already runs in your bedroom at night, so it is part of your baseline.',
};

const SIZE_TEXT = {
  small: 'a small effect',
  moderate: 'a moderate effect',
  large: 'a large effect',
} as const;

interface Props {
  action: PlanAction;
  plan: Plan;
  /** Explanation text for this action, tokens already expanded. */
  why: string | undefined;
  howSure: string | undefined;
  onMath: (a: PlanAction) => void;
}

export function ActionCard({ action: a, plan, why, howSure, onMath }: Props) {
  const v = VERDICT[a.verdict];
  const kg = a.kgCO2PerWeek?.central;
  return (
    <article className="action" aria-labelledby={`act-${a.id}`} data-action={a.id}>
      <header className="action__head">
        {a.rank !== null && (
          <span className="action__rank" aria-label={`Rank ${String(a.rank)}`}>
            {a.rank}
          </span>
        )}
        <h3 id={`act-${a.id}`}>{ACTION_TITLES[a.id]}</h3>
      </header>
      <div className="action__badges">
        <Badge tone={v.tone}>{v.label}</Badge>
        <Badge tone="neutral">
          {a.confidence === 'medium' ? 'Moderate confidence' : 'Low confidence'}
        </Badge>
      </div>

      {a.quantified && a.pctDoseAvoided !== undefined ? (
        <p className="action__figure" data-testid={`fig-${a.id}`}>
          {fmtPctRange(a.pctDoseAvoided)}
        </p>
      ) : (
        <p className="action__figure action__figure--words" data-testid={`fig-${a.id}`}>
          {a.verdict === 'tradeoff'
            ? 'May increase your exposure at home. No percentage is shown because it rests on assumed smoke rates.'
            : !plan.quantified
              ? `${SIZE_TEXT[a.sizeWord ?? 'small']} that we cannot put a number on for your home`
              : `${SIZE_TEXT[a.sizeWord ?? 'small']}. Shown in words because the inputs behind it are assumptions.`}
        </p>
      )}
      {a.quantified && a.ugAvoided !== undefined && (
        <p className="small">
          About {fmtUg(a.ugAvoided.central)} ug of PM2.5 less inhaled per day (central estimate).
        </p>
      )}
      {kg !== undefined && (
        <p className="small">
          Carbon: about {fmtKg(kg)} kg CO2 per week {kg < 0 ? 'more (electricity)' : 'less'}
          {a.rupeesPerWeek !== undefined && (
            <>
              ; cost about Rs {String(Math.abs(Math.round(a.rupeesPerWeek.central)))} per week{' '}
              {a.rupeesPerWeek.central < 0 ? 'more' : 'saved'}
            </>
          )}
          .
        </p>
      )}
      {why !== undefined && <p className="action__why">{why}</p>}
      {a.noteIds.length > 0 && (
        <ul className="notes">
          {a.noteIds.map((n) => (
            <li key={n}>{NOTE_TEXT[n]}</li>
          ))}
        </ul>
      )}
      {howSure !== undefined && <p className="small muted">{howSure}</p>}
      <button
        type="button"
        className="link-btn"
        onClick={() => {
          onMath(a);
        }}
        aria-label={`Show the math: ${ACTION_TITLES[a.id]}`}
      >
        Show the math
      </button>
    </article>
  );
}
