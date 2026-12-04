# Phase 9.16 — LLM Fine-Tuning & Alignment Engineering

## Outcomes
Learners can decide when to use prompting, retrieval-augmented generation (RAG), supervised fine-tuning (SFT), or a combination; prepare a governed dataset; explain LoRA/QLoRA trade-offs; validate preference pairs for Direct Preference Optimization (DPO); and evaluate a candidate before release.

## 1. Select the adaptation method
- **Prompt engineering** changes instructions and examples at inference time. Start here for simple behavior changes.
- **RAG** retrieves fresh, attributable information. Prefer it for changing facts, private corpora and citations.
- **Fine-tuning** changes model parameters to improve repeatable behavior, output structure, task patterns or domain conventions. It is not a dependable mechanism for updating a frequently changing knowledge base.
- **Combined systems** use retrieval for facts and fine-tuning for response behavior.

Use an evaluation set to establish whether the baseline actually fails before adding complexity.

## 2. Build a supervised fine-tuning dataset
Represent each record as a prompt/completion pair with provenance, data-use authorization, quality review and privacy status. Normalize formats; remove secrets and unnecessary personal data; deduplicate; inspect label consistency; split by source, entity or time where appropriate to prevent leakage. Keep a separate untouched test set. The lab's deterministic split is a teaching example, not a universal split policy.

## 3. Parameter-efficient tuning
Full fine-tuning updates all model parameters. LoRA freezes base weights and learns low-rank adapter updates on selected modules. QLoRA additionally stores the frozen base in low-bit quantized form while training adapters. This often reduces memory pressure, but rank, target modules, sequence length, batch size, optimizer, activation checkpointing, quantization and hardware kernels all affect actual memory and quality. The lab's formula is illustrative and must not be used as a GPU capacity guarantee.

## 4. Preference alignment with DPO
A preference record contains the same prompt plus a chosen and rejected response. DPO directly optimizes relative preference likelihood against a reference policy, avoiding a separately trained reward model in the basic workflow. It still depends on clear criteria, consistent annotators, safety review, representative prompts and independent evaluation. Low-confidence or contradictory labels can teach the wrong behavior. The lab's beta/margin display is conceptual, not a training loss or quality score.

## 5. Evaluate before release
Compare baseline and candidate on the same held-out suite. Measure task quality, factuality/groundedness where relevant, safety, privacy leakage, latency and cost. Inspect important slices and failure cases; check memorization and training/evaluation contamination. Require human review and define staged rollout, monitoring and rollback criteria.

## Suggested hands-on project
1. Pick one narrow behavior task (for example, produce a strict JSON support classification).
2. Create a small authorized synthetic dataset with at least 50 diverse examples and explicit edge cases.
3. Build train/validation/test splits by source or scenario; deduplicate before splitting.
4. Write a prompt-only baseline and a deterministic evaluation harness.
5. Compare RAG if facts are changing; compare SFT only if the failure is behavioral and enough clean examples exist.
6. Document the LoRA/QLoRA configuration and measured resource usage on hardware you actually have.
7. If alignment is needed, collect reviewed preference pairs and evaluate for safety regressions.
8. Publish a model card with intended use, exclusions, data lineage, known limitations, evaluation results and rollback plan.

## Guardrails
- Never train on customer data without an explicit lawful basis, consent/contractual authorization and retention review.
- Remove secrets and minimize PII; protect datasets, checkpoints and logs with access controls.
- Prevent train/validation/test contamination and duplicate leakage.
- Evaluate harmful behavior, bias, memorization and privacy leakage; aggregate scores do not replace slice analysis.
- Treat human approval and staged rollout as release requirements for consequential use.

## Lab boundaries
This Academy lab is deterministic and offline. It does not call model providers, upload examples, run training, create adapters or require a GPU. All thresholds, sample data and memory estimates are illustrative teaching values, not universal recommendations or hardware benchmarks.
