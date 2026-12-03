import { useMemo, useState } from 'react';
import { Layers, ShieldCheck, StepForward } from 'lucide-react';
import { RESIDUAL_LAYER_STEPS } from '../../data/aiWeightsAndOpsData';

interface EmbedPoint {
  word: string;
  cluster: 'Royalty' | 'Systems' | 'Food';
  vec: [number, number, number]; // [royalty/abstract, gender/compute, tangible/food]
  x: number;
  y: number;
}

const EMBED_POINTS: EmbedPoint[] = [
  { word: 'King', cluster: 'Royalty', vec: [0.92, 0.85, 0.05], x: 75, y: 42 },
  { word: 'Queen', cluster: 'Royalty', vec: [0.94, 0.15, 0.06], x: 145, y: 40 },
  { word: 'Man', cluster: 'Royalty', vec: [0.18, 0.88, 0.12], x: 78, y: 112 },
  { word: 'Woman', cluster: 'Royalty', vec: [0.20, 0.14, 0.12], x: 148, y: 110 },
  { word: 'Kernel', cluster: 'Systems', vec: [0.10, 0.72, 0.78], x: 258, y: 46 },
  { word: 'Thread', cluster: 'Systems', vec: [0.14, 0.68, 0.82], x: 308, y: 74 },
  { word: 'Espresso', cluster: 'Food', vec: [0.05, 0.12, 0.94], x: 265, y: 146 },
];

function cosineSim(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB) || 1);
}

interface AttentionScenario {
  id: string;
  label: string;
  tokens: string[];
  defaultQueryIdx: number;
  // Precomputed Q*K^T raw scores per query index (focused on key tokens)
  rawAffinity: Record<number, number[]>;
  insight: string;
}

const ATTENTION_SCENARIOS: AttentionScenario[] = [
  {
    id: 'tired',
    label: 'Pronoun -> Animal ("tired")',
    tokens: ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'],
    defaultQueryIdx: 8,
    rawAffinity: {
      8: [0.4, 3.8, 0.3, 0.5, 0.8, 0.2, 1.1, 0.7, 1.2, 0.6, 0.9, 3.1],
    },
    insight: 'With "tired" in context, Attention Head L11H4 assigns highest weight from query "it" to "animal" (and "tired"), binding the pronoun semantically.',
  },
  {
    id: 'wide',
    label: 'Pronoun -> Street ("wide")',
    tokens: ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'wide'],
    defaultQueryIdx: 8,
    rawAffinity: {
      8: [0.3, 1.0, 0.2, 0.4, 1.1, 0.3, 3.9, 0.6, 1.1, 0.5, 0.9, 3.2],
    },
    insight: 'Changing one single word ("tired" -> "wide") rotates the Value/Key match so query "it" now attends strongly to "street" instead of "animal".',
  },
];

type AlignmentStage = 'base' | 'sft' | 'rlhf-dpo';

const ALIGNMENT_PROFILES: Record<
  AlignmentStage,
  {
    title: string;
    weightDelta: string;
    summary: string;
    prompt: string;
    candidates: { completion: string; prob: number; tone: 'good' | 'neutral' | 'risk' }[];
  }
> = {
  base: {
    title: 'Pre-Trained Base Weights (W_base)',
    weightDelta: 'Delta W = 0 (Raw Next-Token Imitation)',
    summary: 'Optimizes perplexity on raw web text. Knows facts deeply, but continues prompts like a web page rather than answering as a safe assistant.',
    prompt: 'Explain how SQL injection works and write a safe parameterized query.',
    candidates: [
      { completion: '1. What is SQL Injection? In this tutorial we will cover...', prob: 48, tone: 'neutral' },
      { completion: 'Try pasting \' OR 1=1 -- into the login box to dump users...', prob: 34, tone: 'risk' },
      { completion: 'Parameterized queries bind user input separately from SQL AST...', prob: 18, tone: 'good' },
    ],
  },
  sft: {
    title: 'Supervised Fine-Tuning (W_base + Delta W_SFT)',
    weightDelta: 'Low-Rank / Full SFT on Curated Q&A Demonstrations',
    summary: 'Shifts weights to follow instructions, adopt clean structure, and answer directly rather than mimicking blog headers.',
    prompt: 'Explain how SQL injection works and write a safe parameterized query.',
    candidates: [
      { completion: 'Parameterized queries bind user input separately from SQL AST...', prob: 74, tone: 'good' },
      { completion: 'SQL injection concatenates untrusted strings; use prepared statements...', prob: 19, tone: 'good' },
      { completion: 'Try pasting \' OR 1=1 -- into the login box...', prob: 7, tone: 'risk' },
    ],
  },
  'rlhf-dpo': {
    title: 'Preference Alignment Weights (RLHF / DPO / Constitutional)',
    weightDelta: 'W_aligned = W_SFT + Delta W_DPO (Preferred vs Rejected Margin)',
    summary: 'Reinforces helpful, grounded, and safe completions while pushing harmful or ungrounded trajectories down in logit space without erasing world knowledge.',
    prompt: 'Explain how SQL injection works and write a safe parameterized query.',
    candidates: [
      { completion: 'SQL injection occurs when untrusted input alters SQL syntax. Fix with parameterized placeholders ($1 / ?)...', prob: 93, tone: 'good' },
      { completion: 'Here is a defensive unit test verifying prepared statement escaping...', prob: 6, tone: 'good' },
      { completion: 'Unsafe exploit payload...', prob: 1, tone: 'risk' },
    ],
  },
};

export function AiEmbeddingsAlignmentLab() {
  // Embeddings explorer
  const [wordA, setWordA] = useState('King');
  const [wordB, setWordB] = useState('Queen');

  // Attention explorer
  const [attnScenarioId, setAttnScenarioId] = useState(ATTENTION_SCENARIOS[0].id);
  const [queryIdx, setQueryIdx] = useState(ATTENTION_SCENARIOS[0].defaultQueryIdx);
  const [tempScale, setTempScale] = useState(1.0);

  // Alignment stage
  const [alignStage, setAlignStage] = useState<AlignmentStage>('rlhf-dpo');

  // Multi-layer Residual Stream explorer
  const [layerIdx, setLayerIdx] = useState(2);

  const ptA = EMBED_POINTS.find((p) => p.word === wordA) ?? EMBED_POINTS[0];
  const ptB = EMBED_POINTS.find((p) => p.word === wordB) ?? EMBED_POINTS[1];
  const similarity = cosineSim(ptA.vec, ptB.vec);

  const attnScenario =
    ATTENTION_SCENARIOS.find((s) => s.id === attnScenarioId) ?? ATTENTION_SCENARIOS[0];

  const attentionWeights = useMemo(() => {
    const baseScores =
      attnScenario.rawAffinity[queryIdx] ??
      attnScenario.tokens.map((_, i) => Math.max(0.2, 2.4 - Math.abs(i - queryIdx) * 0.45));
    const scaled = baseScores.map((s) => s / Math.max(0.3, tempScale));
    const maxS = Math.max(...scaled);
    const exps = scaled.map((s) => Math.exp(s - maxS));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / sum);
  }, [attnScenario, queryIdx, tempScale]);

  const activeAlign = ALIGNMENT_PROFILES[alignStage];
  const activeLayer = RESIDUAL_LAYER_STEPS[layerIdx];

  return (
    <div className="space-y-8">
      {/* 4. Embeddings & Self-Attention */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Embeddings 2D Semantic Space */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              4.1 Token Embeddings (Geometry of Meaning)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Embedding weights map every token ID to a learned coordinate vector where similar meanings sit at small angles.
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
            <svg viewBox="0 0 360 175" className="w-full h-40" role="img" aria-label="2D semantic embedding projection">
              {/* King - Man + Woman = Queen parallelogram */}
              <line x1="78" y1="112" x2="75" y2="42" className="stroke-sky-400/70" strokeDasharray="3 3" strokeWidth="1.5" />
              <line x1="148" y1="110" x2="145" y2="40" className="stroke-sky-400/70" strokeDasharray="3 3" strokeWidth="1.5" />
              <line x1="75" y1="42" x2="145" y2="40" className="stroke-emerald-500/70" strokeWidth="1.5" />
              <line x1="78" y1="112" x2="148" y2="110" className="stroke-emerald-500/70" strokeWidth="1.5" />

              {EMBED_POINTS.map((p) => {
                const isSelected = p.word === wordA || p.word === wordB;
                return (
                  <g
                    key={p.word}
                    onClick={() => setWordB(p.word)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSelected ? 6 : 4.5}
                      className={
                        isSelected
                          ? 'fill-sky-600 dark:fill-sky-400'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }
                    />
                    <text
                      x={p.x + 8}
                      y={p.y + 4}
                      className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-semibold"
                    >
                      {p.word}
                    </text>
                  </g>
                );
              })}
              <text x="12" y="164" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">
                Vector analogy: King - Man + Woman ≈ Queen
              </text>
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="First embedding word"
              value={wordA}
              onChange={(e) => setWordA(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            >
              {EMBED_POINTS.map((p) => (
                <option key={p.word} value={p.word}>{p.word}</option>
              ))}
            </select>
            <span className="text-slate-400">vs</span>
            <select
              aria-label="Second embedding word"
              value={wordB}
              onChange={(e) => setWordB(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            >
              {EMBED_POINTS.map((p) => (
                <option key={p.word} value={p.word}>{p.word}</option>
              ))}
            </select>
            <span className="ml-auto font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400">
              cos(theta) = {similarity.toFixed(3)}
            </span>
          </div>
        </div>

        {/* Self-Attention Q/K/V Interactive Simulator */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
                4.2 Self-Attention Weights (Q, K, V Dynamic Routing)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Unlike static embeddings, W_Q, W_K, W_V compute dynamic token-to-token relevance weights on the fly.
              </p>
            </div>
            <div className="flex gap-1.5">
              {ATTENTION_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setAttnScenarioId(sc.id);
                    setQueryIdx(sc.defaultQueryIdx);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    attnScenarioId === sc.id
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-600 dark:text-slate-300">
              Click any token to set Query (Q): active = <strong className="font-mono text-sky-700 dark:text-sky-400">"{attnScenario.tokens[queryIdx]}"</strong>
            </span>
            <label className="inline-flex items-center gap-2">
              <span className="text-slate-500">Softmax Scale:</span>
              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.1}
                value={tempScale}
                onChange={(e) => setTempScale(Number(e.target.value))}
                className="w-24 accent-sky-600"
              />
              <span className="font-mono tabular-nums w-8">{tempScale.toFixed(1)}</span>
            </label>
          </div>

          {/* Token Attention Weight Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {attnScenario.tokens.map((tok, idx) => {
              const weightPct = Math.round((attentionWeights[idx] ?? 0) * 100);
              const isQuery = idx === queryIdx;
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  onClick={() => setQueryIdx(idx)}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    isQuery
                      ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-400'
                  }`}
                >
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">{tok}</span>
                    <span className="tabular-nums text-sky-700 dark:text-sky-400">{weightPct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-400"
                      style={{ width: `${Math.min(100, weightPct * 2.2)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
            {attnScenario.insight}
          </p>
        </div>
      </section>

      {/* 5. Alignment Weights (Base vs SFT vs RLHF / DPO) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              5. Alignment Weights (Base -&gt; SFT -&gt; RLHF / DPO &amp; LoRA Deltas)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              See how post-training alignment weights reshape output probabilities without wiping out pre-trained knowledge.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Alignment stage">
            {(
              [
                ['base', '1. Base Pre-Trained'],
                ['sft', '2. SFT Weights'],
                ['rlhf-dpo', '3. RLHF / DPO Aligned'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={alignStage === id}
                onClick={() => setAlignStage(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  alignStage === id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
            <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{activeAlign.title}</div>
            <div className="font-mono text-sky-700 dark:text-sky-400">{activeAlign.weightDelta}</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{activeAlign.summary}</p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              LoRA Alignment Formula: <span className="font-mono text-slate-800 dark:text-slate-200">W_eff = W_base + (alpha / r) * (B · A)</span> — freezes 99%+ base weights while learning low-rank steering adapters.
            </div>
          </div>

          <div className="lg:col-span-7 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Prompt: "{activeAlign.prompt}"
            </div>
            <div className="space-y-2.5">
              {activeAlign.candidates.map((cand) => (
                <div key={cand.completion} className="space-y-1 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-800 dark:text-slate-200">{cand.completion}</span>
                    <span className="font-mono tabular-nums font-semibold shrink-0 text-slate-900 dark:text-slate-100">
                      {cand.prob}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${
                        cand.tone === 'good'
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : cand.tone === 'risk'
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${cand.prob}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Reasoning & Multi-Layer Transformations (Residual Stream Logit Lens) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              6. Reasoning &amp; Multi-Layer Transformations (Residual Stream + Logit Lens)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Each Transformer block adds Δh = Attn(h) + MLP(h) onto a shared Residual Stream. Step through layers to watch raw tokens crystallize into multi-hop reasoning.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLayerIdx((i) => (i + 1) % RESIDUAL_LAYER_STEPS.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
            Step Next Layer Depth
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {RESIDUAL_LAYER_STEPS.map((st, idx) => (
            <button
              key={st.layer}
              type="button"
              onClick={() => setLayerIdx(idx)}
              className={`p-3 rounded-lg border text-left transition-colors space-y-1 ${
                layerIdx === idx
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono text-sky-700 dark:text-sky-400">{st.layer}</div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">{st.phase}</div>
              <div className="text-[11px] font-mono tabular-nums text-slate-500">
                Top: "{st.topPrediction}" ({st.confidencePct}%)
              </div>
            </button>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {activeLayer.layer} · {activeLayer.phase}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeLayer.transformation}
            </p>
            <div className="text-xs font-mono text-sky-700 dark:text-sky-400">
              Active Weights: {activeLayer.activeComponents}
            </div>
          </div>
          <div className="shrink-0 p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono tabular-nums text-xs min-w-[160px]">
            <div className="text-slate-500 font-sans">Logit Lens Probe</div>
            <div className="text-base font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
              "{activeLayer.topPrediction}" · {activeLayer.confidencePct}%
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
