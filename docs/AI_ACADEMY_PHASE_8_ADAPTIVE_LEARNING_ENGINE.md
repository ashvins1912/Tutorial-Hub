# AI Engineering Academy — Phase 8: Adaptive Learning Engine

## Outcome
Introduce a transparent, evidence-driven pathway that adapts the recommended learning mode and next action to a learner's saved progress.

## Learner experience
- Recommend a due recall checkpoint before new material.
- Route recent incorrect evidence into a short reinforcement loop.
- Recommend practical implementation after lesson completion when practical evidence is missing.
- Use guided, standard, or stretch modes based on quiz, practice, completion and recall signals.
- Show the previous curriculum lesson as a soft prerequisite signal without blocking access.
- Explain why each recommendation was selected and provide a direct action.

## Decision model
The deterministic pathway uses existing persisted evidence: lesson completion (20 points), server-verified quiz pass (35), practical completion (25), and consecutive correct recall (up to 20). It inspects recent review history to detect reinforcement needs and gives due spaced repetition precedence. The score is a progress signal, not a validated measure of knowledge or competence.

## Safety and compatibility
- No new database fields, collections, migrations, model provider, paid API, background worker, or deployment.
- No automatic lesson completion, quiz grading, or progression locks.
- Existing curriculum IDs, quiz keys, review scheduler, planner, coach and account progress remain authoritative.
- A learner can always open any lesson manually.

## Validation
Run npm run test:ai-academy-adaptive-path, npm run lint, and the full GitHub Actions CI workflow.