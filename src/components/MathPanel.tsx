import type { MathView } from '../../shared/engine/provenance.js';
import { Modal } from './Modal.js';

const TAG_TITLE: Record<string, string> = {
  SRC: 'Read from a cited source',
  DERIVED: 'Arithmetic on cited values',
  ASSUMPTION: 'Our assumption, shown with a range',
};

/** "Show the math": generated from the constants table, one formula and one provenance string per action. */
export default function MathPanel({
  view,
  onClose,
}: {
  view: MathView | null;
  onClose: () => void;
}) {
  return (
    <Modal
      id="math"
      open={view !== null}
      onClose={onClose}
      title={view === null ? 'Show the math' : `The math: ${view.title}`}
    >
      {view !== null && (
        <div className="math">
          <section aria-labelledby="math-formula">
            <h3 id="math-formula">Formula</h3>
            <p className="mono">{view.formula}</p>
          </section>
          <section aria-labelledby="math-figures">
            <h3 id="math-figures">Figures for this member</h3>
            <dl className="kv">
              {view.figures.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="small muted">
              Low, central and high are an envelope of unfavourable and favourable inputs, not a
              statistical confidence interval.
            </p>
          </section>
          {view.extras.length > 0 && (
            <section aria-labelledby="math-notes">
              <h3 id="math-notes">Details</h3>
              <ul>
                {view.extras.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="math-consts">
            <h3 id="math-consts">Constants used</h3>
            <ul className="consts">
              {view.constants.map((c) => (
                <li key={c.key}>
                  <p>
                    <strong>{c.label}</strong>: {c.value}{' '}
                    {c.unit !== '-' && <span className="muted">{c.unit}</span>}{' '}
                    <span className={`tag tag--${c.tag.toLowerCase()}`} title={TAG_TITLE[c.tag]}>
                      {c.tag}
                    </span>
                  </p>
                  <p className="small muted">{c.note}</p>
                  {c.sources.length > 0 && (
                    <p className="small">
                      {c.sources.map((s, i) => (
                        <span key={s.id}>
                          {i > 0 && ', '}
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.id}
                          </a>
                        </span>
                      ))}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="math-prov">
            <h3 id="math-prov">Where the method comes from</h3>
            <p>{view.provenance}</p>
            <p className="small muted">{view.confidence}</p>
            <p className="small muted">
              The ranking layer is our own composition of these published component models. No
              published model that ranks household actions by the share of daily inhaled PM2.5 they
              avoid was found.
            </p>
          </section>
        </div>
      )}
    </Modal>
  );
}
