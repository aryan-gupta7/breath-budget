import {
  ExplainResponseSchema,
  type Explanation,
  type ExplainRequestT,
  type ExplainResponse,
} from '../../shared/schemas/llm.js';

/** POST /api/explain with a timeout. Any failure returns null and the caller keeps the local templates. */
export async function fetchExplanation(
  body: ExplainRequestT,
  signal?: AbortSignal,
  fetchFn: typeof fetch = (...a) => fetch(...a),
): Promise<ExplainResponse | null> {
  const timeout = AbortSignal.timeout(14_000);
  const sig = signal === undefined ? timeout : AbortSignal.any([signal, timeout]);
  try {
    const res = await fetchFn('/api/explain', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: sig,
    });
    if (!res.ok) return null;
    const parsed = ExplainResponseSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    const d = parsed.data;
    const r: ExplainResponse = {
      source: d.source,
      lang: 'en',
      requestId: d.requestId,
      explanation: d.explanation as Explanation,
      replacedFields: d.replacedFields,
      allowedActionIds: d.allowedActionIds,
      ...(d.model === undefined ? {} : { model: d.model }),
      ...(d.fallbackReason === undefined ? {} : { fallbackReason: d.fallbackReason }),
    };
    return r;
  } catch {
    return null;
  }
}

/** Small in-memory memo so an unchanged plan does not call the API twice. */
const memo = new Map<string, ExplainResponse>();
export const memoKey = (body: ExplainRequestT): string => JSON.stringify(body);
export const memoGet = (k: string): ExplainResponse | undefined => memo.get(k);
export const memoSet = (k: string, v: ExplainResponse): void => {
  if (memo.size > 20) memo.clear();
  memo.set(k, v);
};
