# Phase 10.1 — Full-Stack AI Application Engineering

## Outcome
Design a complete AI application from browser interaction through backend orchestration, model gateway, persistence and operations. The reference stack uses React/TypeScript for the client, Java/Spring Boot for the BFF or API gateway, and Python for retrieval, inference or specialized AI workers. The same boundaries apply if services are combined.

## 1. Product contract before implementation
Specify personas, use cases, success criteria, latency and cost budgets, data classes, retention, failure behavior and supported clients. Define the API contract independently of framework implementation.

Example endpoints:
- POST /api/v1/conversations — create a conversation; server derives owner and tenant from verified identity.
- GET /api/v1/conversations/{id} — read only after tenant- and owner-aware authorization.
- POST /api/v1/conversations/{id}/messages — validate and accept a user turn; support idempotency.
- GET /api/v1/conversations/{id}/events — optional SSE stream for authorized conversation updates.
- DELETE /api/v1/conversations/{id} — enforce retention and deletion policy.

A browser request may include message text, conversation ID, client preferences and an idempotency key. It must not be trusted to supply tenant identity, roles, retrieval collections, model entitlements or tool permissions.

## 2. Reference request path
1. React validates UX constraints and sends a typed request.
2. Spring Boot gateway authenticates, rate-limits, assigns request ID and verifies access to the conversation.
3. The backend constructs trusted tenant and principal context from identity claims and server-side policy.
4. Orchestrator validates request size, quota, deadline and idempotency.
5. Retrieval service filters by tenant and document permissions before returning context.
6. Model gateway chooses an approved model based on capability, region, privacy and cost policy.
7. Agent tools, if enabled, use a server-side allowlist and scoped credentials; consequential actions pause for approval.
8. Output passes safety, schema, citation and groundedness checks.
9. Conversation state and audit metadata persist according to retention policy.
10. Client receives JSON or a stream; telemetry excludes raw secrets and sensitive prompt content.

## 3. Transport choices
- JSON request/response: simplest for short tasks, easiest retries and tracing.
- Server-Sent Events: one-way server-to-client progress and token streaming over HTTP; design reconnect, event IDs, heartbeat, cancellation and proxy buffering behavior.
- WebSocket: use for true bidirectional, low-latency interaction such as voice sessions or collaborative state; explicitly handle auth expiry, reconnect, backpressure and message validation.

Do not choose WebSockets merely because a response streams. Prefer SSE for one-way token events unless product requirements justify bidirectional transport.

## 4. Event and state contract
Define typed events such as message.accepted, retrieval.started, retrieval.completed, generation.started, token.delta, citation, usage, message.completed and error. Include requestId, conversationId, eventId and timestamps. Never emit internal chain-of-thought, credentials or unauthorized retrieved snippets. Treat cancellation and reconnect as first-class transitions.

## 5. Backend service boundaries
- Spring Boot BFF: authentication, conversation authorization, API contract, quota, request lifecycle and client-facing stream.
- Python AI service: retrieval, prompt construction, inference adapters and evaluation hooks.
- Shared contracts: versioned OpenAPI schemas and event definitions; generate clients where appropriate.
- Persistence: conversation metadata, messages, audit events and usage records with tenant-aware queries.
- Async workers: document ingestion, embeddings, evaluation and long-running tasks through an idempotent queue.

Use deadlines across service calls, bounded retries with jitter, circuit breakers, bulkheads, correlation IDs and graceful cancellation. Avoid retrying non-idempotent tool side effects without an idempotency key.

## 6. Persistence and data modeling
Separate conversation, message, attachment reference, citation, usage and audit records. Use stable IDs, tenant keys, ownership checks, timestamps and schema versioning. Store files in object storage with short-lived authorized access rather than embedding large binaries in conversation rows. Apply retention, deletion and legal-hold rules explicitly.

## 7. Security checklist
- Resolve tenant and role from verified identity; never accept browser-supplied authorization context.
- Authorize every read, write, attachment and stream subscription.
- Apply request size limits, output limits, rate limits, quotas and abuse controls.
- Keep provider credentials server-side and use workload identity where available.
- Scope tool credentials and require approval for irreversible or external actions.
- Redact logs; protect traces and metrics from prompt/PII leakage.
- Prevent SSRF and restrict outbound destinations for tools and URL ingestion.
- Validate uploads, MIME type, file size, content and malware scanning policy.

## 8. Reliability and UX
Support streaming cancellation, retry-safe request IDs, reconnectable events, explicit partial/error states, graceful degradation and accessible loading states. Distinguish timeout, quota exhaustion, provider failure, policy refusal and retrieval failure. Do not display partial output as a completed answer.

## 9. Observability
Trace gateway → orchestrator → retrieval → model gateway → persistence. Record latency spans, token usage, model/prompt version, retrieval counts, evaluation outcome, error class and tenant-level cost tags. Do not record raw prompts by default. Define SLOs for time-to-first-token, completion latency, groundedness, retrieval success and availability.

## 10. Hands-on project
Build a multi-tenant knowledge assistant with:
- React conversation UI, streaming and cancellation
- Spring Boot conversation API and authorization
- Python retrieval/inference service with a provider adapter
- Tenant-aware persistence and document ACL filtering
- SSE event contract and reconnect behavior
- Evaluation dataset, citations and abstention
- Usage metering, budget limits and audit trail
- CI tests, threat model, runbook and rollback plan

## Acceptance tests
1. Tenant A cannot read Tenant B's conversation, stream or citation.
2. Forged tenantId, role or collection fields in the browser request are ignored.
3. Duplicate idempotency key does not create duplicate user turns or tool side effects.
4. Cancel stops downstream generation and records a cancelled terminal state.
5. Reconnect resumes from a valid event ID without leaking another conversation.
6. Provider timeout and retrieval outage produce explicit safe UI states.
7. Unsafe or ungrounded output is blocked or abstained according to policy.
8. Logs and traces contain correlation metadata but no credentials or raw sensitive prompts.

## Lab boundary
The interactive lab is a deterministic local simulator. Cost and latency figures are illustrative; it makes no provider calls and does not create backend resources.
