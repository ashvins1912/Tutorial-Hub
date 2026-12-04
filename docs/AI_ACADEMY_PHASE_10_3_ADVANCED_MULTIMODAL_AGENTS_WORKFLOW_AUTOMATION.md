# Phase 10.3 — Advanced Multimodal Agents & Workflow Automation

## Outcomes

Build an agentic workflow as a versioned, bounded state machine rather than an unconstrained prompt loop. The lab is deterministic and offline; it never captures media, calls a model, invokes external tools, or executes customer actions.

## Reference architecture

```mermaid
flowchart LR
  A[React client] --> B[Spring Boot API]
  B --> C[AuthN, tenant and policy context]
  C --> D[Workflow orchestrator]
  D --> E[Python inference and modality adapters]
  D --> F[(Workflow DB and checkpoints)]
  D --> G[Outbox / event broker]
  G --> H[Workers and allowlisted tools]
  H --> I[Human approval service]
  I --> D
  E --> J[(Scoped object storage)]
```

- **React** submits a typed request and renders task state, approval prompts, and safe progress events. It never chooses its own tenant or authorization scope.
- **Spring Boot** authenticates the actor, derives tenant and roles from trusted server-side identity, validates the request, applies policy and owns durable workflow state.
- **Python workers** perform bounded model and modality tasks behind explicit interfaces. Pass object references and signed, short-lived access—not large media bytes—through the event broker.
- **Database + outbox** atomically persist state transitions and publish events. Consumers use inbox/deduplication records and idempotency keys.
- **Approval service** records approver identity, role, decision, expiry and audit event. A client-side boolean is never proof of approval.

## Workflow execution model

Represent work as a directed acyclic graph (DAG). A task is eligible only when all dependencies succeeded. Validate unique IDs, dependency existence and acyclicity before accepting a run. Keep the workflow state machine separate from individual task state.

1. Authenticate and derive tenant, actor, roles and workflow scope server-side.
2. Validate typed text/image/audio/video/document references, MIME family, size, consent, provenance and retention class.
3. Persist an immutable workflow version, task graph, idempotency keys and run budgets.
4. Schedule only dependency-ready tasks, with bounded parallelism and per-run step, duration and cost ceilings.
5. Before a side effect, verify the tool allowlist, typed input schema, actor permission, tenant, remaining budget and a current approval bound to the exact action.
6. Persist state and an outbox event in one transaction. Consumers deduplicate event IDs and task idempotency keys.
7. Retry transient failures only, using capped exponential backoff plus randomized jitter in production. Do not retry permanent validation or authorization failures.
8. On partial failure, compensate reversible completed actions in reverse dependency order. Compensation is a new audited action, not a database rollback of an external system.
9. Persist checkpoints and resume only when tenant, workflow ID, version and integrity checks match.

## Approval and tool safety

Approvals must be scoped to a tenant, workflow, task and action payload hash; include required role, expiry, requester, approver, decision and audit timestamp. Reject self-approval where policy requires separation of duties. A rejected or expired approval must not release the task. Re-check authorization at execution time because roles and policies can change after approval.

Use a registry of named tools with typed schemas and minimum roles. Never expose arbitrary shell, filesystem, network, SQL or unrestricted browser tools to an agent. Treat tool output as untrusted input: bound its size, redact secret-bearing fields, validate the output schema and prevent prompt injection from changing system policy.

## Multimodal data lifecycle

Store media outside workflow events and model prompts where possible. Persist scoped object references, content hashes, detected MIME, size, consent purpose, provenance, retention class and deletion status. Validate actual file signatures during ingestion; declared MIME alone is insufficient. Apply malware scanning, decompression limits, OCR/transcription safety checks, retention and deletion workflows. Video should be processed as bounded frame/audio segments rather than one unbounded payload.

## Long-running workflow reliability

Use durable checkpoints, leases, heartbeats, cancellation tokens, bounded queues, dead-letter handling and replay-safe event consumers. Keep external side effects idempotent. Use an outbox/inbox pattern for at-least-once delivery; do not claim exactly-once execution across independent services. On resume, re-authorize the actor and tenant and re-evaluate approvals and policy.

## Observability and privacy

Record workflow/task IDs, version, state transitions, latency, retries, queue delay, token/cost estimates, tool name, approval decision and failure category. Redact secrets and minimize personal data. Never log hidden chain-of-thought or private model reasoning; store concise, user-safe decision summaries and evidence references instead.

## Lab exercises

1. Introduce a dependency cycle and confirm validation blocks the workflow.
2. Change the tenant or remove consent and observe media validation fail closed.
3. Simulate transient, permanent and rate-limit failures; compare retry decisions.
4. Try a side-effecting tool without approval, with the wrong role, and with an exhausted budget.
5. Replay an event and restore a checkpoint under a different tenant; both must be rejected or deduplicated.
6. Fail a downstream task and inspect the reverse-order compensation candidates.
7. Add a tool result containing API keys and verify the trace representation redacts them.

## Production acceptance checklist

- [ ] Server-derived identity, tenant and authorization on every command and resume
- [ ] Versioned DAG validation and bounded concurrency, steps, duration and cost
- [ ] Approval tied to exact side-effect payload, role, tenant and expiry
- [ ] Allowlisted typed tools; no arbitrary execution surface
- [ ] Transactional outbox/inbox, event dedupe and idempotency keys
- [ ] Durable checkpoints, leases, cancellation and dead-letter strategy
- [ ] Retry classification, capped backoff, compensation and audit history
- [ ] Media consent, provenance, actual MIME inspection, size limits and retention
- [ ] Redacted traces without hidden reasoning, secrets or unnecessary personal data
- [ ] Integration, failure-injection, authorization and restore tests

The TypeScript lab is an educational policy simulator, not a production workflow engine, legal compliance control, media scanner or authorization provider. Production implementations must enforce these controls in trusted backend services and persist their evidence transactionally.
