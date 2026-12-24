# Regression Guard

> Canonical protocol for `AGENTS.md` §6.1. This is the **mandatory completion
> gate** for every change. Its purpose: prove that old, working behavior is still
> intact — not assume it.

---

## The rule

When a feature or revision is finished, **stop writing code** and do the
following, in writing:

### The four questions

1. **Which existing, working system does this change affect?**
   (API contract? DB schema? authorization? UI flow? AI context? execution
   sandbox? i18n? caching?) List each one.
2. **Where is it easiest to break?** Choose the single most likely place and
   re-read that code now.
3. **Find at least one likely bug in your own change.** Think like an adversary:
   "why might the code I just wrote not work?"
4. **Mentally run the user's first action.** Simulate the very first thing a user
   does with the changed feature before the code is considered finished.

### The proof rule

You may not commit until you can **demonstrate** that the affected old behavior
still holds. "I checked" is not proof. Evidence = a passing test, a command
output, or a concrete reproduction.

---

## Risk-domain checklists

Use the checklist(s) that match the change. If a change touches several domains,
verify each.

### A. Code execution / sandbox

- [ ] Isolation unchanged: no host secrets, no Docker socket, separate process.
- [ ] Resource limits unchanged: CPU, memory, time, processes, disk, output.
- [ ] Network is disabled by default.
- [ ] Workspace is ephemeral and cleaned up.
- [ ] A failing/timed-out run cannot affect the app or other users.
- [ ] Hidden tests are still not readable from the client.

### B. Authentication / authorization / data isolation

- [ ] Server-side enforcement intact (not only frontend).
- [ ] Cross-user and cross-role access is still denied (student → editor → admin).
- [ ] A user cannot read or mutate another user's data (including learner
      progress rows; ownership is derived only from the validated user context).
- [ ] No secret now reaches the client bundle or logs.

### C. Data model / migrations

- [ ] `has-pending-model-changes` is clean.
- [ ] Migration applies on a real PostgreSQL instance.
- [ ] Breaking changes use expand-and-contract with a rollback plan.
- [ ] Existing rows remain valid; no silent data loss.

### D. AI tutor / RAG / tools

- [ ] Prompt-injection resistance re-verified (untrusted code/documents cannot
      override system rules or call unauthorized tools).
- [ ] Context selection still sends only what is necessary.
- [ ] Tool authorization unchanged; consequential actions still confirm.
- [ ] Provider failure does not break core learning flows.
- [ ] No credentials or unrelated personal data sent to the provider.

### E. Frontend state / UI flow

- [ ] If a shared lifecycle hook changed (init/destroy/re-mount), verify
      init + destroy + second mount **together**.
- [ ] First-load, loading, empty, error, and offline states still behave.
- [ ] Existing keyboard flows and focus handling are intact.

### F. i18n / accessibility

- [ ] No new hardcoded user-facing strings; EN + TR both resolve.
- [ ] Keyboard navigation, visible focus, and contrast still meet WCAG 2.2 AA.
- [ ] **If repeated navigation/content blocks exist** (header, nav, sidebar,
      breadcrumb, toolbar across multiple views): a skip mechanism is present and
      works from the keyboard (WCAG 2.2 SC 2.4.1) — first Tab focuses the skip
      link, Enter moves focus to `<main id="main-content">`. The product shell has
      had a skip link since 2026-12-25; keep this check for shell changes. A single
      focusable element before `<main>` is not by itself a violation — the trigger
      is a repeated block that must be bypassed.
- [ ] **Only if a sticky/fixed element was added** (header, topbar, sidebar, bottom
      navigation, toolbar, fixed overlay over a scrollable area): Tab and Shift+Tab
      through all focusables at 320/375/768/1024/1440 (light/dark) show the focused
      element is not obscured (2.4.11 AA) and scroll offset behaves
      (`scroll-padding-top` / `scroll-margin-top`); report 2.4.12 AAA separately if
      targeted.
- [ ] **Responsive + keyboard check** for the changed layout at 320/375/768/1024/1440
      (no horizontal page overflow; focused element stays visible).
- [ ] Development-only showcase behaviour (e.g. its sticky header) is not used as
      evidence for the product shell.

### G. API contract

- [ ] Request/response DTOs are backward compatible, or the change is versioned.
- [ ] Consumers (frontend/client) still compile and run.

---

## When this gate is mandatory

Always. It is not optional for "small" changes: the changes most likely to cause
regressions are the ones assumed to be trivial.

## What to report

In the task report, include the four answers and the evidence that proved the
affected behavior still holds. If evidence could not be produced, mark the item
`unverified` rather than claiming success.
