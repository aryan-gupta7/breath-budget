import type { ActionIdT, PlanAction, Plan, SizeWord } from '../schemas/plan.js';
import type { Explanation } from '../schemas/llm.js';

/**
 * Rule-based explanation templates (English; spec 7.9). Same output type and token grammar as
 * the LLM, used as the no-key explainer and as the per-field replacement. No digits anywhere:
 * every figure is a {token} that render.ts fills from the engine.
 */
export const sizePhrase = (w: SizeWord | null, wholePlanUnquantified: boolean): string => {
  const word = w ?? 'small';
  if (wholePlanUnquantified) return `a ${word} effect that we cannot put a number on for your home`;
  return `a ${word} effect`;
};

export const HOW_SURE = {
  medium: 'Moderate confidence: based on field studies and a simple room model.',
  low: 'Low confidence: few measurements exist for homes like yours.',
} as const;

export const CAVEAT =
  'These are model-based estimates with wide ranges, not measurements and not medical advice. For health concerns, talk to a doctor.';

export const headlineText = (bandKnown: boolean): string =>
  bandKnown
    ? 'Air today is {band}. Here is what would help your household most.'
    : 'We could not work out today’s air band. Here is what would help your household most.';

export const householdNote = (plan: Plan): string =>
  plan.quantified
    ? 'On a day like this, the person you selected is estimated to inhale {baseline_ug} of PM2.5. The steps below are ranked by the estimated share of that amount they could avoid.'
    : 'Smoke from something burning indoors, or from cooking on wood or dung, makes your home’s numbers too uncertain to print, so the steps below are described in words, not figures.';

export function whyText(a: PlanAction, plan: Plan): string {
  const id: ActionIdT = a.id;
  const q = a.quantified;
  const size = sizePhrase(a.sizeWord, !plan.quantified);
  const pct = `{pct:${id}}`;
  switch (id) {
    case 'purifier_bedroom':
      if (a.verdict === 'uncertain')
        return 'A correctly sized HEPA purifier in the bedroom, run all night with the door mostly closed, may help, but the benefit is uncertain for your home and may be small. A purifier does not remove CO2, so do not seal the room.';
      return q
        ? `A correctly sized HEPA purifier in the bedroom, run all night with the door mostly closed (do not seal the room completely; a purifier does not remove CO2), is one of the most effective steps here: ${pct}.`
        : `A correctly sized HEPA purifier in the bedroom, run all night with the door mostly closed (do not seal the room completely; a purifier does not remove CO2), is expected to help: ${size}.`;
    case 'close_windows_smog_hours':
      if (a.noteIds.includes('stop_source_first'))
        return 'Closing windows may help against outdoor smog, but only after the smoke source indoors is stopped or moved outside. With a smoke source running, a closed room can make the air worse, so the benefit is uncertain.';
      if (a.verdict === 'tradeoff')
        return q
          ? `Closing windows may increase your exposure at home, because your cooking adds particles that stay inside: ${pct}.`
          : 'Closing windows may increase your exposure at home, because sources inside the house add particles that stay inside.';
      if (a.verdict === 'uncertain')
        return q
          ? `On smog days keep windows closed and open them only briefly at midday. The benefit is uncertain and may be small: ${pct}.`
          : 'On smog days keep windows closed and open them only briefly at midday. The benefit is uncertain and may be small.';
      return q
        ? `On smog days keep windows closed and open them only briefly at midday: ${pct}.`
        : `On smog days keep windows closed and open them only briefly at midday: ${size}.`;
    case 'n95_commute':
      return q
        ? `If you must go out, a well-fitted N95 worn on the way can help: ${pct}. Cloth or paper masks do not protect against PM2.5.`
        : `If you must go out, a well-fitted N95 worn on the way can help: ${size}. Cloth or paper masks do not protect against PM2.5.`;
    case 'limit_outdoor_time':
      return `Moving errands and play indoors during the worst hours has ${size}. It is the simplest step and costs nothing.`;
    case 'commute_co2_card':
      return 'If you commute by car, auto or two-wheeler, the carbon from your commute changes with how you travel: {co2:commute_co2_card}. This is about carbon and local traffic, not about the PM2.5 you breathe.';
  }
}

/** Rule-based explanation for the plan's allowed actions (first five, plan order). */
export function templateExplanation(
  plan: Plan,
  bandKnown: boolean,
  allowed: readonly ActionIdT[],
): Explanation {
  const actions = allowed
    .map((id) => plan.actions.find((a) => a.id === id))
    .filter((a): a is PlanAction => a !== undefined)
    .map((a) => ({ action_id: a.id, why: whyText(a, plan), how_sure: HOW_SURE[a.confidence] }));
  return {
    headline: headlineText(bandKnown),
    household_note: householdNote(plan),
    actions,
    caveat: CAVEAT,
  };
}

export const allowedActionIds = (plan: Plan): ActionIdT[] =>
  plan.actions.slice(0, 5).map((a) => a.id);
