# AI Academy Phase 7 — Adaptive Spaced Revision

## Scope

Phase 7 adds an account-backed spaced-revision loop to the existing AI Engineering Academy. It reuses the canonical lesson IDs, existing quiz definitions, authenticated progress API and server-side answer grading. It does not duplicate the general Pattern Forge mastery engine.

## Scheduling policy

The first verified quiz attempt creates a one-day checkpoint. Each subsequent correct recall advances one stage:

| Stage | Next interval |
|---|---:|
| 1 | 1 day |
| 2 | 3 days |
| 3 | 7 days |
| 4 | 14 days |
| 5 | 30 days |

A wrong answer resets the learner to the one-day reinforcement stage. A correct attempt made before the currently scheduled due date does not advance the stage, preventing repeated same-day quiz submissions from skipping the retention schedule. The schedule is deterministic and transparent; it is a practical initial policy, not a calibrated model of an individual's memory.

## API contract

The authenticated `GET /api/ai-academy/progress` response now includes:

- `reviewQueue`: lesson ID, stage, interval, due date, last review date, last quiz outcome and due/scheduled status.
- `reviewSummary`: due, scheduled and total tracked lesson counts.

The existing authenticated `PUT /api/ai-academy/progress/:lessonId` quiz action continues to grade against the server-owned answer key. Its grading response includes the next interval and review date. Lesson completion does not create a revision schedule by itself.

## Persistence and compatibility

New revision fields are additive to `AIAcademyProgress`. Existing records are not rewritten and retain their completion, quiz-attempt and pass history. A record enters the revision queue only after at least one server-graded quiz attempt. The queue is derived from the user's own progress records; no worker, cron service, notification provider or paid infrastructure is required.

## UI

The AI Engineering Academy displays a revision panel with due, scheduled and tracked lesson counts. Due items link directly to their canonical lesson. The panel refreshes after a quiz attempt is saved.

## Validation

Run:

```bash
npm run test:ai-academy-revision
npm run lint
npm run build
```

The focused tests cover initial scheduling, successful interval progression and cap, incorrect-answer reset, and due/upcoming queue ordering.
