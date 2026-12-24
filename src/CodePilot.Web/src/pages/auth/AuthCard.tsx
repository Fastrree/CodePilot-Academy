import type { ReactNode } from "react";
import { Container, Heading, Stack, Text } from "../../components";
import styles from "./Auth.module.css";

export interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Shared centered card for the authentication screens. */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <Container size="sm" className={styles.wrap}>
      <section className={styles.card} aria-labelledby="auth-title">
        <Stack gap="5">
          <Stack gap="2">
            <Heading level={1} size="2xl" id="auth-title">
              {title}
            </Heading>
            {subtitle ? <Text tone="secondary">{subtitle}</Text> : null}
          </Stack>
          {children}
        </Stack>
      </section>
    </Container>
  );
}
