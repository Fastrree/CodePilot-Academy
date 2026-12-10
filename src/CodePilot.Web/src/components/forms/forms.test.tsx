import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, RadioGroup } from "./Choice";
import { FormField } from "./FormField";
import { Input, Textarea } from "./Input";
import { Select } from "./Select";
import { Switch } from "./Switch";

describe("FormField", () => {
  it("wires the label, hint and control together", () => {
    render(
      <FormField label="Email" hint="We never share it." htmlFor="email">
        <Input type="email" />
      </FormField>,
    );

    const input = screen.getByLabelText("Email");
    expect(input.id).toBe("email");
    expect(input.getAttribute("aria-describedby")).toContain("email-hint");
    expect(screen.getByText("We never share it.")).toBeTruthy();
  });

  it("marks invalid fields and links the error message", () => {
    render(
      <FormField label="Password" error="Too short" htmlFor="password">
        <Input type="password" />
      </FormField>,
    );

    const input = screen.getByLabelText("Password");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toContain("password-error");
    expect(screen.getByText("Too short")).toBeTruthy();
  });

  it("renders required fields and generates ids when none are given", () => {
    render(
      <FormField label="Full name" required>
        <Input />
      </FormField>,
    );

    const input = screen.getByRole("textbox", { name: "Full name" }) as HTMLInputElement;
    expect(input.required).toBe(true);
    expect(input.id.length).toBeGreaterThan(0);
  });

  it("accepts typed input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <FormField label="Search" htmlFor="search">
        <Input onChange={onChange} />
      </FormField>,
    );

    await user.type(screen.getByLabelText("Search"), "csharp");

    expect(onChange).toHaveBeenCalled();
    expect((screen.getByLabelText("Search") as HTMLInputElement).value).toBe("csharp");
  });
});

describe("Textarea and Select", () => {
  it("renders a textarea with the requested rows", () => {
    render(
      <FormField label="Bio" htmlFor="bio">
        <Textarea rows={6} />
      </FormField>,
    );

    expect(screen.getByLabelText("Bio").getAttribute("rows")).toBe("6");
  });

  it("renders select options and a placeholder", () => {
    render(
      <FormField label="Country" htmlFor="country">
        <Select
          placeholder="Choose"
          options={[
            { value: "tr", label: "Türkiye" },
            { value: "nl", label: "Netherlands", disabled: true },
          ]}
        />
      </FormField>,
    );

    const select = screen.getByLabelText("Country") as HTMLSelectElement;
    expect(select.options).toHaveLength(3);
    expect(select.options[0].textContent).toBe("Choose");
    expect(select.options[2].disabled).toBe(true);
  });
});

describe("Checkbox", () => {
  it("toggles through its label and stays keyboard operable", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Accept terms" />);

    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" }) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);

    await user.click(screen.getByText("Accept terms"));
    expect(checkbox.checked).toBe(true);

    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox.checked).toBe(false);
  });

  it("renders disabled state", () => {
    render(<Checkbox label="Unavailable" disabled />);

    expect((screen.getByRole("checkbox", { name: "Unavailable" }) as HTMLInputElement).disabled).toBe(true);
  });
});

describe("RadioGroup", () => {
  it("exposes a named group and selectable options", async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup
        legend="Preferred language"
        options={[
          { value: "en", label: "English" },
          { value: "tr", label: "Türkçe" },
        ]}
      />,
    );

    const group = screen.getByRole("group", { name: "Preferred language" });
    expect(group).toBeTruthy();
    const english = screen.getByRole("radio", { name: "English" }) as HTMLInputElement;
    const turkish = screen.getByRole("radio", { name: "Türkçe" }) as HTMLInputElement;
    expect(english.name).toBe(turkish.name);

    await user.click(turkish);
    expect(turkish.checked).toBe(true);
  });

  it("associates an error with every option", () => {
    render(
      <RadioGroup legend="Pick one" error="Selection required" options={[{ value: "a", label: "Option A" }]} />,
    );

    expect(screen.getByRole("radio", { name: "Option A" }).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Selection required")).toBeTruthy();
  });
});

describe("Switch", () => {
  it("uses the switch role and toggles with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Switch label="Enable notifications" />);

    const toggle = screen.getByRole("switch", { name: "Enable notifications" }) as HTMLInputElement;
    expect(toggle.checked).toBe(false);

    toggle.focus();
    await user.keyboard(" ");
    expect(toggle.checked).toBe(true);
  });
});
