# Phase 9.24 — Enterprise-Grade Secure AI Platform Capstone

## Mission
Build and defend a multi-tenant AI platform that can serve a real business workflow while preserving privacy, authorization, quality, reliability and cost controls. Treat the project as a production engineering exercise—not a chatbot demo.

## Reference architecture
- Web client and API gateway: authenticate, rate-limit, normalize requests and assign request IDs.
- Identity and policy: resolve tenant and roles from trusted identity; authorize every resource and tool operation.
- AI orchestrator: workflow, prompt assembly, retrieval, validation and response shaping.
- Model gateway: provider adapters, capability routing, region/data policy, quotas, deadlines and bounded failover.
- RAG: ingestion pipeline, document classification, chunking, embeddings, vector search and server-side ACL filters.
- Agent runtime: explicit tool registry, schemas, allowlists, budgets, approval for consequential actions and execution traces.
- Data plane: relational metadata, object storage, vector store, cache and queue with tenant-aware boundaries.
- Platform: container orchestration, secret manager, network policy, autoscaling, CI/CD and artifact provenance.
- Operations: traces, metrics, logs, AI evaluation, SLOs, cost attribution, incident response and audit.

## Required business workflow
Choose a domain workflow such as internal policy search or customer-support knowledge assistance. Define personas, tenant boundaries, data classification, acceptable answers, refusal behavior, retrieval permissions, latency targets and cost ceilings before implementation.

## Work packages
1. **Architecture and threat model:** context diagram, trust boundaries, data-flow diagram, abuse cases, ADRs and threat mitigations.
2. **Identity and tenant isolation:** verified principal, tenant-scoped repositories, authorization tests and negative cross-tenant tests.
3. **Grounded RAG:** ingestion, metadata filters, citation validation, source freshness and abstention when evidence is insufficient.
4. **Model gateway:** provider-neutral adapters, capability routing, region/data policy, timeouts, bounded retries and fallback.
5. **Agent controls:** tool allowlists, schema validation, least privilege, idempotency, human approval and audit.
6. **Evaluation:** golden dataset, retrieval metrics, groundedness, answer relevance, safety, latency and cost regression gates.
7. **Governance:** data classification, purpose limitation, consent/retention, model cards, risk review and auditable release approval.
8. **FinOps:** per-tenant metering, token/cached-token accounting, budgets, forecasts and cost-per-successful-task.
9. **Reliability:** AI-specific SLIs/SLOs, error budgets, burn-rate alerts, circuit breakers, queue backpressure and runbooks.
10. **Delivery:** immutable artifacts, CI tests, staged rollout, canary checks, rollback and restore drills.

## Required deliverables
- Architecture diagram and at least three ADRs
- Threat model and abuse-case matrix
- API contracts and data model
- RAG evaluation dataset and reproducible report
- Model routing policy and provider adapter contract
- Agent tool permission matrix
- Privacy/data-retention schedule and model risk card
- Cost model and per-tenant budget policy
- SLO dashboard definition and incident runbooks
- CI release gate, rollback evidence and restore-drill report
- Operator guide and learner-facing walkthrough

## Non-negotiable release blockers
Any cross-tenant retrieval, unauthorized tool execution, exposed credential, restricted-data policy violation, unreviewed high-impact action, critical safety regression or failed restore/rollback blocks release. Aggregate quality scores never override these controls.

## Suggested acceptance targets
Set targets from representative measurements, not assumptions. Example training thresholds: retrieval success ≥97%, groundedness ≥92%, p95 API latency ≤2 seconds excluding model streaming, provider success ≥98%, zero unauthorized retrieval, and cost within the approved tenant budget. Define sample size, confidence, exclusions and alert windows for each metric.

## Final defense
Present architecture and threat model; demonstrate tenant isolation and negative tests; run evaluation before/after a regression; simulate provider outage and queue backlog; show budget attribution; perform rollback and restore; explain remaining risks and tradeoffs. Reviewers should be able to reproduce the evidence.

## Lab boundary
The capstone planner is offline and uses manually attested synthetic evidence. It does not connect to a live deployment, perform security certification or replace human review.
