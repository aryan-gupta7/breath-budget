import { useId, useState, type ReactNode } from 'react';

/** Number input that keeps its own text so partial typing is allowed; reports a number or null. */
export function NumberField(props: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number | null) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  error?: string | undefined;
  hint?: string;
  optional?: boolean;
}) {
  const [text, setText] = useState(String(props.value));
  // adjust state during render when the parent replaces the value (e.g. the example household)
  const [prev, setPrev] = useState(props.value);
  if (!Object.is(prev, props.value)) {
    setPrev(props.value);
    // an invalid (NaN) value keeps whatever the person typed so they can fix it
    if (Number.isFinite(props.value) && Number(text) !== props.value) setText(String(props.value));
  }
  const errId = `${props.id}-err`;
  const hintId = `${props.id}-hint`;
  return (
    <div className="field">
      <label htmlFor={props.id}>
        {props.label}
        {props.unit !== undefined && <span className="muted"> ({props.unit})</span>}
      </label>
      <input
        id={props.id}
        type="number"
        inputMode="decimal"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={text}
        aria-invalid={props.error !== undefined}
        aria-describedby={
          [props.hint !== undefined ? hintId : '', props.error !== undefined ? errId : '']
            .filter(Boolean)
            .join(' ') || undefined
        }
        onChange={(e) => {
          setText(e.target.value);
          const n = e.target.value.trim() === '' ? NaN : Number(e.target.value);
          props.onChange(Number.isFinite(n) ? n : null);
        }}
      />
      {props.hint !== undefined && (
        <p id={hintId} className="hint">
          {props.hint}
        </p>
      )}
      {props.error !== undefined && (
        <p id={errId} className="field-error">
          {props.error}
        </p>
      )}
    </div>
  );
}

export function SelectField<T extends string>(props: {
  id: string;
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
  hint?: string;
}) {
  const hintId = `${props.id}-hint`;
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      <select
        id={props.id}
        value={props.value}
        aria-describedby={props.hint !== undefined ? hintId : undefined}
        onChange={(e) => {
          props.onChange(e.target.value as T);
        }}
      >
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {props.hint !== undefined && (
        <p id={hintId} className="hint">
          {props.hint}
        </p>
      )}
    </div>
  );
}

export function CheckField(props: {
  label: ReactNode;
  checked: boolean;
  onChange: (c: boolean) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="check">
      <input
        id={id}
        type="checkbox"
        checked={props.checked}
        onChange={(e) => {
          props.onChange(e.target.checked);
        }}
        aria-describedby={props.hint !== undefined ? `${id}-h` : undefined}
      />
      <label htmlFor={id}>{props.label}</label>
      {props.hint !== undefined && (
        <p id={`${id}-h`} className="hint hint--check">
          {props.hint}
        </p>
      )}
    </div>
  );
}

/** Radio group drawn as joined pills; native radios underneath, so arrow keys work. */
export function RadioPills<T extends string>(props: {
  legend: string;
  name: string;
  value: T;
  options: readonly { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="pills">
      <legend>{props.legend}</legend>
      <div className="pills__row">
        {props.options.map((o) => {
          const id = `${props.name}-${o.value}`;
          return (
            <div key={o.value} className="pill">
              <input
                id={id}
                type="radio"
                name={props.name}
                value={o.value}
                checked={props.value === o.value}
                onChange={() => {
                  props.onChange(o.value);
                }}
              />
              <label htmlFor={id}>
                {o.label}
                {o.hint !== undefined && <span className="pill__hint">{o.hint}</span>}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
