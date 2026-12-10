import { createContext, useContext } from "react";

/**
 * Wiring passed from {@link FormField} down to its control, so label / hint / error
 * are associated through `id` + `aria-describedby` + `aria-invalid` automatically.
 */
export interface FormFieldContextValue {
  controlId: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export const FormFieldProvider = FormFieldContext.Provider;

/** Returns the surrounding field wiring, or `null` when the control stands alone. */
export function useFormField(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}
