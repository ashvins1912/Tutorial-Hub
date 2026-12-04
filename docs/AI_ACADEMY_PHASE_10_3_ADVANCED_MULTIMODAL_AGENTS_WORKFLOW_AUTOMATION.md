# Phase 10.3 — Advanced Multimodal Agents & Workflow Automation

## Outcomes
Design agents as durable, policy-governed workflows rather than unbounded loops. The lab demonstrates typed multimodal intake, DAG validation, task lifecycle, approval pauses, idempotency, bounded retries, compensation ordering, tool authorization and tenant-scoped checkpoint resume.

## Reference architecture
1. **React client** uploads media to a scoped object store and submits only artifact references plus declared modality. Never trust client-supplied tenant or actor identity.
2. **Spring Boot API** authenticates the caller, derives tenant/actor scope, checks consent and policy, creates a versioned workflow, and persists an outbox record in the same transaction.
3. **Workflow workers** claim tasks with leases, enforce concurrency and per-run budgets, execute allowlisted tools through typed contracts, and write idempotent results plus inbox/event records.
4. **Python AI workers** perform modality-specific extraction/inference. Pass bounded references, not large binary media through the broker. Record provenance, confidence and model/version metadata.
5. **Approval service** stores approver identity, decision, policy version, expiry and audit event. A pending approval is a durable pause, not a prompt asking the model to approve itself.
6. **Event delivery** publishes status updates through SSE/WebSocket; reconnect uses a durable sequence cursor. DLQ and operator replay are controlled and audited.

## Workflow execution contract
- Model dependencies as a DAG; reject duplicate ids, missing dependencies and cycles before scheduling.
- Schedule only tasks whose dependencies succeeded.
- Give every side-effecting operation a stable idempotency key. Enforce uniqueness in persistent storage, not only in process memory.
- Retry transient failures with bounded exponential backoff and jitter; do not retry validation, authorization or policy denials.
- Require explicit human approval before high-impact side effects. Re-check authorization and policy at execution time because approvals can expire or permissions can change.
- Persist versioned checkpoints and event sequence numbers. Resume only when tenant scope and expected workflow version match; recover interrupted running tasks using leases and idempotency.
- Compensate reversible completed steps in reverse dependency/execution order. Compensation is a new audited action and can itself fail; it is not a magical database rollback.
- Apply maximum steps, wall-clock duration, parallelism, token/tool budgets, rate limits and cancellation propagation.

## Multimodal security
Validate modality/MIME agreement, byte limits, consent, ownership and retention before processing. Scan and decode media in isolated workers; defend against malformed files, decompression bombs, prompt injection in OCR/transcripts, untrusted metadata and cross-tenant artifact references. Use short-lived signed URLs and redact payloads from logs. The local lab uses synthetic metadata only.

## Tool security
A model proposes a tool call; the server validates schema, allowlist, tenant, actor, permission, budget and approval. Tool output is untrusted input: size-limit it, normalize it, redact secrets and re-validate before feeding it into subsequent steps. Never expose credentials or hidden chain-of-thought in traces; store concise decision summaries and policy evidence instead.

## Production persistence model
Suggested tables: workflow, workflow_task, workflow_event, workflow_checkpoint, approval_request, tool_invocation, artifact_reference, outbox, inbox and idempotency_record. Add unique constraints for tenant-scoped idempotency keys and event IDs, plus optimistic versioning for workflow updates.

## Lab scope and limitations
The interactive simulator is deterministic and offline. It does not upload or decode media, call an LLM, invoke external tools, persist production checkpoints, or execute customer side effects. The TypeScript authorization/checkpoint functions are educational policy helpers; production enforcement belongs on trusted server boundaries with database constraints and integration tests.

## Practice exercises
1. Add a parallel DAG branch and prove a join waits for both dependencies.
2. Add a time-limited approval and test expiry/revocation immediately before execution.
3. Implement an outbox publisher with duplicate delivery and worker crash tests.
4. Add per-tenant concurrency and per-run cost budgets.
5. Threat-model OCR/transcript prompt injection and test tool-output sanitization.
6. Add compensation failure and operator-recovery workflows.
