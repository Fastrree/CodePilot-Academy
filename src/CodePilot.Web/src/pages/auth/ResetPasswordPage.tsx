import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { resetPassword } from "../../api/auth";
import { ApiError } from "../../api/client";
import { useDocumentTitle } from "../../app/useDocumentTitle";
import { Alert, Button, FormField, Input } from "../../components";
import { Link, useLocation } from "../../router";
import { AuthCard } from "./AuthCard";
import { serverFieldErrors, type AuthFieldErrors } from "./fieldErrors";
import styles from "./Auth.module.css";

export function ResetPasswordPage() {
  const { t } = useTranslation(["auth", "common", "errors"]);
  const { search } = useLocation();
  useDocumentTitle(t("resetPassword.title"));

  const params = new URLSearchParams(search);
  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";
  const hasLink = email.length > 0 && token.length > 0;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!hasLink) {
    return (
      <AuthCard title={t("resetPassword.title")}>
        <Alert variant="danger">{t("resetPassword.invalidLink")}</Alert>
        <Link to="/forgot-password" className={styles.primaryLink}>
          {t("forgotPassword.title")}
        </Link>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard title={t("resetPassword.successTitle")}>
        <Alert variant="success" title={t("resetPassword.successTitle")}>
          {t("resetPassword.successBody")}
        </Alert>
        <Link to="/login" className={styles.primaryLink}>
          {t("resetPassword.backToLogin")}
        </Link>
      </AuthCard>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: AuthFieldErrors = {};
    if (!newPassword) {
      nextErrors.password = t("validation.required", { field: t("fields.newPassword") });
    } else if (newPassword.length < 12) {
      nextErrors.password = t("validation.passwordLength");
    }
    const mismatch = confirmPassword !== newPassword ? t("validation.passwordMismatch") : null;
    setFieldErrors(nextErrors);
    setConfirmError(mismatch);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0 || mismatch) {
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(email, token, newPassword);
      setDone(true);
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.kind === "validation") {
          const mapped = serverFieldErrors(caught.fieldErrors);
          setFieldErrors({
            password: mapped.password ? t("validation.passwordRules") : undefined,
          });
          if (!mapped.password) {
            setFormError(t("badRequest", { ns: "errors" }));
          }
        } else if (caught.kind === "badRequest") {
          setFormError(t("resetPassword.errorInvalid"));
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

  return (
    <AuthCard title={t("resetPassword.title")} subtitle={t("resetPassword.subtitle")}>
      <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
        {formError ? <Alert variant="danger">{formError}</Alert> : null}
        <FormField
          label={t("fields.newPassword")}
          hint={t("register.passwordHint")}
          error={fieldErrors.password}
          required
        >
          <Input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
        </FormField>
        <FormField label={t("fields.confirmPassword")} error={confirmError ?? undefined} required>
          <Input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </FormField>
        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? t("resetPassword.submitting") : t("resetPassword.submit")}
        </Button>
      </form>
      <div className={styles.altActions}>
        <Link to="/forgot-password" className={styles.textLink}>
          {t("forgotPassword.title")}
        </Link>
      </div>
    </AuthCard>
  );
}
