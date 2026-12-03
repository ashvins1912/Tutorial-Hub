# AI Academy Phase 7.2 — Daily Learning Planner

## Goal

Bring daily targets, adaptive revision, curriculum lessons, practical work and study streaks into one focused workspace inside the existing AI Engineering Academy.

## Daily plan composition

The planner builds a lightweight daily mission from the learner's account progress:

1. **Revision:** up to three due spaced-revision checkpoints. A quiz attempt counts as completing the review session; correctness still controls the next revision interval.
2. **Lesson target:** the next incomplete lesson in canonical curriculum order.
3. **Practical exercise:** the first completed lesson whose practical task has not yet been marked complete, or the next lesson if no completed lesson has an outstanding practical task.

Task links open the existing lesson in the appropriate Learn, Quiz or Apply tab. Milestones completed during the current local day remain visible as completed tasks while the next target is introduced, so daily progress does not disappear when the plan advances. The plan is derived from existing canonical lesson IDs and server-owned progress; it does not create duplicate curriculum content.

## Study streak definition

A study day is earned by a server-persisted learning milestone:
- Marking a lesson complete
- Submitting a server-graded quiz/revision attempt
- Marking a practical exercise complete

The API calculates current and longest consecutive active-day streaks using the learner's IANA time zone. If there is no activity today, yesterday's activity keeps the current streak alive until the local day ends. An invalid time-zone value safely falls back to UTC.

The practical completion action is an explicit learner attestation, not an automated code-quality check. Quiz correctness remains server-graded.

## API and persistence

- `GET /api/ai-academy/progress?timeZone=Asia/Kolkata` now includes `studyStreak`, existing progress records and the revision queue.
- `PUT /api/ai-academy/progress/:lessonId` accepts `{ "action": "practice" }` to persist practical completion.
- `AIAcademyProgress.practiceCompletedAt` is additive. Existing learner progress is preserved.
- No background worker, cron, notification service, external AI call or paid infrastructure is introduced.

## Daily time target

Learners can adjust the daily time target (30, 45, 60 or 90 minutes) in the workspace. The preference is remembered in the current browser on that device; it is not yet synchronized across devices. It is a planning target, not a hard cap; the displayed mission may be shorter or longer depending on due revisions and task estimates.

## Validation

Run:

```bash
npm run test:ai-academy-revision
npm run test:ai-academy-study-streak
npm run lint
npm run build
```

The streak tests cover learner-local date boundaries, the yesterday grace period, missed-day resets, longest streak and invalid time-zone fallback.
