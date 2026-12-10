import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mergeDescribedBy } from "../utils/aria";
import { useFormField } from "./form-field-context";
import styles from "./input.module.css";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: "sm" | "md" | "lg";
  /** Forces the invalid styling/ARIA even outside a FormField. */
  invalid?: boolean;
}

/** Single-line text input, wired to a surrounding {@link FormField} when present. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", invalid, className, id, required, "aria-describedby": describedBy, ...rest },
  ref,
) {
  const field = useFormField();
  const isInvalid = invalid ?? field?.invalid ?? false;
  return (
    <input
      ref={ref}
      id={id ?? field?.controlId}
      required={required ?? field?.required ?? false}
      aria-invalid={isInvalid || undefined}
      aria-describedby={mergeDescribedBy(describedBy, field?.describedBy)}
      className={cx(styles.control, styles[size], isInvalid && styles.invalid, className)}
      {...rest}
    />
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** Multi-line text input, wired to a surrounding {@link FormField} when present. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, rows = 4, className, id, required, "aria-describedby": describedBy, ...rest },
  ref,
) {
  const field = useFormField();
  const isInvalid = invalid ?? field?.invalid ?? false;
  return (
    <textarea
      ref={ref}
      id={id ?? field?.controlId}
      rows={rows}
      required={required ?? field?.required ?? false}
      aria-invalid={isInvalid || undefined}
      aria-describedby={mergeDescribedBy(describedBy, field?.describedBy)}
      className={cx(styles.control, styles.textarea, isInvalid && styles.invalid, className)}
      {...rest}
    />
  );
});
