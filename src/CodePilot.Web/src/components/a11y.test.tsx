import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, it } from "vitest";
import { expectNoA11yViolations } from "../test/axe";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Checkbox,
  Dialog,
  FormField,
  Input,
  Pagination,
  Progress,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  Text,
  Textarea,
} from "./index";

function FormComposition() {
  return (
    <form aria-label="Profile">
      <FormField label="Email" hint="Used for sign-in." required>
        <Input type="email" autoComplete="email" />
      </FormField>
      <FormField label="Password" error="Too short" required>
        <Input type="password" />
      </FormField>
      <FormField label="Country">
        <Select options={[{ value: "nl", label: "Netherlands" }]} placeholder="Choose" />
      </FormField>
      <FormField label="Bio">
        <Textarea />
      </FormField>
      <Checkbox label="Accept terms" />
      <RadioGroup legend="Experience" options={[{ value: "new", label: "New" }]} />
      <Switch label="Notifications" />
      <Button type="submit">Save</Button>
    </form>
  );
}

function FeedbackComposition() {
  return (
    <section aria-label="Feedback">
      <Alert variant="info" title="Info">
        Informational message.
      </Alert>
      <Alert variant="warning" title="Warning">
        Careful.
      </Alert>
      <Badge tone="success">Saved</Badge>
      <Progress value={30} label="Progress" />
      <Text>Body text</Text>
    </section>
  );
}

function NavigationComposition() {
  return (
    <section aria-label="Navigation">
      <Breadcrumb label="Breadcrumb" items={[{ label: "Home", href: "/" }, { label: "Lesson" }]} />
      <Tabs
        label="Sections"
        items={[
          { id: "a", label: "Overview", content: <Text>Overview</Text> },
          { id: "b", label: "Exercises", content: <Text>Exercises</Text> },
        ]}
      />
      <Pagination
        page={2}
        pageCount={5}
        onPageChange={() => undefined}
        labels={{
          label: "Pagination",
          previous: "Previous page",
          next: "Next page",
          page: (page) => `Page ${page}`,
        }}
      />
    </section>
  );
}

function DialogComposition() {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="Dialog">
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Dialog title"
        description="Dialog description"
        closeLabel="Close"
      >
        <Text>Dialog body</Text>
      </Dialog>
    </section>
  );
}

describe("accessibility (axe)", () => {
  it("has no violations for a form composition", async () => {
    const { container } = render(<FormComposition />);
    await expectNoA11yViolations(container);
  });

  it("has no violations for feedback components", async () => {
    const { container } = render(<FeedbackComposition />);
    await expectNoA11yViolations(container);
  });

  it("has no violations for navigation components", async () => {
    const { container } = render(<NavigationComposition />);
    await expectNoA11yViolations(container);
  });

  it("has no violations while a dialog is open", async () => {
    const user = userEvent.setup();
    render(<DialogComposition />);
    await user.click(screen.getByRole("button", { name: "Open" }));

    await expectNoA11yViolations(document.body);
  });

  it("has no violations in the dark theme", async () => {
    document.documentElement.dataset.theme = "dark";
    const { container } = render(<FormComposition />);
    await expectNoA11yViolations(container);
    delete document.documentElement.dataset.theme;
  });
});
