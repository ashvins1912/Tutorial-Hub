# AI Engineering Academy — Remaining Phases Roadmap (8–12)

## Delivery principles
- Ship one independently reviewable phase at a time, based on the latest green main branch.
- Preserve existing lesson IDs, progress records, server-side quiz grading and spaced-revision history.
- Prefer deterministic, testable learning logic. Any generative feature must disclose model use, provenance, uncertainty and data handling.
- Do not require paid model APIs, background workers, or production deployment without explicit approval.
- Keep lesson navigation open. Recommendations are guidance; only verified assessment evidence changes learner progress.

## Phase 8 — Adaptive Learning Engine
**Goal:** Adapt the recommended learning mode and next action to completion, quiz, practical and spaced-recall evidence.
**Work:** Reinforcement, guided, standard and stretch pathways; soft prerequisite signals; explainable decisions; tests for cold start, weak evidence, due review, practical follow-through and progression.
**Current delivery:** First implementation slice is in PR #80. Merge only after CI is green and the review confirms no regression in existing Academy flows.

## Phase 9 — Interactive AI Labs
**Goal:** Convert abstract AI concepts into inspectable, hands-on experiments.
**Workstreams:** Tokenization and context-window lab; embedding similarity and vector-search lab; transformer attention and inference-flow visualizer; RAG ingestion/retrieval/reranking/evaluation lab; tool-calling and agent state-machine lab; MCP client/server protocol lab.
**Acceptance:** Each lab includes a learning objective, editable inputs, deterministic fixtures, step-by-step trace, expected output, failure injection, explanation, reset control and an objective-linked check. External API calls are optional and clearly separated from offline mode.

## Phase 10 — AI Project Studio
**Goal:** Help learners build complete, production-shaped AI applications.
**Workstreams:** Guided project briefs; architecture and data-flow planning; dataset and prompt/version management; retrieval and agent implementation; evaluation harness; safety/privacy checks; deployment and observability checklist; capstone export.
**Acceptance:** At least one end-to-end capstone can be completed without a paid provider. Project artifacts are reproducible, testable and linked to the relevant curriculum objectives.

## Phase 11 — Expert Assessment
**Goal:** Measure applied understanding rather than lesson completion alone.
**Workstreams:** Objective-level diagnostic; scenario and architecture trade-off questions; code and debugging tasks; RAG/agent evaluation cases; rubric-based feedback; retake and remediation map; evidence provenance.
**Acceptance:** Assessments map to explicit objectives, use server-verified scoring where applicable, explain rubric dimensions, include unseen transfer tasks and distinguish confidence from verified performance.

## Phase 12 — AI Career Readiness
**Goal:** Turn learning evidence into a credible portfolio and interview-ready capability.
**Workstreams:** Role-based skill maps (AI engineer, LLM application engineer, ML engineer, AI platform/infra); capstone portfolio; project walkthrough; system-design and debugging interview practice; resume evidence builder; skill-gap plan and mock interview feedback.
**Acceptance:** Readiness reports cite completed projects and assessed objectives, clearly separate self-reported from verified evidence, and provide a practical next-step plan without claiming guaranteed employability.

## Phase gates
1. Phase 8: adaptive decisions and tests pass; no progression lock or silent progress mutation.
2. Phase 9: each lab is usable offline with deterministic fixtures and accessible controls.
3. Phase 10: one complete capstone path passes its evaluation suite and can be exported.
4. Phase 11: assessment validity, scoring transparency and remediation are tested.
5. Phase 12: career artifacts trace back to project and assessment evidence.

## Non-goals unless explicitly approved
- No automatic production deployment or hosting-cost changes.
- No mandatory API keys or paid model usage for core learning.
- No opaque AI-generated scores presented as validated mastery.
- No collection of learner code or prompts beyond the existing account-progress contract without a separate privacy and retention design.

## Phase 12.1 — Role-based career evidence and project defense

Implemented in the evidence-depth increment: four role-specific skill maps (AI Engineer, LLM Application Engineer, ML Engineer, AI Platform/Infrastructure Engineer); deterministic mapping from reviewer-verified capstone evidence and reviewed passing assessment attempts to competency-level source links; rejection of pending, failed, unreviewed and malformed records; and a structured seven-part project walkthrough. Self-reported checkboxes remain separate from verified evidence. The current UI supplies no authenticated server records, so verified coverage honestly remains zero until a server-side adapter supplies authorized evidence. This is traceability plumbing and role guidance, not a hiring score or credential.
