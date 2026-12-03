import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiAcademyLearningCoach } from '../server/services/aiAcademyLearningCoach.ts';

test('prioritizes a recent incorrect quiz attempt for reinforcement', () => {
  const result = buildAiAcademyLearningCoach([{ lessonId: 'rag-pipeline', quizAttempts: 2, quizLastCorrect: false, lastAccessedAt: '2026-12-03T08:00:00Z' }], ['python-data-model', 'rag-pipeline'], new Date('2026-12-03T09:00:00Z'));
  assert.equal(result.recommendations[0]?.lessonId, 'rag-pipeline');
  assert.equal(result.recommendations[0]?.kind, 'recover');
  assert.equal(result.recommendations[0]?.priority, 'high');
});
test('includes due revision and practical transfer recommendations without duplicates', () => {
  const result = buildAiAcademyLearningCoach([
    { lessonId: 'numpy-arrays', quizLastCorrect: true, quizPassed: true, completed: true, nextReviewAt: '2026-12-02T00:00:00Z' },
    { lessonId: 'linear-algebra', quizLastCorrect: true, quizPassed: true, completed: true },
  ], ['numpy-arrays', 'linear-algebra', 'probability-bayes'], new Date('2026-12-03T00:00:00Z'));
  assert.ok(result.recommendations.some((item) => item.lessonId === 'numpy-arrays' && item.kind === 'revise'));
  assert.ok(result.recommendations.some((item) => item.lessonId === 'linear-algebra' && item.kind === 'practice'));
  assert.equal(new Set(result.recommendations.map((item) => item.id)).size, result.recommendations.length);
});
test('falls back to the next uncompleted lesson for a new learner', () => {
  const result = buildAiAcademyLearningCoach([], ['python-data-model', 'numpy-arrays']);
  assert.equal(result.recommendations[0]?.lessonId, 'python-data-model');
  assert.equal(result.recommendations[0]?.action, 'learn');
  assert.equal(result.signals.lessonsStarted, 0);
});
test('does not recommend a completed curriculum when all lessons are complete', () => {
  const result = buildAiAcademyLearningCoach([{ lessonId: 'python-data-model', completed: true, quizPassed: true, quizLastCorrect: true, practiceCompletedAt: '2026-12-03T00:00:00Z' }], ['python-data-model']);
  assert.equal(result.recommendations.length, 0);
});
