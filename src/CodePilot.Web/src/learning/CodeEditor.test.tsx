import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppTestProviders } from "../test/app-i18n";
import { CodeEditor, type CodeEditorTemplate } from "./CodeEditor";

const templates: CodeEditorTemplate[] = [
  { id: "string-template", label: "String variable template", code: 'string studentName = "Ada";' },
  { id: "number-template", label: "Number and decimal template", code: "int age = 25;\ndecimal tuition = 149.90m;" },
];

function Harness({ initial = "", hint }: { initial?: string; hint?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <AppTestProviders>
      <label htmlFor="editor">Your code</label>
      <CodeEditor id="editor" value={value} onChange={setValue} templates={templates} hint={hint} />
      <div data-testid="value">{value}</div>
    </AppTestProviders>
  );
}

describe("CodeEditor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders syntax-highlighted code, line numbers and the next-value box", () => {
    render(<Harness initial={'string name = "Ada";\nint age = 25;'} hint="Use one line per variable." />);

    const textarea = screen.getByLabelText("Your code");
    expect((textarea as HTMLTextAreaElement).value).toBe('string name = "Ada";\nint age = 25;');
    expect(screen.getByText("Next value")).toBeTruthy();
    expect(screen.getByText("Use one line per variable.")).toBeTruthy();
    expect(screen.getByText("1")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Templates" })).toBeTruthy();
    expect(document.querySelector("pre code span")).toBeTruthy();
  });

  it("inserts a template at the end of the code and updates the value", () => {
    render(<Harness initial={"// starter\n"} />);

    fireEvent.click(screen.getByRole("button", { name: "String variable template" }));

    expect(screen.getByTestId("value").textContent).toContain('string studentName = "Ada";');
    expect(screen.getByTestId("value").textContent).toContain("// starter");
    expect((screen.getByLabelText("Your code") as HTMLTextAreaElement).value).toContain("studentName");
  });

  it("shows filtered suggestions while typing and previews the active value above", () => {
    render(<Harness hint="Write declarations." />);
    const textarea = screen.getByLabelText("Your code") as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: "dec", selectionStart: 3 } });

    const listbox = screen.getByRole("listbox", { name: "C# suggestions" });
    expect(within(listbox).getAllByRole("option", { name: /decimal/ }).length).toBeGreaterThan(0);
    expect(within(listbox).queryByRole("option", { name: /Console\.WriteLine/ })).toBeNull();
    const nextValueBox = screen.getByRole("status");
    expect(within(nextValueBox).getByText("decimal")).toBeTruthy();
    expect(within(nextValueBox).getByText("Exact decimal type (money)")).toBeTruthy();
  });

  it("inserts the active suggestion with Enter and closes the list", () => {
    render(<Harness hint="Write declarations." />);
    const textarea = screen.getByLabelText("Your code") as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: "dec", selectionStart: 3 } });
    fireEvent.keyDown(textarea, { key: "Enter" });

    expect(screen.getByTestId("value").textContent).toBe("decimal ");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("moves through suggestions with arrow keys and inserts with Tab", () => {
    render(<Harness hint="Write declarations." />);
    const textarea = screen.getByLabelText("Your code") as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: "str", selectionStart: 3 } });
    fireEvent.keyDown(textarea, { key: "ArrowDown" });
    fireEvent.keyDown(textarea, { key: "Tab" });

    expect(screen.getByTestId("value").textContent).toBe('string studentName = "Ada";');
  });

  it("opens suggestions with Ctrl+Space and closes them with Escape", () => {
    render(<Harness />);
    const textarea = screen.getByLabelText("Your code") as HTMLTextAreaElement;

    fireEvent.keyDown(textarea, { key: " ", code: "Space", ctrlKey: true });
    expect(screen.getByRole("listbox", { name: "C# suggestions" })).toBeTruthy();

    fireEvent.keyDown(textarea, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("inserts exercise templates as suggestions and clears the editor", () => {
    render(<Harness hint="Write declarations." />);
    const textarea = screen.getByLabelText("Your code") as HTMLTextAreaElement;

    fireEvent.keyDown(textarea, { key: " ", code: "Space", ctrlKey: true });
    const listbox = screen.getByRole("listbox", { name: "C# suggestions" });
    const templateOption = within(listbox).getByRole("option", { name: /String variable template/ });
    fireEvent.mouseDown(templateOption);

    expect(screen.getByTestId("value").textContent).toContain('string studentName = "Ada";');

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByTestId("value").textContent).toBe("");
  });

  it("renders Turkish editor labels and suggestion details", () => {
    render(
      <AppTestProviders locale="tr">
        <CodeEditor value="" onChange={() => {}} templates={templates} hint="Her değişken için bir satır kullanın." />
      </AppTestProviders>,
    );

    expect(screen.getByText("Sıradaki değer")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Şablonlar" })).toBeTruthy();
    expect(screen.getByText("Her değişken için bir satır kullanın.")).toBeTruthy();
    expect(screen.getByText(/Öneriler için yazın/)).toBeTruthy();
  });
});
