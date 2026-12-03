# AI Engineering Academy — Phase 7.3: Intelligent Learning Coach

## Outcome
Add a transparent coaching layer to the existing Academy. It turns saved lesson completion, server-graded quiz evidence, practical completion, and the adaptive revision queue into a short, explainable set of next actions.

## Learner experience
- A coach summary explains the current learning signal and what to prioritize.
- A progress coverage indicator and mastered-lesson count are derived from explicit evidence.
- Strongest evidence and a focus area help learners decide where to consolidate.
- Up to three prioritized actions link directly to Learn, Quiz, or Apply.
- Due spaced-repetition work takes priority; recent incorrect quiz/review evidence triggers recovery; completed lessons without practical work trigger implementation; otherwise the next incomplete curriculum lesson is suggested.

## Scoring and safeguards
The displayed coverage score is deliberately labelled a progress signal, not a validated mastery or competence score. Per-lesson points are transparent: lesson completion 20, server-verified quiz pass 35, practical completion 25, and up to 20 from consecutive correct revisions. No client-side answer grading, generative AI inference, new model provider, or unsupported claim of mastery is introduced.

## Architecture
- Reuses the authenticated progress payload already loaded by the Academy.
- Pure progress-scoring logic lives in `src/features/ai-academy/services/aiAcademyCoachPlan.ts`; recommendation logic is served by the authenticated `/api/ai-academy/progress/coach` endpoint.
- The unified UI lives in `AIAcademyLearningCoach.tsx` and combines server recommendations with transparent mastery signals.
- No schema migration, worker, paid API, notification provider, or deployment change.
- Existing lesson IDs, curriculum content, quiz keys, revision scheduler, planner, and progress records remain unchanged.

## Validation
Run `npm run test:ai-academy-coach`, `npm run lint`, and the repository CI workflow.
