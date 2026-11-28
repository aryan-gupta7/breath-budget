import { describe, expect, it } from 'vitest';
import { jsonSchemaFor } from './llm.js';

describe('Gemini output schema', () => {
  it('is a closed object with the per-request action enum and no $schema key', () => {
    const s = jsonSchemaFor(['purifier_bedroom', 'limit_outdoor_time']) as Record<string, unknown>;
    expect(s['$schema']).toBeUndefined();
    expect(s['additionalProperties']).toBe(false);
    expect(JSON.stringify(s)).toContain('"enum":["purifier_bedroom","limit_outdoor_time"]');
    expect(s['required']).toEqual(['headline', 'household_note', 'actions', 'caveat']);
  });
});
