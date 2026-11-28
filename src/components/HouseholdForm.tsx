import { useRef, useState } from 'react';
import {
  AgeGroup,
  Condition,
  Household,
  MAX_MEMBERS,
  type CommuteT,
  type HouseholdT,
  type MemberT,
} from '../../shared/schemas/profile.js';
import { EXAMPLE_HOUSEHOLD, newMember } from '../state/defaults.js';
import { Button } from './ui/Button.js';
import { CheckField, NumberField, RadioPills, SelectField } from './fields.js';

const AGE_LABEL: Record<(typeof AgeGroup.options)[number], string> = {
  under5: 'Under 5 years',
  child5to11: '5 to 11 years',
  teen12to17: '12 to 17 years',
  adult: 'Adult',
  elderly: 'Older adult (65+)',
};
const CONDITION_LABEL: Record<(typeof Condition.options)[number], string> = {
  asthma_copd: 'Asthma or COPD',
  heart_disease: 'Heart disease',
  pregnant: 'Pregnant',
};
const MODES: { value: CommuteT['mode']; label: string }[] = [
  { value: 'none', label: 'No regular commute' },
  { value: 'walk', label: 'Walk' },
  { value: 'cycle', label: 'Cycle' },
  { value: 'two_wheeler', label: 'Two-wheeler' },
  { value: 'auto', label: 'Auto-rickshaw' },
  { value: 'car_ac', label: 'Car, AC on, windows closed' },
  { value: 'car_open', label: 'Car, windows open' },
  { value: 'bus_open', label: 'Bus, no AC' },
  { value: 'bus_ac', label: 'Bus, AC' },
  { value: 'metro', label: 'Metro' },
];
const CAR_MODES = new Set<CommuteT['mode']>(['car_ac', 'car_open']);

type Errors = Record<string, string>;

const defaultCommute = (): CommuteT => ({
  mode: 'none',
  km: 8,
  daysPerWeek: 5,
  accessWalkMin: 10,
  waitMin: 5,
  carOccupancy: 1,
  alternatives: [],
});

/** Builds field-level messages with a fix hint from the zod issues (3.3.1 to 3.3.3). */
export function validateHousehold(h: HouseholdT): Errors {
  const res = Household.safeParse(h);
  if (res.success) return {};
  const out: Errors = {};
  for (const i of res.error.issues) {
    const path = i.path.join('.');
    if (out[path] !== undefined) continue;
    out[path] = 'Enter a valid value.';
  }
  const e = (k: string, msg: string): void => {
    if (out[k] !== undefined) out[k] = msg;
  };
  e('homeAreaM2', 'Enter a value between 10 and 300 m2.');
  e('bedroomAreaM2', 'Enter a value between 5 and 60 m2.');
  e('cookMinutesPerDay', 'Enter a whole number of minutes between 0 and 360.');
  h.members.forEach((_, i) => {
    e(`members.${String(i)}.commute.km`, 'Enter a distance between 0 and 80 km.');
    e(`members.${String(i)}.commute.daysPerWeek`, 'Enter a whole number of days between 0 and 7.');
  });
  e('purifier.ratedCadrM3h', 'Enter a rated CADR between 20 and 1500 m3/h, or leave it empty.');
  return out;
}

interface Props {
  value: HouseholdT;
  onChange: (h: HouseholdT) => void;
  onSubmit: () => void;
  summaryRef: React.RefObject<HTMLDivElement | null>;
}

export function HouseholdForm({ value: h, onChange, onSubmit, summaryRef }: Props) {
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const set = (patch: Partial<HouseholdT>): void => {
    onChange({ ...h, ...patch });
  };
  const setMember = (i: number, patch: Partial<MemberT>): void => {
    onChange({ ...h, members: h.members.map((m, j) => (j === i ? { ...m, ...patch } : m)) });
  };
  const setCommute = (i: number, patch: Partial<CommuteT>): void => {
    const m = h.members[i];
    if (m === undefined) return;
    setMember(i, { commute: { ...(m.commute ?? defaultCommute()), ...patch } });
  };
  const err = (k: string): string | undefined => (tried ? errors[k] : undefined);

  const submit = (ev: React.SyntheticEvent): void => {
    ev.preventDefault();
    const found = validateHousehold(h);
    setErrors(found);
    setTried(true);
    if (Object.keys(found).length === 0) onSubmit();
    else
      setTimeout(() => {
        summaryRef.current?.focus();
      }, 0);
  };
  const fieldId = (path: string): string => `f-${path.replace(/\./g, '-')}`;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="form" aria-label="Household">
      {tried && Object.keys(errors).length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="error-summary">
          <h3>
            Please fix{' '}
            {Object.keys(errors).length === 1
              ? 'one entry'
              : `${String(Object.keys(errors).length)} entries`}
          </h3>
          <ul>
            {Object.entries(errors).map(([path, msg]) => (
              <li key={path}>
                <a href={`#${fieldId(path)}`}>{msg}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="form__top">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            onChange(EXAMPLE_HOUSEHOLD);
          }}
        >
          Use the example household (toddler and parent)
        </Button>
      </div>

      <fieldset className="group">
        <legend>Who lives at home</legend>
        {h.members.map((m, i) => {
          const c = m.commute;
          const mode = c?.mode ?? 'none';
          const idp = `m${String(i)}`;
          return (
            <div key={m.id} className="member" role="group" aria-label={`Member ${String(i + 1)}`}>
              <div className="member__head">
                <h3>Member {i + 1}</h3>
                {h.members.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onChange({ ...h, members: h.members.filter((_, j) => j !== i) });
                    }}
                  >
                    Remove member {i + 1}
                  </Button>
                )}
              </div>
              <SelectField
                id={`${idp}-age`}
                label="Age group"
                value={m.ageGroup}
                options={AgeGroup.options.map((v) => ({ value: v, label: AGE_LABEL[v] }))}
                onChange={(v) => {
                  setMember(i, { ageGroup: v });
                }}
              />
              <fieldset className="checks">
                <legend>Health conditions</legend>
                {Condition.options.map((cnd) => (
                  <CheckField
                    key={cnd}
                    label={CONDITION_LABEL[cnd]}
                    checked={m.conditions.includes(cnd)}
                    onChange={(on) => {
                      setMember(i, {
                        conditions: on
                          ? [...m.conditions, cnd]
                          : m.conditions.filter((x) => x !== cnd),
                      });
                    }}
                  />
                ))}
              </fieldset>
              <CheckField
                label="Away from home on most weekdays (work or school)"
                checked={m.awayFromHome}
                onChange={(on) => {
                  setMember(i, {
                    awayFromHome: on,
                    commute: on ? (m.commute ?? defaultCommute()) : null,
                  });
                }}
              />
              <SelectField
                id={`${idp}-cooks`}
                label="Cooking at home"
                value={m.cooksOrPresent}
                options={[
                  { value: 'no', label: 'Not in the kitchen when cooking' },
                  { value: 'sometimes', label: 'Sometimes in the kitchen' },
                  { value: 'cooks', label: 'Cooks' },
                ]}
                onChange={(v) => {
                  setMember(i, { cooksOrPresent: v });
                }}
              />
              {m.awayFromHome && (
                <div className="subgroup">
                  <SelectField
                    id={`${idp}-mode`}
                    label="How do they travel"
                    value={mode}
                    options={MODES}
                    onChange={(v) => {
                      setCommute(i, { mode: v });
                    }}
                  />
                  {mode !== 'none' && c !== null && (
                    <>
                      <NumberField
                        id={fieldId(`members.${String(i)}.commute.km`)}
                        label="Distance one way"
                        unit="km"
                        value={c.km}
                        min={0}
                        max={80}
                        step={0.5}
                        error={err(`members.${String(i)}.commute.km`)}
                        onChange={(n) => {
                          setCommute(i, { km: n ?? Number.NaN });
                        }}
                      />
                      <NumberField
                        id={fieldId(`members.${String(i)}.commute.daysPerWeek`)}
                        label="Days per week"
                        value={c.daysPerWeek}
                        min={0}
                        max={7}
                        error={err(`members.${String(i)}.commute.daysPerWeek`)}
                        onChange={(n) => {
                          setCommute(i, { daysPerWeek: n ?? Number.NaN });
                        }}
                      />
                      {CAR_MODES.has(mode) && (
                        <NumberField
                          id={`${idp}-occ`}
                          label="People in the car, including you"
                          value={c.carOccupancy}
                          min={1}
                          max={6}
                          hint="Used for the commute emissions card. Alone is 1."
                          error={undefined}
                          onChange={(n) => {
                            setCommute(i, { carOccupancy: n ?? 1 });
                          }}
                        />
                      )}
                      <SelectField
                        id={`${idp}-mask`}
                        label="If you wear an N95 on the commute"
                        value={m.maskFit}
                        options={[
                          { value: 'casual', label: 'Casual fit (typical)' },
                          { value: 'checked', label: 'Seal checked every time' },
                        ]}
                        onChange={(v) => {
                          setMember(i, { maskFit: v });
                        }}
                      />
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {h.members.length < MAX_MEMBERS && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const used = new Set(h.members.map((m) => m.id));
              const id = used.has('m1') ? 'm2' : 'm1';
              onChange({
                ...h,
                members: [
                  ...h.members,
                  newMember(id, { ageGroup: 'under5', cooksOrPresent: 'no' }),
                ],
              });
            }}
          >
            Add a second member
          </Button>
        )}
      </fieldset>

      <fieldset className="group">
        <legend>Your home</legend>
        <div className="grid2">
          <NumberField
            id={fieldId('homeAreaM2')}
            label="Home floor area"
            unit="m2"
            value={h.homeAreaM2}
            min={10}
            max={300}
            error={err('homeAreaM2')}
            onChange={(n) => {
              set({ homeAreaM2: n ?? Number.NaN });
            }}
          />
          <NumberField
            id={fieldId('bedroomAreaM2')}
            label="Bedroom floor area"
            unit="m2"
            value={h.bedroomAreaM2}
            min={5}
            max={60}
            error={err('bedroomAreaM2')}
            onChange={(n) => {
              set({ bedroomAreaM2: n ?? Number.NaN });
            }}
          />
        </div>
        <RadioPills
          legend="Windows on a typical day"
          name="windowHabit"
          value={h.windowHabit}
          options={[
            { value: 'open', label: 'Mostly open' },
            { value: 'mixed', label: 'Partly open' },
            { value: 'closed', label: 'Mostly closed' },
          ]}
          onChange={(v) => {
            set({ windowHabit: v });
          }}
        />
        <SelectField
          id="region"
          label="Region"
          value={h.region}
          options={[
            { value: 'delhi_ncr', label: 'Delhi-NCR' },
            { value: 'other_india', label: 'Elsewhere in India' },
            { value: 'other', label: 'Outside India' },
          ]}
          hint="Constants are drawn from Delhi studies, so estimates elsewhere are less certain."
          onChange={(v) => {
            set({ region: v });
          }}
        />
      </fieldset>

      <fieldset className="group">
        <legend>Cooking and air cleaning</legend>
        <SelectField
          id="fuel"
          label="Cooking fuel"
          value={h.cookingFuel}
          options={[
            { value: 'lpg_png', label: 'LPG or piped gas' },
            { value: 'induction', label: 'Induction or electric' },
            { value: 'biomass', label: 'Wood, dung or charcoal (chulha)' },
          ]}
          onChange={(v) => {
            set({ cookingFuel: v });
          }}
        />
        <div className="grid2">
          <NumberField
            id={fieldId('cookMinutesPerDay')}
            label="Cooking time"
            unit="min per day"
            value={h.cookMinutesPerDay}
            min={0}
            max={360}
            error={err('cookMinutesPerDay')}
            onChange={(n) => {
              set({ cookMinutesPerDay: n ?? Number.NaN });
            }}
          />
          <SelectField
            id="exhaust"
            label="Kitchen exhaust"
            value={h.kitchenExhaust}
            options={[
              { value: 'none', label: 'None' },
              { value: 'fan', label: 'Exhaust fan' },
              { value: 'chimney', label: 'Chimney or hood' },
            ]}
            onChange={(v) => {
              set({ kitchenExhaust: v });
            }}
          />
        </div>
        <CheckField
          label="We own an air purifier"
          checked={h.purifier.owned}
          onChange={(on) => {
            set({
              purifier: {
                ...h.purifier,
                owned: on,
                runsInBedroomAtNight: on ? h.purifier.runsInBedroomAtNight : false,
              },
            });
          }}
        />
        {h.purifier.owned && (
          <div className="subgroup">
            <CheckField
              label="It runs in the bedroom at night"
              checked={h.purifier.runsInBedroomAtNight}
              onChange={(on) => {
                set({ purifier: { ...h.purifier, runsInBedroomAtNight: on } });
              }}
            />
            <NumberField
              id={fieldId('purifier.ratedCadrM3h')}
              label="Rated CADR (optional)"
              unit="m3/h"
              value={h.purifier.ratedCadrM3h ?? 0}
              min={0}
              max={1500}
              hint="Printed on the unit. Leave 0 to size one for you."
              error={err('purifier.ratedCadrM3h')}
              onChange={(n) => {
                const base = {
                  owned: h.purifier.owned,
                  runsInBedroomAtNight: h.purifier.runsInBedroomAtNight,
                };
                set({ purifier: n === null || n === 0 ? base : { ...base, ratedCadrM3h: n } });
              }}
            />
          </div>
        )}
      </fieldset>

      <fieldset className="group checks">
        <legend>Smoke sources indoors</legend>
        <p className="hint">
          Tick anything you burn inside. This changes the advice: stopping the source comes first.
        </p>
        {(
          [
            ['incense', 'Incense or dhoop'],
            ['mosquito_coil', 'Mosquito coil'],
            ['smoking', 'Smoking indoors'],
            ['biomass_heating', 'Charcoal, wood or angithi for heating'],
          ] as const
        ).map(([k, label]) => (
          <CheckField
            key={k}
            label={label}
            checked={h.indoorBurning.includes(k)}
            onChange={(on) => {
              set({
                indoorBurning: on
                  ? [...h.indoorBurning, k]
                  : h.indoorBurning.filter((x) => x !== k),
              });
            }}
          />
        ))}
      </fieldset>

      <div className="form__actions">
        <Button type="submit" variant="primary" size="lg">
          Show my plan
        </Button>
        <p className="hint">Your answers stay in this browser. Nothing is stored on a server.</p>
      </div>
    </form>
  );
}
