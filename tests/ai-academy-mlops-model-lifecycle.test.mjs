import test from 'node:test';
import assert from 'node:assert/strict';
import { assessModelDrift, compareExperimentRuns, evaluatePromotion, simulateModelLifecycle } from '../src/features/ai-academy/services/aiAcademyMLOpsModelLifecycleLab.ts';

test('experiment comparison uses a shared immutable dataset snapshot', () => {
  const result = compareExperimentRuns();
  assert.equal(result.reproducible, true);
  assert.equal(result.challenger.datasetHash, result.champion.datasetHash);
  assert.ok(result.challenger.score > result.champion.score);
});
test('promotion requires score, safety, lineage and human approval', () => {
  assert.equal(evaluatePromotion({ score: 0.95, safetyPassed: true, lineageComplete: true, approved: true }).allowed, true);
  const blocked = evaluatePromotion({ score: 0.99, safetyPassed: false, lineageComplete: true, approved: false });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reasons.length, 2);
});
test('promotion rejects incomplete lineage and low scores', () => {
  const result = evaluatePromotion({ score: 0.8, safetyPassed: true, lineageComplete: false, approved: true });
  assert.equal(result.allowed, false);
  assert.equal(result.reasons.length, 2);
});
test('drift thresholds distinguish normal, watch and triggered', () => {
  assert.equal(assessModelDrift({ featureDrift: 0.02, predictionDrift: 0.04, qualityDrop: 0.01 }).alert, 'normal');
  assert.equal(assessModelDrift({ featureDrift: 0.2, predictionDrift: 0.1, qualityDrop: 0.01 }).alert, 'watch');
  assert.equal(assessModelDrift({ featureDrift: 0.31, predictionDrift: 0.1, qualityDrop: 0 }).retrainingRecommended, true);
});
test('all lifecycle scenarios produce actionable timelines and decisions', () => {
  for (const scenario of ['experiment-comparison','registry-promotion','drift-retraining','rollback']) {
    const report = simulateModelLifecycle(scenario);
    assert.equal(report.scenario, scenario);
    assert.ok(report.timeline.length >= 3);
    assert.ok(report.guardrails.length >= 3);
    assert.ok(report.decision.length > 10);
  }
});
test('drift inputs are bounded and non-finite values fail closed', () => {
  const result = assessModelDrift({ featureDrift: 9, predictionDrift: -2, qualityDrop: Number.NaN });
  assert.deepEqual([result.featureDrift, result.predictionDrift, result.qualityDrop], [1, 0, 0]);
  assert.equal(result.alert, 'triggered');
});
