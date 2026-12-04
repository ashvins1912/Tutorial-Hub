# Phase 10.3 — Advanced Multimodal Agents & Workflow Automation

## Learning outcomes
Design durable agent workflows that accept multimodal artifacts, orchestrate tools safely, pause for human decisions, survive worker restarts and produce auditable execution traces.

## Reference architecture
1. React submits a workflow request and receives a workflow ID. Media travels as scoped object references, not binary event-bus payloads.
2. Spring Boot authenticates the caller, derives tenant and actor context from the verified session, validates size and consent, and creates a versioned workflow definition.
3. The orchestrator persists task state, dependency edges, idempotency keys, retry counters, deadlines and checkpoint versions. A DAG scheduler releases a task only after all dependencies succeed.
4. Python modality workers perform OCR, speech recognition, image/video analysis or embedding extraction behind typed contracts. Artifacts carry provenance, retention metadata and tenant-scoped storage references.
5. A tool gateway applies a server-owned allowlist, strict argument schemas, permission checks, per-run budgets, rate limits and result sanitization. A model may propose a tool call; it never grants itself permission.
6. An approval service binds approval to a workflow version, action digest, actor, required role and expiry. Rejection, expiry or missing authorization must not execute the side effect.
7. Persistence uses a transactional outbox/inbox, unique event IDs and idempotency constraints. Durable checkpoints enable replay or resume without repeating committed side effects.
8. Observability records task IDs, transitions, latency, retry count, tool names, policy outcomes and redacted summaries. Never log credentials, raw sensitive media or hidden model reasoning.

## Workflow state and failure semantics
Tasks move through pending → running → succeeded or failed. Approval-gated tasks first enter waiting_approval; only a valid approval moves them to running. Rejection or expiry prevents execution. Retry transient failures only, with bounded exponential backoff and jitter. Compensation is a business-specific reverse action, not a database rollback: execute compensations in reverse dependency order and make each compensation idempotent.

## Multimodal input contract
Validate modality/MIME compatibility, byte limits, trusted tenant scope, explicit consent, provenance and retention class before processing. Treat OCR, transcripts and embedded metadata as untrusted input. Keep originals in access-controlled object storage; pass short-lived references and content hashes through workflow messages. Production systems also need malware scanning and content-safety checks. A media reference is not proof of authorization.

## Tool and approval security
- Tool definitions are server-side contracts; never accept arbitrary tool names or URLs from model output.
- Validate arguments against strict schemas and cap input/result sizes, execution time, concurrency and cost.
- Require least-privilege permissions and explicit, expiring human approval for high-impact side effects.
- Bind approval to the exact action payload/version to prevent approval replay after an action changes.
- Sanitize tool outputs before they re-enter agent context; redact API keys, tokens, credentials and personal data.
- Use outbox/inbox and unique idempotency keys around side effects. Exactly-once delivery is not a realistic broker guarantee; design for at-least-once delivery plus idempotent consumers.

## Long-running workflow operations
Expose job status through polling or SSE, not an HTTP request held open for hours. Persist state before publishing events. Use bounded worker leases, heartbeats, deadlines, cancellation tokens, retry budgets and a dead-letter queue. On restart, verify tenant and workflow version before restoring a checkpoint. Resume must not bypass pending approvals or repeat a committed side effect.

## Lab exercises
1. Change modality and deliberately break consent, tenant, MIME and payload-size checks.
2. Add a dependency cycle and observe graph validation fail closed.
3. Execute the task chain one eligible layer at a time; observe the approval pause before a side effect.
4. Simulate transient failure and calculate bounded retry delay; compare with permanent failure handling.
5. Re-submit an event with the same idempotency key and confirm duplicate suppression.
6. Attempt a tool outside the allowlist, without permission, beyond budget and without approval.
7. Restore a checkpoint with the wrong tenant and with a stale workflow version.
8. Inspect sanitized traces and verify credentials are redacted.

## Production acceptance checklist
- Tenant and actor are derived server-side; never trust client-supplied tenant IDs.
- Workflow definitions are versioned, bounded and cycle-free.
- Task transitions and approvals are enforced server-side and audited.
- Side-effecting tools are allowlisted, permissioned, budgeted and idempotent.
- Retry, timeout, cancellation and compensation policies are bounded.
- Checkpoints are tenant-scoped, integrity-protected and schema-versioned.
- Event consumers deduplicate; outbox/inbox records are transactional.
- Media is consented, size-limited, access-controlled and retention-aware.
- Logs contain redacted operational metadata, not secrets or hidden reasoning.

## Scope and limitations
This is a deterministic educational simulator. It does not call an LLM, upload media, execute tools or persist real workflow checkpoints. The reference architecture describes controls that must be implemented and tested in the application backend before production use.
