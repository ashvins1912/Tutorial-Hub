import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyGradientRegime,
  computeHybridSearchRankings,
  computeReciprocalRankFusion,
  computeSelfAttentionMatrix,
  cosineAngleDegrees,
  cosineSimilarity,
  dotProduct,
  estimateCodingAgentContextCost,
  estimateTrainingMemory,
  evaluateProductionGate,
  matMul2x2,
  runGradientDescent,
  simulateKnowledgeArchitecture,
  softmax,
  tokenizeSubwordPreview,
} from './aiPlaygroundEngine';
import { PLAYGROUND_MODULES } from './aiPlaygroundCurriculum';

test('matrix multiplication, dot product, and cosine invariants', () => {
  assert.equal(dotProduct([2, 3], [4, 5]), 23);
  assert.ok(Math.abs(cosineSimilarity([1, 2], [2, 4]) - 1) < 1e-9);
  assert.ok(Math.abs(cosineSimilarity([1, 0], [0, 1])) < 1e-9);
  assert.ok(Math.abs(cosineAngleDegrees([1, 0], [0, 1]) - 90) < 1e-9);

  const prod = matMul2x2(
    [
      [2, 1],
      [0, 3],
    ],
    [
      [4, -1],
      [2, 5],
    ]
  );
  assert.deepEqual(prod, [
    [10, 3],
    [6, 15],
  ]);
});

test('gradient descent converges smoothly at lr=0.18 and diverges at lr=1.08', () => {
  const conv = runGradientDescent(-3.5, 2.0, 0.18, 18);
  assert.ok(conv[conv.length - 1].loss < 0.01);
  assert.equal(classifyGradientRegime(0.18).tone, 'optimal');

  const div = runGradientDescent(-3.5, 2.0, 1.08, 18);
  assert.ok(div[div.length - 1].loss > div[0].loss);
  assert.equal(classifyGradientRegime(1.08).tone, 'diverging');
});

test('self-attention softmax rows sum to 1 and causal mask zeros future weights', () => {
  const probs = softmax([1, 2, 3], 1);
  assert.ok(Math.abs(probs.reduce((a, b) => a + b, 0) - 1) < 1e-9);

  const rows = computeSelfAttentionMatrix({
    queries: [
      [1, 0],
      [0.5, 0.8],
      [0.2, 1],
    ],
    keys: [
      [1, 0],
      [0.4, 0.7],
      [0.1, 1],
    ],
    values: [
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    causalMask: true,
    temperature: 1,
  });

  for (let i = 0; i < rows.length; i += 1) {
    const sum = rows[i].weights.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9);
    for (let j = i + 1; j < rows.length; j += 1) {
      assert.equal(rows[i].weights[j], 0);
    }
  }
  assert.ok(tokenizeSubwordPreview('Transformers tokenize embeddings').length >= 3);
});

test('RAG vs CAG vs KAG fit ratings match workload constraints', () => {
  const cagSmall = simulateKnowledgeArchitecture({
    pattern: 'cag',
    corpusDocs: 80,
    updateFrequency: 'static',
    hopsRequired: 1,
    topK: 3,
    chunkTokens: 400,
  });
  assert.equal(cagSmall.fitRating, 'Best fit');

  const kagMulti = simulateKnowledgeArchitecture({
    pattern: 'kag',
    corpusDocs: 5000,
    updateFrequency: 'daily',
    hopsRequired: 3,
    topK: 4,
    chunkTokens: 400,
  });
  assert.equal(kagMulti.fitRating, 'Best fit');
});

test('QLoRA 7B fits 24GB GPU while full FP16 7B exceeds it', () => {
  const qlora = estimateTrainingMemory({
    baseParamsBillions: 7,
    method: 'qlora',
    precision: 'int4',
    loraRank: 16,
    hiddenSize: 4096,
  });
  const full = estimateTrainingMemory({
    baseParamsBillions: 7,
    method: 'full',
    precision: 'fp16',
    loraRank: 16,
    hiddenSize: 4096,
  });
  assert.equal(qlora.fitsConsumer24Gb, true);
  assert.equal(full.fitsConsumer24Gb, false);
  assert.ok(qlora.trainablePct < 2);
});

test('production eval gate blocks regressions and passes healthy metrics', () => {
  assert.equal(
    evaluateProductionGate({
      faithfulness: 0.94,
      answerRelevance: 0.9,
      p95LatencyMs: 1200,
      toolErrorRatePct: 1.0,
      minFaithfulness: 0.9,
      minRelevance: 0.85,
      maxLatencyMs: 1800,
      maxToolErrorPct: 2.5,
    }).passed,
    true
  );
  const blocked = evaluateProductionGate({
    faithfulness: 0.72,
    answerRelevance: 0.9,
    p95LatencyMs: 2400,
    toolErrorRatePct: 4.0,
    minFaithfulness: 0.9,
    minRelevance: 0.85,
    maxLatencyMs: 1800,
    maxToolErrorPct: 2.5,
  });
  assert.equal(blocked.passed, false);
  assert.equal(blocked.failures.length, 3);
});

test('BM25 length normalization penalizes bloated keyword-stuffed docs', () => {
  const ranked = computeHybridSearchRankings({
    docs: [
      {
        id: 'concise',
        title: 'BM25 RAG',
        text: 'BM25 length normalization for hybrid RAG search.',
        embedding: [0.1, 0.95, 0.1, 0.1],
      },
      {
        id: 'stuffed',
        title: 'Random Memo',
        text: 'rag rag rag rag rag rag rag catering travel receipts toner office furniture schedule potluck memo.',
        embedding: [0.1, 0.3, 0.1, 0.1],
      },
    ],
    query: 'BM25 hybrid RAG',
    k1: 1.5,
    b: 0.75,
    denseAlpha: 0.0,
    queryEmbedding: [0.1, 0.95, 0.1, 0.1],
  });
  assert.equal(ranked[0].docId, 'concise');
});

test('RRF promotes consensus hits across BM25 and vector rankings and respects alpha', () => {
  const fused = computeReciprocalRankFusion({
    bm25Ids: ['only-bm25', 'both', 'third'],
    vectorIds: ['only-vec', 'both', 'fourth'],
    k: 60,
    vectorAlpha: 0.5,
  });
  // 'both' ranks #2 in both lists -> 2/(60+2) > 1/(60+1)
  assert.equal(fused[0].docId, 'both');

  const bm25Only = computeReciprocalRankFusion({
    bm25Ids: ['only-bm25', 'only-vec'],
    vectorIds: ['only-vec', 'only-bm25'],
    k: 60,
    vectorAlpha: 0.0,
  });
  assert.equal(bm25Only[0].docId, 'only-bm25');
});

test('Spanner Graph context pruning reduces token spend vs full repo dump', () => {
  const costs = estimateCodingAgentContextCost({
    repoFiles: 140,
    avgTokensPerFile: 950,
    monthlyTasks: 1000,
    dependencyHops: 2,
  });
  const naive = costs.find((c) => c.strategy === 'naive')!;
  const graph = costs.find((c) => c.strategy === 'graph')!;
  assert.ok(graph.inputTokens < naive.inputTokens);
  assert.ok(graph.savingsVsNaivePct >= 85);
  assert.ok(graph.dependencyRecallPct > naive.dependencyRecallPct);
});

test('all 7 AI playground modules are defined with unique IDs and valid quiz indexes', () => {
  assert.equal(PLAYGROUND_MODULES.length, 7);
  const ids = new Set(PLAYGROUND_MODULES.map((m) => m.id));
  assert.equal(ids.size, 7);
  for (const mod of PLAYGROUND_MODULES) {
    assert.ok(mod.buildSteps.length >= 4);
    assert.ok(mod.pythonCode.length > 100);
    assert.ok(mod.quiz.correctIndex >= 0 && mod.quiz.correctIndex < mod.quiz.options.length);
  }
});
