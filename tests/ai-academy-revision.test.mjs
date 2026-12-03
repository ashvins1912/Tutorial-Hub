import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceAiAcademyRevision, buildAiAcademyReviewQueue } from '../server/services/aiAcademyRevision';

test('first successful recall schedules the one-day checkpoint', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const next = advanceAiAcademyRevision({ revisionStageIndex: -1, revisionIntervalDays: 0, nextReviewAt: null, lastReviewedAt: null, consecutiveCorrectReviews: 0, reviewHistory: [] }, true, now);
  assert.equal(next.revisionStageIndex, 0);
  assert.equal(next.revisionIntervalDays, 1);
  assert.equal(next.nextReviewAt.toISOString(), '2026-12-04T12:00:00.000Z');
  assert.equal(next.consecutiveCorrectReviews, 1);
});

test('successful independent recall advances through capped intervals', () => {
  let now = new Date('2026-12-03T12:00:00.000Z');
  let state = { revisionStageIndex: -1, revisionIntervalDays: 0, nextReviewAt: null as Date | null, lastReviewedAt: null as Date | null, consecutiveCorrectReviews: 0, reviewHistory: [] as Array<{attemptedAt: Date; correct: boolean; intervalDays: number; stageIndex: number}> };
  for (const expected of [1, 3, 7, 14, 30, 30]) {
    const next = advanceAiAcademyRevision(state, true, now);
    assert.equal(next.revisionIntervalDays, expected);
    state = next;
    now = new Date(state.nextReviewAt.getTime() + 1000);
  }
});

test('an incorrect answer resets the learner to one-day reinforcement', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const current = { revisionStageIndex: 3, revisionIntervalDays: 14, nextReviewAt: new Date('2026-12-17T12:00:00.000Z'), lastReviewedAt: new Date('2026-12-03T12:00:00.000Z'), consecutiveCorrectReviews: 3, reviewHistory: [] as Array<{attemptedAt: Date; correct: boolean; intervalDays: number; stageIndex: number}> };
  const next = advanceAiAcademyRevision(current, false, now);
  assert.equal(next.revisionStageIndex, 0);
  assert.equal(next.revisionIntervalDays, 1);
  assert.equal(next.consecutiveCorrectReviews, 0);
});

test('review queue separates due from future reviews and orders by due date', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const queue = buildAiAcademyReviewQueue([
    { lessonId: 'future', quizAttempts: 1, revisionStageIndex: 1, revisionIntervalDays: 3, nextReviewAt: '2026-12-06T12:00:00.000Z', lastReviewedAt: '2026-12-03T12:00:00.000Z', quizLastCorrect: true },
    { lessonId: 'due', quizAttempts: 2, revisionStageIndex: 0, revisionIntervalDays: 1, nextReviewAt: '2026-12-02T12:00:00.000Z', lastReviewedAt: '2026-12-01T12:00:00.000Z', quizLastCorrect: false },
    { lessonId: 'unattempted', quizAttempts: 0, revisionStageIndex: -1, revisionIntervalDays: 0, nextReviewAt: null, lastReviewedAt: null, quizLastCorrect: null },
  ], now);
  assert.deepEqual(queue.map((item) => [item.lessonId, item.status]), [['due', 'due'], ['future', 'scheduled']]);
});

test('a correct attempt before the due date cannot skip a scheduled interval', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const dueAt = new Date('2026-12-10T12:00:00.000Z');
  const current = { revisionStageIndex: 2, revisionIntervalDays: 7, nextReviewAt: dueAt, lastReviewedAt: new Date('2026-12-03T10:00:00.000Z'), consecutiveCorrectReviews: 2, reviewHistory: [] as Array<{attemptedAt: Date; correct: boolean; intervalDays: number; stageIndex: number}> };
  const next = advanceAiAcademyRevision(current, true, now);
  assert.equal(next.revisionStageIndex, 2);
  assert.equal(next.revisionIntervalDays, 7);
  assert.equal(next.nextReviewAt.toISOString(), dueAt.toISOString());
  assert.equal(next.consecutiveCorrectReviews, 2);
});
