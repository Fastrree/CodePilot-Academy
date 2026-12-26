# Architecture Decision Records (ADR)

**Canonical location:** `docs/engineering/adr/`
**Last updated:** 2026-12-26

This directory records CodePilot Academy's expensive-to-reverse architecture
decisions. The goal is not "what we did" but **"why we did it, which alternative
we rejected, and what we put at risk"** — answerable six months later.

## Rules

1. **An accepted ADR is not edited.** If a decision changes, write a new ADR and
   mark the old one `Status: Superseded by ADR-NNNN`.
2. Every ADR contains **Context, Decision, Alternatives, Consequences,
   Verification**. Template: [`TEMPLATE.md`](TEMPLATE.md).
3. If the decision has a code counterpart, give the **file path**; if not, write
   "not yet implemented". No evidence → no "implemented" claim.
4. Open an ADR **before** choosing a new external dependency, data model,
   security boundary, or commercial/deployment model.
5. ADRs are canonical under `docs/`. `.opencode/` and `AGENTS.md` carry only
   operational summaries; on conflict, `docs/` wins.

## Index

| ADR | Decision | Status | Date |
|---|---|---|---|
| [ADR-0001](ADR-0001-modular-monolith.md) | Modular monolith + Clean Architecture over microservices | Accepted | 2026-12-09 |
| [ADR-0002](ADR-0002-tech-stack.md) | Technology stack baseline | Accepted | 2026-12-09 |
| [ADR-0003](ADR-0003-ai-provider-abstraction.md) | AI provider abstraction; DeepSeek first; dev ≠ runtime AI | Accepted | 2026-12-09 |
| [ADR-0004](ADR-0004-isolated-code-execution.md) | Isolated service for untrusted code execution | Accepted | 2026-12-09 |
| [ADR-0005](ADR-0005-i18n-brand-theming.md) | EN-canonical i18n + centralized brand/theming | Accepted | 2026-12-09 |
| [ADR-0006](ADR-0006-solution-layout.md) | Solution layout, project boundaries and test strategy | Accepted | 2026-12-09 |
| [ADR-0007](ADR-0007-database-access-and-migrations.md) | Database access, connection strings and migration policy | Accepted | 2026-12-10 |
| [ADR-0008](ADR-0008-authentication-architecture.md) | Authentication, session and CSRF architecture | Accepted | 2026-12-10 |
| [ADR-0009](ADR-0009-data-protection-keys.md) | Data Protection key storage and production hardening | Accepted | 2026-12-10 |
| [ADR-0010](ADR-0010-authorization-architecture.md) | Authorization architecture (deny-by-default, central policies, user context) | Accepted | 2026-12-10 |
| [ADR-0011](ADR-0011-frontend-design-system.md) | Frontend design system (tokens, theming, component library) | Accepted | 2026-12-11 |
| [ADR-0012](ADR-0012-learning-experience-and-progress.md) | Learning content, learner progress and static exercise checks | Accepted | 2026-12-25 |
| [ADR-0013](ADR-0013-visual-identity-motion-graphics.md) | Flight Deck visual identity, motion (GSAP) and graphics (Three.js) approach | Superseded by ADR-0015 (visual language; constraints remain) | 2026-12-25 |
| [ADR-0014](ADR-0014-interactive-flight-deck-v2.md) | Flight Deck v2: interactive hero deck, scroll-driven lesson console, split-screen auth | Superseded in part by ADR-0015 (visual language; patterns remain) | 2026-12-25 |
| [ADR-0015](ADR-0015-blueprint-flight-manual.md) | Blueprint Flight Manual: cobalt blueprint sheets, drafting paper, highlighter annotations and ink manual pages | Superseded by ADR-0016 (visual language; constraints remain) | 2026-12-26 |
| [ADR-0016](ADR-0016-cobalt-studio-redesign.md) | Cobalt Studio: ice-blue canvas, rounded surfaces, royal-blue ocean panels, navy night terminals and brand-sky accents across all components | Accepted | 2026-12-26 |

## When an ADR is written

- Database schema or data-model boundary changes.
- Authentication, authorization, or encryption decisions.
- A new external service (AI provider, payment, sandbox, storage).
- Hosting/deployment model changes.
- An expensive-to-reverse product or commercial model is chosen.
- An audit finding requires a durable architectural fix.

## Maintenance

- This index is updated when an ADR is added.
- Reviewed quarterly; "Accepted" decisions with no code counterpart are flagged.
- An ADR without implementation evidence is not a maturity claim.
