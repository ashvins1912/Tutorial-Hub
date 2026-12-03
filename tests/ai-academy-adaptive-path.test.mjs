import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiAcademyAdaptivePath } from '../src/features/ai-academy/services/aiAcademyAdaptivePath.ts';

const lessons = [
  { id: 'a', title: 'Foundations', level: 'Beginner', duration: '30 min' },
  { id: 'b', title: 'Model training', level: 'Intermediate', duration: '45 min' },
  { id: 'c', title: 'Evaluation', level: 'Advanced', duration: '60 min' },
];

test('empty progress starts with the first guided lesson and does not gate access', () => {
  const path = buildAiAcademyAdaptivePath(lessons, [], [], [], []);
  assert.equal(path.recommendation?.lessonId, 'a');
  assert.equal(path.mode, 'guided');
  assert.equal(path.readiness.label, 'Foundational entry point');
  assert.equal(path.signals.assessedLessons, 0);
});

test('due spaced recall takes priority over new lessons', () => {
  const path = buildAiAcademyAdaptivePath(lessons, [], [], [], [
    { lessonId: 'b', status: 'due', dueAt: '2026-12-01T00:00:00.000Z', intervalDays: 7 },
  ]);
  assert.equal(path.recommendation?.lessonId, 'b');
  assert.equal(path.recommendation?.tab, 'quiz');
  assert.equal(path.mode, 'reinforce');
});

test('recent incorrect evidence selects a reinforcement loop', () => {
  const path = buildAiAcademyAdaptivePath(lessons, ['a'], [], [{
    lessonId: 'a', quizLastCorrect: false,
    reviewHistory: [
      { attemptedAt: '2026-12-01T00:00:00.000Z', correct: false },
      { attemptedAt: '2026-12-02T00:00:00.000Z', correct: false },
    ],
  }], []);
  assert.equal(path.recommendation?.lessonId, 'a');
  assert.equal(path.recommendation?.mode, 'reinforce');
  assert.equal(path.recommendation?.tab, 'quiz');
});

test('completed lessons without practical evidence are routed to Apply', () => {
  const path = buildAiAcademyAdaptivePath(lessons, ['a'], ['a'], [{
    lessonId: 'a', quizPassed: true,
  }], []);
  assert.equal(path.recommendation?.lessonId, 'a');
  assert.equal(path.recommendation?.tab, 'project');
});

test('a completed prerequisite is surfaced as a soft readiness signal', () => {
  const path = buildAiAcademyAdaptivePath(lessons, ['a'], ['a'], [{
    lessonId: 'a', practiceCompletedAt: '2026-12-02T00:00:00.000Z',
    consecutiveCorrectReviews: 2,
  }], []);
  assert.equal(path.recommendation?.lessonId, 'b');
  assert.equal(path.readiness.prerequisiteTitle, 'Foundations');
  assert.equal(path.readiness.score, 65);
  assert.match(path.readiness.label, /ready/);
});

test('invalid or missing duration falls back to a bounded estimate', () => {
  const path = buildAiAcademyAdaptivePath([{ ...lessons[0], duration: 'self paced' }], [], [], [], []);
  assert.equal(path.recommendation?.minutes, 30);
});
