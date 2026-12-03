import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiAcademyCoachPlan } from '../src/features/ai-academy/services/aiAcademyCoachPlan';

const lessons = [
  { id: 'foundations', title: 'Foundations', level: 'Beginner', duration: '30 min', project: 'Build foundations' },
  { id: 'retrieval', title: 'Retrieval systems', level: 'Intermediate', duration: '45 min', project: 'Build retrieval' },
  { id: 'agents', title: 'Agents', level: 'Advanced', duration: '60 min', project: 'Build an agent' },
];

test('coach prioritizes due recall, then weak-topic recovery and hands-on practice', () => {
  const plan = buildAiAcademyCoachPlan(
    lessons, ['foundations', 'retrieval'], ['foundations'],
    [
      { lessonId: 'foundations', completed: true, quizPassed: true, practiceCompletedAt: '2026-12-02', consecutiveCorrectReviews: 4 },
      { lessonId: 'retrieval', completed: true, quizLastCorrect: false, quizAttempts: 3, reviewHistory: [{ attemptedAt: '2026-12-02', correct: false }] },
    ],
    [{ lessonId: 'foundations', status: 'due', dueAt: '2026-12-03', intervalDays: 3 }],
  );
  assert.deepEqual(plan.actions.map((action) => action.kind), ['review', 'recover', 'learn']);
  assert.equal(plan.focus?.lessonId, 'retrieval');
  assert.equal(plan.strength?.lessonId, 'foundations');
});

test('coach recommends practical implementation after lesson completion', () => {
  const plan = buildAiAcademyCoachPlan(lessons, ['foundations'], [], [{ lessonId: 'foundations', completed: true }], []);
  assert.equal(plan.actions[0].kind, 'practice');
  assert.equal(plan.actions[0].lessonId, 'foundations');
});

test('coach remains useful for a new learner with no saved progress', () => {
  const plan = buildAiAcademyCoachPlan(lessons, [], [], [], []);
  assert.equal(plan.actions[0].kind, 'learn');
  assert.equal(plan.actions[0].lessonId, 'foundations');
  assert.equal(plan.mastery.average, 0);
});
