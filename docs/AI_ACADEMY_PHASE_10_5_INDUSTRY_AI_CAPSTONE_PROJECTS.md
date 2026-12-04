# AI Academy Phase 10.5 — Industry AI Capstone Projects

## Purpose
Convert the curriculum into portfolio-grade engineering work. Select a problem, build a governed architecture, implement in milestones, produce evidence and pass a production-readiness review. A capstone is judged on engineering quality and demonstrated behavior, not on a polished demo alone.

## Project A: Enterprise Knowledge Assistant
**Problem:** employees need grounded answers from internal documents with permission-aware retrieval and citations.
- Stack: React + TypeScript portal; Spring Boot identity/API gateway; Python ingestion/retrieval; PostgreSQL metadata; vector + lexical index; evaluation/observability.
- Milestones: discovery/data governance; ingestion and retrieval; grounded answer service; production operations.
- Acceptance: server-derived tenant and ACL filters, citations to authorized spans, abstention when evidence is weak, versioned golden evaluation, zero critical authorization regressions.
- Risks: prompt injection in source documents, revoked permissions, sensitive trace leakage.

## Project B: Multimodal Customer Support Copilot
**Problem:** support teams need a safe copilot that can summarize text, images and audio while keeping a human in control.
- Stack: React agent console; Spring Boot case/consent API; private object storage; Python OCR/STT/vision workers; streaming gateway; audit store.
- Milestones: consent/media intake; multimodal extraction and provenance; agent-assist workflow; safety and operational readiness.
- Acceptance: consent, MIME and size checks; extracted claims linked to source artifact/page/timestamp; agent confirmation before customer-facing messages; prompt injection and leakage tests.
- Risks: untrusted media instructions, consent/retention violations, hallucinated customer details.

## Project C: Agentic Operations Workflow Platform
**Problem:** operations teams need bounded agents that triage requests and propose actions without uncontrolled side effects.
- Stack: React workflow console; Spring Boot workflow API; durable queue/database; Python planner/tool adapters; policy, approval and audit service.
- Milestones: workflow/policy design; reliable execution; human approval and compensation; release/operations.
- Acceptance: DAG validation, idempotency, checkpoint recovery, stale approval rejection, reverse compensation audit and critical release gates.
- Risks: tool misuse, duplicate irreversible actions, deadlocks and retry storms.

## Common engineering standards
- Identity and tenant scope are derived server-side; least privilege and egress allowlists apply to every tool.
- Keep raw media out of queues/traces; use scoped references and explicit consent/retention.
- Separate model planning from deterministic orchestration and validate typed actions before execution.
- Add contract, unit, integration, golden, metamorphic, adversarial and fault-injection tests.
- Track p95 latency, error rate, task success, cost, queue depth, retries, approval wait and user feedback.
- Provide CI release gate, canary strategy, rollback plan, backups, incident runbook and ownership.

## Portfolio evidence package
1. Problem statement, personas and measurable success criteria.
2. Architecture diagrams, API/event contracts, data model and threat model.
3. Working implementation and reproducible local setup using synthetic data.
4. Automated test suite, versioned evaluation dataset and regression report.
5. Security/privacy review, SLO dashboard and cost estimate with assumptions.
6. Demo script, operational runbook, recovery evidence and known limitations.

## Assessment rubric
- Problem framing and user value: 15%
- Architecture and engineering quality: 20%
- AI quality and evaluation: 20%
- Security, privacy and governance: 20%
- Reliability, observability and cost: 15%
- Documentation and demonstration: 10%

A project needs at least 80% and a non-zero score in every dimension, plus passing tests, security/privacy approval, exercised runbook and verified rollback to be marked portfolio-demo ready.

## Deployment profiles
Local development is the default and should use mocks/synthetic data. Single-VM and managed-cloud diagrams are reference architectures, not instructions to provision resources. Validate actual provider pricing, data residency, operational ownership and security before any real deployment.

## Final review
The learner should be able to explain every architectural choice, trace one request end-to-end, demonstrate a failure and recovery, show evidence for access control and grounding, and defend the trade-offs made.


## Implementation blueprint and local-first reference architecture

The new implementation workbench turns each project into a concrete repository and interface plan. It is still a learning reference: it does not generate or deploy production code automatically.

### Repository structure
Separate the React experience, Spring Boot identity/domain API, Python AI workers, shared API/event contracts, local infrastructure, unit/contract/evaluation tests and operational documentation. Keep orchestration and authorization in deterministic backend services; model output is an untrusted proposal.

### Project-specific API boundaries
- Enterprise RAG: source ingestion, permission-aware search, grounded answer generation and source revocation.
- Multimodal support: consented media registration, extraction jobs, evidence-linked suggestions and explicit approval of customer-facing messages.
- Agent operations: versioned workflow creation, bounded run execution, immutable approval decisions and cancellation/compensation.

Each contract declares its purpose and authorization requirement. Tenant and actor identity must come from verified server context, never request fields selected by the model.

### Event contracts and local topology
Use versioned domain events for asynchronous boundaries. Local development should use synthetic fixtures, fake provider adapters and local service dependencies. A queue emulator, local telemetry collector and mock provider are optional; no paid services are required.

### Acceptance and operations
Every project includes unit, contract, integration, evaluation, adversarial, resilience and end-to-end test suites. Demonstrate one success path and one injected failure/recovery path. The operations checklist covers readiness, correlation IDs, queue replay, idempotency, checkpoint/backup recovery and independent application/prompt rollback.

### Security and environment
The generated environment template contains variable names and placeholders only. Never commit secrets. Enforce tenant and resource authorization at every API/tool boundary, validate schemas and media metadata, constrain egress, redact traces and require human confirmation for consequential actions.

### Acceptance criteria
- All project milestone graphs are acyclic, uniquely identified and have deliverable/acceptance evidence.
- Each project produces a distinct repository scaffold, API contracts and event contracts.
- The local topology defaults to fake providers and synthetic data.
- Security controls, acceptance suites, environment placeholders and recovery runbooks are included.
- Invalid project definitions cannot produce an implementation blueprint.
