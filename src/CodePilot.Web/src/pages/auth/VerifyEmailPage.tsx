import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { resendVerification, verifyEmail } from "../../api/auth";
import { ApiError } from "../../api/client";
import { useDocumentTitle } from "../../app/useDocumentTitle";
import { Alert, Button, FormField, Heading, Input, Spinner, Stack, Text } from "../../components";
import { Link, useLocation } from "../../router";
import { AuthCard } from "./AuthCard";
import { isValidEmail } from "./fieldErrors";
import styles from "./Auth.module.css";

type VerifyState = "loading" | "success" | "error";

export function VerifyEmailPage() {
  const { t } = useTranslation(["auth", "common", "errors"]);
  const { search } = useLocation();
  useDocumentTitle(t("verifyEmail.title"));

  const params = new URLSearchParams(search);
  const userId = params.get("userId") ?? "";
  const token = params.get("token") ?? "";
  const hasLink = userId.length > 0 && token.length > 0;

  const [state, setState] = useState<VerifyState>(hasLink ? "loading" : "error");
  const started = useRef(false);

  const [resendEmail, setResendEmail] = useState("");
  const [resendError, setResendError] = useState<string | null>(null);
  const [resendSent, setResendSent] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!hasLink || started.current) {
      return;
    }
    started.current = true;
    verifyEmail(userId, token)
      .then(() => setState("success"))
      .catch(() => setState("error"));
  }, [hasLink, token, userId]);

  const handleResend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResendError(null);
    setResendSent(false);
    if (!resendEmail.trim() || !isValidEmail(resendEmail.trim())) {
      setResendError(t("validation.email"));
      return;
    }
    setResending(true);
    try {
      await resendVerification(resendEmail.trim());
      setResendSent(true);
    } catch (caught) {
      if (caught instanceof ApiError && caught.kind === "rateLimited") {
        setResendError(t("rateLimited", { ns: "errors" }));
      } else if (caught instanceof ApiError && caught.kind === "network") {
        setResendError(t("network.unreachable", { ns: "errors" }));
      } else {
        setResendError(t("generic", { ns: "errors" }));
      }
    } finally {
      setResending(false);
    }
  };

  if (state === "loading") {
    return (
      <AuthCard title={t("verifyEmail.title")}>
        <Spinner label={t("verifyEmail.loading")} />
      </AuthCard>
    );
  }

  if (state === "success") {
    return (
      <AuthCard title={t("verifyEmail.title")}>
        <Alert variant="success" title={t("verifyEmail.successTitle")}>
          {t("verifyEmail.successBody")}
        </Alert>
        <Link to="/login" className={styles.primaryLink}>
          {t("verifyEmail.signIn")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("verifyEmail.title")}>
      <Alert variant="danger" title={t("verifyEmail.errorTitle")}>
        {hasLink ? t("verifyEmail.errorBody") : t("verifyEmail.missingLink")}
      </Alert>
      <Stack gap="3">
        <Heading level={2} size="md">
          {t("verifyEmail.resendTitle")}
        </Heading>
        <form className={styles.form} noValidate onSubmit={(event) => void handleResend(event)}>
          {resendSent ? <Alert variant="success">{t("verifyEmail.resendSent")}</Alert> : null}
          <FormField label={t("fields.email")} error={resendError ?? undefined} required>
            <Input
              type="email"
              autoComplete="email"
              value={resendEmail}
              onChange={(event) => setResendEmail(event.target.value)}
              required
            />
          </FormField>
          <Button type="submit" loading={resending} variant="secondary">
            {t("verifyEmail.resendSubmit")}
          </Button>
        </form>
      </Stack>
      <div className={styles.altActions}>
        <Text size="sm" tone="secondary">
          <Link to="/login" className={styles.textLink}>
            {t("verifyEmail.signIn")}
          </Link>
        </Text>
      </div>
    </AuthCard>
  );
}
