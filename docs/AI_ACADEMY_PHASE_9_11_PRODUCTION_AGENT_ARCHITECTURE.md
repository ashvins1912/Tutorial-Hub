# AI Academy Phase 9.11 — Production AI Agent Architecture Lab

## Learning outcomes
Design an agent runtime as a controlled application workflow—not an unconstrained model loop. Learners should explain planning, policy enforcement, tool execution, observation validation, memory/checkpoints, evaluation, budgets and recovery.

## Reference architecture
1. **Request boundary:** authenticate the caller, resolve tenant scope and validate the user goal.
2. **Planner/orchestrator:** create a typed plan with explicit success criteria, maximum steps and deadlines.
3. **Policy engine:** authorize each tool against server-owned permissions; classify read and write side effects.
4. **Tool router/executor:** validate schemas, enforce timeouts and output limits, apply idempotency to writes and collect safe telemetry.
5. **Observation validator:** treat tool results as untrusted evidence; validate provenance, schema, size and content.
6. **Memory/checkpoint store:** persist only necessary working state, completed step IDs and idempotency references with retention controls.
7. **Evaluator/response:** compare the trajectory and final result against deterministic acceptance criteria before answering.

## State and control
A production implementation should model explicit states such as PLANNED, POLICY_CHECKED, AWAITING_APPROVAL, EXECUTING, OBSERVING, CHECKPOINTED, SUCCEEDED and FAILED. State transitions must be validated by the orchestrator. Enforce maximum steps, tool calls, token budget, wall-clock deadline, nesting depth and cancellation.

## Approval and idempotency
Approval must be tied to the exact action, arguments, principal, tenant and expiry. Any argument change invalidates the approval. For writes, persist an idempotency key and operation state before dispatch. If a timeout leaves the outcome unknown, reconcile by that key before retrying.

## Memory and checkpoints
Separate ephemeral working context from durable episodic or semantic memory. Minimize stored data, define ownership and tenant scope, set retention/expiry, and support deletion. A checkpoint should record run ID, completed step IDs, state version and idempotency references—not secrets or unrestricted raw tool output. Resume must re-authenticate and re-authorize.

## Failure recovery
- Retry only transient failures, with bounded exponential backoff and a global deadline.
- Never retry validation or permission failures.
- Reconcile unknown write outcomes before retrying.
- Use compensation for completed side effects where a workflow supports it.
- Escalate irrecoverable failures to a human or dead-letter workflow.
- Make cancellation and partial completion explicit to the user.

## Prompt injection and trust
Retrieved documents, resources and tool outputs are untrusted evidence. They cannot change system policy, grant permissions, request secret disclosure or authorize tools. Keep policy outside model-controlled context, isolate quoted content, validate structured outputs and require approval for consequential actions.

## Evaluation and observability
Track task success, plan quality, tool-selection precision, schema validity, policy violations, retry rate, latency, token/tool budget and human-approval outcomes. Use deterministic golden scenarios plus adversarial and regression suites. Traces should include run ID, step ID, tool name, decision, duration and outcome while redacting secrets and sensitive payloads.

## Lab scope
This is an offline deterministic simulator. It does not call an LLM, external tool, database, provider, MCP server or network. Timings and evaluation scores are illustrative, not production measurements.

## Practical assignment
Extend the architecture with a tenant-scoped read-only tool and an approval-gated write tool. Add idempotency persistence, a resumable checkpoint, a cancellation path, bounded retry with jitter, a compensation strategy and a golden evaluation set. Demonstrate that untrusted retrieved text cannot alter tool permissions.

## Completion criteria
- Trace a complete request from authentication through final evaluation.
- Demonstrate an approval pause and approved continuation.
- Recover from a transient read failure without exceeding budgets.
- Explain why unknown write outcomes require idempotency reconciliation.
- Demonstrate safe handling of prompt injection.
- Produce a redacted trace and a deterministic evaluation report.
