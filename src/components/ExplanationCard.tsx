import type { Explanation } from '../../shared/schemas/llm.js';
import type { ExplainResponse } from '../../shared/schemas/llm.js';

export type ExplanationMeta =
  | { kind: 'rules'; reason: 'no_key' | 'unavailable' | 'offline' }
  | { kind: 'llm' }
  | { kind: 'mixed' };

const BADGE: Record<string, string> = {
  llm: 'AI-written wording (Gemini); every number comes from the calculator',
  mixed: 'Partly AI-written, partly rule-based; every number comes from the calculator',
  no_key: 'Rule-based explanation (no AI key configured)',
  unavailable: 'Rule-based explanation (AI unavailable right now)',
  offline: 'Rule-based explanation (offline)',
};

export const metaFromResponse = (r: ExplainResponse | null): ExplanationMeta => {
  if (r === null) return { kind: 'rules', reason: 'unavailable' };
  if (r.source === 'llm') return { kind: 'llm' };
  if (r.source === 'mixed') return { kind: 'mixed' };
  return { kind: 'rules', reason: r.fallbackReason === 'no_key' ? 'no_key' : 'unavailable' };
};

/** Renders text nodes only (no HTML), so hostile model text is shown literally. */
export function ExplanationCard({
  explanation,
  meta,
  loading,
  render,
}: {
  explanation: Explanation;
  meta: ExplanationMeta;
  loading: boolean;
  render: (t: string) => string;
}) {
  const label = meta.kind === 'rules' ? BADGE[meta.reason] : BADGE[meta.kind];
  return (
    <section className="card explain" aria-labelledby="explain-h" aria-busy={loading}>
      <h2 id="explain-h" className="card__title">
        {render(explanation.headline)}
      </h2>
      <p className="lead">{render(explanation.household_note)}</p>
      <p className="badge-line" data-testid="ai-badge">
        <span className={`tag ${meta.kind === 'rules' ? 'tag--low' : 'tag--ai'}`}>{label}</span>
      </p>
      <p role="status" className="small muted">
        {loading ? 'Writing explanation...' : ''}
      </p>
      <p className="small muted">{render(explanation.caveat)}</p>
    </section>
  );
}
