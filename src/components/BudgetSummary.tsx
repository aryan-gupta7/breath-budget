import { fmtPct, fmtThousands, fmtUg } from '../../shared/engine/units.js';
import { ACTION_TITLES } from '../../shared/engine/provenance.js';
import type { Plan, PlanAction } from '../../shared/schemas/plan.js';
import type { HouseholdT } from '../../shared/schemas/profile.js';
import { RadioPills } from './fields.js';

const AGE_LABEL: Record<string, string> = {
  under5: 'child under 5',
  child5to11: 'child 5 to 11',
  teen12to17: 'teen 12 to 17',
  adult: 'adult',
  elderly: 'older adult',
};

export const memberLabel = (h: HouseholdT, id: string): string => {
  const i = h.members.findIndex((m) => m.id === id);
  const m = h.members[i];
  return m === undefined
    ? 'member'
    : `Member ${String(i + 1)} (${AGE_LABEL[m.ageGroup] ?? 'member'})`;
};

const round10 = (n: number): number => Math.round(n / 10) * 10;

export function BudgetSummary({
  plan,
  household,
  focusId,
  onFocus,
  top,
}: {
  plan: Plan;
  household: HouseholdT;
  focusId: string;
  onFocus: (id: string) => void;
  top: PlanAction | undefined;
}) {
  const base = plan.baseline.ugPerDay;
  const after = top?.ugAvoided !== undefined ? base - top.ugAvoided.central : null;
  return (
    <section className="card budget" aria-labelledby="budget-h">
      <h2 id="budget-h" className="card__title">
        Your Breath Budget today
      </h2>
      {household.members.length > 1 && (
        <RadioPills
          legend="Plan for"
          name="focus"
          value={focusId}
          options={household.members.map((m) => ({
            value: m.id,
            label: memberLabel(household, m.id),
          }))}
          onChange={onFocus}
        />
      )}
      <p className="small muted" data-testid="plan-basis">
        Plan basis: today&apos;s modelled mean PM2.5, about {fmtUg(plan.cOutUgM3)} ug/m3 (the AQI
        above uses the last 24 hours).
      </p>
      {plan.quantified ? (
        <>
          <p className="budget__baseline">
            <span className="budget__big" data-testid="baseline">
              about {fmtThousands(round10(base))} ug
            </span>{' '}
            of PM2.5 inhaled over a day like this, for {memberLabel(household, focusId)}.
          </p>
          <p className="small muted">
            Inhaled mass, not deposited or absorbed mass. An estimate with wide ranges, not a
            measurement.
          </p>
          {top?.ugAvoided !== undefined && after !== null && top.pctDoseAvoided !== undefined && (
            <div className="table-wrap">
              <table data-testid="before-after">
                <caption className="sr-only">
                  Estimated PM2.5 inhaled per day, before and after the top action
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Scenario</th>
                    <th scope="col">PM2.5 inhaled per day</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Today, no changes</th>
                    <td>about {fmtThousands(round10(base))} ug</td>
                  </tr>
                  <tr>
                    <th scope="row">With: {ACTION_TITLES[top.id].toLowerCase()}</th>
                    <td data-testid="after-value">
                      about {fmtThousands(round10(after))} ug{' '}
                      <span className="muted">({fmtPct(top.pctDoseAvoided.central)} less)</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <p className="callout" data-testid="unquantified-note">
          Smoke from something burning indoors, or from cooking on wood or dung, makes the numbers
          for your home too uncertain to print; the steps below are described in words. Stop or move
          the smoke source first.
        </p>
      )}
    </section>
  );
}
