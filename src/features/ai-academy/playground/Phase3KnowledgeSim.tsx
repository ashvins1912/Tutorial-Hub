import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import {
  simulateKnowledgeArchitecture,
  type KnowledgePattern,
} from './aiPlaygroundEngine';

const PATTERN_META: Record<
  KnowledgePattern,
  { name: string; bestFor: string; sampleQuery: string; sampleProof: string }
> = {
  rag: {
    name: 'RAG (Retrieval-Augmented)',
    bestFor: 'Large, frequently changing docs via pgvector + BM25 hybrid search.',
    sampleQuery: 'Which retry limit applies to webhook event v2.4 after yesterday’s patch?',
    sampleProof: 'pgvector chunk #412 (sim 0.89) + BM25 exact "v2.4" → 5 retries w/ exponential backoff.',
  },
  cag: {
    name: 'CAG (Cache-Augmented)',
    bestFor: 'Compact, stable handbooks pinned in KV cache for ultra-low latency.',
    sampleQuery: 'Summarize section 3.2 escalation SLAs from our frozen 2026 playbook.',
    sampleProof: 'Pinned KV cache hit (0ms retrieval) → P1 ack 15 min, mitigation 60 min.',
  },
  kag: {
    name: 'KAG (Knowledge-Augmented)',
    bestFor: 'Multi-hop entity rules in finance, legal, and medical graphs.',
    sampleQuery: 'Which Tier-1 suppliers are blocked if ParentCo X loses ISO-27001?',
    sampleProof: 'ParentCo X → [OWNS] → SubCo Y → [SUPPLIES] → Chip Z → [REQUIRED_BY] → Plant A.',
  },
};

export function Phase3KnowledgeSim() {
  const [pattern, setPattern] = useState<KnowledgePattern>('rag');
  const [corpusDocs, setCorpusDocs] = useState(5000);
  const [updateFrequency, setUpdateFrequency] = useState<'realtime' | 'daily' | 'static'>('realtime');
  const [hopsRequired, setHopsRequired] = useState(2);
  const [topK, setTopK] = useState(4);
  const [activeStage, setActiveStage] = useState(0);
  const [animating, setAnimating] = useState(true);

  const metrics = useMemo(
    () =>
      simulateKnowledgeArchitecture({
        pattern,
        corpusDocs,
        updateFrequency,
        hopsRequired,
        topK,
        chunkTokens: 400,
      }),
    [pattern, corpusDocs, updateFrequency, hopsRequired, topK]
  );

  const allThree = useMemo(
    () =>
      (['rag', 'cag', 'kag'] as const).map((p) => ({
        id: p,
        name: p.toUpperCase(),
        ...simulateKnowledgeArchitecture({
          pattern: p,
          corpusDocs,
          updateFrequency,
          hopsRequired,
          topK,
          chunkTokens: 400,
        }),
      })),
    [corpusDocs, updateFrequency, hopsRequired, topK]
  );

  useEffect(() => {
    if (!animating) return;
    const id = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % metrics.stages.length);
    }, 1100);
    return () => window.clearInterval(id);
  }, [animating, metrics.stages.length]);

  const meta = PATTERN_META[pattern];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          {(['rag', 'cag', 'kag'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setPattern(id);
                setActiveStage(0);
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                pattern === id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {id.toUpperCase()} Pipeline
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setAnimating((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900"
        >
          {animating ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          {animating ? 'Pause Flow' : 'Animate Flow'}
        </button>
      </div>

      {/* Animated Architecture Stage Flow */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{meta.name}</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">{meta.bestFor}</p>
          </div>
          <span
            className={`font-mono text-xs font-semibold ${
              metrics.fitRating === 'Best fit'
                ? 'text-emerald-700 dark:text-emerald-400'
                : metrics.fitRating === 'Poor fit'
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {metrics.fitRating} for workload
          </span>
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
          {metrics.stages.map((stage, idx) => {
            const active = idx === activeStage;
            const passed = idx < activeStage;
            return (
              <div key={stage} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAnimating(false);
                    setActiveStage(idx);
                  }}
                  className={`flex-1 h-full rounded-lg border p-3 text-left transition ${
                    active
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : passed
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <div className={`font-mono text-[10px] ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                    0{idx + 1}
                  </div>
                  <div className="mt-1 text-xs font-semibold leading-snug">{stage}</div>
                </button>
                {idx < metrics.stages.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-400 md:block" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="text-slate-500">
            Sample query: <span className="text-slate-900 dark:text-slate-100 font-medium">{meta.sampleQuery}</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-sky-700 dark:text-sky-300">
            Trace: {meta.sampleProof}
          </div>
        </div>
      </div>

      {/* Workload Sliders + Head-to-Head Comparison */}
      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <label className="block text-xs">
            <span className="flex justify-between font-semibold">
              <span>Corpus size</span>
              <span className="font-mono tabular-nums">{corpusDocs.toLocaleString()} docs</span>
            </span>
            <input
              type="range"
              min={50}
              max={20000}
              step={50}
              value={corpusDocs}
              onChange={(e) => setCorpusDocs(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </label>

          <label className="block text-xs">
            <span className="flex justify-between font-semibold">
              <span>Reasoning hops required</span>
              <span className="font-mono tabular-nums">{hopsRequired} hop{hopsRequired > 1 ? 's' : ''}</span>
            </span>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={hopsRequired}
              onChange={(e) => setHopsRequired(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </label>

          <label className="block text-xs">
            <span className="flex justify-between font-semibold">
              <span>Top-K passages</span>
              <span className="font-mono tabular-nums">{topK} chunks</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="mt-1.5 w-full accent-sky-600"
            />
          </label>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold">Document update frequency</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['realtime', 'daily', 'static'] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setUpdateFrequency(freq)}
                  className={`rounded-md py-1.5 text-xs font-semibold capitalize transition ${
                    updateFrequency === freq
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {metrics.recommendationNote}
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Pattern</th>
                <th className="px-3.5 py-2.5 font-semibold">Latency</th>
                <th className="px-3.5 py-2.5 font-semibold">Grounding</th>
                <th className="px-3.5 py-2.5 font-semibold">Est. $/query</th>
                <th className="px-3.5 py-2.5 font-semibold">Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {allThree.map((row) => (
                <tr
                  key={row.id}
                  className={row.id === pattern ? 'bg-sky-50/70 dark:bg-sky-950/30' : ''}
                >
                  <td className="px-3.5 py-3 font-semibold">{row.name}</td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">{row.latencyMs} ms</td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">{row.groundingScore}%</td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">${row.tokenCostPerQuery.toFixed(4)}</td>
                  <td className="px-3.5 py-3 font-medium">
                    <span
                      className={
                        row.fitRating === 'Best fit'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : row.fitRating === 'Poor fit'
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-amber-700 dark:text-amber-400'
                      }
                    >
                      {row.fitRating}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
