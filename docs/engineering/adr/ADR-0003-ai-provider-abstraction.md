# ADR-0003 — AI provider abstraction; DeepSeek first; dev ≠ runtime AI

**Date:** 2026-12-09
**Status:** Accepted
**Deciders:** Product + Engineering + Security
**Related:** ADR-0004; `docs/security/threat-model.md`; `AGENTS.md` §11

## Context

CodePilot Academy ships an in-product AI tutor. The initial model is DeepSeek V4.1
Flash, but the product must not be coupled to a single provider and must remain
usable if the provider is unavailable. Separately, the **development** AI
(OpenCode + MCP + subagents) must never leak into the shipped runtime.

## Decision

1. **Provider abstraction.** All AI calls go through a dedicated AI module with a
   provider interface (model selection by task, streaming, timeouts, retries,
   token/usage tracking, cost estimation, rate limiting, availability handling).
2. **DeepSeek first**, added as one provider behind the abstraction; more
   providers can be added without rewriting the application.
3. **Server-side credentials only.** API keys live server-side, never in the
   frontend bundle, browser storage, logs, or source control.
4. **AI is optional.** Core lessons, exercises, progress and coding features work
   when the provider is unavailable.
5. **Dev/runtime separation.** OpenCode/MCP credentials and development
   permissions are never exposed to the runtime. The runtime uses its own
   authorization, application tools, retrieval, and privacy controls.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Direct provider SDK calls scattered in the app | Coupling, no failover, credentials leak risk, untestable |
| Single hardcoded provider | Violates portability and availability requirements |
| Client-side AI calls | Exposes keys; breaks privacy; uncontrollable cost |
| Reuse the development MCP/tooling at runtime | Security and privacy violation; dev credentials in production |

## Consequences

- (+) Provider portability, graceful degradation, testable AI layer.
- (+) Clean security boundary between development and runtime.
- (−) An abstraction adds indirection and must avoid leaking provider quirks.
- (−) Usage/cost tracking and rate limiting must be built deliberately.
- Reversal cost: medium (the abstraction is a seam, not a rewrite).
- Reconsidered if: a provider offers a capability the abstraction cannot express.

## Verification

- Not yet verified — the AI module is built in Phase 6. Evidence will be:
  provider-failure test (core app keeps working), a prompt-injection test, and a
  check that no credential reaches the client bundle.

## Review

Engineering + Security, at the Phase 6 gate.
