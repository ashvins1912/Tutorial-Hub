# Phase 9.23 — AI Reliability, SLOs & Incident Management

## Outcomes
Define AI-specific service-level indicators and objectives, quantify error budgets, detect fast/slow budget burn, triage incidents and verify recovery with evidence.

## 1. AI reliability is multidimensional
Measure availability and latency, but also retrieval success, groundedness/citation validity, model refusal and safety behavior, provider success, queue age, token/cost anomalies and tenant isolation. Security invariants such as cross-tenant retrieval must have zero tolerance and must not be averaged into a broad quality score.

## 2. SLI, SLO and SLA
An SLI is a measured user-facing signal; an SLO is an internal target over a defined window; an SLA is a contractual commitment with remedies. Define eligible events, exclusions, aggregation, percentile method, tenant segmentation and measurement source. Do not confuse provider uptime with end-to-end application availability.

## 3. Error budgets and burn rate
For an SLO target, the error budget is the allowed failure fraction over its window. Track consumed and remaining budget, not just current uptime. Burn rate compares the observed failure rate to the allowed failure rate. Use multi-window alerts to detect both fast burn and sustained slow burn; avoid paging on every transient spike.

## 4. AI-specific SLOs
- Groundedness: supported claims and citation validity on a representative evaluation set.
- Retrieval: authorized relevant context found within a latency budget.
- Provider success: successful model requests including normalized errors and timeouts.
- Queue age: oldest pending ingestion/evaluation job.
- Safety: policy violations and unsafe tool actions; zero-tolerance gates for severe violations.
- Cost: per-tenant and per-workflow spend within approved budget.

## 5. Incident command
Declare severity based on user impact, scope, security/data integrity and duration. Assign incident commander, communications lead and service owners. Preserve timestamps and evidence. Stabilize first, mitigate second, investigate root cause third. Do not expose customer prompts or personal data in incident channels.

## 6. Common AI incident playbooks
- Provider outage: open circuit, route to a compliant fallback, cap retries and communicate degraded behavior.
- Model quality regression: freeze rollout, revert model/prompt/retrieval configuration and run evaluation gates.
- Vector store outage: stop unsafe retrieval-dependent answers, restore from verified backup and validate tenant ACLs.
- Queue backlog: pause low-priority ingestion, apply backpressure, protect interactive traffic and drain idempotently.
- Latency spike: inspect provider, retrieval, queue and token generation spans; enforce deadlines and shed optional work.
- Data leak: treat as security incident, stop affected paths, preserve audit evidence and follow privacy response procedures.

## 7. Recovery and postmortem
Verify every SLI is within target for a sustained observation window, confirm no replay or data-integrity issue remains, validate tenant authorization and record evidence. Write a blameless postmortem with impact, timeline, detection, contributing factors, what worked, corrective actions, owners and due dates. Track actions to closure.

## 8. Hands-on exercises
1. Define SLOs for a secure RAG API and ingestion worker.
2. Calculate monthly error budget and fast/slow burn.
3. Inject provider failure, poor groundedness, vector outage and queue backlog.
4. Choose mitigations and distinguish automatic safe actions from human-approved actions.
5. Simulate recovery and verify all SLOs before closing the incident.
6. Write a postmortem and turn findings into tests, alerts and runbook updates.

## Lab boundary
The interactive simulator uses synthetic signals and illustrative thresholds. It does not send pages, modify traffic, execute rollback or connect to production telemetry. Treat incident severity and recommendations as training aids, not automatic operational decisions.
