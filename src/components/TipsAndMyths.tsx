import { MYTH_TEXT, TIP_TEXT } from '../../shared/health/rules.js';
import type { Plan } from '../../shared/schemas/plan.js';

export function TipsAndMyths({ plan }: { plan: Plan }) {
  return (
    <section className="card" aria-labelledby="tips-h">
      <h2 id="tips-h" className="card__title">
        Small habits and myths
      </h2>
      <ul className="tips">
        {plan.tips
          .filter((t) => t !== 'commute_alternatives_note')
          .map((t) => (
            <li key={t}>{TIP_TEXT[t]}</li>
          ))}
      </ul>
      <h3>Things people try that do not protect you</h3>
      <ul className="myths">
        {plan.mythFlags.map((m) => {
          const x = MYTH_TEXT[m];
          if (x === undefined) return null;
          return (
            <li key={m}>
              <span className={`tag ${x.badge === 'Not recommended' ? 'tag--bad' : 'tag--low'}`}>
                {x.badge}
              </span>{' '}
              <strong>{x.title}.</strong> {x.reason}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
