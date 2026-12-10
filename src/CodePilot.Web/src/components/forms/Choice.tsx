import { useId, useState, type InputHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mergeDescribedBy } from "../utils/aria";
import { FormError } from "./FormField";
import styles from "./choice.module.css";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
  error?: string;
}

/** Checkbox with a real `<label>` (the whole row is the target). */
export function Checkbox({ label, description, error, className, id, ...rest }: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? `checkbox-${generatedId}`;
  const descriptionId = description ? `${controlId}-description` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  return (
    <div className={cx(styles.composite, className)}>
      <div className={styles.row}>
        <input
          type="checkbox"
          id={controlId}
          aria-invalid={error ? true : undefined}
          aria-describedby={mergeDescribedBy(descriptionId, errorId)}
          {...rest}
        />
        <label htmlFor={controlId}>{label}</label>
      </div>
      {description ? (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      ) : null}
      {error ? <FormError id={errorId}>{error}</FormError> : null}
    </div>
  );
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

/** Single radio control. Prefer {@link RadioGroup} so the options share a group. */
export function Radio({ label, description, className, id, ...rest }: RadioProps) {
  const generatedId = useId();
  const controlId = id ?? `radio-${generatedId}`;
  const descriptionId = description ? `${controlId}-description` : undefined;

  return (
    <div className={cx(styles.composite, className)}>
      <div className={styles.row}>
        <input type="radio" id={controlId} aria-describedby={descriptionId} {...rest} />
        <label htmlFor={controlId}>{label}</label>
      </div>
      {description ? (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

export interface RadioGroupOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  /** Accessible group name (rendered as the `<legend>`). */
  legend: string;
  options: RadioGroupOption[];
  /** Controlled value. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
}

/**
 * Radio group using a `<fieldset>`/`<legend>` for the accessible name and native
 * arrow-key navigation between options sharing a name.
 */
export function RadioGroup({
  legend,
  options,
  value,
  defaultValue,
  onChange,
  orientation = "vertical",
  hint,
  error,
  required = false,
  className,
}: RadioGroupProps) {
  const name = useId();
  const generatedId = useId();
  const hintId = hint ? `${generatedId}-hint` : undefined;
  const errorId = error ? `${generatedId}-error` : undefined;
  const [internal, setInternal] = useState(defaultValue ?? "");
  const current = value ?? internal;

  const select = (next: string) => {
    if (value === undefined) {
      setInternal(next);
    }
    onChange?.(next);
  };

  return (
    <fieldset className={cx(styles.group, className)} data-invalid={error ? true : undefined}>
      <legend className={styles.legend}>
        {legend}
        {required ? (
          <span className={styles.requiredMark} aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>
      <div className={cx(styles.options, orientation === "horizontal" && styles.horizontal)}>
        {options.map((option) => (
          <div key={option.value} className={styles.composite}>
            <div className={styles.row}>
              <input
                type="radio"
                id={`${name}-${option.value}`}
                name={name}
                value={option.value}
                checked={current === option.value}
                disabled={option.disabled}
                required={required}
                aria-describedby={mergeDescribedBy(option.description ? `${name}-${option.value}-description` : undefined, hintId, errorId)}
                aria-invalid={error ? true : undefined}
                onChange={() => select(option.value)}
              />
              <label htmlFor={`${name}-${option.value}`}>{option.label}</label>
            </div>
            {option.description ? (
              <p id={`${name}-${option.value}-description`} className={styles.description}>
                {option.description}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <FormError id={errorId} className={styles.groupError}>
          {error}
        </FormError>
      ) : null}
    </fieldset>
  );
}
