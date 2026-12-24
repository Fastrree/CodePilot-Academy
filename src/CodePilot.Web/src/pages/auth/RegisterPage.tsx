import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../../api/client";
import { useDocumentTitle } from "../../app/useDocumentTitle";
import { useAuth } from "../../auth/AuthProvider";
import { Alert, Button, FormField, Input, Text } from "../../components";
import { useLocale } from "../../i18n";
import { Link } from "../../router";
import { AuthCard } from "./AuthCard";
import { isValidEmail, serverFieldErrors, type AuthFieldErrors } from "./fieldErrors";
import styles from "./Auth.module.css";

export function RegisterPage() {
  const { t } = useTranslation(["auth", "common", "errors"]);
  const { register } = useAuth();
  const { locale } = useLocale();
  useDocumentTitle(t("register.title"));

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: AuthFieldErrors = {};
    if (!displayName.trim()) {
      nextErrors.displayName = t("validation.displayName");
    }
    if (!email.trim()) {
      nextErrors.email = t("validation.required", { field: t("fields.email") });
    } else if (!isValidEmail(email.trim())) {
      nextErrors.email = t("validation.email");
    }
    if (!password) {
      nextErrors.password = t("validation.required", { field: t("fields.password") });
    } else if (password.length < 12) {
      nextErrors.password = t("validation.passwordLength");
    }
    setFieldErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await register({
        email: email.trim(),
        password,
        displayName: displayName.trim(),
        preferredLanguage: locale,
      });
      setSubmitted(true);
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.kind === "validation") {
          const mapped = serverFieldErrors(caught.fieldErrors);
          setFieldErrors({
            email: mapped.email ? t("validation.email") : undefined,
            password: mapped.password ? t("validation.passwordRules") : undefined,
            displayName: mapped.displayName ? t("validation.displayName") : undefined,
          });
          if (Object.keys(mapped).length === 0) {
            setFormError(t("badRequest", { ns: "errors" }));
          }
        } else if (caught.kind === "rateLimited") {
          setFormError(t("rateLimited", { ns: "errors" }));
        } else if (caught.kind === "network") {
          setFormError(t("network.unreachable", { ns: "errors" }));
        } else {
          setFormError(t("generic", { ns: "errors" }));
        }
      } else {
        setFormError(t("generic", { ns: "errors" }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AuthCard title={t("register.successTitle")}>
        <Alert variant="success" title={t("register.successTitle")}>
          {t("register.successBody")}
        </Alert>
        <Link to="/login" className={styles.primaryLink}>
          {t("register.backToLogin")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("register.title")} subtitle={t("register.subtitle")}>
      <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
        {formError ? <Alert variant="danger">{formError}</Alert> : null}
        <FormField
          label={t("fields.displayName")}
          hint={t("register.displayNameHint")}
          error={fieldErrors.displayName}
          required
        >
          <Input
            type="text"
            autoComplete="name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
          />
        </FormField>
        <FormField label={t("fields.email")} error={fieldErrors.email} required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </FormField>
        <FormField
          label={t("fields.password")}
          hint={t("register.passwordHint")}
          error={fieldErrors.password}
          required
        >
          <Input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </FormField>
        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? t("register.submitting") : t("register.submit")}
        </Button>
      </form>
      <div className={styles.altActions}>
        <Text size="sm" tone="secondary">
          {t("register.haveAccount")}{" "}
          <Link to="/login" className={styles.textLink}>
            {t("register.signIn")}
          </Link>
        </Text>
      </div>
    </AuthCard>
  );
}
