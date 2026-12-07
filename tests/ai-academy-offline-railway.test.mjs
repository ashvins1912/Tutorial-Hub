import test from 'node:test';
import assert from 'node:assert/strict';
import { AI_ENGINEERING_CURRICULUM, getAcademyCounts } from '../src/features/ai-academy/data/aiEngineeringCurriculum.ts';

test('offline railway capstone is registered as a first-class phase', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'offline-railway-tracking');
  assert.ok(phase);
  assert.match(phase.title, /Offline-first railway tracking/);
  assert.ok(phase.modules.length >= 6);
});

test('every railway lesson satisfies the learning runtime contract', () => {
  const phase = AI_ENGINEERING_CURRICULUM.find((item) => item.id === 'offline-railway-tracking');
  const lessons = phase.modules.flatMap((module) => module.lessons);
  assert.ok(lessons.length >= 10);
  for (const lesson of lessons) {
    assert.ok(lesson.id && lesson.title && lesson.why && lesson.analogy && lesson.explanation);
    assert.ok(lesson.keyPoints.length >= 3);
    assert.ok(lesson.steps.length >= 3);
    assert.equal(lesson.question.options.length, 4);
    assert.ok(lesson.project && lesson.pitfalls.length >= 2 && lesson.next);
  }
});

test('academy counts include the railway capstone', () => {
  assert.ok(getAcademyCounts().phases >= 1);
  assert.ok(AI_ENGINEERING_CURRICULUM.some((item) => item.id === 'offline-railway-tracking'));
});
