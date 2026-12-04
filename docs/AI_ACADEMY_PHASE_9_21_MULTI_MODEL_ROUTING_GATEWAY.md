# Phase 9.21 — Multi-Model Routing, AI Gateway & Provider Abstraction

## Outcomes
Design a model gateway that routes by capability and policy, hides provider-specific APIs behind adapters, handles bounded fallback, and records privacy-safe decisions.

## 1. Why a model gateway?
Without a gateway, product services become coupled to provider SDKs, credentials, response formats, rate limits and retry behavior. A gateway centralizes authentication, tenant quotas, policy checks, routing, normalization, safety filters, telemetry and provider failover. It must not become an authorization bypass or an unbounded retry proxy.

## 2. Provider adapter contract
Define a provider-neutral request with capability, content, output schema, token budget, deadline, streaming flag and trace context. Each adapter translates to the provider API and normalizes output, usage, finish reason, refusal, tool calls and errors. Keep provider-specific fields in adapter extensions. Never expose provider secrets to browser clients.

## 3. Capability and policy routing
Resolve required capabilities (chat, reasoning, embeddings, vision, structured output, tool use) before ranking candidates. Filter disabled models, context capacity, streaming/output requirements, region, latency, quality floor, provider allowlist and data classification. Restricted data must use explicitly approved local infrastructure. Fail closed when no candidate meets the complete policy; do not silently downgrade privacy, region or capability requirements.

## 4. Ranking and routing strategy
A practical ranking can combine quality floor, measured latency, availability, cost, tenant preference, context capacity and provider health. Use hard policy filters first, then a weighted score among eligible models. Keep policy decisions deterministic and versioned. Static benchmark scores are not universal truth; evaluate on representative workloads.

## 5. Fallback and retry
Fallback is not the same as retry. Retry transient transport errors on the same provider only within a request deadline and retry budget. Fail over to a different model only if it satisfies the same data, region, capability and output constraints. Do not retry validation errors, policy denials, refusals or non-idempotent tool actions automatically. Preserve idempotency keys and cancellation. A local fallback may be disabled by policy.

## 6. Reliability controls
Add per-tenant concurrency limits, provider rate-limit queues, circuit breakers, bulkheads, request deadlines, bounded output tokens, streaming cancellation, backpressure and provider health checks. Avoid retry multiplication between application, gateway and SDK layers.

## 7. Privacy-safe observability
Record routing policy version, model alias, provider, latency, token counts, outcome and fallback reason where lawful. Do not log prompts, retrieved documents, credentials, personal data or raw tool arguments by default. Apply retention, access controls and redaction to traces.

## 8. Hands-on exercises
1. Add a provider adapter interface and two fake adapters with deterministic responses.
2. Route chat, vision and embedding requests by capability.
3. Test region and data-classification constraints, including restricted data fail-closed behavior.
4. Simulate a provider timeout and bounded fallback to another compliant model.
5. Add tenant quota and request deadline enforcement.
6. Emit a trace with routing metadata but no prompt or secrets.
7. Compare routing outcomes using a representative offline evaluation set.

## 9. Production checklist
- Server-side credentials and least-privilege scopes
- Versioned routing policies and provider allowlists
- Hard privacy/region/capability constraints before ranking
- Per-tenant quotas, deadlines and concurrency controls
- Bounded retries, circuit breakers and idempotent fallback
- Normalized provider errors and usage metadata
- Prompt/PII redaction and trace access controls
- Model quality regression gates and tested rollback
- Explicit no-eligible-model behavior

## Lab boundary
The interactive lab uses an illustrative synthetic catalog and deterministic scores. It does not call providers, benchmark real models or send user content externally.
