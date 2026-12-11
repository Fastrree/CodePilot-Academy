/**
 * Non-translatable brand identity.
 *
 * `CodePilot Academy` is a proper noun and is never translated. Every other
 * user-facing brand string (slogan, tagline, status copy) lives in the `app`
 * translation namespace so it follows the active locale:
 *
 * - `app:slogan` / `app:tagline`
 * - `app:health.checking`, `app:health.status`, `app:health.unreachable`
 */
export const brand = {
  name: "CodePilot Academy",
  short: "CodePilot",
} as const;
