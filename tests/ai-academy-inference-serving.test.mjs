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

import { simulateInferenceEngine } from '../src/features/ai-academy/services/aiAcademyInferenceEngineInternals.ts';

const engineDefaults = {
  promptTokens: 4096, outputTokens: 512, concurrency: 8, blockSize: 16,
  kvCacheGb: 16, prefixReuseTokens: 1024, chunkedPrefill: true,
  continuousBatching: true, cudaGraphs: true,
};

test('KV bytes per token follows the K/V × layer × KV-head formula', () => {
  const report = simulateInferenceEngine(engineDefaults);
  assert.equal(report.metrics.kvBytesPerToken, 2 * 36 * 8 * 128 * 2);
  assert.ok(report.metrics.kvRequiredGb > 0);
  assert.equal(report.status, 'within_capacity');
});

test('shared prefix reuse reduces prefill work for concurrent requests', () => {
  const withoutReuse = simulateInferenceEngine({ ...engineDefaults, prefixReuseTokens: 0 });
  const withReuse = simulateInferenceEngine({ ...engineDefaults, prefixReuseTokens: 2048 });
  assert.ok(withReuse.metrics.effectivePrefillTokens < withoutReuse.metrics.effectivePrefillTokens);
  assert.ok(withReuse.metrics.storedKvTokens < withoutReuse.metrics.storedKvTokens);
});

test('KV-cache pressure is reported when allocated blocks exceed the budget', () => {
  const report = simulateInferenceEngine({ ...engineDefaults, concurrency: 64, kvCacheGb: 1, prefixReuseTokens: 0 });
  assert.equal(report.status, 'kv_cache_pressure');
  assert.ok(report.recommendations.some((item) => /KV-cache demand exceeds/i.test(item)));
});

test('continuous batching increases the active sequence budget and limits queueing', () => {
  const staticBatch = simulateInferenceEngine({ ...engineDefaults, concurrency: 24, continuousBatching: false });
  const continuous = simulateInferenceEngine({ ...engineDefaults, concurrency: 24, continuousBatching: true });
  assert.ok(continuous.metrics.activeSequences > staticBatch.metrics.activeSequences);
  assert.ok(continuous.metrics.queuedSequences < staticBatch.metrics.queuedSequences);
});

test('all engine metrics stay finite for bounded extreme inputs', () => {
  const report = simulateInferenceEngine({
    ...engineDefaults, promptTokens: 999999, outputTokens: -10, concurrency: 999,
    kvCacheGb: 0, prefixReuseTokens: 999999, blockSize: 64,
  });
  for (const value of Object.values(report.metrics)) assert.ok(Number.isFinite(value));
  assert.ok(report.metrics.kvRequiredGb >= 0);
  assert.ok(report.metrics.kvUtilizationPct >= 0);
});
