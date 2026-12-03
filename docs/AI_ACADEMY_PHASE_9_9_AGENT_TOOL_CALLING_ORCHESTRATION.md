# AI Engineering Academy — Phase 9.9: Agent Tool-Calling & Orchestration

## Learning outcomes
Learners will understand how an agent selects a tool, proposes structured arguments, passes authorization and validation, executes a bounded operation, handles failures and feeds a result back into the reasoning loop.

## 1. Tool calling is a control-flow handoff
A language model does not magically execute a function. It emits a structured tool-call proposal. The application owns the control plane:
1. Receive the proposed tool name and arguments.
2. Resolve the name against a server-owned tool registry.
3. Validate the argument schema and size limits.
4. Authorize the caller and resource scope.
5. Apply confirmation policy for consequential actions.
6. Execute the operation with timeout, quota and idempotency controls.
7. Validate and minimize the result.
8. Append the tool result to the conversation and decide whether another model turn is needed.

Never let a model-generated string become a shell command, SQL statement, URL fetch, filesystem path or arbitrary code execution without a narrowly designed and separately secured interface.

## 2. Tool schemas and validation
A tool contract should specify a stable name, description, JSON schema, required fields, bounds, side effects and authorization policy. Reject unknown fields when practical, validate types server-side and cap payload size. The model's schema adherence is not an authorization boundary.

## 3. Permissions and human approval
Use least privilege. Separate read-only operations from state-changing operations, scope resources to the authenticated principal and re-check authorization immediately before execution. Require explicit confirmation for high-impact operations such as sending messages, issuing refunds, publishing content or changing access. Confirmation should be bound to the exact action arguments and expire when those arguments change.

The local lab models this with an allowlist and a confirmation gate for ticket creation. It never creates a real ticket.

## 4. Retries, idempotency and failure handling
Retry only failures classified as transient. Use bounded exponential backoff with jitter in production, respect provider retry-after hints, enforce an overall deadline and stop retrying after a small number of attempts. Do not blindly retry non-idempotent writes: use an idempotency key and persist the operation state so a timeout cannot create duplicate side effects.

Distinguish:
- Validation or permission failure: do not retry.
- Rate limit or temporary network failure: retry within the deadline.
- Tool timeout with unknown outcome: reconcile by idempotency key before retrying.
- Invalid tool output: fail closed and do not pass malformed data into the next model turn.

## 5. Orchestration state machine
A practical state machine is:

`PROPOSED → VALIDATED → AUTHORIZED → AWAITING_CONFIRMATION → EXECUTING → SUCCEEDED | FAILED`

Read-only tools may bypass the confirmation state. Every transition should be traceable. Bound the number of calls, nesting depth, total wall-clock time and total token/tool budget to prevent runaway loops.

## 6. Observability and security
Record correlation ID, call ID, tool name, decision, duration, retry count and outcome. Redact credentials, personal data and sensitive tool payloads. Treat tool output as untrusted input: it may contain prompt injection, malformed data or malicious instructions. Tool output must never grant new permissions.

## 7. Practical exercise
Extend the simulator with a weather lookup adapter or a mock inventory query. Add a JSON schema, tenant-scoped authorization, timeout handling, idempotency keys and a confirmation flow for inventory reservations. Test unknown tools, malformed arguments, duplicate call IDs, permission denial, transient errors, timeouts, retries and confirmation expiry.

**Definition of done:** demonstrate a complete trace, explain why each transition is allowed, show a denied call, recover from a transient failure and prove a state-changing operation cannot run without explicit approval.

## Current implementation limits
This lab is an offline deterministic simulation with a fixed tool catalog. The calculator uses a small arithmetic parser, not eval. It has no network, shell, database, external accounts, model planning or real side effects. Retry timing is simplified to make state transitions inspectable; production systems need deadlines, backoff, durable idempotency and distributed tracing.
