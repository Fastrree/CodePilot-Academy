# ADR-0004 — Isolated service for untrusted code execution

**Date:** 2026-12-09
**Status:** Accepted
**Deciders:** Engineering + Security
**Related:** ADR-0001, ADR-0002; `docs/security/threat-model.md`; `AGENTS.md` §12

## Context

A core feature is compiling and running **real** learner-submitted C# code. This
is the highest-risk surface in the product: arbitrary code execution. A bug here
could compromise the application, other users, or the host. Simulation is
explicitly forbidden.

## Decision

1. **Real execution only.** Compile and run actual C# with the pinned .NET SDK;
   never simulate compiler or runtime output. SDK versions are pinned and
   documented per environment.
2. **Separate service.** Execution runs in a dedicated service, separate from the
   main application process.
3. **Untrusted by default.** Every submission is treated as hostile:
   - non-root execution;
   - no host secrets; no Docker socket to workloads;
   - no unrestricted filesystem access;
   - **network disabled by default**;
   - CPU, memory, wall-clock, process/thread, disk, and output limits;
   - ephemeral workspace with automatic cleanup;
   - strict request validation, abuse prevention, and rate limits.
4. **Stronger isolation evaluated.** Docker alone is not assumed sufficient;
   gVisor/Firecracker are evaluated against the threat model.
5. **Secrets stay server-side.** Hidden tests, answer keys, and evaluation
   secrets are never exposed to learners.

## Alternatives

| Alternative | Why rejected |
|---|---|
| Simulated compilation/execution | Forbidden by product requirements; dishonest learning signal |
| In-process execution in the API | A single exploit compromises the whole app |
| Plain Docker with the socket mounted | Socket access is host-equivalent; unacceptable for untrusted code |
| Fully trusted shared runner | Cross-user contamination and data-leak risk |
| Disable network entirely forever without evaluation | Network is disabled by default, but stronger engines are still evaluated for defense in depth |

## Consequences

- (+) Strong isolation; blast radius limited to the sandboxed job.
- (+) Honest, real compiler/runtime feedback for learners.
- (−) Operational complexity: limits, queueing, cleanup, monitoring.
- (−) Resource cost and potential cold-start latency.
- Reversal cost: high (security-critical).
- Reconsidered if: a stronger sandbox (gVisor/Firecracker) is adopted, or runtime
  needs (e.g., network-dependent exercises) require a controlled exception.

## Verification

- Not yet verified — the execution service is built in Phase 4. Required evidence:
  sandbox tests proving isolation, enforced limits, default-deny network, cleanup,
  and that hidden tests are unreachable from the client.

## Review

Engineering + Security, at the Phase 4 gate.
