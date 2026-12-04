# Phase 9.20 — AI Platform Engineering & Cloud-Native Deployment

## Learning outcomes
Design and operate an AI platform that combines application services, model gateways, RAG infrastructure, asynchronous workers and observability. Learn deployment order, capacity planning, Kubernetes reliability controls, rollout safety and incident rollback.

## 1. Reference architecture
- **API gateway:** authentication, rate limits, request IDs and tenant context.
- **Authorization policy service:** trusted role and resource decisions; never delegate access control to a prompt.
- **AI orchestration service:** retrieval, prompt assembly, model routing and response validation.
- **Model adapter/gateway:** provider abstraction, timeout budgets, retries, quotas and fallback.
- **Vector store:** tenant-aware metadata filters, backups, index lifecycle and restore drills.
- **Cache:** bounded TTL, tenant-aware keys, invalidation and no cross-tenant cache leakage.
- **Queue + workers:** document ingestion, embedding refresh and offline evaluation; idempotent jobs, bounded retries and dead-letter queues.
- **Observability:** traces, metrics, logs, SLOs, cost and security signals.

## 2. Kubernetes deployment principles
Use separate Deployments for independently scaling workloads. Set CPU/memory requests and tested limits, readiness/liveness/startup probes, disruption budgets, topology spread, autoscaling signals and default-deny NetworkPolicies. Keep secrets out of images, source control and ConfigMaps; use workload identity or a secret manager. Prefer immutable images, pinned dependencies, SBOMs and signed artifacts.

## 3. Capacity planning
Estimate initial replicas from measured concurrency and a load-tested target concurrency per replica. This is a starting model, not a substitute for throughput tests: model-provider rate limits, token generation time, streaming duration, GPU availability, queue depth, vector query latency and memory pressure all change capacity. Autoscaling on CPU alone can be misleading for I/O-bound model calls; consider in-flight requests, queue age and provider saturation.

## 4. Timeouts, retries and backpressure
Propagate one request deadline through gateway, retrieval, model adapter and tools. Use bounded retries with jitter only for retryable failures and only when the remaining deadline permits. Add circuit breakers, concurrency limits, queue backpressure and cancellation. Avoid retry multiplication across multiple service layers.

## 5. Rollout strategies
- Rolling: simple and resource-efficient; ensure backward-compatible APIs and schema changes.
- Canary: route a small percentage to the new version, compare error rate, p95 latency, quality and cost, then increase gradually.
- Blue-green: maintain two environments and switch traffic after verification; plan database compatibility and rollback semantics.

Pause or roll back on health-check failures, SLO burn, quality regression, security leakage or cost spikes. A canary must include AI quality and safety checks, not just HTTP health.

## 6. Security and privacy
Authenticate ingress, derive tenant/roles from trusted identity, enforce retrieval authorization server-side, isolate namespaces and service identities, restrict egress, encrypt secrets and data, redact telemetry and audit privileged operations. A Kubernetes namespace alone is not a tenant security boundary.

## 7. Reliability and operations
Define SLIs/SLOs for availability, latency, retrieval correctness, groundedness, unauthorized retrieval (zero), queue age and provider errors. Create runbooks for provider outage, vector-store degradation, queue backlog, credential rotation, model rollback and data deletion. Test backup restoration and disaster recovery rather than relying on backup success messages.

## 8. Hands-on project
Create a local-only Kubernetes deployment blueprint for a secure RAG platform:
1. Separate gateway, orchestrator, model adapter, vector store and worker deployments.
2. Define resource requests/limits, probes, PDBs, HPA and network policies.
3. Use a secret manager integration placeholder; never commit credentials.
4. Implement queue idempotency and dead-letter handling.
5. Configure tracing and SLO dashboards with synthetic data.
6. Simulate a canary and trigger rollback on latency/error/quality thresholds.
7. Document backup/restore and provider outage runbooks.

## 9. Release gate
Do not release until authentication, tenant isolation, retrieval ACL, secret management, probes, resource budgets, autoscaling, retries, observability, backup restore and rollback have been tested. Any cross-tenant retrieval is a release blocker regardless of aggregate answer quality.

## Lab boundaries
The interactive lab uses deterministic synthetic calculations. It does not create cloud resources, deploy to Kubernetes, run a model or incur hosting costs. Adapt capacity numbers and manifests to measured workloads and your organization's platform standards.
