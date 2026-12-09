# ADR-0005 — EN-canonical i18n and centralized brand/theming

**Date:** 2026-12-09
**Status:** Accepted
**Deciders:** Product + Engineering
**Related:** `docs/engineering/MASTER-CHECKLIST.md` (`CP-FE-009`, `CP-FE-010`, `CP-A11Y-001`)

## Context

CodePilot Academy serves an international audience (initial languages English and
Turkish). The interface must not hardcode text, must support light/dark/system
themes, and must present a consistent, premium brand. Hardcoding strings or brand
values across dozens of components makes localization and rebranding expensive.

## Decision

1. **i18n from day one.** All user-facing text resolves through a localization
   layer (EN canonical + TR), including navigation, lessons, explanations,
   questions, hints, feedback, error messages, AI responses, notifications, and
   settings. No hardcoded user-facing strings in components.
2. **English is canonical** for technical identifiers, code, and source
   references. Documentation is single-language (no duplicate canonical copies).
3. **Centralized brand config.** Brand name, slogan, and color tokens live in one
   place and are consumed by the UI, not duplicated per component.
4. **Theming.** Support light, dark, and system preference using design tokens.
5. **Accessibility target** WCAG 2.2 AA across themes and languages.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Hardcode Turkish first, internationalize later | Rework cost; violates international requirement |
| Duplicate canonical docs in EN and TR | Divergence; two sources of truth |
| Brand values inline per component | Inconsistent identity; expensive rebranding |
| Single fixed theme | Fails accessibility/preference requirements |

## Consequences

- (+) Consistent language and brand; cheap to add languages.
- (+) Accessible theming; testable localization coverage.
- (−) Adds an i18n layer and key-management discipline.
- (−) Layout must accommodate longer translations.
- Reversal cost: medium.
- Reconsidered if: a supported i18n/branding approach changes materially.

## Verification

- Not yet verified — the design system and i18n land in Phase 1. Evidence will be
  a localization-coverage check (no missing keys) and theme screenshots.

## Review

Engineering + Product, at the Phase 1 gate.
