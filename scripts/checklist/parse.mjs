// CodePilot Academy — canonical checklist parser (shared by the generator and tests).
//
// Checklist ID format: `CP-<DOMAIN>-<NNN>`.
// DOMAIN is 2–5 chars starting with a letter and MAY contain digits, so codes like
// `A11Y` are valid. The earlier `[A-Z]{2,5}` pattern silently dropped every `A11Y`
// item; the guard below now fails loudly if any `- [` line is not parsed.
export const SECTION_RE = /^## \d+\.\s+(.+?)\s*\(`([A-Z][A-Z0-9]{1,4})`\)\s*$/;
export const ITEM_RE = /^- \[[ x]\] \*\*(CP-[A-Z][A-Z0-9]{1,4}-\d{3})\*\*\s+(.+?)\s*$/;

export function parseChecklist(text) {
  const lines = text.split(/\r?\n/);
  const items = [];
  const seen = new Set();
  const errors = [];
  let currentSection = null;
  let rawCheckboxLines = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("- [")) rawCheckboxLines++;

    const s = line.match(SECTION_RE);
    if (s) {
      currentSection = s[2];
      continue;
    }
    const m = line.match(ITEM_RE);
    if (m) {
      const [, id, title] = m;
      if (seen.has(id)) errors.push(`Duplicate checklist ID: ${id} (line ${i + 1})`);
      seen.add(id);
      items.push({ id, title, domain: id.split("-")[1], section: currentSection });
    }
  }

  // Completeness guard: every checkbox line must parse. This is what would have
  // caught the `A11Y` regression instead of silently under-counting.
  if (rawCheckboxLines !== items.length) {
    errors.push(
      `Checkbox lines (${rawCheckboxLines}) != parsed items (${items.length}); ` +
        `ITEM_RE/SECTION_RE do not cover every item. Check the master list format.`
    );
  }

  return { items, errors, rawCheckboxLines };
}
