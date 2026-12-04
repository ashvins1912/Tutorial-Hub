import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateInferenceServing } from '../src/features/ai-academy/services/aiAcademyInferenceServingLab.ts';

test('small fp16 model fits the selected L4 capacity', () => {
  const report = simulateInferenceServing({ model: '7b', quantization: 'fp16', accelerator: 'l4', gpuCount: 1, batchSize: 4, concurrency: 8, cacheHitRate: 0.1 });
  assert.equal(report.status, 'within_capacity');
  assert.ok(report.metrics.totalMemoryGb <= report.metrics.availableMemoryGb);
  assert.ok(report.metrics.tokensPerSecond > 0);
});

test('large fp16 model is blocked when it exceeds a single A100 memory budget', () => {
  const report = simulateInferenceServing({ model: '70b', quantization: 'fp16', accelerator: 'a100', gpuCount: 1, batchSize: 1, concurrency: 1, cacheHitRate: 0 });
  assert.equal(report.status, 'memory_blocked');
  assert.ok(report.recommendations.some((item) => /VRAM/i.test(item)));
});

test('quantization reduces estimated memory enough for a 13B model on L4', () => {
  const report = simulateInferenceServing({ model: '13b', quantization: 'int4', accelerator: 'l4', gpuCount: 1, batchSize: 4, concurrency: 8, cacheHitRate: 0 });
  assert.equal(report.status, 'within_capacity');
  assert.ok(report.metrics.modelMemoryGb < 13);
});

test('high concurrency recommends additional replicas', () => {
  const report = simulateInferenceServing({ model: '7b', quantization: 'int8', accelerator: 'l4', gpuCount: 1, batchSize: 2, concurrency: 64, cacheHitRate: 0 });
  assert.equal(report.status, 'scale_recommended');
  assert.ok(report.metrics.recommendedReplicas > 1);
});

test('cache and batching influence throughput and tail latency', () => {
  const baseline = simulateInferenceServing({ model: '7b', quantization: 'fp16', accelerator: 'l4', gpuCount: 1, batchSize: 1, concurrency: 4, cacheHitRate: 0 });
  const optimized = simulateInferenceServing({ model: '7b', quantization: 'fp16', accelerator: 'l4', gpuCount: 1, batchSize: 8, concurrency: 4, cacheHitRate: 0.5 });
  assert.ok(optimized.metrics.requestsPerSecond > baseline.metrics.requestsPerSecond);
  assert.ok(optimized.metrics.estimatedCostPerThousandRequestsUsd < baseline.metrics.estimatedCostPerThousandRequestsUsd);
});

test('all metrics remain finite and configuration is bounded', () => {
  const report = simulateInferenceServing({ model: '13b', quantization: 'int8', accelerator: 't4', gpuCount: 99, batchSize: 99, concurrency: 999, cacheHitRate: 1 });
  for (const value of Object.values(report.metrics)) assert.ok(Number.isFinite(value));
  assert.ok(report.metrics.availableMemoryGb <= 64);
  assert.ok(report.metrics.estimatedCostPerThousandRequestsUsd >= 0);
});
