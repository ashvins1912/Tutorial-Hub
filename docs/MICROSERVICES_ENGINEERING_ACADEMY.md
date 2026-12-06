# Microservices Engineering Academy

The Microservices Engineering Academy is an interactive, five-phase learning pathway in Tutorial-Hub. It teaches architectural decisions through lessons, implementation exercises, failure scenarios, account-scoped progress and a scenario-based knowledge check.

## Product integration

- React 19 + TypeScript component: `src/components/MicroservicesEngineeringAcademy.tsx`.
- Lazy-loaded from the main application shell under the **Microservices** navigation item.
- Uses the existing `useAccountState` hook and the `microservices-engineering-academy-v1` account-state key.
- The simulator is deterministic and local. It does not call live infrastructure, publish messages, charge payments, or provision cloud resources.
- No new runtime dependency or backend route is required.

## Curriculum

### Phase 1 — Architecture and decomposition
- Business-capability decomposition
- DDD subdomains, bounded contexts, aggregates and context maps
- Strangler Fig migration
- Service sizing, cohesion, coupling and modular-monolith trade-offs

Outcome: a capability map, context map and incremental migration plan.

### Phase 2 — Data management and consistency
- Database per Service
- Shared Database as a transitional pattern and its risks
- Saga choreography, orchestration and compensation
- CQRS and read projections
- Event Sourcing, replay, snapshots and projections
- API Composition and partial-result semantics
- Transactional Outbox, CDC, Inbox and idempotent consumers

Outcome: data ownership map and a recoverable distributed workflow.

### Phase 3 — Communication and routing
- API Gateway
- Backend for Frontend
- Service Registry and Discovery
- Asynchronous messaging with Kafka/RabbitMQ concepts
- Remote Procedure Invocation with REST, gRPC and GraphQL
- Contract and schema evolution

Outcome: API/event contracts and service-discovery plan.

### Phase 4 — Resilience and reliability
- Bulkhead isolation
- Circuit Breaker state machine
- Bounded retry, exponential backoff, jitter and idempotency
- Timeouts, deadlines and cancellation
- Rate limiting, throttling and token bucket

Outcome: failure budgets, safe retry policy and recovery behavior.

### Phase 5 — Deployment, security and observability
- Sidecar pattern
- Service Mesh, control plane/data plane and mTLS
- Externalized configuration and secret management
- Distributed tracing and context propagation
- Log aggregation, metrics, SLIs and SLOs
- Liveness, readiness and startup probes
- Blue-Green and Canary progressive delivery

Outcome: production-readiness checklist, rollout plan and operations model.

## Learning interaction

Each lesson contains:
- Why the pattern exists.
- An implementation sequence.
- Trade-offs to defend.
- A failure mode or engineering warning.
- A hands-on design exercise.
- Learner notes and completion tracking.

The distributed-failure simulator provides healthy, slow-payment, unavailable-payment and broker-unavailable scenarios. Its outputs teach pending-state behavior, timeout/circuit-breaker protection, compensation and outbox relay recovery. It is explicitly a teaching simulation, not an integration test against deployed services.

The assessment contains five scenario-based questions and requires at least 4/5 correct. The assessment result and lesson progress are stored using the existing account-scoped state mechanism when the learner is signed in and persistence is available.

## Engineering guardrails

- Do not claim a simulated workflow is a real distributed transaction.
- Do not describe Saga compensation as a global rollback.
- Treat at-least-once event delivery and idempotent consumers as the default safe assumption.
- Keep business invariants in the service that owns the domain.
- Do not encourage cross-service database writes.
- Keep secrets out of browser configuration and source control.
- Keep liveness distinct from readiness.
- Avoid recommending a service mesh or Event Sourcing for every application.
- Distinguish educational curriculum coverage from runnable production infrastructure.

## Validation

The content integrity test at `tests/content-authoring/microservices-academy.test.mjs` verifies the five phases, lesson inventory, critical pattern coverage, app navigation integration, account progress key and simulator safety statement. The existing `test:content-authoring` script includes this test through its wildcard.


## Reference capstone architecture

The capstone is a resilient checkout workflow with four independently owned bounded contexts:

| Service | Authoritative data | Invariants |
| --- | --- | --- |
| Order | Order aggregate, lifecycle, total snapshot, saga state, outbox | One client idempotency key maps to one accepted order; only valid state transitions are allowed |
| Inventory | Stock ledger, reservations, reservation expiry | Available stock cannot become negative; a reservation is consumed or released once |
| Payment | Payment intent, provider reference, reconciliation status | A provider operation uses a stable idempotency key; an ambiguous timeout is never treated as a confirmed decline |
| Shipping | Shipment request, label and delivery state | Shipment creation is idempotent per order and is not requested before business prerequisites are satisfied |

A gateway authenticates external callers and applies request limits. It does not own pricing, inventory, payment or shipment rules. An Order orchestrator persists saga transitions. Each service owns its database and publishes integration events through a transactional outbox. Consumers use an inbox/processed-event table to make duplicate delivery safe. A broker transports events; it is not the source of truth for business state.

### Service ownership and invariants

- Store money as integer minor units plus ISO currency; never use binary floating-point for monetary totals.
- Snapshot the accepted price and tax inputs on the order so later catalog changes do not rewrite history.
- Use optimistic concurrency on aggregate versions and reject stale state transitions.
- Give every command an idempotency key scoped to tenant and operation. Persist the original result for safe replay.
- Give every event an immutable event ID, aggregate ID, aggregate version, event type, schema version, occurred-at timestamp and trace context.
- Define retention, deletion and redaction rules for PII independently of event replay requirements.
- Make reservation expiry and payment reconciliation explicit scheduled workflows, not hidden cleanup side effects.

### API and event contract examples

Example external command:

```http
POST /v1/orders
Authorization: Bearer <access-token>
Idempotency-Key: 7a3d...client-generated
Content-Type: application/json

{
  "items": [{ "sku": "SKU-42", "quantity": 2 }],
  "currency": "INR",
  "shippingAddressId": "addr_123"
}
```

Return `202 Accepted` with an order resource and status URL when the workflow is asynchronous. Return the same resource for a replayed idempotency key. Validate tenant ownership and never expose internal provider credentials or raw payment data.

Example versioned integration event:

```json
{
  "eventId": "evt_...",
  "eventType": "OrderCreated",
  "schemaVersion": 1,
  "aggregateId": "ord_...",
  "aggregateVersion": 1,
  "occurredAt": "2026-12-06T10:00:00Z",
  "traceparent": "00-...",
  "data": {
    "orderId": "ord_...",
    "currency": "INR",
    "totalMinor": 125000
  }
}
```

Schema rules: additive optional fields are the default; never repurpose a field's meaning; test old-consumer/new-producer and new-consumer/old-producer combinations; retain compatibility for the full replay/retention window. Commands express intent; events state facts that have already happened.

### Consistency and recovery model

1. The Order service commits the pending order, saga state and `OrderCreated` outbox row in one local transaction.
2. An outbox relay publishes at least once. A crash after broker acknowledgement but before marking the row sent may create a duplicate; the consumer inbox makes that safe.
3. Inventory reserves stock using a deterministic reservation ID and expiry. Repeated commands return the existing reservation result.
4. Payment uses a stable provider idempotency key. A timeout is an unknown outcome: query/reconcile the provider before retrying a potentially chargeable operation.
5. The orchestrator advances only after durable acknowledgements. It records every transition and compensation attempt.
6. On a terminal failure, compensate in reverse business order where appropriate (release stock, void or refund payment). Compensation is a new action and can itself fail; retain a manual-reconciliation state.
7. A reconciliation worker finds expired reservations, stuck sagas, unknown payment outcomes, outbox lag and dead-letter messages. Alert and preserve evidence before operator repair.

Do not promise global ACID, exactly-once delivery or automatic rollback. State the consistency window and customer-visible pending semantics.

### Security threat model

Threats to analyze: broken tenant isolation, confused-deputy service calls, stolen service credentials, replayed commands, forged or malformed events, mass assignment, SSRF through callback URLs, PII leakage in logs/traces, dependency compromise and unsafe administrative replay.

Controls: workload identity and short-lived credentials; least-privilege service scopes; tenant ID derived from verified identity rather than trusted request body; mTLS where supported; input/schema validation; bounded payload size; secret rotation; encryption in transit/at rest; signed or authenticated webhooks; replay protection; redaction; audit trails for operator actions; dependency pinning and vulnerability scanning. Treat a service mesh as an implementation option, not a substitute for authorization.

### Reliability objectives and observability

Define user-facing SLIs before selecting infrastructure. Example *teaching targets* (not production defaults): 99.9% successful order-acceptance availability over 30 days; p95 acceptance latency below 300 ms; 99% of healthy checkout sagas reaching a terminal state within five minutes. Exclude intentional business declines from technical availability only when the SLI definition says so.

Required telemetry:
- Metrics: request rate, error rate, latency percentiles, queue depth, consumer lag, outbox oldest-row age, saga age by state, compensation rate, payment-unknown count, reservation expiry and DLQ volume.
- Traces: gateway request through Order, broker publish/consume and downstream service spans; propagate W3C trace context in message headers.
- Logs: structured JSON with trace ID, tenant-safe correlation ID, event ID and state transition; never log secrets, full payment data or unnecessary PII.
- Alerts: burn-rate alerts for user-facing SLOs plus actionable alerts for stuck sagas, rising outbox lag, DLQ growth and payment reconciliation backlog.

Distinguish liveness (process can make progress), readiness (safe to receive traffic) and startup probes. Apply deadlines end-to-end, bounded retries with jitter and retry budgets, per-dependency concurrency limits, graceful shutdown and connection draining.

### Failure-injection test matrix

| Injection | Required assertion |
| --- | --- |
| Kill process after DB commit before publish | Outbox row is eventually relayed |
| Crash after broker ack before marking sent | Duplicate event does not duplicate business effect |
| Deliver event out of order | Aggregate version check defers/rejects stale transition safely |
| Payment provider times out after accepting charge | State remains unknown until provider reconciliation |
| Inventory rejects reservation | No payment capture and order is not confirmed |
| Broker outage | Durable outbox grows, alert fires, recovery drains backlog |
| Poison message | Quarantine/DLQ and operator replay path; unrelated keys continue |
| Downstream latency spike | Deadline, breaker and bulkhead bound resource consumption |
| Deploy incompatible schema | Contract checks block rollout before traffic shift |

Test unit invariants, service integration with real persistence semantics, contract compatibility, consumer duplicate handling, end-to-end saga behavior, load/capacity, security boundaries and chaos/failure recovery. A passing happy-path test is not sufficient.

### Deployment and rollback runbook

- Build immutable, signed images; scan dependencies and images; generate an SBOM.
- Deploy backward-compatible expand migrations before code that depends on new fields. Remove old fields only after all readers/writers have migrated.
- Use readiness gates and progressive canary traffic. Compare error rate, p95/p99 latency, saturation, queue lag and business conversion against a control cohort.
- Stop rollout and roll back application traffic when guardrails breach. Do not blindly roll back irreversible data migrations or external payment effects; use forward-fix or compensating operations.
- Drain consumers safely, commit offsets only after durable processing, and preserve idempotency/inbox state during restarts.
- Document owner, on-call path, dashboard, alert, rollback trigger, data repair procedure and customer communication for every service.

### Portfolio acceptance rubric

A capstone is review-ready only when the learner submits:

1. C4 context and container diagrams plus a bounded-context/context-map view.
2. A service/data ownership matrix with invariants and consistency requirements.
3. Sequence and saga state-machine diagrams including compensation and manual recovery.
4. OpenAPI plus versioned event schemas and compatibility evidence.
5. At least three ADRs comparing alternatives (modular monolith vs services, choreography vs orchestration, sync vs async).
6. Threat model and authorization/data-classification matrix.
7. SLI/SLO proposal, dashboards, alert conditions and error-budget policy.
8. Automated failure-injection results, including duplicate delivery and ambiguous payment outcome.
9. Deployment, schema migration, rollback and incident runbooks.
10. A recorded or written architecture defense that explains bottlenecks, tail latency, cost, operational burden and what would make the design simpler.

Scoring: 0 = absent; 1 = named but unsupported; 2 = coherent and justified; 3 = validated with tests, measurements or operational evidence. Require at least 2 in every category and 3 in consistency/recovery, security and failure testing. A learner must be able to defend trade-offs, not merely recite pattern definitions.
