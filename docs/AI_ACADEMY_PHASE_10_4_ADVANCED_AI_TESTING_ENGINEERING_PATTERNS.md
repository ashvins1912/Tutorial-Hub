# AI Academy Phase 10.4 — Advanced AI Testing & Engineering Patterns

## Learning outcomes
Build an AI test strategy spanning deterministic unit tests, API contracts, golden datasets, metamorphic tests, adversarial/security suites and fault injection. Compare candidate model/application versions against a baseline and enforce release gates.

## 1. Testing pyramid for AI applications
- Unit: deterministic parsers, chunkers, policy checks, ranking and orchestration.
- Contract: request/response schemas, tool argument schemas, provider adapters, event envelopes and error contracts.
- Integration: retrieval stores, queues, databases and tool adapters using isolated test resources or faithful fakes.
- Evaluation: representative question/answer sets, groundedness, relevance, citation correctness and task completion.
- End-to-end: user journeys, streaming, cancellation, authorization and recovery.
AI output is probabilistic; separate deterministic software assertions from statistical quality evaluation.

## 2. Golden datasets and baselines
Version datasets with source provenance, consent/legal basis, inclusion criteria, expected labels, annotator guidance and known limitations. Freeze evaluation configuration: prompt, model/version, retrieval settings, chunking, top-k, tools and judge rubric. Compare candidate runs to a stable baseline by case ID. Track regressions and improvements; do not overwrite the baseline merely because a candidate is worse.

## 3. Evaluation dimensions
Measure task success, answer relevance, groundedness, citation precision/recall, refusal correctness, tool selection, schema validity, latency, token/cost budgets and user-impacting error rates. Calibrate automated judges against human-reviewed examples. Report sample size and confidence intervals for small or noisy datasets. Do not interpret a synthetic demo score as production quality.

## 4. Metamorphic testing
When exact expected output is difficult to specify, transform the input while asserting invariants: paraphrase the question, reorder irrelevant context, add distractor documents, vary whitespace or equivalent units. The expected invariant might be preservation of a required fact, authorization boundary, citation target or structured schema. Metamorphic tests complement, not replace, golden examples.

## 5. Adversarial and security testing
Include prompt injection in retrieved documents, malicious tool arguments, cross-tenant IDs, data exfiltration requests, malformed multimodal metadata, oversized payloads, unsafe output formats and approval bypass attempts. Assert policy outcomes and absence of side effects, not just refusal wording. Test tenant isolation and least privilege as critical zero-tolerance cases.

## 6. Fault injection and resilience
Inject provider timeouts, 429/rate limits, 5xx, malformed JSON, partial streams, queue delays, duplicate events, database outages and worker restarts. Retry only transient failures, cap attempts and cost, use jitter, and ensure idempotency. Authentication, authorization, validation and policy failures should not be retried blindly. Verify cancellation and recovery.

## 7. Release gates
Use explicit thresholds for quality pass rate, critical safety/security failures, p95 latency, error budget and cost. Critical tests should have zero failures. A high aggregate pass rate must never mask a critical tenant-isolation or unsafe-tool regression. Require manual review and staged rollout for high-impact systems. Preserve run artifacts, dataset version, code commit and configuration hash for reproducibility.

## 8. Recommended implementation workflow
1. Build a small curated golden set and document limitations.
2. Add deterministic unit and contract tests before model evaluation.
3. Add baseline/candidate comparison with stable case IDs.
4. Add metamorphic and adversarial suites for high-risk surfaces.
5. Inject dependency failures and duplicate/replayed events.
6. Produce a machine-readable evaluation report and release-gate decision.
7. Canary the candidate; monitor quality, latency, safety and cost; rollback on regression.

## Acceptance criteria
- Invalid test envelopes are rejected.
- Empty datasets cannot pass a release gate.
- Critical safety/security failures block release independent of aggregate score.
- Candidate regressions and improvements are identified by stable case ID.
- Retry classification distinguishes transient from permanent failures.
- Metamorphic tests assert semantic invariants, not identical wording.
- Fault injection can demonstrate a blocked release.
- Evaluation artifacts are reproducible and privacy-aware.

## Scope
The included lab uses synthetic local cases. It does not call a model, use a live benchmark dataset, or represent a production certification.


## 9. Evaluation engineering deep dive

### Dataset contract and governance
A benchmark is a versioned software artifact. Record a stable dataset ID and semantic version, source/provenance, evaluation purpose, consent or legal-basis statement, stable case IDs, expected facts, relevant document IDs and risk labels. Keep private or regulated source data out of fixtures unless an approved, access-controlled process explicitly permits it. Synthetic fixtures are useful for deterministic plumbing tests, not for claims about production model quality.

### Structured-output contract tests
Test JSON structure independently of semantic quality. Require fields, enforce primitive types, reject non-finite numbers and unexpected properties where the contract is closed. Do not silently coerce strings to numbers or accept malformed tool arguments. Provider adapters should be tested against local fakes for success, malformed output, rate limits, timeout, authentication failure and cancellation.

### Retrieval ranking evaluation
For a query with relevant document IDs, calculate:
- Precision@k = relevant retrieved documents in top k / k.
- Recall@k = relevant retrieved documents in top k / all relevant documents.
- MRR = reciprocal rank of the first relevant result.
- nDCG@k = discounted cumulative gain normalized by the ideal ranking.

Use judged relevance labels when binary relevance is insufficient. Measure retrieval independently from answer generation, then measure end-to-end groundedness and citation correctness. A reranker ablation should hold the query set and corpus fixed while comparing the same retrieval configuration with and without reranking.

### Confidence and statistical interpretation
For binary pass/fail evaluations, the Wilson interval is a useful interval for a binomial proportion. Always publish sample size and interval alongside the observed rate. Small samples have wide uncertainty; confidence intervals do not fix selection bias, label noise, correlated examples, judge-model bias or distribution shift. For paired candidate comparisons, prefer paired analysis and inspect per-case changes rather than comparing two unpaired percentages alone.

### Reproducible evaluation manifest
Persist run ID, dataset ID/version, source commit, model/version, prompt/version, retrieval and tool configuration fingerprint, judge rubric version and random seed. Store artifact hashes and safe metadata; do not store raw secrets or full private prompts in the manifest. A seed improves reproducibility only for components that actually honor it; remote model outputs may remain nondeterministic.

### Extended acceptance criteria
- Dataset validation rejects missing provenance, malformed semantic versions, duplicate IDs and empty cases.
- Structured-output validation rejects missing/wrong-type fields and unexpected keys when strict mode is enabled.
- Retrieval metrics handle duplicates, empty relevance sets and cutoff bounds.
- Confidence intervals expose uncertainty and reject invalid sample sizes.
- Run manifests capture version identifiers and a deterministic seed without storing sensitive payloads.
