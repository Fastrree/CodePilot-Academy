import { forwardRef, type ReactNode, type SelectHTMLAttributes } from "react";
import { cx } from "../utils/cx";
import { mergeDescribedBy } from "../utils/aria";
import { useFormField } from "./form-field-context";
import styles from "./select.module.css";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Convenience option list; `children` (`<option>`/`<optgroup>`) may be used instead. */
  options?: SelectOption[];
  /** Renders a disabled placeholder option (the label still comes from FormField). */
  placeholder?: string;
  invalid?: boolean;
  children?: ReactNode;
}

/** Native `<select>`: keyboard and screen-reader behavior come from the platform. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, placeholder, invalid, className, id, required, "aria-describedby": describedBy, children, ...rest },
  ref,
) {
  const field = useFormField();
  const isInvalid = invalid ?? field?.invalid ?? false;
  return (
    <select
      ref={ref}
      id={id ?? field?.controlId}
      required={required ?? field?.required ?? false}
      aria-invalid={isInvalid || undefined}
      aria-describedby={mergeDescribedBy(describedBy, field?.describedBy)}
      className={cx(styles.select, isInvalid && styles.invalid, className)}
      {...rest}
    >
      {placeholder ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {options?.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
      {children}
    </select>
  );
});
