import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../app/useDocumentTitle";
import { useAuth } from "../auth/AuthProvider";
import { Container, Heading, Inline, Stack, Text } from "../components";
import { Link } from "../router";
import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  const { t } = useTranslation(["app", "common"]);
  const { status } = useAuth();
  useDocumentTitle(t("notFound.title"));

  return (
    <Container size="sm" className={styles.wrap}>
      <Stack gap="4" align="start">
        <Text size="sm" tone="secondary" weight="semibold">
          404
        </Text>
        <Heading level={1} size="2xl">
          {t("notFound.title")}
        </Heading>
        <Text tone="secondary">{t("notFound.body")}</Text>
        <Inline gap="3" wrap>
          <Link to="/" className={styles.primaryLink}>
            {t("notFound.home")}
          </Link>
          {status === "authenticated" ? (
            <Link to="/app" className={styles.secondaryLink}>
              {t("notFound.dashboard")}
            </Link>
          ) : null}
        </Inline>
      </Stack>
    </Container>
  );
}
