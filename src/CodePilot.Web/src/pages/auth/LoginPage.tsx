import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../../api/client";
import { useDocumentTitle } from "../../app/useDocumentTitle";
import { useAuth } from "../../auth/AuthProvider";
import { Alert, Button, Checkbox, FormField, Input, Text } from "../../components";
import { Link, useLocation, useNavigate } from "../../router";
import { AuthCard } from "./AuthCard";
import { isValidEmail, serverFieldErrors, type AuthFieldErrors } from "./fieldErrors";
import styles from "./Auth.module.css";

export function LoginPage() {
  const { t } = useTranslation(["auth", "common", "errors"]);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  useDocumentTitle(t("login.title"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: AuthFieldErrors = {};
    if (!email.trim()) {
      nextErrors.email = t("validation.required", { field: t("fields.email") });
    } else if (!isValidEmail(email.trim())) {
      nextErrors.email = t("validation.email");
    }
    if (!password) {
      nextErrors.password = t("validation.required", { field: t("fields.password") });
    }
    setFieldErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      const params = new URLSearchParams(search);
      const returnTo = params.get("returnTo");
      const target = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/app";
      navigate(target, { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.kind === "unauthorized") {
          setFormError(t("login.errorInvalid"));
        } else if (caught.kind === "rateLimited") {
          setFormError(t("login.errorRateLimited"));
        } else if (caught.kind === "network") {
          setFormError(t("network.unreachable", { ns: "errors" }));
        } else if (caught.kind === "validation") {
          const mapped = serverFieldErrors(caught.fieldErrors);
          setFieldErrors({
            email: mapped.email ? t("validation.email") : undefined,
            password: mapped.password ? t("validation.passwordRules") : undefined,
          });
          setFormError(t("generic", { ns: "errors" }));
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
    <AuthCard title={t("login.title")} subtitle={t("login.subtitle")}>
      <form className={styles.form} noValidate onSubmit={(event) => void handleSubmit(event)}>
        {formError ? <Alert variant="danger">{formError}</Alert> : null}
        <FormField label={t("fields.email")} error={fieldErrors.email} required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </FormField>
        <FormField label={t("fields.password")} error={fieldErrors.password} required>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </FormField>
        <Checkbox
          label={t("fields.rememberMe")}
          checked={rememberMe}
          onChange={(event) => setRememberMe(event.target.checked)}
        />
        <Button type="submit" fullWidth loading={submitting}>
          {submitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>
      <div className={styles.altActions}>
        <Text size="sm" tone="secondary">
          {t("login.noAccount")} <Link to="/register" className={styles.textLink}>{t("login.createAccount")}</Link>
        </Text>
        <Link to="/forgot-password" className={styles.textLink}>
          {t("login.forgot")}
        </Link>
      </div>
    </AuthCard>
  );
}
