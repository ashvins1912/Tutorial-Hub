import test from 'node:test';
import assert from 'node:assert/strict';
import { assessRollout, buildDeploymentPlan, calculateAutoscaling, evaluatePlatformReadiness } from '../src/features/ai-academy/services/aiAcademyPlatformEngineering.ts';

test('deployment plans scale by profile and include production safety components', () => {
  const dev = buildDeploymentPlan({ profile: 'development', expectedConcurrentRequests: 3, targetRequestsPerReplica: 8, modelCallsExternal: false, vectorStoreManaged: true, enableWorkers: false });
  const prod = buildDeploymentPlan({ profile: 'production', expectedConcurrentRequests: 80, targetRequestsPerReplica: 10, modelCallsExternal: true, vectorStoreManaged: false, enableWorkers: true });
  assert.equal(dev.replicas, 1);
  assert.equal(prod.replicas, 8);
  assert.equal(prod.rollout, 'canary');
  assert.ok(prod.components.includes('worker'));
  assert.ok(prod.notes.some(x => x.includes('disaster recovery')));
});
test('deployment plan validates concurrency and capacity inputs', () => {
  assert.throws(() => buildDeploymentPlan({ profile: 'pilot', expectedConcurrentRequests: -1, targetRequestsPerReplica: 5, modelCallsExternal: false, vectorStoreManaged: true, enableWorkers: false }));
  assert.throws(() => buildDeploymentPlan({ profile: 'pilot', expectedConcurrentRequests: 5, targetRequestsPerReplica: 0, modelCallsExternal: false, vectorStoreManaged: true, enableWorkers: false }));
});
test('readiness gate reports missing production controls', () => {
  const result = evaluatePlatformReadiness({ authenticatedIngress: true, networkPolicies: false, readinessProbe: true, livenessProbe: true, resourceRequests: true, resourceLimits: true, secretManager: false, hpaMetrics: true, podDisruptionBudget: true, modelTimeouts: true, retryBudget: false, observability: true });
  assert.equal(result.ready, false);
  assert.equal(result.blockers.length, 3);
});
test('autoscaling respects min and max replica bounds', () => {
  assert.equal(calculateAutoscaling({ currentReplicas: 2, observedConcurrentRequests: 40, targetRequestsPerReplica: 10, minReplicas: 2, maxReplicas: 8 }).desiredReplicas, 4);
  assert.equal(calculateAutoscaling({ currentReplicas: 4, observedConcurrentRequests: 1000, targetRequestsPerReplica: 10, minReplicas: 2, maxReplicas: 8 }).desiredReplicas, 8);
  assert.equal(calculateAutoscaling({ currentReplicas: 4, observedConcurrentRequests: 1, targetRequestsPerReplica: 10, minReplicas: 2, maxReplicas: 8 }).scale, 'scale-in');
});
test('rollout pauses when health, error rate or latency thresholds fail', () => {
  assert.equal(assessRollout({ strategy: 'canary', errorRatePercent: 0.2, latencyP95Ms: 900, maxErrorRatePercent: 1, maxLatencyP95Ms: 2000, healthChecksPassing: true }).action, 'continue');
  assert.equal(assessRollout({ strategy: 'canary', errorRatePercent: 2, latencyP95Ms: 900, maxErrorRatePercent: 1, maxLatencyP95Ms: 2000, healthChecksPassing: true }).action, 'pause-and-rollback');
  assert.equal(assessRollout({ strategy: 'blue-green', errorRatePercent: 0, latencyP95Ms: 900, maxErrorRatePercent: 1, maxLatencyP95Ms: 2000, healthChecksPassing: false }).action, 'pause-and-rollback');
});
