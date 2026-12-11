import { useMemo, useState } from 'react';
import { Activity, ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronUp, CircleHelp, Layers3, Network, Play, RotateCcw, ShieldCheck, Workflow } from 'lucide-react';
import { useAccountState } from '../hooks/useAccountState';
import { withStudioBoundary } from './hoc';
import { SegmentedTabBar } from './ui';
import { DesiMentalModelsStudio } from './shared/DesiMentalModelsStudio';

const BoundedDesiMentalModelsStudio = withStudioBoundary(DesiMentalModelsStudio, {
  studioName: 'Desi Mental Models — Microservices, Sagas & Patterns',
});

type Lesson = {
  id: string;
  title: string;
  summary: string;
  why: string;
  mechanics: string[];
  tradeoffs: string[];
  exercise: string;
  failure: string;
  patterns: string[];
};

type Phase = {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  outcome: string;
  lessons: Lesson[];
};

const phases: Phase[] = [
  {
    id: 'decomposition', number: 1, title: 'Architecture & decomposition',
    subtitle: 'Find service boundaries before creating services.',
    outcome: 'Produce a context map, capability map, and incremental migration plan.',
    lessons: [
      { id: 'business-capability', title: 'Decompose by business capability', summary: 'Align services to durable business responsibilities such as Orders, Inventory, Billing and Shipping—not technical layers.', why: 'A capability owns a business outcome and can evolve with its own team, data and release cadence.', mechanics: ['Map business processes and outcomes.', 'Group cohesive rules and data around each capability.', 'Define service contracts and ownership.', 'Validate boundaries against change frequency and team ownership.'], tradeoffs: ['Too few services preserve release coupling.', 'Too many services create network and operational overhead.', 'Capabilities can overlap; define explicit ownership.'], exercise: 'Draw a capability map for checkout. Assign cart, pricing, inventory reservation, payment capture and shipment creation to owners.', failure: 'A ProductController service and a ProductRepository service are technical slices, not business capabilities.', patterns: ['Business capability', 'Service ownership', 'Team topology'] },
      { id: 'ddd-bounded-contexts', title: 'DDD subdomains & bounded contexts', summary: 'Model separate domain languages and consistency boundaries using Domain-Driven Design.', why: 'The same word can mean different things in Sales, Billing and Shipping. Shared universal models create hidden coupling.', mechanics: ['Identify core, supporting and generic subdomains.', 'Discover ubiquitous language with domain experts.', 'Draw bounded contexts and context-map relationships.', 'Keep aggregates and invariants inside their owning context.', 'Translate between models at explicit integration boundaries.'], tradeoffs: ['Requires domain discovery and collaboration.', 'A bounded context is not automatically one deployable service.', 'Context maps evolve as the business changes.'], exercise: 'Model Customer separately in Sales, Billing and Shipping. Specify the identifiers and events exchanged across contexts.', failure: 'Sharing one mutable Customer entity across every service leaks one context model into another.', patterns: ['DDD', 'Bounded Context', 'Context Map', 'Aggregate'] },
      { id: 'strangler-fig', title: 'Strangler Fig migration', summary: 'Replace a legacy monolith incrementally by routing selected capabilities to new services.', why: 'A full rewrite concentrates delivery risk and delays value until the replacement is complete.', mechanics: ['Place a routing seam in front of legacy endpoints.', 'Select a capability with clear boundaries.', 'Build and validate its replacement.', 'Route a small cohort or endpoint to the new service.', 'Reconcile data and retire legacy behavior only after parity is proven.'], tradeoffs: ['Temporary dual paths and duplicated behavior.', 'Data ownership and backfill are hard.', 'Rollback must include routing and data compatibility.'], exercise: 'Plan a six-step migration of payment processing from a monolith. Define a rollback trigger and data reconciliation check.', failure: 'Running old and new writers without ownership, idempotency or reconciliation creates split-brain data.', patterns: ['Strangler Fig', 'Anti-corruption layer', 'Incremental migration'] },
      { id: 'service-boundaries', title: 'Service sizing, cohesion & coupling', summary: 'Choose a service size based on business invariants, change patterns, ownership and operational cost.', why: 'Microservices optimize independent change, not the number of deployables.', mechanics: ['Keep strongly cohesive behavior together.', 'Avoid synchronous call chains across every domain operation.', 'Measure coupling through shared schemas and coordinated releases.', 'Extract only when independent scaling, ownership or release value justifies it.'], tradeoffs: ['A modular monolith can be the better starting point.', 'Service boundaries are hypotheses that need production feedback.'], exercise: 'Compare a modular monolith with five services for a small team. Defend the lower-complexity option.', failure: 'Splitting every table or class into its own service produces a distributed monolith.', patterns: ['Modular monolith', 'High cohesion', 'Low coupling'] },
    ],
  },
  {
    id: 'data', number: 2, title: 'Data management & consistency',
    subtitle: 'Own data locally and coordinate business outcomes without global transactions.',
    outcome: 'Design a service data ownership map and a recoverable distributed workflow.',
    lessons: [
      { id: 'database-per-service', title: 'Database per Service', summary: 'Each service owns its schema and is the only writer to its data store.', why: 'Private data ownership prevents consumers from depending on another service’s tables and migration schedule.', mechanics: ['Choose storage for the service access pattern.', 'Expose data through APIs or events.', 'Duplicate read-optimized data deliberately.', 'Version contracts and migrate schemas compatibly.'], tradeoffs: ['Cross-service joins become composition or projections.', 'Data duplication and eventual consistency are normal.', 'Independent stores increase operational work.'], exercise: 'Assign Orders, Inventory and Payments to separate schemas. Define the only supported way each consumer obtains foreign data.', failure: 'A service directly querying another service database bypasses its invariants and creates schema coupling.', patterns: ['Database per Service', 'Polyglot persistence', 'Data ownership'] },
      { id: 'shared-database', title: 'Shared database: transitional use & risks', summary: 'Multiple services access a common database; useful in limited transitions but usually weakens service autonomy.', why: 'Shared tables make cross-service joins easy while hiding runtime and schema dependencies.', mechanics: ['Document table ownership even when storage is shared.', 'Use separate schemas and least-privilege credentials.', 'Ban cross-owner writes.', 'Create a migration path to private ownership.'], tradeoffs: ['Simpler transactions and reporting initially.', 'Schema changes require coordination.', 'Database availability and contention are shared failure domains.'], exercise: 'Write a deprecation plan that moves Inventory tables to a private database without a flag day.', failure: 'Calling code a microservice while every service freely reads and writes the same tables is a distributed monolith.', patterns: ['Shared Database', 'Migration seam', 'Schema ownership'] },
      { id: 'saga', title: 'Saga: choreography & orchestration', summary: 'Coordinate a business transaction as local commits with explicit compensating actions.', why: 'A single ACID transaction cannot normally span independent service databases safely.', mechanics: ['Persist a pending order.', 'Reserve stock in Inventory.', 'Authorize or capture payment.', 'Create shipment and confirm order.', 'On failure, run compensations such as release stock or refund payment.', 'Persist state, deadlines and terminal outcomes.'], tradeoffs: ['Compensation is a new business action, not time travel.', 'Choreography avoids a central coordinator but obscures long flows.', 'Orchestration clarifies flow but creates coordinator ownership.'], exercise: 'Simulate payment failure after stock reservation. Define compensation, idempotency keys, timeout and manual-reconciliation state.', failure: 'Assuming a database rollback can undo a committed remote payment is incorrect.', patterns: ['Saga', 'Compensation', 'Choreography', 'Orchestration'] },
      { id: 'cqrs', title: 'CQRS & read models', summary: 'Separate commands that change state from queries optimized to retrieve it.', why: 'Write invariants and read-heavy dashboards often need different models and scaling strategies.', mechanics: ['Model commands around intent and validation.', 'Keep authoritative writes in the owning service.', 'Publish domain events after commit.', 'Build query projections for required views.', 'Expose projection lag and rebuild procedures.'], tradeoffs: ['Read models are eventually consistent.', 'More schemas and projection operations.', 'Not needed for ordinary CRUD workloads.'], exercise: 'Design an order-history projection that combines order totals and shipment status while preserving source ownership.', failure: 'CQRS does not mean every read and write must use different databases.', patterns: ['CQRS', 'Read projection', 'Eventual consistency'] },
      { id: 'event-sourcing', title: 'Event Sourcing', summary: 'Persist an append-only sequence of domain events as the authoritative history of an aggregate.', why: 'The event history supports audit, reconstruction and multiple projections when history itself is valuable.', mechanics: ['Validate a command against aggregate state.', 'Append a versioned event with optimistic concurrency.', 'Rehydrate state by replay or snapshot.', 'Project events into read models.', 'Plan event upcasting and privacy/retention policies.'], tradeoffs: ['Replay and schema evolution add complexity.', 'Snapshots optimize reads but are not source of truth.', 'Sensitive data deletion and correction require deliberate design.'], exercise: 'Reconstruct an account balance from AccountOpened, Deposited and Withdrawn events. Handle duplicate event IDs.', failure: 'Event Sourcing is not simply writing audit logs beside a mutable current-state table.', patterns: ['Event Sourcing', 'Aggregate version', 'Snapshot', 'Projection'] },
      { id: 'api-composition', title: 'API Composition', summary: 'Combine results from multiple service APIs for a query that spans service-owned data.', why: 'A composition layer replaces cross-database joins while keeping ownership boundaries intact.', mechanics: ['Identify source-of-truth services.', 'Call independent dependencies in parallel.', 'Set an end-to-end deadline and concurrency limit.', 'Define partial-result semantics.', 'Cache or materialize expensive stable views.'], tradeoffs: ['Fan-out increases tail latency.', 'Partial failures need explicit UX/API semantics.', 'Large joins may justify a CQRS projection instead.'], exercise: 'Compose a customer dashboard from Customer, Orders and Shipping. Specify behavior when Shipping times out.', failure: 'Sequentially calling ten services with no deadline can turn one page load into a cascading outage.', patterns: ['API Composition', 'Aggregator', 'CQRS projection'] },
      { id: 'transactional-outbox', title: 'Transactional Outbox & idempotent consumers', summary: 'Write business state and an event record in one local transaction, then relay it to the broker.', why: 'A database commit followed by a broker publish is a dual-write race.', mechanics: ['Insert business row and outbox row in one transaction.', 'Relay pending rows using polling or CDC.', 'Publish with stable event IDs.', 'Mark delivery and retry safely.', 'Deduplicate at consumers with an inbox or processed-event table.'], tradeoffs: ['At-least-once delivery means duplicates are expected.', 'Outbox cleanup and lag need monitoring.', 'Ordering must be designed per aggregate or partition.'], exercise: 'Crash the publisher after Kafka accepts an event but before the outbox row is marked sent. Prove the consumer remains correct.', failure: 'The outbox does not guarantee exactly-once business effects across every downstream system.', patterns: ['Transactional Outbox', 'CDC', 'Inbox', 'Idempotency'] },
    ],
  },
  {
    id: 'communication', number: 3, title: 'Communication & routing',
    subtitle: 'Choose contracts and interaction styles deliberately.',
    outcome: 'Define API boundaries, event contracts and service-discovery behavior.',
    lessons: [
      { id: 'api-gateway', title: 'API Gateway', summary: 'Provide a controlled edge entry point for routing, authentication, quotas and protocol concerns.', why: 'Clients should not need to know internal service topology.', mechanics: ['Authenticate and validate tokens.', 'Route by stable public API paths.', 'Apply quotas, request limits and TLS policy.', 'Propagate trace context and request IDs.', 'Keep domain decisions in domain services.'], tradeoffs: ['A gateway is a critical dependency.', 'A thick gateway becomes a business-logic bottleneck.', 'Use multiple gateway instances and explicit timeout budgets.'], exercise: 'Map /api/orders and /api/catalog to internal services. Define auth, quota, timeout and trace propagation policies.', failure: 'The gateway should not own order pricing or inventory rules.', patterns: ['API Gateway', 'Edge routing', 'Rate limiting'] },
      { id: 'bff', title: 'Backend for Frontend', summary: 'Create client-specific APIs when web, mobile and partner experiences need different composition.', why: 'One generic response often over-fetches or forces client teams to orchestrate internal calls.', mechanics: ['Identify distinct client needs.', 'Create thin web/mobile BFFs.', 'Compose domain APIs with bounded fan-out.', 'Keep authorization and business invariants in services.', 'Version and retire client contracts.'], tradeoffs: ['Some aggregation logic is duplicated.', 'Too many BFFs add maintenance cost.', 'BFFs should not become independent domain owners.'], exercise: 'Design a mobile order summary payload that avoids returning internal payment details.', failure: 'A BFF is not a license to duplicate payment authorization rules.', patterns: ['BFF', 'API Composition', 'Client-specific API'] },
      { id: 'service-discovery', title: 'Service Registry & Discovery', summary: 'Resolve healthy service instances dynamically rather than hardcoding addresses.', why: 'Containers and instances are ephemeral and change during scaling and deployments.', mechanics: ['Register or expose service endpoints.', 'Use health-aware discovery.', 'Resolve via platform DNS, registry or proxy.', 'Apply load balancing and connection draining.', 'Handle stale records and DNS caching.'], tradeoffs: ['Registry consistency and health checks matter.', 'Kubernetes Services often provide discovery without a separate registry.'], exercise: 'Explain how order-service finds payment-service after a replica replacement in Kubernetes.', failure: 'Hardcoding a Pod IP breaks as soon as that Pod is rescheduled.', patterns: ['Service Registry', 'Client-side discovery', 'Server-side discovery', 'Kubernetes DNS'] },
      { id: 'async-messaging', title: 'Asynchronous messaging: Kafka & RabbitMQ', summary: 'Decouple producers and consumers through durable messages, topics or queues.', why: 'A producer can complete without waiting for every downstream consumer.', mechanics: ['Define event ownership and schema.', 'Choose topic/queue and partition key.', 'Set delivery, retention and retry policies.', 'Make consumers idempotent.', 'Use DLQ and replay procedures.', 'Propagate trace context in headers.'], tradeoffs: ['Eventual consistency and duplicates are normal.', 'Ordering is usually scoped to a partition or key.', 'Poison messages need quarantine and repair.'], exercise: 'Choose Kafka or RabbitMQ for an audit event stream and a competing-worker email queue. Explain retention and delivery needs.', failure: 'A message broker does not remove the need for schema compatibility or consumer idempotency.', patterns: ['Asynchronous Messaging', 'Event-driven architecture', 'Dead Letter Queue'] },
      { id: 'rpi', title: 'Remote Procedure Invocation: REST, gRPC, GraphQL', summary: 'Call a remote service synchronously when an immediate answer is required.', why: 'Request-response is easy to reason about but couples caller latency and availability to the callee.', mechanics: ['Define a versioned contract.', 'Set connection and request deadlines.', 'Propagate auth and trace context.', 'Classify retryable errors.', 'Avoid deep synchronous dependency chains.'], tradeoffs: ['Immediate response and simpler client semantics.', 'Network latency, partial failure and backpressure.', 'GraphQL is a query language/API style, not inherently a transport replacement.'], exercise: 'Choose REST for public order APIs and gRPC for an internal typed low-latency call. Defend compatibility and timeout choices.', failure: 'A local method call and a remote call have different failure and latency semantics.', patterns: ['REST', 'gRPC', 'GraphQL', 'RPI'] },
      { id: 'contract-evolution', title: 'Contract & schema evolution', summary: 'Evolve APIs and events without requiring every consumer to deploy simultaneously.', why: 'Independent deployment requires old and new producers/consumers to coexist safely.', mechanics: ['Prefer additive optional fields.', 'Do not silently change field meaning.', 'Use consumer-driven contract tests.', 'Version breaking changes deliberately.', 'Measure old-version traffic before retirement.'], tradeoffs: ['Compatibility rules constrain rapid schema changes.', 'Long-lived events require explicit upcasters and retention policy.'], exercise: 'Add a shippingEta field to OrderShipped. Show an old consumer ignoring it and a new consumer using it.', failure: 'Renaming a required event field in place can break consumers that have not deployed.', patterns: ['Schema Registry', 'Consumer-driven contracts', 'Semantic versioning'] },
    ],
  },
  {
    id: 'resilience', number: 4, title: 'Resilience & reliability',
    subtitle: 'Assume dependencies fail and protect the system from cascading overload.',
    outcome: 'Define failure budgets, safe retry behavior and measurable recovery policies.',
    lessons: [
      { id: 'bulkhead', title: 'Bulkhead isolation', summary: 'Partition threads, connections, queues or concurrency limits so one dependency cannot consume all resources.', why: 'A slow recommendation service must not starve payment or checkout work.', mechanics: ['Use bounded pools per dependency or workload.', 'Set queue and concurrency ceilings.', 'Reserve capacity for critical paths.', 'Observe saturation and rejection rates.'], tradeoffs: ['Isolation consumes reserved resources.', 'Poor limits can cause underutilization or starvation.'], exercise: 'Allocate separate concurrency pools for payment, inventory and recommendations. Simulate recommendation saturation.', failure: 'A shared unbounded executor lets one slow dependency exhaust the caller.', patterns: ['Bulkhead', 'Concurrency limit', 'Resource isolation'] },
      { id: 'circuit-breaker', title: 'Circuit Breaker', summary: 'Stop sending calls to a dependency after a failure threshold; probe recovery in half-open state.', why: 'Repeated calls to a failing service waste resources and amplify outages.', mechanics: ['Track failures or slow-call rate.', 'Open the circuit at a configured threshold.', 'Reject or use a semantically safe fallback.', 'Allow limited half-open probes.', 'Close after recovery or reopen after failure.'], tradeoffs: ['Thresholds and windows require tuning.', 'Fallback must not claim a business action succeeded when it did not.'], exercise: 'Set a hypothetical failure threshold and recovery window. Decide whether a failed payment returns pending, retryable or declined.', failure: 'Circuit breakers do not replace timeouts; a call can hang before the breaker records a failure.', patterns: ['Circuit Breaker', 'Closed', 'Open', 'Half-open'] },
      { id: 'retry', title: 'Retry, backoff & jitter', summary: 'Retry transient failures with bounded attempts, exponential backoff and randomized jitter.', why: 'Short network interruptions may recover, but synchronized retries can create retry storms.', mechanics: ['Classify transient versus permanent failures.', 'Use idempotency keys for side-effecting operations.', 'Apply bounded exponential backoff and jitter.', 'Respect Retry-After and end-to-end deadline.', 'Avoid retries at every layer.'], tradeoffs: ['Retries increase load and latency.', 'An ambiguous timeout may mean the remote side already committed.'], exercise: 'Calculate retry delays for a 200ms base and 2s cap. Decide which HTTP responses are retryable.', failure: 'Blindly retrying a non-idempotent payment capture can charge a customer twice.', patterns: ['Retry', 'Exponential backoff', 'Jitter', 'Idempotency'] },
      { id: 'timeouts', title: 'Timeouts & deadlines', summary: 'Bound connection, response and total request duration across dependency calls.', why: 'An indefinitely waiting thread or socket consumes capacity and stalls user requests.', mechanics: ['Set connect and response timeouts.', 'Propagate an absolute deadline or remaining budget.', 'Reserve time for cleanup and response.', 'Cancel work when cancellation is safe.', 'Track timeout rate and latency percentiles.'], tradeoffs: ['Too short causes false timeouts.', 'A caller timeout does not prove the server stopped processing.'], exercise: 'Allocate a 1.5-second end-to-end budget across gateway, order and payment calls.', failure: 'Independent 5-second timeouts at four sequential hops do not create a 5-second user deadline.', patterns: ['Timeout', 'Deadline propagation', 'Cancellation'] },
      { id: 'rate-limiting', title: 'Rate limiting & throttling', summary: 'Control request rate and concurrency to protect capacity and provide fair usage.', why: 'Traffic spikes or abusive clients can overwhelm otherwise healthy services.', mechanics: ['Choose token bucket, leaky bucket or sliding window.', 'Scope limits by tenant, identity, IP or operation.', 'Return 429 and Retry-After where appropriate.', 'Separate burst allowance from sustained capacity.', 'Monitor rejected and throttled traffic.'], tradeoffs: ['Distributed counters need coordination.', 'Overly strict quotas reject legitimate bursts.'], exercise: 'Configure a hypothetical token bucket with 60 tokens and refill of one token per second. Explain burst and sustained limits.', failure: 'A per-process limit multiplied across 20 replicas is not a global tenant quota.', patterns: ['Rate Limiting', 'Throttling', 'Token Bucket', 'Leaky Bucket'] },
    ],
  },
  {
    id: 'operations', number: 5, title: 'Deployment, security & observability',
    subtitle: 'Ship, operate and diagnose independently deployable services.',
    outcome: 'Produce a production-readiness checklist, rollout plan and traceable operations model.',
    lessons: [
      { id: 'sidecar', title: 'Sidecar pattern', summary: 'Run a helper process beside the application container for proxying, telemetry or certificate support.', why: 'Infrastructure behavior can be reused without embedding all networking and collection logic in business code.', mechanics: ['Deploy companion container in the same Pod or host.', 'Define shared network and only required volumes.', 'Set resource requests and limits.', 'Manage lifecycle, readiness and security context.'], tradeoffs: ['Extra CPU and memory per replica.', 'More moving parts and debugging surface.', 'Not every helper needs a sidecar; agents and platform services may suffice.'], exercise: 'Design a Pod with an app container and telemetry collector. Specify resource limits and failure behavior.', failure: 'A sidecar is not a separate microservice just because it is another container.', patterns: ['Sidecar', 'Pod', 'Proxy', 'Telemetry agent'] },
      { id: 'service-mesh', title: 'Service Mesh & mTLS', summary: 'Move common service-to-service networking policy into a managed data plane and control plane.', why: 'Large fleets need consistent identity, encryption, routing and telemetry across service calls.', mechanics: ['Understand control plane versus data plane.', 'Issue workload identities and rotate certificates.', 'Enforce mTLS and authorization policy.', 'Configure retries and traffic shifting carefully.', 'Monitor proxy overhead and policy drift.'], tradeoffs: ['Adds operational complexity and resource overhead.', 'Retries at both mesh and application layers can multiply.', 'A mesh is not mandatory for small systems.'], exercise: 'Sketch request flow through two proxies. Identify where mTLS is terminated and where authorization is enforced.', failure: 'Encrypting traffic does not automatically authorize every service to call every other service.', patterns: ['Service Mesh', 'Istio', 'Linkerd', 'mTLS'] },
      { id: 'external-config', title: 'Externalized configuration & secrets', summary: 'Keep environment-specific configuration and secrets outside immutable application artifacts.', why: 'The same build should move through environments while credentials and endpoints differ.', mechanics: ['Inject non-secret settings through environment/config maps.', 'Use a secret manager for credentials and keys.', 'Apply least privilege and rotation.', 'Validate config at startup and support safe reloads.', 'Never commit secrets or expose them to browser bundles.'], tradeoffs: ['Configuration drift is possible.', 'A central config service becomes a dependency.', 'Secret rotation requires consumer support.'], exercise: 'Separate a service database URL, feature flag and password into config versus secret stores.', failure: 'Putting a database password in a VITE_ variable exposes it to every browser user.', patterns: ['Externalized Configuration', 'ConfigMap', 'Secret Manager', 'Vault'] },
      { id: 'distributed-tracing', title: 'Distributed tracing & context propagation', summary: 'Follow one request across services using trace IDs, spans and parent relationships.', why: 'A single user action may cross gateways, services, brokers and databases.', mechanics: ['Instrument inbound and outbound boundaries.', 'Propagate W3C trace context over HTTP and message headers.', 'Record span attributes without sensitive payloads.', 'Sample based on cost and diagnostic value.', 'Correlate traces with logs and metrics.'], tradeoffs: ['High-cardinality attributes and full sampling are expensive.', 'Async workflows need context propagation across message boundaries.'], exercise: 'Diagnose a 900ms order request from a trace containing gateway, inventory and payment spans.', failure: 'A correlation ID alone is useful but is not a complete distributed trace with timing and parent-child spans.', patterns: ['Distributed Tracing', 'OpenTelemetry', 'Trace Context', 'Span'] },
      { id: 'log-aggregation', title: 'Log aggregation & metrics', summary: 'Centralize structured logs and time-series metrics for search, alerting and service-level objectives.', why: 'Container-local logs disappear or scatter across replicas; metrics show fleet-wide behavior.', mechanics: ['Emit structured JSON with service, environment and trace ID.', 'Collect logs through agents or platform integrations.', 'Track request rate, errors, duration and saturation.', 'Define SLI/SLO and alert on user-visible symptoms.', 'Apply retention, redaction and access control.'], tradeoffs: ['Ingestion and retention cost money.', 'Logs are not a substitute for metrics or traces.', 'Avoid secrets and personal data in telemetry.'], exercise: 'Create an alert for elevated checkout error ratio and a dashboard for p95 latency and queue lag.', failure: 'A green CPU dashboard does not prove that customers can complete checkout.', patterns: ['Log Aggregation', 'Metrics', 'SLI', 'SLO', 'Alerting'] },
      { id: 'health-checks', title: 'Health, readiness & startup probes', summary: 'Expose process liveness separately from readiness to receive traffic and startup completion.', why: 'Orchestrators need to distinguish a deadlocked process from a temporarily unavailable dependency.', mechanics: ['Liveness checks process health.', 'Readiness checks whether the instance can serve traffic.', 'Startup probes protect slow initialization.', 'Keep probes cheap and bounded.', 'Avoid restart loops during shared dependency outages.'], tradeoffs: ['Deep checks can amplify outages.', 'A passing probe does not guarantee every business operation works.'], exercise: 'Design liveness and readiness endpoints for a service whose database is temporarily unavailable.', failure: 'Making liveness depend on every downstream service can restart the whole fleet during a database outage.', patterns: ['Health Check API', 'Liveness', 'Readiness', 'Startup Probe'] },
      { id: 'progressive-delivery', title: 'Blue-Green & Canary deployment', summary: 'Reduce release risk with environment switching or gradual traffic exposure.', why: 'A new binary should prove health and business correctness before it receives all production traffic.', mechanics: ['Blue-Green: deploy to inactive environment, smoke test, switch traffic, retain rollback path.', 'Canary: expose a small cohort, compare error/latency/business metrics, then expand.', 'Use backward-compatible database and event migrations.', 'Automate abort thresholds and rollback.', 'Keep rollback safe for irreversible side effects.'], tradeoffs: ['Blue-Green needs duplicate capacity.', 'Canary requires trustworthy metrics and routing.', 'Neither strategy makes incompatible schema changes safe.'], exercise: 'Choose between Blue-Green and 5% canary for a checkout release. Define abort thresholds and rollback conditions.', failure: 'Rolling back application code cannot undo an irreversible database or payment side effect.', patterns: ['Blue-Green', 'Canary', 'Progressive Delivery', 'Rollback'] },
    ],
  },
];

const questions = [
  { q: 'A payment event must be published only if the order transaction commits. Which pattern addresses the dual-write gap?', options: ['Circuit Breaker', 'Transactional Outbox', 'BFF'], answer: 1, explanation: 'The order row and outbox event are committed in one local database transaction; a relay publishes later.' },
  { q: 'Inventory is reserved and payment then fails. How should a Saga recover?', options: ['Globally roll back every database', 'Delete the Kafka topic', 'Run a compensating inventory release and transition the order'], answer: 2, explanation: 'Saga compensation is a new business action that counteracts a prior local commit.' },
  { q: 'Which probe should normally remove an instance from traffic without restarting its process?', options: ['Readiness', 'Liveness', 'Startup only'], answer: 0, explanation: 'Readiness controls whether the instance should receive traffic. Liveness controls restart decisions.' },
  { q: 'Why should a consumer be idempotent?', options: ['Kafka guarantees no duplicates', 'At-least-once delivery and retries can redeliver an event', 'It removes schema versioning'], answer: 1, explanation: 'Stable event IDs and deduplication prevent duplicate deliveries from repeating business effects.' },
  { q: 'Which strategy gradually exposes a release to a small production cohort?', options: ['Strangler Fig', 'Canary', 'Shared Database'], answer: 1, explanation: 'Canary deployment expands exposure only after the new version meets health and business metrics.' },
];

type Progress = { completed: string[]; notes: Record<string, string>; quizPassed: boolean };
const emptyProgress: Progress = { completed: [], notes: {}, quizPassed: false };

export function MicroservicesEngineeringAcademy() {
  const [progress, setProgress] = useAccountState<Progress>('microservices-engineering-academy-v1', emptyProgress, 'microservices-engineering-academy-v1');
  const [phaseId, setPhaseId] = useState(phases[0].id);
  const [lessonId, setLessonId] = useState(phases[0].lessons[0].id);
  const [showExercise, setShowExercise] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [failureMode, setFailureMode] = useState<'healthy' | 'payment-slow' | 'payment-down' | 'broker-down'>('healthy');
  const [workspaceMode, setWorkspaceMode] = useState<'academy' | 'desi-mental-models'>('academy');
  const [simulated, setSimulated] = useState(false);
  const phase = phases.find((item) => item.id === phaseId) ?? phases[0];
  const lesson = phase.lessons.find((item) => item.id === lessonId) ?? phase.lessons[0];
  const allLessons = useMemo(() => phases.flatMap((item) => item.lessons), []);
  const completedCount = progress.completed.length;
  const selectPhase = (next: Phase) => {
    setPhaseId(next.id);
    setLessonId(next.lessons[0].id);
    setShowExercise(false);
  };
  const markComplete = () => setProgress((current) => ({ ...current, completed: current.completed.includes(lesson.id) ? current.completed : [...current.completed, lesson.id] }));
  const score = questions.filter((question, index) => answers[index] === question.answer).length;
  const submitQuiz = () => {
    setSubmitted(true);
    if (score >= 4) setProgress((current) => ({ ...current, quizPassed: true }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-6">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-white sm:p-9">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200"><Network className="h-4 w-4" /> Engineering Academy · Systems Architecture</div>
            <div className="mt-4 grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
              <div>
                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Microservices Engineering</h1>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">Move from pattern recognition to architecture decisions. Learn service boundaries, distributed data, communication, failure containment and production operations through five implementation-focused phases.</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center justify-between text-xs text-indigo-100"><span>Learning progress</span><span>{completedCount}/{allLessons.length} lessons</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-cyan-300 transition-all" style={{ width: (completedCount / allLessons.length * 100) + '%' }} /></div>
                <div className="mt-3 flex items-center gap-2 text-xs text-indigo-100"><CheckCircle2 className="h-4 w-4" /> {progress.quizPassed ? 'Architecture assessment passed' : 'Complete lessons and pass the assessment'}</div>
              </div>
            </div>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><div className="text-xs text-slate-500">Curriculum</div><div className="mt-1 text-xl font-bold">5 phases · {allLessons.length} lessons</div></div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><div className="text-xs text-slate-500">Core method</div><div className="mt-1 text-xl font-bold">Design → Simulate → Defend</div></div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><div className="text-xs text-slate-500">Portfolio outcome</div><div className="mt-1 text-xl font-bold">Architecture decision record</div></div>
          </div>
          <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
            <SegmentedTabBar<'academy' | 'desi-mental-models'>
              ariaLabel="Microservices Engineering workspace mode"
              activeTab={workspaceMode}
              onChange={setWorkspaceMode}
              tabs={[
                { id: 'academy', label: 'Microservices Academy & Failure Simulator' },
                { id: 'desi-mental-models', label: 'Desi Mental Models (Microservices · Sagas · Patterns)', count: 60 },
              ]}
            />
          </div>
        </section>

        {workspaceMode === 'desi-mental-models' ? (
          <BoundedDesiMentalModelsStudio initialDomain="ood-microservices" />
        ) : (
        <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold"><Layers3 className="h-4 w-4 text-indigo-500" /> Learning phases</div>
              {phases.map((item) => (
                <button key={item.id} type="button" onClick={() => selectPhase(item)} className={'mb-2 w-full rounded-xl border p-3 text-left transition ' + (phaseId === item.id ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/40' : 'border-slate-200 hover:border-indigo-300 dark:border-slate-700')}>
                  <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">PHASE {item.number}</span><span className="text-[11px] text-slate-500">{item.lessons.filter((entry) => progress.completed.includes(entry.id)).length}/{item.lessons.length}</span></div>
                  <div className="mt-1 text-sm font-semibold">{item.title}</div>
                  <div className="mt-1 text-xs leading-5 text-slate-500">{item.subtitle}</div>
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Phase outcome</div>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{phase.outcome}</p>
              <div className="mt-3 text-xs font-semibold text-slate-500">LESSONS</div>
              <div className="mt-2 space-y-1">
                {phase.lessons.map((item) => (
                  <button key={item.id} type="button" onClick={() => { setLessonId(item.id); setShowExercise(false); }} className={'flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs ' + (lesson.id === item.id ? 'bg-slate-100 font-bold dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60')}>
                    {progress.completed.includes(item.id) ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> : <BookOpen className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                    <span>{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <main className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">Phase {phase.number} · {phase.title}</span><span className="text-xs text-slate-500">{phase.lessons.findIndex((item) => item.id === lesson.id) + 1} of {phase.lessons.length}</span></div>
              <h2 className="mt-4 text-2xl font-black tracking-tight">{lesson.title}</h2>
              <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-600 dark:text-slate-300">{lesson.summary}</p>
              <div className="mt-5 rounded-xl border-l-4 border-indigo-500 bg-indigo-50 p-4 dark:bg-indigo-950/30"><div className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">Why this pattern matters</div><p className="mt-1 text-sm leading-6">{lesson.why}</p></div>
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                <div><h3 className="text-sm font-bold">Implementation sequence</h3><ol className="mt-3 space-y-2">{lesson.mechanics.map((item, index) => <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold dark:bg-slate-800">{index + 1}</span>{item}</li>)}</ol></div>
                <div><h3 className="text-sm font-bold">Trade-offs to defend</h3><ul className="mt-3 space-y-2">{lesson.tradeoffs.map((item) => <li key={item} className="flex gap-2 text-sm leading-6 text-slate-600 dark:text-slate-300"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />{item}</li>)}</ul><h3 className="mt-5 text-sm font-bold">Related concepts</h3><div className="mt-2 flex flex-wrap gap-2">{lesson.patterns.map((item) => <span key={item} className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium dark:border-slate-700">{item}</span>)}</div></div>
              </div>
              <div className="mt-6 rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Failure mode / engineering warning</h3><Activity className="h-4 w-4 text-rose-500" /></div><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{lesson.failure}</p></div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><button type="button" onClick={() => setShowExercise((value) => !value)} className="inline-flex items-center gap-2 rounded-lg border border-indigo-300 px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950/40"><Play className="h-4 w-4" /> {showExercise ? 'Hide implementation exercise' : 'Open implementation exercise'}</button><button type="button" onClick={markComplete} disabled={progress.completed.includes(lesson.id)} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white disabled:cursor-default disabled:bg-emerald-700 dark:bg-indigo-500 dark:text-slate-950"><CheckCircle2 className="h-4 w-4" /> {progress.completed.includes(lesson.id) ? 'Lesson completed' : 'Mark lesson complete'}</button></div>
              {showExercise && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"><h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Hands-on design task</h3><p className="mt-2 text-sm leading-6">{lesson.exercise}</p><label className="mt-4 block text-xs font-semibold" htmlFor="microservices-lesson-notes">Your design notes / decision record</label><textarea id="microservices-lesson-notes" rows={4} value={progress.notes[lesson.id] ?? ''} onChange={(event) => setProgress((current) => ({ ...current, notes: { ...current.notes, [lesson.id]: event.target.value } }))} placeholder="Record your chosen design, assumptions, alternatives, failure handling and evidence..." className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950" /><p className="mt-2 text-[11px] text-slate-500">Notes and completion sync to the signed-in learner account when account storage is available.</p></div>}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-2"><Workflow className="h-5 w-5 text-indigo-500" /><h2 className="text-lg font-bold">Distributed failure simulator</h2></div>
              <p className="mt-1 text-sm text-slate-500">A deterministic teaching simulation. It does not call live services or provision infrastructure.</p>
              <div className="mt-4 flex flex-wrap gap-2">{([{ id: 'healthy', label: 'Healthy' }, { id: 'payment-slow', label: 'Payment slow' }, { id: 'payment-down', label: 'Payment unavailable' }, { id: 'broker-down', label: 'Broker unavailable' }] as const).map((item) => <button key={item.id} type="button" onClick={() => { setFailureMode(item.id); setSimulated(false); }} className={'rounded-lg border px-3 py-2 text-xs font-semibold ' + (failureMode === item.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700')}>{item.label}</button>)}</div>
              <button type="button" onClick={() => setSimulated(true)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"><Play className="h-4 w-4" /> Run scenario</button>
              {simulated && <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="text-xs font-semibold text-slate-500">Order Service</div><div className="mt-1 text-sm font-bold text-emerald-600">Accepts order intent</div><p className="mt-1 text-xs leading-5 text-slate-500">Persists pending state and outbox event.</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="text-xs font-semibold text-slate-500">Dependency</div><div className={'mt-1 text-sm font-bold ' + (failureMode === 'healthy' ? 'text-emerald-600' : 'text-rose-600')}>{failureMode === 'healthy' ? 'Responds normally' : failureMode === 'payment-slow' ? 'Exceeds caller deadline' : failureMode === 'payment-down' ? 'Connection refused / 5xx' : 'Publish or consume delayed'}</div><p className="mt-1 text-xs leading-5 text-slate-500">{failureMode === 'healthy' ? 'Saga advances after required acknowledgements.' : failureMode === 'broker-down' ? 'Outbox rows remain pending and relay retries; monitor outbox age.' : 'Timeout bounds waiting; breaker and bulkhead protect caller capacity.'}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><div className="text-xs font-semibold text-slate-500">Expected handling</div><div className="mt-1 text-sm font-bold text-indigo-600">{failureMode === 'healthy' ? 'Confirm order' : failureMode === 'broker-down' ? 'Defer event delivery' : 'Keep pending / compensate'}</div><p className="mt-1 text-xs leading-5 text-slate-500">{failureMode === 'healthy' ? 'Emit OrderConfirmed after workflow success.' : failureMode === 'broker-down' ? 'Do not lose committed events; alert on relay lag.' : 'Do not claim payment success. Reconcile ambiguous outcomes using idempotency keys.'}</p></div>
              </div>}
            </section>

            <section className="rounded-2xl border border-indigo-200 bg-white p-5 dark:border-indigo-900 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-2"><Layers3 className="h-5 w-5 text-indigo-500" /><h2 className="text-lg font-bold">End-to-end capstone: resilient checkout platform</h2></div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">Turn the patterns into one defensible system. Design an order workflow across independently owned services, prove its behavior under partial failure, and produce evidence that another engineer can review. This is an architecture exercise, not a deployed application.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { name: 'Order Service', owns: 'Order lifecycle, totals snapshot, saga state and outbox' },
                  { name: 'Inventory Service', owns: 'Stock ledger, reservations, expiry and release' },
                  { name: 'Payment Service', owns: 'Payment intents, provider references and reconciliation' },
                  { name: 'Shipping Service', owns: 'Shipment requests, labels and delivery status' },
                ].map((service) => <div key={service.name} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><div className="text-sm font-bold">{service.name}</div><p className="mt-1 text-xs leading-5 text-slate-500">{service.owns}</p></div>)}
              </div>
              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><h3 className="text-sm font-bold">Workflow and invariants</h3><ol className="mt-2 list-decimal space-y-2 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Accept an idempotent CreateOrder command; persist PENDING and an outbox event atomically.</li><li>Reserve inventory with a reservation ID and expiry; duplicate commands return the original result.</li><li>Authorize payment using a stable payment-intent key; treat timeout as UNKNOWN, not DECLINED.</li><li>Request shipment only after required checks; confirm the order after durable acknowledgements.</li><li>On terminal failure, release inventory and void/refund payment through explicit compensations.</li><li>Run reconciliation for stuck or ambiguous workflows; never silently mark them successful.</li></ol></div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><h3 className="text-sm font-bold">Contracts to define</h3><pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] leading-5 text-slate-100"><code>{`POST /v1/orders
Idempotency-Key: <client-generated-key>

OrderCreated.v1 {
  eventId, aggregateId, aggregateVersion,
  occurredAt, traceparent,
  orderId, customerId, currency, totalMinor
}

ReserveInventory.v1 {
  commandId, sagaId, orderId,
  sku, quantity, expiresAt
}`}</code></pre><p className="mt-2 text-xs leading-5 text-slate-500">Specify compatibility, authentication scopes, validation errors, correlation IDs, retryability and ownership for every API and event.</p></div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><h3 className="text-sm font-bold">Failure-injection acceptance tests</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Kill the order process after DB commit but before publish; outbox relay must recover.</li><li>Deliver the same event twice; consumer side effects must occur once.</li><li>Delay payment beyond deadline; state remains UNKNOWN/PENDING until reconciliation.</li><li>Exhaust inventory; no payment capture or false order confirmation.</li><li>Make broker unavailable; committed outbox rows remain durable and observable.</li><li>Replay a poison event; quarantine it without blocking unrelated partitions.</li></ul></div>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><h3 className="text-sm font-bold">Security and operations gates</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600 dark:text-slate-300"><li>Authenticate workload identity; authorize service-to-service scopes and tenant boundaries.</li><li>Encrypt transport and storage; rotate secrets and redact payment/PII from logs.</li><li>Propagate trace context and immutable correlation IDs across HTTP and messages.</li><li>Set bounded queues, deadlines, retry budgets, concurrency caps and DLQ ownership.</li><li>Separate liveness from readiness; drain traffic before shutdown.</li><li>Roll out with canary analysis, rollback criteria and backward-compatible migrations.</li></ul></div>
              </div>
              <div className="mt-4 rounded-xl border border-indigo-200 p-4 dark:border-indigo-900"><h3 className="text-sm font-bold">Required portfolio evidence</h3><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Submit a C4 context/container diagram, domain ownership map, sequence diagram, OpenAPI and event schemas, ADRs with rejected alternatives, saga state machine, threat model, SLO/error-budget proposal, failure-injection test report, deployment/rollback runbook and a 10-minute architecture defense. Mark every assumption and distinguish measured results from estimates.</p></div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-2"><CircleHelp className="h-5 w-5 text-indigo-500" /><h2 className="text-lg font-bold">Architecture knowledge check</h2></div>
              <p className="mt-1 text-sm text-slate-500">Five scenario-based questions. Pass threshold: 4/5. Retry any time.</p>
              <div className="mt-4 space-y-5">{questions.map((question, index) => <div key={question.q}><div className="text-sm font-semibold">{index + 1}. {question.q}</div><div className="mt-2 grid gap-2">{question.options.map((option, optionIndex) => <button key={option} type="button" disabled={submitted} onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))} className={'rounded-lg border px-3 py-2 text-left text-xs ' + (answers[index] === optionIndex ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' : 'border-slate-200 dark:border-slate-700')}>{option}</button>)}</div>{submitted && <p className={'mt-2 text-xs leading-5 ' + (answers[index] === question.answer ? 'text-emerald-600' : 'text-rose-600')}>{answers[index] === question.answer ? 'Correct. ' : 'Review. '} {question.explanation}</p>}</div>)}</div>
              {submitted ? <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div className="text-sm font-bold">{score}/5 correct {score >= 4 ? '— passed' : '— 4/5 required'}</div><button type="button" onClick={() => { setAnswers({}); setSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold dark:border-slate-700"><RotateCcw className="h-3.5 w-3.5" /> Retry assessment</button></div> : <button type="button" disabled={Object.keys(answers).length !== questions.length} onClick={submitQuiz} className="mt-5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40 dark:bg-indigo-500 dark:text-slate-950">Submit assessment</button>}
              {progress.quizPassed && <p className="mt-3 text-xs font-semibold text-emerald-600">Assessment pass recorded in your learning progress.</p>}
            </section>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><span>Curriculum coverage: {allLessons.length} lessons across five phases.</span><span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Offline simulation · no external side effects</span></div>
          </main>
        </div>
        )}
      </div>
    </div>
  );
}
