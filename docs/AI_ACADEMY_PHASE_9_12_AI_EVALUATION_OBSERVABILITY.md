# AI Academy Phase 9.12 — AI Evaluation & Observability Engineering Lab

## Learning outcomes
Build a repeatable evaluation loop for RAG and agent systems. Understand golden datasets, deterministic assertions, semantic rubrics, evaluator calibration, regression gates, traces, latency, token usage and cost attribution.

## Evaluation layers
1. **Unit checks:** schemas, parsing, tool argument validation and deterministic transformations.
2. **Component checks:** retrieval ranking, chunk boundaries, prompt assembly and tool selection.
3. **Golden end-to-end cases:** user input, expected behavior, evidence and acceptance criteria.
4. **Adversarial evaluation:** prompt injection, cross-tenant access, malformed outputs, missing evidence and unsafe tool proposals.
5. **Human review:** adjudicate ambiguous semantic cases, evaluator disagreements and high-impact failures.
6. **Online monitoring:** monitor quality proxies, latency, error rates, cost, user feedback and drift after staged rollout.

## Dataset design
Store stable case IDs, dataset version, source provenance, expected behavior, rubric version and tags. Include positive, negative, abstention, conflict, adversarial and boundary cases. Keep sensitive user data out of golden sets unless explicitly authorized and appropriately de-identified. Version prompts, retrieval settings, model identifiers and tool schemas alongside results.

## Scoring strategy
Use deterministic assertions for exact invariants such as tenant authorization, schema validity, citation presence, tool allowlists and approval requirements. Use calibrated rubrics for relevance, groundedness and completeness. LLM-as-judge can help scale semantic review, but it is not ground truth: evaluate judge-human agreement, position and verbosity bias, prompt sensitivity, and false-positive/negative rates. Retain human adjudication for high-risk decisions.

## Regression gates
Define release thresholds before running experiments. Block promotion for critical safety failures regardless of aggregate score. Track pass rate, per-dimension scores, baseline deltas and failure clusters. Compare like-for-like datasets and evaluator versions. Investigate flaky cases rather than simply removing them.

## Observability model
Use correlated traces with run IDs and parent/child spans for request handling, retrieval, model generation, tool calls, policy decisions and evaluation. Capture duration, status, model/version, token counts, retry count, cache state and safe error categories. Redact secrets and minimize raw prompt/output retention. Attribute costs to a request, tenant and workflow without exposing sensitive payloads.

## Metrics
Track task success, groundedness, relevance, citation correctness, abstention quality, tool selection, schema validity, policy violations, human approval rate, p50/p95 latency, retries, token usage, estimated cost and user feedback. Metrics need denominators and cohort definitions to avoid misleading averages.

## Lab scope
This is a deterministic offline teaching simulator. Scores, traces, latency, token counts and cost are fixtures. It does not call a model provider, external telemetry system or network. Cost numbers are illustrative, not a quote.

## Practical assignment
Create a versioned 50-case dataset for a RAG assistant. Add deterministic checks for citation IDs and tenant isolation, a rubric for answer relevance, adversarial injection cases and a human review queue. Export per-case traces and build a release gate that blocks on any critical safety failure or a material groundedness regression.

## Completion criteria
- Explain which behaviors need deterministic assertions versus semantic evaluation.
- Demonstrate a reproducible golden-set regression.
- Explain why aggregate scores cannot hide critical safety failures.
- Read a parent/child trace and locate a latency or policy failure.
- Explain evaluator calibration and human adjudication.
