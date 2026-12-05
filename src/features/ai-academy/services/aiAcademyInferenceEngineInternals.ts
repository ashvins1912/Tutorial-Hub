export type InferenceEngineOptions = {
  promptTokens: number;
  outputTokens: number;
  concurrency: number;
  blockSize: 16 | 32 | 64;
  kvCacheGb: number;
  prefixReuseTokens: number;
  chunkedPrefill: boolean;
  continuousBatching: boolean;
  cudaGraphs: boolean;
};

export type InferenceEngineReport = {
  status: 'within_capacity' | 'kv_cache_pressure';
  metrics: {
    kvBytesPerToken: number;
    kvCacheCapacityTokens: number;
    logicalKvTokens: number;
    storedKvTokens: number;
    allocatedKvTokens: number;
    kvRequiredGb: number;
    kvUtilizationPct: number;
    blockWastePct: number;
    effectivePrefillTokens: number;
    prefillMs: number;
    estimatedTtftMs: number;
    decodeTokensPerSecond: number;
    estimatedP95Ms: number;
    activeSequences: number;
    queuedSequences: number;
  };
  stages: Array<{ name: string; detail: string }>;
  recommendations: string[];
  assumptions: string[];
};

const GIB = 1024 ** 3;
const MODEL = { layers: 36, kvHeads: 8, headDim: 128, bytesPerElement: 2 };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));

/**
 * Deterministic teaching model for a decoder-only 8B-class model.
 * It explains engine mechanics; it is not a hardware benchmark or a vLLM replica.
 */
export function simulateInferenceEngine(options: InferenceEngineOptions): InferenceEngineReport {
  const promptTokens = Math.round(clamp(options.promptTokens, 64, 32768));
  const outputTokens = Math.round(clamp(options.outputTokens, 16, 4096));
  const concurrency = Math.round(clamp(options.concurrency, 1, 256));
  const blockSize = options.blockSize === 16 || options.blockSize === 64 ? options.blockSize : 32;
  const kvCacheGb = clamp(options.kvCacheGb, 0.25, 64);
  const prefixReuseTokens = Math.round(clamp(options.prefixReuseTokens, 0, promptTokens));
  const activeSequences = options.continuousBatching ? Math.min(concurrency, 32) : Math.min(concurrency, 8);
  const queuedSequences = Math.max(0, concurrency - activeSequences);

  // K and V each store one value per KV head, head dimension and layer.
  const kvBytesPerToken = 2 * MODEL.layers * MODEL.kvHeads * MODEL.headDim * MODEL.bytesPerElement;
  const kvCacheCapacityTokens = Math.floor(kvCacheGb * GIB / kvBytesPerToken);
  const logicalKvTokens = (promptTokens + outputTokens) * concurrency;
  // Shared prefix blocks are counted once; each sequence owns its non-shared prompt and decode tokens.
  const storedKvTokens = prefixReuseTokens + (promptTokens - prefixReuseTokens + outputTokens) * concurrency;
  const privateTokensPerSequence = promptTokens - prefixReuseTokens + outputTokens;
  const sharedBlocks = Math.ceil(prefixReuseTokens / blockSize);
  const privateBlocks = Math.ceil(privateTokensPerSequence / blockSize) * concurrency;
  const allocatedKvTokens = (sharedBlocks + privateBlocks) * blockSize;
  const kvRequiredGb = allocatedKvTokens * kvBytesPerToken / GIB;
  const kvUtilizationPct = kvCacheGb === 0 ? 100 : kvRequiredGb / kvCacheGb * 100;
  const blockWastePct = allocatedKvTokens === 0 ? 0 : (allocatedKvTokens - storedKvTokens) / allocatedKvTokens * 100;

  const effectivePrefillTokens = promptTokens * concurrency - prefixReuseTokens * Math.max(0, concurrency - 1);
  const prefillTokensPerSecond = 4200 * (options.chunkedPrefill ? 0.94 : 1);
  const batchFactor = 1 + Math.min(0.75, (activeSequences - 1) * 0.035);
  const decodeTokensPerSecond = 760 * batchFactor * (options.continuousBatching ? 1.18 : 0.82) * (options.cudaGraphs ? 1.12 : 1);
  const prefillMs = effectivePrefillTokens / prefillTokensPerSecond * 1000;
  const schedulerOverheadMs = options.cudaGraphs ? 24 : 42;
  const queuePenaltyMs = queuedSequences * (options.continuousBatching ? 5 : 14);
  const estimatedTtftMs = Math.round(prefillMs + schedulerOverheadMs + queuePenaltyMs);
  const estimatedP95Ms = Math.round(estimatedTtftMs + outputTokens * Math.max(1, activeSequences) / decodeTokensPerSecond * 1000);

  const recommendations: string[] = [];
  if (kvRequiredGb > kvCacheGb) recommendations.push('KV-cache demand exceeds the configured cache budget. Reduce active sequences or context length, increase cache capacity, or use a more memory-efficient KV dtype.');
  if (blockWastePct > 12) recommendations.push('Paged allocation is leaving noticeable tail-block waste. Compare block sizes against your real sequence-length distribution.');
  if (prefixReuseTokens > 0) recommendations.push('Prefix reuse reduces repeated prefill work. Cache only identical prefixes within the same tenant and authorization/policy scope.');
  if (!options.continuousBatching && concurrency > 8) recommendations.push('Enable continuous batching to admit new requests as sequences finish and reduce avoidable queue buildup.');
  if (!options.chunkedPrefill && promptTokens > 4096) recommendations.push('Try chunked prefill so a long prompt does not monopolize an iteration and starve active decode streams.');
  if (!options.cudaGraphs) recommendations.push('CUDA Graphs can reduce repeated launch overhead for stable execution shapes; account for graph memory and shape/batch constraints.');
  if (recommendations.length === 0) recommendations.push('The selected workload fits this simplified KV-cache model. Validate scheduler, latency and memory behavior with representative traces before production use.');

  return {
    status: kvRequiredGb > kvCacheGb ? 'kv_cache_pressure' : 'within_capacity',
    metrics: {
      kvBytesPerToken,
      kvCacheCapacityTokens,
      logicalKvTokens,
      storedKvTokens,
      allocatedKvTokens,
      kvRequiredGb: Number(kvRequiredGb.toFixed(3)),
      kvUtilizationPct: Number(kvUtilizationPct.toFixed(1)),
      blockWastePct: Number(blockWastePct.toFixed(1)),
      effectivePrefillTokens,
      prefillMs: Math.round(prefillMs),
      estimatedTtftMs,
      decodeTokensPerSecond: Math.round(decodeTokensPerSecond),
      estimatedP95Ms,
      activeSequences,
      queuedSequences,
    },
    stages: [
      { name: 'Tokenize', detail: 'Convert prompt text into token IDs and validate context limits.' },
      { name: 'Prefill', detail: 'Run prompt tokens through transformer layers and create per-layer K/V states.' },
      { name: 'Schedule', detail: options.continuousBatching ? 'Admit and retire sequences continuously under the active-sequence budget.' : 'Use a bounded batch; requests beyond the active set wait in the queue.' },
      { name: 'Decode', detail: 'Generate one or more next tokens per active sequence while reusing its KV cache.' },
      { name: 'Stream', detail: 'Send generated token chunks to the client and release cache blocks when a sequence completes.' },
    ],
    recommendations,
    assumptions: [
      'Illustrative 8B-class decoder configuration: 36 layers, 8 KV heads, head dimension 128 and FP16 K/V values.',
      'KV bytes/token = 2 × layers × KV heads × head dimension × bytes per element; real models differ.',
      'All concurrent requests are assumed to share the configured prefix when prefix reuse is enabled.',
      'Block allocation rounds each private sequence to a whole block; real engines also account for metadata, fragmentation and copy-on-write.',
      'Prefill/decode rates and scheduler penalties are deterministic teaching constants, not measured GPU performance.',
      'FlashAttention, tensor parallel communication, speculative decoding and network streaming are not numerically benchmarked here.',
    ],
  };
}
