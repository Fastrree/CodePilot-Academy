# Non-Functional Requirements

**Last updated:** 2026-12-09

Measurable targets for the product. Concrete thresholds are refined in Phase 1
and enforced by [`../engineering/QUALITY-GATES.md`](../engineering/QUALITY-GATES.md).
An item without a defined threshold is a target to be made measurable, not a
claim.

## Performance

| Area | Target (initial) | Measurement |
|---|---|---|
| API p95 latency (core reads) | target set in Phase 1 | server metrics |
| Lesson page load | target set in Phase 1 | Lighthouse / Web Vitals |
| Frontend bundle | budget per route | build stats |
| AI first token | target set in Phase 6 | streaming metrics |
| Code execution queue wait | target set in Phase 4 | queue metrics |

## Reliability

- AI provider failure must not disable core learning features.
- Execution-service failure must not affect ordinary application features.
- Health/readiness endpoints for the API and execution service.
- Backups have a documented schedule and a verified restore path.

## Security

- All learner code is untrusted; executed only in the isolated service.
- Authorization enforced server-side; cross-user access denied.
- Secrets server-side only; never in the frontend bundle, logs, or source control.
- Rate limiting on auth and code-execution endpoints.
- See [`../security/threat-model.md`](../security/threat-model.md).

## Privacy

- Learner data is minimized; context sent to AI providers is deliberate and
  user-controllable.
- Retention and deletion workflows exist.
- See [`../security/data-inventory.md`](../security/data-inventory.md).

## Accessibility

- Target WCAG 2.2 AA: keyboard navigation, visible focus, semantic HTML,
  sufficient contrast, accessible forms/dialogs, reduced-motion support.
- The coding environment is desktop-optimized but usable on smaller screens.

## Internationalization

- English canonical for identifiers/code; all user-facing text via i18n (EN + TR).
- Additional languages can be added without restructuring.

## Maintainability

- One canonical document per topic; code changes update related docs.
- Modular boundaries enforced by fitness checks.
- No `any` in TypeScript without justification; nullable reference types in C#.
