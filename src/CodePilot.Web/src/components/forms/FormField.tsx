import { useId, type HTMLAttributes, type ReactNode } from "react";
import { Label } from "../typography/Typography";
import { cx } from "../utils/cx";
import { FormFieldProvider } from "./form-field-context";
import styles from "./field.module.css";

export interface FormFieldProps {
  /** Visible label; never replaced by a placeholder. */
  label: string;
  /** Id of the control. Auto-generated when omitted. */
  htmlFor?: string;
  /** Optional helper text shown below the control. */
  hint?: string;
  /** Error message; presence marks the field invalid. */
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  /** Visually hides the label but keeps it available to assistive tech. */
  hideLabel?: boolean;
}

/**
 * Accessible field wrapper. It owns the label/hint/error ids and shares them with
 * the control via context, so `aria-describedby`/`aria-invalid` wiring cannot be
 * forgotten. The label is always rendered as text (placeholders are never labels).
 */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  children,
  className,
  hideLabel = false,
}: FormFieldProps) {
  const generatedId = useId();
  const controlId = htmlFor ?? `field-${generatedId}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cx(styles.field, className)}>
      <Label htmlFor={controlId} required={required} className={hideLabel ? styles.srOnly : undefined}>
        {label}
      </Label>
      <FormFieldProvider value={{ controlId, describedBy, invalid: Boolean(error), required }}>
        {children}
      </FormFieldProvider>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? <FormError id={errorId}>{error}</FormError> : null}
    </div>
  );
}

export interface FormErrorProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

/** Error text; associates with the control through the parent `FormField`. */
export function FormError({ className, children, ...rest }: FormErrorProps) {
  return (
    <p className={cx(styles.error, className)} {...rest}>
      {children}
    </p>
  );
}
