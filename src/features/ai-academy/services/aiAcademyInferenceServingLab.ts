export type ServingModel = '7b' | '13b' | '70b';
export type Quantization = 'fp16' | 'int8' | 'int4';
export type Accelerator = 't4' | 'l4' | 'a100';
export type ServingOptions = { model: ServingModel; quantization: Quantization; accelerator: Accelerator; gpuCount: number; batchSize: number; concurrency: number; cacheHitRate: number; averageOutputTokens?: number };
export type ServingReport = {
  status: 'within_capacity' | 'scale_recommended' | 'memory_blocked';
  assumptions: string[];
  metrics: { modelMemoryGb: number; activationMemoryGb: number; totalMemoryGb: number; availableMemoryGb: number; tokensPerSecond: number; requestsPerSecond: number; p95LatencyMs: number; recommendedReplicas: number; estimatedCostPerThousandRequestsUsd: number };
  recommendations: string[];
};

const models: Record<ServingModel, { memoryFp16: number; tokensPerSecond: number; baseLatencyMs: number }> = {
  '7b': { memoryFp16: 14, tokensPerSecond: 160, baseLatencyMs: 380 },
  '13b': { memoryFp16: 26, tokensPerSecond: 95, baseLatencyMs: 650 },
  '70b': { memoryFp16: 140, tokensPerSecond: 32, baseLatencyMs: 1800 },
};
const quantization: Record<Quantization, { memoryFactor: number; speedFactor: number }> = {
  fp16: { memoryFactor: 1, speedFactor: 1 },
  int8: { memoryFactor: 0.55, speedFactor: 1.08 },
  int4: { memoryFactor: 0.3, speedFactor: 1.18 },
};
const accelerators: Record<Accelerator, { memoryGb: number; speedFactor: number; hourlyUsd: number }> = {
  t4: { memoryGb: 16, speedFactor: 0.7, hourlyUsd: 0.35 },
  l4: { memoryGb: 24, speedFactor: 1, hourlyUsd: 0.8 },
  a100: { memoryGb: 80, speedFactor: 2.4, hourlyUsd: 2.8 },
};
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function simulateInferenceServing(options: ServingOptions): ServingReport {
  const gpuCount = clamp(Math.floor(options.gpuCount), 1, 4);
  const batchSize = clamp(Math.floor(options.batchSize), 1, 16);
  const concurrency = clamp(Math.floor(options.concurrency), 1, 256);
  const cacheHitRate = clamp(options.cacheHitRate, 0, 0.9);
  const averageOutputTokens = clamp(Math.floor(options.averageOutputTokens ?? 200), 32, 2048);
  const model = models[options.model];
  const quant = quantization[options.quantization];
  const accelerator = accelerators[options.accelerator];
  const modelMemoryGb = model.memoryFp16 * quant.memoryFactor;
  const activationMemoryGb = 0.5 * batchSize;
  const totalMemoryGb = modelMemoryGb + activationMemoryGb;
  const availableMemoryGb = accelerator.memoryGb * gpuCount;
  const batchEfficiency = 1 + Math.min(1.2, (batchSize - 1) * 0.12);
  const tokensPerSecond = model.tokensPerSecond * accelerator.speedFactor * gpuCount * quant.speedFactor * batchEfficiency;
  const requestsPerSecond = tokensPerSecond / averageOutputTokens / (1 - cacheHitRate);
  const maxConcurrent = batchSize * gpuCount * 4;
  const queuePressure = concurrency / maxConcurrent;
  const p95LatencyMs = Math.round(model.baseLatencyMs * (1 + Math.max(0, queuePressure - 1) * 0.9) * (1 - cacheHitRate * 0.4) / Math.sqrt(gpuCount));
  const estimatedCostPerThousandRequestsUsd = accelerator.hourlyUsd * gpuCount / Math.max(requestsPerSecond, 0.001) / 3600 * 1000;
  const recommendedReplicas = Math.max(1, Math.ceil(concurrency / maxConcurrent));
  const recommendations: string[] = [];
  if (totalMemoryGb > availableMemoryGb) recommendations.push('Model and activation memory exceed the selected accelerator pool. Use a smaller model, stronger quantization, or more VRAM.');
  if (queuePressure > 1) recommendations.push('Concurrency exceeds the current batch capacity. Add replicas or increase safe batching after validating latency.');
  if (options.quantization === 'int4') recommendations.push('Validate task quality after 4-bit quantization; memory savings can change answer quality.');
  if (cacheHitRate > 0.4) recommendations.push('Cache only deterministic, authorization-scoped results; include tenant and policy context in cache keys.');
  if (batchSize > 8) recommendations.push('Large batches improve throughput but can increase queueing and tail latency. Monitor p95/p99, not only average latency.');
  if (recommendations.length === 0) recommendations.push('Current configuration fits the simplified capacity model. Validate with representative load tests before production rollout.');
  const memoryBlocked = totalMemoryGb > availableMemoryGb;
  const scaleRecommended = !memoryBlocked && queuePressure > 1;
  return {
    status: memoryBlocked ? 'memory_blocked' : scaleRecommended ? 'scale_recommended' : 'within_capacity',
    assumptions: [
      'Educational estimates only: fixed model memory, throughput and hourly accelerator assumptions.',
      'Aggregate multi-GPU memory assumes model sharding is configured; real systems also reserve runtime and KV-cache memory.',
      'Throughput assumes average output length and simplified batching; real prefill/decode behavior differs.',
      'Cost excludes storage, networking, orchestration, idle capacity and provider discounts.',
    ],
    metrics: { modelMemoryGb: Number(modelMemoryGb.toFixed(1)), activationMemoryGb: Number(activationMemoryGb.toFixed(1)), totalMemoryGb: Number(totalMemoryGb.toFixed(1)), availableMemoryGb, tokensPerSecond: Number(tokensPerSecond.toFixed(1)), requestsPerSecond: Number(requestsPerSecond.toFixed(2)), p95LatencyMs, recommendedReplicas, estimatedCostPerThousandRequestsUsd: Number(estimatedCostPerThousandRequestsUsd.toFixed(4)) },
    recommendations,
  };
}
