import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREER_COMPETENCIES, buildPortfolioEvidenceChecklist, scoreCareerReadiness } from '../src/features/ai-academy/services/aiAcademyCareerReadiness.ts';

test('career readiness score is empty and at foundation level for a new learner', () => {
  const result = scoreCareerReadiness();
  assert.equal(result.earned, 0);
  assert.equal(result.total, 12);
  assert.equal(result.percentage, 0);
  assert.equal(result.level, 'foundation');
  assert.equal(result.gaps.length, 12);
});

test('score deduplicates completed competency IDs and ignores unknown IDs', () => {
  const result = scoreCareerReadiness(['problem-solving', 'problem-solving', 'unknown']);
  assert.equal(result.earned, 1);
  assert.equal(result.percentage, 8);
  assert.deepEqual(result.completedIds, ['problem-solving']);
});

test('readiness bands change only at documented thresholds', () => {
  assert.equal(scoreCareerReadiness(CAREER_COMPETENCIES.slice(0, 4).map((x) => x.id)).level, 'building');
  assert.equal(scoreCareerReadiness(CAREER_COMPETENCIES.slice(0, 8).map((x) => x.id)).level, 'near-ready');
  assert.equal(scoreCareerReadiness(CAREER_COMPETENCIES.slice(0, 11).map((x) => x.id)).level, 'interview-ready');
});

test('portfolio checklist covers engineering and release evidence', () => {
  const checklist = buildPortfolioEvidenceChecklist();
  assert.equal(checklist.length, 7);
  assert.ok(checklist.some((item) => item.id === 'security'));
  assert.ok(checklist.some((item) => item.id === 'operations'));
});
