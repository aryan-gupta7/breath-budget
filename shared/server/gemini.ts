import {
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  ThinkingLevel,
  ApiError,
} from '@google/genai';

/**
 * The only file that imports @google/genai (kept out of the client bundle by lint).
 * Documented pattern: responseMimeType application/json plus responseJsonSchema.
 */
export type ThinkingLevelName = 'minimal' | 'low' | 'medium' | 'high';

export interface GeminiArgs {
  apiKey: string;
  model: string;
  thinkingLevel: ThinkingLevelName;
  system: string;
  contents: string;
  jsonSchema: unknown;
  timeoutMs: number;
}

export class UpstreamError extends Error {
  readonly kind: 'rate_limit' | 'timeout' | 'error';
  readonly status: number;
  constructor(kind: 'rate_limit' | 'timeout' | 'error', status: number) {
    super(`gemini ${kind} ${String(status)}`);
    this.name = 'UpstreamError';
    this.kind = kind;
    this.status = status;
  }
}

const LEVELS: Record<ThinkingLevelName, ThinkingLevel> = {
  minimal: ThinkingLevel.MINIMAL,
  low: ThinkingLevel.LOW,
  medium: ThinkingLevel.MEDIUM,
  high: ThinkingLevel.HIGH,
};

const CATEGORIES = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
];

export async function callGemini(args: GeminiArgs): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: args.apiKey });
  try {
    const res = await ai.models.generateContent({
      model: args.model,
      contents: args.contents,
      config: {
        systemInstruction: args.system,
        responseMimeType: 'application/json',
        responseJsonSchema: args.jsonSchema,
        temperature: 0.2,
        maxOutputTokens: 900,
        thinkingConfig: { thinkingLevel: LEVELS[args.thinkingLevel] },
        safetySettings: CATEGORIES.map((category) => ({
          category,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        })),
        abortSignal: AbortSignal.timeout(args.timeoutMs),
      },
    });
    return res.text ?? '';
  } catch (err) {
    if (err instanceof ApiError) {
      throw new UpstreamError(err.status === 429 ? 'rate_limit' : 'error', err.status);
    }
    const name = err instanceof Error ? err.name : '';
    if (name === 'TimeoutError' || name === 'AbortError') throw new UpstreamError('timeout', 0);
    throw new UpstreamError('error', 0);
  }
}
