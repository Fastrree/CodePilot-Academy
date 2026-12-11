import { useEffect, useState } from "react";
import { fetchApiHealth, type ApiHealth } from "./api";
import { AppThemeToggle } from "./app/AppThemeToggle";
import { LanguageSwitcher } from "./app/LanguageSwitcher";
import { brand } from "./brand";
import { Badge, Heading, Inline, Stack, Text } from "./components";
import styles from "./App.module.css";

type Status = { kind: "loading" } | { kind: "ok"; data: ApiHealth } | { kind: "error" };

export function App() {
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    fetchApiHealth()
      .then((data) => {
        if (active) setStatus({ kind: "ok", data });
      })
      .catch(() => {
        if (active) setStatus({ kind: "error" });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className={styles.start}>
      <Stack gap="6" align="center" className={styles.content}>
        <Inline gap="4" justify="center">
          <span className={styles.logo} aria-hidden="true">
            CP
          </span>
          <Stack gap="1" className={styles.titles}>
            <Heading level={1}>{brand.name}</Heading>
            <Text tone="primary" weight="semibold">
              {brand.slogan}
            </Text>
          </Stack>
        </Inline>

        <Text tone="secondary" className={styles.tagline}>
          {brand.tagline}
        </Text>

        <div className={styles.status} aria-live="polite">
          {status.kind === "loading" && <Badge>Checking API…</Badge>}
          {status.kind === "ok" && (
            <Badge tone="success">
              API: {status.data.status} · {status.data.service}
            </Badge>
          )}
          {status.kind === "error" && <Badge tone="danger">API unreachable</Badge>}
        </div>

        <Inline gap="5" wrap align="center" justify="center">
          <AppThemeToggle />
          <LanguageSwitcher />
        </Inline>

        <Text tone="muted" size="sm">
          {brand.phaseNote}
        </Text>
      </Stack>
    </main>
  );
}
