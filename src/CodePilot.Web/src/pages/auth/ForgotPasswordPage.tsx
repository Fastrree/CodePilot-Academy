import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { forgotPassword } from "../../api/auth";
import { ApiError } from "../../api/client";
import { useDocumentTitle } from "../../app/useDocumentTitle";
import { Alert, Button, FormField, Input } from "../../components";
import { Link } from "../../router";
import { AuthCard } from "./AuthCard";
import { isValidEmail } from "./fieldErrors";
import styles from "./Auth.module.css";

export function ForgotPasswordPage() {
  const { t } = useTranslation(["auth", "common", "errors"]);
  useDocumentTitle(t("forgotPassword.title"));

  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!email.trim()) {
      setFieldError(t("validation.required", { field: t("fields.email") }));
      return;
    }
    if (!isValidEmail(email.trim())) {
      setFieldError(t("validation.email"));
      return;
    }
    setFieldError(null);
    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (caught) {
      if (caught instanceof ApiError && caught.kind === "rateLimited") {
        setFormError(t("rateLimited", { ns: "errors" }));
      } else if (caught instanceof ApiError && caught.kind === "network") {
        setFormError(t("network.unreachable", { ns: "errors" }));
      } else {
        setFormError(t("generic", { ns: "errors" }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <AuthCard title={t("forgotPassword.successTitle")}>
        <Alert variant="success" title={t("forgotPassword.successTitle")}>
          {t("forgotPassword.successBody")}
        </Alert>
        <Link to="/login" className={styles.primaryLink}>
          {t("forgotPassword.backToLogin")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("forgotPassword.title")} subtitle={t("forgotPassword.subtitle")}>
      <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
        {formError ? <Alert variant="danger">{formError}</Alert> : null}
        <FormField label={t("fields.email")} error={fieldError ?? undefined} required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </FormField>
        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? t("forgotPassword.submitting") : t("forgotPassword.submit")}
        </Button>
      </form>
      <div className={styles.altActions}>
        <Link to="/login" className={styles.textLink}>
          {t("forgotPassword.backToLogin")}
        </Link>
      </div>
    </AuthCard>
  );
}
