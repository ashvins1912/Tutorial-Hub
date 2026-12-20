// Pure, deterministic AI engineering simulation & math kernels (zero React/DOM dependencies)

export type Matrix2x2 = [[number, number], [number, number]];

export function dotProduct(a: readonly number[], b: readonly number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function vectorNorm(v: readonly number[]): number {
  return Math.sqrt(dotProduct(v, v));
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  const denom = vectorNorm(a) * vectorNorm(b);
  if (denom === 0) return 0;
  return Math.max(-1, Math.min(1, dotProduct(a, b) / denom));
}

export function cosineAngleDegrees(a: readonly number[], b: readonly number[]): number {
  const sim = cosineSimilarity(a, b);
  return (Math.acos(sim) * 180) / Math.PI;
}

export function matMul2x2(a: Matrix2x2, b: Matrix2x2): Matrix2x2 {
  return [
    [
      a[0][0] * b[0][0] + a[0][1] * b[1][0],
      a[0][0] * b[0][1] + a[0][1] * b[1][1],
    ],
    [
      a[1][0] * b[0][0] + a[1][1] * b[1][0],
      a[1][0] * b[0][1] + a[1][1] * b[1][1],
    ],
  ];
}

export interface GradientPoint {
  step: number;
  weight: number;
  loss: number;
  gradient: number;
}

/**
 * Simulates gradient descent on L(w) = (w - target)^2.
 * At lr < 1 it converges; at lr == 1 it oscillates; at lr > 1 it diverges.
 */
export function runGradientDescent(
  startWeight: number,
  targetWeight: number,
  learningRate: number,
  steps: number
): GradientPoint[] {
  const history: GradientPoint[] = [];
  let w = startWeight;
  for (let step = 0; step <= steps; step += 1) {
    const loss = (w - targetWeight) * (w - targetWeight);
    const gradient = 2 * (w - targetWeight);
    history.push({ step, weight: w, loss, gradient });
    // Clamp runaway values only for display sanity at extreme divergence
    const next = w - learningRate * gradient;
    w = Math.max(-1000, Math.min(1000, next));
  }
  return history;
}

export function classifyGradientRegime(learningRate: number): {
  label: string;
  tone: 'optimal' | 'slow' | 'oscillating' | 'diverging';
  explanation: string;
} {
  if (learningRate <= 0.08) {
    return {
      label: 'Slow crawl',
      tone: 'slow',
      explanation: 'Very small step sizes decrease loss safely but take many epochs to reach the minimum.',
    };
  }
  if (learningRate < 0.7) {
    return {
      label: 'Smooth convergence',
      tone: 'optimal',
      explanation: 'Balanced learning rate descends steadily down the quadratic bowl toward zero loss.',
    };
  }
  if (learningRate < 1.0) {
    return {
      label: 'Overshooting oscillation',
      tone: 'oscillating',
      explanation: 'Each step jumps past the valley floor to the opposite side, shrinking slowly.',
    };
  }
  return {
    label: 'Diverging',
    tone: 'diverging',
    explanation: 'Step size exceeds stability limit (eta >= 1.0 for L=(w-t)^2); loss bounces or explodes.',
  };
}

// ---------- Phase 2: BPE-inspired Tokenizer & Self-Attention ----------

const COMMON_SUBWORDS = [
  'trans', 'form', 'ers', 'embed', 'dings', 'att', 'ent', 'ion', 'token',
  'izer', 'know', 'ledge', 'graph', 'cache', 'model', 'weight', 'query',
  'vector', 'search', 'agent', 'python', 'torch', 'eval', 'ing', 'tion',
  'ment', 'ness', 'pre', 'un', 're', 'de', 'sub',
];

export interface TokenPiece {
  id: number;
  text: string;
  kind: 'word' | 'subword' | 'punct';
}

export function tokenizeSubwordPreview(input: string): TokenPiece[] {
  const cleaned = input.trim();
  if (!cleaned) return [];
  const rawParts = cleaned.match(/[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9]/g) ?? [];
  const pieces: TokenPiece[] = [];
  let nextId = 100;

  const hashId = (s: string) => {
    let h = 0;
    for (let i = 0; i < s.length; i += 1) {
      h = (h * 31 + s.charCodeAt(i)) % 49000;
    }
    return 1000 + h;
  };

  for (const part of rawParts) {
    if (!/[A-Za-z]/.test(part)) {
      pieces.push({ id: hashId(part), text: part, kind: 'punct' });
      continue;
    }
    const lower = part.toLowerCase();
    if (lower.length <= 6) {
      pieces.push({ id: hashId(lower), text: part, kind: 'word' });
      continue;
    }
    // Greedy longest-prefix subword split mimicking BPE merge ranks
    let cursor = 0;
    let firstChunk = true;
    while (cursor < part.length) {
      const remaining = lower.slice(cursor);
      const match = COMMON_SUBWORDS.find(
        (sub) => remaining.startsWith(sub) && sub.length < remaining.length
      );
      if (match) {
        pieces.push({
          id: hashId(match) + (nextId % 7),
          text: (firstChunk ? '' : '##') + part.slice(cursor, cursor + match.length),
          kind: 'subword',
        });
        cursor += match.length;
      } else {
        const chunkLen = Math.min(4, part.length - cursor);
        pieces.push({
          id: hashId(remaining.slice(0, chunkLen)),
          text: (firstChunk ? '' : '##') + part.slice(cursor, cursor + chunkLen),
          kind: firstChunk && chunkLen === part.length ? 'word' : 'subword',
        });
        cursor += chunkLen;
      }
      firstChunk = false;
      nextId += 1;
    }
  }
  return pieces;
}

export function softmax(logits: readonly number[], temperature = 1): number[] {
  if (logits.length === 0) return [];
  const safeTemp = Math.max(0.1, temperature);
  const scaled = logits.map((v) => (Number.isFinite(v) ? v / safeTemp : -Infinity));
  const maxVal = Math.max(...scaled.filter((v) => Number.isFinite(v)));
  const exps = scaled.map((v) => (Number.isFinite(v) ? Math.exp(v - maxVal) : 0));
  const sum = exps.reduce((a, b) => a + b, 0);
  if (sum === 0) return logits.map(() => 0);
  return exps.map((e) => e / sum);
}

export interface AttentionRowResult {
  queryIndex: number;
  rawScores: number[];
  scaledScores: number[];
  maskedScores: number[];
  weights: number[];
  contextVector: number[];
}

export function computeSelfAttentionMatrix(params: {
  queries: readonly (readonly number[])[];
  keys: readonly (readonly number[])[];
  values: readonly (readonly number[])[];
  causalMask: boolean;
  temperature?: number;
}): AttentionRowResult[] {
  const { queries, keys, values, causalMask, temperature = 1 } = params;
  const dk = keys[0]?.length || 1;
  const scale = Math.sqrt(dk);

  return queries.map((q, qi) => {
    const rawScores = keys.map((k) => dotProduct(q, k));
    const scaledScores = rawScores.map((s) => s / scale);
    const maskedScores = scaledScores.map((s, ki) => (causalMask && ki > qi ? -Infinity : s));
    const weights = softmax(maskedScores, temperature);
    const vDim = values[0]?.length || 0;
    const contextVector = Array.from({ length: vDim }, (_, d) =>
      weights.reduce((sum, w, ki) => sum + w * (values[ki]?.[d] ?? 0), 0)
    );
    return {
      queryIndex: qi,
      rawScores,
      scaledScores,
      maskedScores,
      weights,
      contextVector,
    };
  });
}

// ---------- Phase 3: RAG vs CAG vs KAG Simulator ----------

export type KnowledgePattern = 'rag' | 'cag' | 'kag';

export interface KnowledgeSimulationInput {
  pattern: KnowledgePattern;
  corpusDocs: number;
  updateFrequency: 'realtime' | 'daily' | 'static';
  hopsRequired: number;
  topK: number;
  chunkTokens: number;
}

export interface KnowledgeSimulationMetrics {
  latencyMs: number;
  monthlyCacheSavingsPct: number;
  tokenCostPerQuery: number;
  groundingScore: number;
  fitRating: 'Best fit' | 'Viable trade-off' | 'Poor fit';
  recommendationNote: string;
  stages: string[];
}

export function simulateKnowledgeArchitecture(
  input: KnowledgeSimulationInput
): KnowledgeSimulationMetrics {
  const { pattern, corpusDocs, updateFrequency, hopsRequired, topK, chunkTokens } = input;
  const retrievedTokens = Math.min(32000, topK * chunkTokens);

  if (pattern === 'rag') {
    const searchMs = 18 + Math.round(Math.log10(Math.max(10, corpusDocs)) * 24);
    const rerankMs = 35 + topK * 6;
    const llmMs = 190 + Math.round(retrievedTokens / 25);
    const grounding = Math.max(
      48,
      Math.min(96, 88 - (hopsRequired - 1) * 14 + Math.min(8, topK * 1.5))
    );
    const fitRating =
      corpusDocs >= 500 || updateFrequency === 'realtime'
        ? hopsRequired >= 3
          ? 'Viable trade-off'
          : 'Best fit'
        : 'Viable trade-off';
    return {
      latencyMs: searchMs + rerankMs + llmMs,
      monthlyCacheSavingsPct: 12,
      tokenCostPerQuery: Number(((retrievedTokens + 350) * 0.000003).toFixed(5)),
      groundingScore: Math.round(grounding),
      fitRating,
      recommendationNote:
        hopsRequired >= 3
          ? 'Dense/hybrid RAG struggles to stitch 3+ indirect entity hops in one pass; compare KAG.'
          : 'RAG excels for large, changing corpora because only fresh top-K chunks enter the prompt.',
      stages: [
        'Chunk & embed query',
        'Hybrid search (BM25 + pgvector)',
        `Rerank top-${topK} passages`,
        'Prompt assembly + citations',
        'LLM grounded answer',
      ],
    };
  }

  if (pattern === 'cag') {
    const tooLarge = corpusDocs > 200;
    const staleRisk = updateFrequency === 'realtime';
    const llmMs = 110 + Math.round(Math.min(corpusDocs, 200) * 0.25);
    const grounding = tooLarge ? 56 : staleRisk ? 64 : 94;
    const fitRating =
      tooLarge || staleRisk ? 'Poor fit' : updateFrequency === 'static' ? 'Best fit' : 'Viable trade-off';
    return {
      latencyMs: llmMs,
      monthlyCacheSavingsPct: tooLarge ? 20 : 78,
      tokenCostPerQuery: Number(((Math.min(corpusDocs, 200) * 80) * 0.00000075 + 0.0008).toFixed(5)),
      groundingScore: grounding,
      fitRating,
      recommendationNote: tooLarge
        ? 'Corpus exceeds practical KV-cache context budget; switch to RAG or hybrid KAG.'
        : staleRisk
          ? 'Realtime updates force frequent cache invalidation, erasing CAG latency wins.'
          : 'Preloaded KV cache skips retrieval completely for sub-200ms zero-miss answers.',
      stages: [
        'Preload static reference docs',
        'Compute & pin KV cache states',
        'Attach user query suffix',
        'Instant single-pass decode',
      ],
    };
  }

  // KAG: Vector Search + Knowledge Graph multi-hop reasoning
  const graphMs = 28 + hopsRequired * 34;
  const vectorMs = 22 + Math.round(Math.log10(Math.max(10, corpusDocs)) * 20);
  const llmMs = 210 + Math.round((retrievedTokens + hopsRequired * 260) / 28);
  const grounding = Math.max(76, Math.min(98, 86 + (hopsRequired >= 2 ? 9 : 4)));
  const fitRating = hopsRequired >= 2 ? 'Best fit' : 'Viable trade-off';
  return {
    latencyMs: graphMs + vectorMs + llmMs,
    monthlyCacheSavingsPct: 22,
    tokenCostPerQuery: Number(((retrievedTokens + hopsRequired * 280 + 400) * 0.000003).toFixed(5)),
    groundingScore: Math.round(grounding),
    fitRating,
    recommendationNote:
      hopsRequired >= 2
        ? 'KAG resolves multi-hop entity relationships via explicit graph paths before prompting.'
        : 'For simple single-hop lookups, plain RAG is cheaper and faster than maintaining a graph.',
    stages: [
      'Entity & intent extraction',
      'Vector anchor retrieval',
      `Traverse ${hopsRequired}-hop KG triples`,
      'Logical constraint & ACL filter',
      'Grounded synthesis with path proof',
    ],
  };
}

// ---------- Phase 4: LoRA / QLoRA / Quantization Memory Estimator ----------

export type TuningMethod = 'full' | 'lora' | 'qlora';
export type QuantPrecision = 'fp16' | 'int8' | 'int4';

export interface OptimizationEstimate {
  baseParamsBillions: number;
  trainableParams: number;
  trainablePct: number;
  baseWeightGb: number;
  adapterGb: number;
  gradientAndOptimizerGb: number;
  kvCacheGb: number;
  totalVramGb: number;
  fitsConsumer24Gb: boolean;
  fitsA100_80Gb: boolean;
  tokensPerSecRelative: number;
}

export function estimateTrainingMemory(params: {
  baseParamsBillions: number;
  method: TuningMethod;
  precision: QuantPrecision;
  loraRank: number;
  hiddenSize: number;
  targetLayers?: number;
  batchSize?: number;
  seqLen?: number;
}): OptimizationEstimate {
  const {
    baseParamsBillions,
    method,
    precision,
    loraRank,
    hiddenSize,
    targetLayers = 32,
    batchSize = 2,
    seqLen = 2048,
  } = params;

  const totalBaseParams = baseParamsBillions * 1e9;
  const effectivePrecision: QuantPrecision =
    method === 'qlora' ? 'int4' : method === 'full' ? 'fp16' : precision;

  const bytesPerParam = effectivePrecision === 'fp16' ? 2 : effectivePrecision === 'int8' ? 1 : 0.55;
  const baseWeightGb = (totalBaseParams * bytesPerParam) / 1e9;

  // Each attention block with 4 adapted matrices (q, k, v, o): 4 * (2 * hiddenSize * rank)
  const adapterParams =
    method === 'full' ? totalBaseParams : targetLayers * 4 * (2 * hiddenSize * loraRank);
  const trainablePct = (adapterParams / totalBaseParams) * 100;

  const adapterGb = method === 'full' ? 0 : (adapterParams * 2) / 1e9;
  // AdamW states + gradients: ~12 bytes/trainable param in FP32/mixed precision
  const gradientAndOptimizerGb = (adapterParams * (method === 'full' ? 12 : 12)) / 1e9;
  // Simplified activation + KV overhead scaled by batch and seq length
  const kvCacheGb = Math.max(0.8, (baseParamsBillions / 7) * (batchSize * seqLen) / 2048 * 2.2);

  const totalVramGb = baseWeightGb + adapterGb + gradientAndOptimizerGb + kvCacheGb;
  const tokensPerSecRelative =
    effectivePrecision === 'int4' ? 1.85 : effectivePrecision === 'int8' ? 1.35 : 1.0;

  return {
    baseParamsBillions,
    trainableParams: Math.round(adapterParams),
    trainablePct: Number(trainablePct.toFixed(4)),
    baseWeightGb: Number(baseWeightGb.toFixed(2)),
    adapterGb: Number(adapterGb.toFixed(3)),
    gradientAndOptimizerGb: Number(gradientAndOptimizerGb.toFixed(2)),
    kvCacheGb: Number(kvCacheGb.toFixed(2)),
    totalVramGb: Number(totalVramGb.toFixed(2)),
    fitsConsumer24Gb: totalVramGb <= 24,
    fitsA100_80Gb: totalVramGb <= 80,
    tokensPerSecRelative,
  };
}

// ---------- Phase 5: Agent Eval Gate ----------

export interface EvalGateMetrics {
  faithfulness: number;
  answerRelevance: number;
  p95LatencyMs: number;
  toolErrorRatePct: number;
  minFaithfulness: number;
  minRelevance: number;
  maxLatencyMs: number;
  maxToolErrorPct: number;
}

export interface EvalGateResult {
  passed: boolean;
  failures: string[];
  score: number;
}

export function evaluateProductionGate(m: EvalGateMetrics): EvalGateResult {
  const failures: string[] = [];
  if (m.faithfulness < m.minFaithfulness) {
    failures.push(`Faithfulness ${m.faithfulness.toFixed(2)} below ${m.minFaithfulness.toFixed(2)} threshold.`);
  }
  if (m.answerRelevance < m.minRelevance) {
    failures.push(`Answer relevance ${m.answerRelevance.toFixed(2)} below ${m.minRelevance.toFixed(2)} threshold.`);
  }
  if (m.p95LatencyMs > m.maxLatencyMs) {
    failures.push(`P95 latency ${m.p95LatencyMs}ms exceeds ${m.maxLatencyMs}ms SLO.`);
  }
  if (m.toolErrorRatePct > m.maxToolErrorPct) {
    failures.push(`Tool error rate ${m.toolErrorRatePct.toFixed(1)}% exceeds ${m.maxToolErrorPct.toFixed(1)}% budget.`);
  }
  const score = Math.round(
    (Math.min(1, m.faithfulness) * 40 +
      Math.min(1, m.answerRelevance) * 30 +
      Math.max(0, 1 - m.p95LatencyMs / Math.max(1, m.maxLatencyMs * 1.5)) * 15 +
      Math.max(0, 1 - m.toolErrorRatePct / Math.max(1, m.maxToolErrorPct * 2)) * 15)
  );
  return { passed: failures.length === 0, failures, score };
}

// ---------- Term Weights Lab: Real TF-IDF, BM25 & Hybrid Ranking ----------

export interface TermWeightDoc {
  id: string;
  title: string;
  text: string;
  /** Pre-computed illustrative dense semantic vector [math/tensors, retrieval/search, training/opt, agents/ops] */
  embedding: [number, number, number, number];
}

const STOPWORDS = new Set(['the', 'is', 'in', 'a', 'an', 'of', 'to', 'and', 'for', 'with', 'on', 'by', 'or', 'as', 'it']);

export function tokenizeForSearch(text: string): string[] {
  const tokens: string[] = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return tokens.filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export interface TermRankingRow {
  docId: string;
  title: string;
  tfIdfScore: number;
  bm25Score: number;
  cosineScore: number;
  hybridScore: number;
  matchedTerms: string[];
  termBreakdown: { term: string; tf: number; idf: number; bm25: number }[];
}

export function computeHybridSearchRankings(params: {
  docs: readonly TermWeightDoc[];
  query: string;
  k1: number;
  b: number;
  denseAlpha: number;
  queryEmbedding: [number, number, number, number];
}): TermRankingRow[] {
  const { docs, query, k1, b, denseAlpha, queryEmbedding } = params;
  const queryTerms = Array.from(new Set(tokenizeForSearch(query)));
  const N = docs.length;
  if (N === 0) return [];

  const docTokens = docs.map((d) => tokenizeForSearch(`${d.title} ${d.text}`));
  const avgDl = docTokens.reduce((sum, toks) => sum + toks.length, 0) / Math.max(1, N);

  const dfMap = new Map<string, number>();
  for (const term of queryTerms) {
    let df = 0;
    for (const toks of docTokens) {
      if (toks.includes(term)) df += 1;
    }
    dfMap.set(term, df);
  }

  const rawRows = docs.map((doc, idx) => {
    const toks = docTokens[idx];
    const dl = toks.length;
    const tfCounts = new Map<string, number>();
    for (const tok of toks) {
      tfCounts.set(tok, (tfCounts.get(tok) ?? 0) + 1);
    }

    let tfIdfScore = 0;
    let bm25Score = 0;
    const matchedTerms: string[] = [];
    const termBreakdown: { term: string; tf: number; idf: number; bm25: number }[] = [];

    for (const term of queryTerms) {
      const tf = tfCounts.get(term) ?? 0;
      const df = dfMap.get(term) ?? 0;
      if (tf > 0) matchedTerms.push(term);
      // Classic smoothed TF-IDF
      const tfidfIdf = Math.log((N + 1) / (df + 1)) + 1;
      tfIdfScore += (tf / Math.max(1, dl)) * tfidfIdf;

      // Okapi BM25 IDF + length normalization & term saturation
      const bm25Idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      const denom = tf + k1 * (1 - b + b * (dl / Math.max(1, avgDl)));
      const termBm25 = tf > 0 ? bm25Idf * ((tf * (k1 + 1)) / Math.max(1e-6, denom)) : 0;
      bm25Score += termBm25;

      termBreakdown.push({
        term,
        tf,
        idf: Number(bm25Idf.toFixed(3)),
        bm25: Number(termBm25.toFixed(3)),
      });
    }

    const cosineScore = Math.max(0, cosineSimilarity(queryEmbedding, doc.embedding));
    return {
      docId: doc.id,
      title: doc.title,
      tfIdfScore,
      bm25Score,
      cosineScore,
      matchedTerms,
      termBreakdown,
    };
  });

  const maxBm25 = Math.max(1e-6, ...rawRows.map((r) => r.bm25Score));
  const clampedAlpha = Math.max(0, Math.min(1, denseAlpha));

  return rawRows
    .map((r) => {
      const normBm25 = r.bm25Score / maxBm25;
      const hybridScore = (1 - clampedAlpha) * normBm25 + clampedAlpha * r.cosineScore;
      return {
        ...r,
        tfIdfScore: Number(r.tfIdfScore.toFixed(4)),
        bm25Score: Number(r.bm25Score.toFixed(4)),
        cosineScore: Number(r.cosineScore.toFixed(4)),
        hybridScore: Number(hybridScore.toFixed(4)),
      };
    })
    .sort((a, bRow) => bRow.hybridScore - a.hybridScore);
}

// ---------- Hybrid RAG: Reciprocal Rank Fusion (RRF) & Cross-Encoder Rerank ----------

export interface RrfEntry {
  docId: string;
  bm25Rank: number | null;
  vectorRank: number | null;
  bm25Contribution: number;
  vectorContribution: number;
  rrfScore: number;
  rerankScore: number;
  finalScore: number;
}

/**
 * Computes weighted Reciprocal Rank Fusion (RRF) across sparse BM25 and dense vector rankings.
 * When alpha = 0.5, both lists receive equal weight matching the classic 1/(k+r_bm25) + 1/(k+r_vec) form.
 */
export function computeReciprocalRankFusion(params: {
  bm25Ids: readonly string[];
  vectorIds: readonly string[];
  k?: number;
  /** 0.0 = BM25 keyword only, 0.5 = balanced RRF, 1.0 = dense vector only */
  vectorAlpha?: number;
  rerankBoosts?: Readonly<Record<string, number>>;
  useReranker?: boolean;
}): RrfEntry[] {
  const {
    bm25Ids,
    vectorIds,
    k = 60,
    vectorAlpha = 0.5,
    rerankBoosts = {},
    useReranker = false,
  } = params;

  const safeK = Math.max(1, k);
  const clampedAlpha = Math.max(0, Math.min(1, vectorAlpha));
  const bm25Weight = (1 - clampedAlpha) * 2;
  const vectorWeight = clampedAlpha * 2;

  const bm25RankMap = new Map<string, number>();
  bm25Ids.forEach((id, i) => bm25RankMap.set(id, i + 1));

  const vectorRankMap = new Map<string, number>();
  vectorIds.forEach((id, i) => vectorRankMap.set(id, i + 1));

  const allIds = Array.from(new Set([...bm25Ids, ...vectorIds]));

  return allIds
    .map((docId) => {
      const bm25Rank = bm25RankMap.get(docId) ?? null;
      const vectorRank = vectorRankMap.get(docId) ?? null;
      const bm25Contribution = bm25Rank !== null ? bm25Weight / (safeK + bm25Rank) : 0;
      const vectorContribution = vectorRank !== null ? vectorWeight / (safeK + vectorRank) : 0;
      const rrfScore = bm25Contribution + vectorContribution;
      const rerankScore = rerankBoosts[docId] ?? 0.5;
      const finalScore = useReranker ? rrfScore * 0.45 + rerankScore * 0.035 : rrfScore;

      return {
        docId,
        bm25Rank,
        vectorRank,
        bm25Contribution: Number(bm25Contribution.toFixed(5)),
        vectorContribution: Number(vectorContribution.toFixed(5)),
        rrfScore: Number(rrfScore.toFixed(5)),
        rerankScore: Number(rerankScore.toFixed(3)),
        finalScore: Number(finalScore.toFixed(5)),
      };
    })
    .sort((a, b) => b.finalScore - a.finalScore);
}

// ---------- Coding Agent Token Spend: Naive vs Vector RAG vs Graph (Spanner Graph) ----------

export interface AgentContextCostResult {
  strategy: 'naive' | 'vector' | 'graph';
  label: string;
  inputTokens: number;
  costPerTaskUsd: number;
  monthlyCostUsd: number;
  dependencyRecallPct: number;
  latencyMs: number;
  savingsVsNaivePct: number;
}

export function estimateCodingAgentContextCost(params: {
  repoFiles: number;
  avgTokensPerFile: number;
  monthlyTasks: number;
  dependencyHops: number;
}): AgentContextCostResult[] {
  const { repoFiles, avgTokensPerFile, monthlyTasks, dependencyHops } = params;
  const pricePerMillionInput = 3.0; // illustrative frontier coding model rate

  const naiveTokens = Math.min(200_000, repoFiles * avgTokensPerFile);
  const vectorTokens = Math.min(naiveTokens, Math.round(12 * avgTokensPerFile + 1200));
  // Graph traversal follows exact call/import edges to fetch only relevant subgraph
  const graphFiles = Math.max(3, Math.min(18, 2 + dependencyHops * 2));
  const graphTokens = Math.min(naiveTokens, Math.round(graphFiles * avgTokensPerFile * 0.65 + 650));

  const toRow = (
    strategy: 'naive' | 'vector' | 'graph',
    label: string,
    tokens: number,
    recall: number,
    latencyMs: number
  ): AgentContextCostResult => {
    const costPerTaskUsd = (tokens / 1_000_000) * pricePerMillionInput;
    const monthlyCostUsd = costPerTaskUsd * monthlyTasks;
    const savingsVsNaivePct =
      naiveTokens > 0 ? Math.max(0, Math.round(((naiveTokens - tokens) / naiveTokens) * 100)) : 0;
    return {
      strategy,
      label,
      inputTokens: tokens,
      costPerTaskUsd: Number(costPerTaskUsd.toFixed(4)),
      monthlyCostUsd: Number(monthlyCostUsd.toFixed(2)),
      dependencyRecallPct: recall,
      latencyMs,
      savingsVsNaivePct,
    };
  };

  return [
    toRow('naive', 'Full-context dump', naiveTokens, 72, 4200 + Math.round(naiveTokens / 40)),
    toRow(
      'vector',
      'Vector-only RAG',
      vectorTokens,
      Math.max(58, 90 - (dependencyHops - 1) * 11),
      1650 + Math.round(vectorTokens / 55)
    ),
    toRow(
      'graph',
      'Graph-backed (Spanner Graph)',
      graphTokens,
      Math.min(97, 89 + dependencyHops * 2),
      980 + dependencyHops * 95
    ),
  ];
}

