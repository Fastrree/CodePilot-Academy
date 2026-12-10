import { beforeEach, describe, expect, it } from "vitest";
import { applyDocumentLocale, localeDirection } from "./document-locale";

describe("document locale", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("lang");
    document.documentElement.removeAttribute("dir");
  });

  it("reads the text direction from the registry", () => {
    expect(localeDirection("en")).toBe("ltr");
    expect(localeDirection("tr")).toBe("ltr");
  });

  it("applies lang and dir to the document element", () => {
    applyDocumentLocale("tr");

    expect(document.documentElement.lang).toBe("tr");
    expect(document.documentElement.dir).toBe("ltr");
  });
});
