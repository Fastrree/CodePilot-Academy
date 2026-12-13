import { useState } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { AppThemeToggle } from "../app/AppThemeToggle";
import { darkTokens, globalTokens, lightTokens } from "../design-tokens";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Checkbox,
  CodeText,
  Container,
  Dialog,
  Divider,
  DropdownMenu,
  EmptyState,
  FormField,
  Grid,
  Heading,
  IconButton,
  Inline,
  Input,
  Link,
  Pagination,
  Progress,
  RadioGroup,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Switch,
  Tabs,
  Text,
  Textarea,
  Tooltip,
} from "../components";
import styles from "./showcase.module.css";

const colorKeys = Object.keys(lightTokens).filter((key) => key.startsWith("color-"));
const spacingKeys = Object.keys(globalTokens).filter((key) => key.startsWith("space-"));
const radiusKeys = ["radius-sm", "radius-md", "radius-lg", "radius-xl", "radius-full"];
const shadowKeys = ["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg"];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <Heading level={2} id={`${id}-title`}>
        {title}
      </Heading>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

/**
 * Development-only component showcase. Rendered by `main.tsx` only when
 * `import.meta.env.DEV` is true and the URL contains `?showcase`, so it is never
 * part of the production bundle.
 */
export function ShowcaseApp() {
  const { t } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(2);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Container size="xl">
          <Inline justify="between">
            <Stack gap="1">
              <Heading level={1}>CodePilot Academy — Design System</Heading>
              <Text tone="muted">
                Development-only showcase. Toggle the theme to compare light and dark side by side.
              </Text>
            </Stack>
            <AppThemeToggle />
          </Inline>
        </Container>
      </header>

      <Container as="main" size="xl">
        <Stack gap="12">
          <Section id="tokens" title="Color tokens">
            <Grid columns="auto" minColumnWidth="10rem" gap="3">
              {colorKeys.map((key) => (
                <div key={key} className={styles.swatch}>
                  <span className={styles.swatchColor} style={{ background: `var(--cp-${key})` }} />
                  <code className={styles.swatchLabel}>{key}</code>
                  <span className={styles.swatchValues}>
                    {lightTokens[key]} / {darkTokens[key]}
                  </span>
                </div>
              ))}
            </Grid>
          </Section>

          <Section id="typography" title="Typography">
            <Stack gap="4">
              <Heading level={1}>Heading 1 — Level 1</Heading>
              <Heading level={2}>Heading 2 — Level 2</Heading>
              <Heading level={3}>Heading 3 — Level 3</Heading>
              <Heading level={4}>Heading 4 — Level 4</Heading>
              <Heading level={5}>Heading 5 — Level 5</Heading>
              <Heading level={6}>Heading 6 — Level 6</Heading>
              <Text size="lg">Large body text with default tone.</Text>
              <Text tone="secondary">Secondary tone body text.</Text>
              <Text tone="muted" size="sm">
                Muted small text.
              </Text>
              <Inline>
                <Text tone="primary">Primary</Text>
                <Text tone="success">Success</Text>
                <Text tone="warning">Warning</Text>
                <Text tone="danger">Danger</Text>
                <Text tone="info">Info</Text>
              </Inline>
              <Text>
                Inline code looks like <CodeText>dotnet build</CodeText> and block code below.
              </Text>
              <CodeText block label="Example: a C# class declaration">{`public static class CodePilot\n{\n    public const string Name = "CodePilot Academy";\n}`}</CodeText>
            </Stack>
          </Section>

          <Section id="spacing" title="Spacing, radius and elevation">
            <Stack gap="6">
              <Inline wrap gap="3">
                {spacingKeys.map((key) => (
                  <div key={key} className={styles.spacingItem}>
                    <span className={styles.spacingBox} style={{ width: `var(--cp-${key})` }} />
                    <code>{key}</code>
                  </div>
                ))}
              </Inline>
              <Inline wrap gap="4">
                {radiusKeys.map((key) => (
                  <span key={key} className={styles.radiusSample} style={{ borderRadius: `var(--cp-${key})` }}>
                    {key.replace("radius-", "")}
                  </span>
                ))}
              </Inline>
              <Inline wrap gap="4">
                {shadowKeys.map((key) => (
                  <span key={key} className={styles.shadowSample} style={{ boxShadow: `var(--cp-${key})` }}>
                    {key.replace("shadow-", "")}
                  </span>
                ))}
              </Inline>
            </Stack>
          </Section>

          <Section id="buttons" title="Buttons and links">
            <Stack gap="4">
              <Inline wrap>
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </Inline>
              <Inline wrap align="center">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
                <IconButton size="sm" aria-label="Settings, small">⚙</IconButton>
                <IconButton aria-label="Settings">⚙</IconButton>
                <IconButton size="lg" aria-label="Settings, large">⚙</IconButton>
              </Inline>
              <Inline>
                <Link href="#buttons">Internal link</Link>
                <Link href="https://example.com" external>
                  External link
                </Link>
              </Inline>
            </Stack>
          </Section>

          <Section id="forms" title="Forms">
            <Grid columns={2} minColumnWidth="18rem" gap="6">
              <FormField label="Email" hint="We never share your address." required>
                <Input type="email" placeholder="you@example.com" autoComplete="email" />
              </FormField>
              <FormField label="Password" error="Password must be at least 12 characters." required>
                <Input type="password" defaultValue="short" />
              </FormField>
              <FormField label="Display name" hideLabel>
                <Input placeholder="Label is visually hidden" />
              </FormField>
              <FormField label="Country">
                <Select
                  placeholder="Select a country"
                  options={[
                    { value: "tr", label: "Türkiye" },
                    { value: "nl", label: "Netherlands" },
                  ]}
                />
              </FormField>
              <FormField label="Bio">
                <Textarea placeholder="Tell us about yourself" />
              </FormField>
              <FormField label="Disabled">
                <Input disabled defaultValue="Read-only value" />
              </FormField>
            </Grid>
            <Stack gap="4">
              <Checkbox label="I agree to the terms" description="Required before continuing." />
              <Checkbox label="Disabled checkbox" disabled />
              <RadioGroup
                legend="Preferred language"
                hint="Used for interface copy."
                defaultValue="en"
                options={[
                  { value: "en", label: "English" },
                  { value: "tr", label: "Türkçe", description: "Turkish" },
                ]}
              />
              <RadioGroup
                legend="Notification frequency"
                orientation="horizontal"
                error="Choose one option."
                options={[
                  { value: "daily", label: "Daily" },
                  { value: "weekly", label: "Weekly" },
                ]}
              />
              <Switch label="Enable dark mode" defaultChecked />
              <Switch label="Disabled switch" disabled />
            </Stack>
          </Section>

          <Section id="feedback" title="Feedback">
            <Stack gap="4">
              <Alert variant="info" title="Information">
                Informational message.
              </Alert>
              <Alert variant="success" title="Saved" onDismiss={() => undefined} dismissLabel={t("actions.dismiss")}>
                Your changes were saved.
              </Alert>
              <Alert variant="warning" title="Careful">
                This action cannot be undone.
              </Alert>
              <Alert variant="danger" title="Error">
                Something went wrong.
              </Alert>
              <Inline wrap>
                <Badge>Neutral</Badge>
                <Badge tone="primary">Primary</Badge>
                <Badge tone="success">Success</Badge>
                <Badge tone="warning">Warning</Badge>
                <Badge tone="danger">Danger</Badge>
                <Badge tone="info">Info</Badge>
              </Inline>
              <Inline wrap align="center" gap="4">
                <Spinner label="Loading" />
                <Spinner size="sm" label="Small loading" />
                <Progress value={42} label="Course progress" />
                <div className={styles.progressCell}>
                  <Progress label="Indeterminate" />
                </div>
              </Inline>
              <Skeleton lines={3} />
              <Skeleton variant="rect" height="3rem" />
              <EmptyState
                title="No lessons yet"
                description="Lessons you start will appear here."
                icon="◎"
                action={<Button size="sm">Browse curriculum</Button>}
              />
            </Stack>
          </Section>

          <Section id="overlays" title="Overlays">
            <Inline wrap gap="4">
              <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
              <Tooltip content="Tooltip on hover and focus">
                <Button variant="outline">Hover or focus me</Button>
              </Tooltip>
              <DropdownMenu
                label="Actions"
                items={[
                  { label: "Edit" },
                  { label: "Duplicate" },
                  { label: "Delete", destructive: true },
                  { label: "Disabled", disabled: true },
                ]}
              />
            </Inline>
          </Section>

          <Section id="navigation" title="Navigation">
            <Stack gap="6">
              <Breadcrumb
                label={t("navigation.breadcrumb.label")}
                items={[{ label: "Home", href: "#navigation" }, { label: "Modules" }, { label: "Lesson 1" }]}
              />
              <Tabs
                label="Lesson sections"
                items={[
                  { id: "overview", label: "Overview", content: <Text>Overview content.</Text> },
                  { id: "exercises", label: "Exercises", content: <Text>Exercises content.</Text> },
                  { id: "solutions", label: "Solutions", content: <Text>Solutions content.</Text> },
                  { id: "disabled", label: "Locked", disabled: true },
                ]}
              />
              <Pagination
                page={page}
                pageCount={12}
                onPageChange={setPage}
                labels={{
                  label: t("navigation.pagination.label"),
                  previous: t("navigation.pagination.previous"),
                  next: t("navigation.pagination.next"),
                  page: (target) => t("navigation.pagination.page", { page: target }),
                }}
              />
            </Stack>
          </Section>

          <Section id="responsive" title="Responsive behavior">
            <Text tone="muted">
              Resize the viewport (320 / 375 / 768 / 1024 / 1440 px). Grids collapse, toolbars wrap and no content
              overflows horizontally.
            </Text>
            <Grid columns="auto" minColumnWidth="14rem" gap="4">
              {[1, 2, 3, 4].map((card) => (
                <div key={card} className={styles.card}>
                  <Heading level={3}>Card {card}</Heading>
                  <Text tone="muted" size="sm">
                    Placeholder card used to demonstrate responsive wrapping.
                  </Text>
                </div>
              ))}
            </Grid>
          </Section>

          <Divider />
          <Text tone="muted" size="sm">
            CodePilot Academy design system showcase — development only.
          </Text>
        </Stack>
      </Container>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Confirm deletion"
        description="This action cannot be undone."
        closeLabel={t("actions.close")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => setDialogOpen(false)}>
              Delete
            </Button>
          </>
        }
      >
        <Text>Are you sure you want to delete this item?</Text>
      </Dialog>
    </div>
  );
}
