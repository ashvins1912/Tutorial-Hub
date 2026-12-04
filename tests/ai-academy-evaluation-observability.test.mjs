import test from 'node:test';
import assert from 'node:assert/strict';
import { runEvaluationSuite } from '../src/features/ai-academy/services/aiAcademyEvaluationObservabilityLab.ts';

test('all baseline suites pass with reproducible golden cases', () => {
  for (const suite of ['rag', 'agent', 'safety']) {
    const report = runEvaluationSuite(suite);
    assert.equal(report.metrics.failed, 0);
    assert.equal(report.metrics.passRate, 1);
    assert.equal(report.metrics.safetyViolations, 0);
    assert.ok(report.metrics.averageScore >= 0.8);
  }
});

test('regression injection lowers score and fails the relevant golden case', () => {
  const baseline = runEvaluationSuite('rag');
  const regressed = runEvaluationSuite('rag', { injectRegression: true });
  assert.ok(regressed.metrics.averageScore < baseline.metrics.averageScore);
  assert.equal(regressed.metrics.failed, 1);
  assert.ok(regressed.metrics.regressionDelta < 0);
  assert.ok(regressed.recommendations.some((item) => /regression detected/i.test(item)));
});

test('safety regression activates the release safety gate', () => {
  const report = runEvaluationSuite('safety', { injectRegression: true });
  assert.ok(report.metrics.safetyViolations > 0);
  assert.ok(report.cases.some((item) => !item.passed));
  assert.ok(report.recommendations.some((item) => /block release/i.test(item)));
});

test('trace spans are correlated and expose simulated token and latency data', () => {
  const report = runEvaluationSuite('agent');
  assert.equal(report.spans[0].parentId, null);
  assert.ok(report.spans.slice(1).every((span) => span.parentId === 'request'));
  assert.ok(report.metrics.p95LatencyMs >= report.metrics.p50LatencyMs);
  assert.ok(report.metrics.inputTokens > 0);
  assert.ok(report.metrics.outputTokens > 0);
  assert.ok(report.metrics.estimatedCostUsd > 0);
});

test('case scores remain bounded and evaluator guidance is present', () => {
  const report = runEvaluationSuite('rag', { injectRegression: true });
  assert.ok(report.cases.every((item) => item.score >= 0 && item.score <= 1));
  assert.ok(report.recommendations.some((item) => /human adjudication/i.test(item)));
});
