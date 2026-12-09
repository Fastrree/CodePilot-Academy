# Data Inventory

**Last updated:** 2026-12-09
**Related:** [`threat-model.md`](threat-model.md), privacy requirements in
[`../product/non-functional-requirements.md`](../product/non-functional-requirements.md)

Inventory of personal/learner data, its purpose, and its lifecycle. Retention
values are initial targets to be finalized when the data model is built (Phase 1)
and aligned with applicable privacy law (e.g., GDPR/KVKK).

## 1. Data categories

| Category | Examples | Purpose | Sensitivity |
|---|---|---|---|
| Account | email, display name, hashed password, locale, theme | Authentication & preferences | High |
| Progress | lesson completion, mastery estimates, learning events | Personalization & review | High |
| Assessment | question responses, correctness, hint usage | Mastery & feedback | High |
| Submissions | learner code, execution results | Learning loop & feedback | High |
| Conversations | AI tutor messages, context used | Tutoring continuity | High |
| Preferences | notification/AI/privacy settings | User control | Medium |
| Technical | session tokens, IP (short-lived), device info | Security & rate limiting | Medium |
| Audit | admin/curriculum changes, security events | Accountability | Medium |

## 2. Purpose limitation

- Data is used only to deliver learning, personalize tutoring, and secure the
  service.
- Data sent to AI providers is **deliberate and minimized**: only the specific
  context needed for the task (see `threat-model.md` and the AI context engine).
- Learners can inspect and manage their learning context and AI preferences.

## 3. Retention (initial targets)

| Category | Retention (target) |
|---|---|
| Account | until deletion request |
| Progress / assessment / submissions | while account active; deleted on account deletion |
| Conversations | configurable; deletable by the user |
| Technical (tokens, IP) | short-lived (session/rate-limit window) |
| Audit | longer fixed term for accountability; minimized content |

## 4. Deletion & consent

- Account deletion removes or anonymizes personal data (progress, submissions,
  conversations) within a defined window.
- Backups are rotated so deleted data does not persist indefinitely.
- Where consent is required (e.g., AI context sharing), it is explicit and
  revocable.

## 5. Access control

- Server-side authorization on every read/write.
- Cross-user access denied by default and tested (`CP-AUTH-007`).
- No unrestricted production database access for tools or agents.

## 6. AI data boundary

- Never send passwords, tokens, secrets, or unrelated personal data to a provider.
- Retrieved documents and user code are untrusted input.
- Provider credentials are server-side only.
- An operator can disable AI; core learning flows continue to work.

> Exact retention periods and legal basis must be confirmed with legal review
> before production launch; this document records the technical intent.
