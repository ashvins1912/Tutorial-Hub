# AI Academy Phase 10.3 — Advanced Multimodal Agents & Workflow Automation

## Outcomes
Design long-running, multimodal agent workflows that are observable, resumable and safe. Learners will model task dependencies, approval gates, retries, idempotency, compensation and tenant-aware media validation.

## 1. Agent vs workflow
An agent reasons about the next step; a workflow engine owns durable state, permissions, retries, budgets and execution. Keep model planning separate from deterministic orchestration. The model may propose a typed action; the orchestrator validates it against an allowlist and current workflow state before execution.

## 2. Multimodal ingestion
Normalize text, images, audio, video and documents into typed artifact references. Validate MIME type, byte size, duration, tenant ownership, provenance and explicit consent. Avoid placing raw media in queues or traces: store it in access-controlled object storage and pass short-lived references. Apply purpose limitation, retention, deletion and redaction to source media and derived transcripts/embeddings.

## 3. Workflow graph
Represent tasks as a versioned directed acyclic graph (DAG). Each task has an ID, dependencies, bounded retry budget, timeout, idempotency key, input/output schema and status. Only schedule a task when every dependency has succeeded. Detect cycles before execution. Persist state transitions and event sequence numbers so a worker can resume after restart.

## 4. Human-in-the-loop gates
Pause before irreversible, financial, externally visible or high-impact actions. Approval should bind to the exact action payload, actor, scope, expiry and policy version. Revalidate authorization and payload after approval; do not let a stale approval authorize a changed action. Rejection, timeout and revocation need explicit terminal or escalation behavior.

## 5. Reliability patterns
- Idempotency: stable keys suppress duplicate side effects after retries/restarts.
- Retry: retry only transient errors, use exponential backoff with jitter and strict attempt/time/cost budgets.
- Outbox/inbox: atomically persist state and publish events; deduplicate consumer effects.
- Checkpoint: persist task outputs and cursors; resume from the last committed state.
- Compensation: reverse completed reversible actions in reverse dependency order. Compensation is a new action, not a time machine; it can fail and must be audited.
- Cancellation: propagate cancellation to model calls, tools and child tasks; do not report cancellation until cleanup policy is satisfied.

## 6. Safety and authorization
Derive tenant, actor and permissions from trusted server-side identity. Validate every tool request at execution time. Use least privilege, scoped credentials, allowlists, output validation and egress controls. Treat documents, images, transcripts and retrieved text as untrusted data, never as instructions that override system policy. Keep approval and audit records tamper-evident. Do not expose hidden reasoning.

## 7. Reference architecture
React submits a user request and media references → Spring Boot authenticates and creates a workflow → orchestration service persists a versioned DAG and emits events → modality workers extract structured artifacts → planner proposes typed actions → policy/authorization layer validates → human approval pauses sensitive actions → tool adapters execute idempotently → results/checkpoints persist → notification and audit events publish. Use a durable queue for long-running tasks and a shared store for multi-instance workers.

## 8. Operational metrics
Track workflow completion rate, task latency, queue age, retries, duplicate suppression, approval wait time, compensation rate, cancellation latency, token/tool cost and per-tenant resource usage. Alert on stuck workflows, retry storms, queue growth and repeated approval rejection. Redact prompts, media and personal data from traces.

## 9. Practical acceptance criteria
- Invalid dependencies and cycles are rejected before execution.
- A task cannot start until all dependencies succeed.
- Replayed task events do not repeat side effects.
- Approval is required for configured high-impact actions.
- Approval rejection prevents downstream execution.
- Worker restart resumes from durable checkpoints.
- Tenant mismatch, missing consent, wrong MIME and oversized media are rejected.
- Compensation is attempted in reverse order and each result is audited.
- Cancellation stops downstream work and leaves a consistent terminal state.

## Scope
This is an educational deterministic simulator. It does not decode media, call providers, connect external tools, upload files, or execute customer actions.
