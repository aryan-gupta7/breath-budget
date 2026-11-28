import type { BandOrUnknown } from '../../shared/aqi/bands.js';
import {
  CAQM_LINE,
  CAQM_URL,
  HEALTH_FOOTER,
  adviceFor,
  showCaqmLine,
} from '../../shared/health/rules.js';
import type { HouseholdT, MemberT } from '../../shared/schemas/profile.js';

export function HealthCard({
  band,
  member,
  household,
  label,
}: {
  band: BandOrUnknown;
  member: MemberT;
  household: HouseholdT;
  label: string;
}) {
  const a = adviceFor(band, member, household);
  return (
    <section className="card" aria-labelledby="health-h">
      <h2 id="health-h" className="card__title">
        Health guidance for {label}
      </h2>
      <p className="lead">{a.level}</p>
      <ul className="rules">
        {a.rules.map((r) => (
          <li key={r.id}>{r.text}</li>
        ))}
      </ul>
      <div className="callout">
        <h3>Masks</h3>
        <p>{a.mask.text}</p>
        {a.mask.extra.map((e) => (
          <p key={e} className="small">
            {e}
          </p>
        ))}
      </div>
      {showCaqmLine(household) && (
        <p className="small">
          {CAQM_LINE.replace(CAQM_URL, '')}
          <a href={CAQM_URL} target="_blank" rel="noopener noreferrer">
            {CAQM_URL}
          </a>
        </p>
      )}
      <p className="small muted">{HEALTH_FOOTER}</p>
    </section>
  );
}
