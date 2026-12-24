export interface AuthFieldErrors {
  email?: string;
  password?: string;
  displayName?: string;
}

/** Maps server validation keys to localized auth-namespace message keys. */
export function serverFieldErrors(fieldErrors: Record<string, string[]>): AuthFieldErrors {
  const result: AuthFieldErrors = {};
  if (fieldErrors.Email?.length) {
    result.email = "validation.email";
  }
  if (fieldErrors.Password?.length) {
    result.password = "validation.passwordRules";
  }
  if (fieldErrors.DisplayName?.length) {
    result.displayName = "validation.displayName";
  }
  return result;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
