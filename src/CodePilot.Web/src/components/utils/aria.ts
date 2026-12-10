/** Merges multiple `aria-describedby` sources into a single space-separated value. */
export function mergeDescribedBy(...values: Array<string | undefined>): string | undefined {
  const parts = values.flatMap((value) => (value ? value.split(/\s+/).filter(Boolean) : []));
  return parts.length > 0 ? Array.from(new Set(parts)).join(" ") : undefined;
}
