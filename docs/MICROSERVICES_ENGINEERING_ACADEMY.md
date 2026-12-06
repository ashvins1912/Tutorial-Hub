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
