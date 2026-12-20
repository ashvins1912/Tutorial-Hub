import { useMemo, useState } from 'react';
import {
  computeHybridSearchRankings,
  type TermWeightDoc,
} from './aiPlaygroundEngine';

const CORPUS: TermWeightDoc[] = [
  {
    id: 'doc-bm25',
    title: 'BM25 & Length Normalization',
    text: 'BM25 upgrades TF-IDF with term frequency saturation and document length normalization for exact keyword matching in hybrid RAG pipelines.',
    embedding: [0.15, 0.96, 0.12, 0.18],
  },
  {
    id: 'doc-stuff',
    title: 'Long Verbose Keyword Page',
    text: 'rag rag rag rag rag rag rag overview note. This very long rambling memo mentions rag repeatedly alongside unrelated catering schedules, travel receipts, parking passes, printer toner requests, office furniture orders, holiday calendars, and team potluck signups without explaining BM25 or hybrid length normalization.',
    embedding: [0.05, 0.35, 0.05, 0.08],
  },
  {
    id: 'doc-tensors',
    title: 'Model Weight Matrices & Attention',
    text: 'Open-weight LLMs store billions of learned FP16 tensor parameters updated by backpropagation. Attention weights dynamically score every token against every other token.',
    embedding: [0.95, 0.18, 0.72, 0.14],
  },
  {
    id: 'doc-w2v',
    title: 'Static Embeddings (Word2Vec / GloVe)',
    text: 'Word2Vec and GloVe train compact neural weights to map each vocabulary word to a fixed semantic vector without heavy GPU serving overhead.',
    embedding: [0.68, 0.64, 0.35, 0.12],
  },
  {
    id: 'doc-agents',
    title: 'MCP Tool Calling & Eval Loops',
    text: 'Autonomous agents execute bounded ReAct loops with MCP tool permissions, Redis session state, and automated faithfulness eval gates.',
    embedding: [0.22, 0.25, 0.18, 0.96],
  },
];

const QUERY_PRESETS = [
  { label: 'BM25 hybrid RAG', query: 'BM25 hybrid RAG length', vec: [0.15, 0.95, 0.1, 0.15] as [number, number, number, number] },
  { label: 'Semantic neural weights', query: 'learned tensor parameters backpropagation', vec: [0.96, 0.22, 0.65, 0.15] as [number, number, number, number] },
  { label: 'Agent MCP tools', query: 'bounded tool calling memory', vec: [0.18, 0.24, 0.2, 0.95] as [number, number, number, number] },
];

export function WeightsComparisonSim() {
  const [query, setQuery] = useState(QUERY_PRESETS[0].query);
  const [queryVec, setQueryVec] = useState<[number, number, number, number]>(QUERY_PRESETS[0].vec);
  const [k1, setK1] = useState(1.5);
  const [b, setB] = useState(0.75);
  const [denseAlpha, setDenseAlpha] = useState(0.45);

  const rankings = useMemo(
    () =>
      computeHybridSearchRankings({
        docs: CORPUS,
        query,
        k1,
        b,
        denseAlpha,
        queryEmbedding: queryVec,
      }),
    [query, k1, b, denseAlpha, queryVec]
  );

  return (
    <div className="space-y-4">
      {/* Side-by-side conceptual contrast */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            1. Deep Learning Model Weights
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Billions of learned decimal parameters inside Transformer tensors (Q, K, V, MLP). Adjusted via backpropagation; released publicly in open-weight checkpoints so you can quantize or fine-tune locally.
          </p>
          <div className="mt-3 grid grid-cols-6 gap-1 font-mono text-[10px]">
            {[0.82, -0.14, 0.45, 0.09, -0.61, 0.33, -0.28, 0.91, 0.12, -0.44, 0.56, -0.07].map((w, i) => (
              <div
                key={i}
                className="rounded py-1.5 text-center tabular-nums font-semibold"
                style={{
                  backgroundColor:
                    w >= 0 ? `rgba(2,132,199,${0.12 + w * 0.65})` : `rgba(225,29,72,${0.12 + Math.abs(w) * 0.6})`,
                }}
              >
                {w.toFixed(2)}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            2. Classic NLP Term Weights (TF-IDF / BM25)
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Deterministic importance scores from corpus statistics. Zero GPU required—still essential inside production Hybrid RAG for exact error codes, identifiers, and rare domain keywords.
          </p>
          <div className="mt-3 space-y-1.5 text-xs">
            {[
              { term: 'BM25', score: 0.94, note: 'Rare keyword · high IDF' },
              { term: 'pgvector', score: 0.86, note: 'Technical term · high precision' },
              { term: 'the / and', score: 0.04, note: 'Filler stopword · near zero' },
            ].map((item) => (
              <div key={item.term} className="flex items-center gap-2">
                <span className="w-20 font-mono font-semibold">{item.term}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: `${item.score * 100}%` }} />
                </div>
                <span className="text-[11px] text-slate-500 hidden sm:inline">{item.note}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live TF-IDF vs BM25 vs Dense Hybrid Ranking Simulator */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-xs font-semibold">Live Hybrid Search Lab (TF-IDF · BM25 · Cosine)</div>
          <div className="flex flex-wrap gap-1.5">
            {QUERY_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setQuery(p.query);
                  setQueryVec(p.vec);
                }}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          aria-label="Search query for BM25 and TF-IDF ranking"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
        />

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="text-xs">
            <span className="flex justify-between font-semibold">
              <span>BM25 saturation (k1)</span>
              <span className="font-mono tabular-nums">{k1.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0.2}
              max={3.0}
              step={0.1}
              value={k1}
              onChange={(e) => setK1(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </label>
          <label className="text-xs">
            <span className="flex justify-between font-semibold">
              <span>Length normalization (b)</span>
              <span className="font-mono tabular-nums">{b.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </label>
          <label className="text-xs">
            <span className="flex justify-between font-semibold">
              <span>Hybrid dense alpha (α)</span>
              <span className="font-mono tabular-nums">{denseAlpha.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={denseAlpha}
              onChange={(e) => setDenseAlpha(Number(e.target.value))}
              className="mt-1 w-full accent-sky-600"
            />
          </label>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2 font-semibold">#</th>
                <th className="px-3 py-2 font-semibold">Document</th>
                <th className="px-3 py-2 font-semibold">TF-IDF</th>
                <th className="px-3 py-2 font-semibold">BM25</th>
                <th className="px-3 py-2 font-semibold">Cosine</th>
                <th className="px-3 py-2 font-semibold">Hybrid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rankings.map((row, idx) => (
                <tr key={row.docId}>
                  <td className="px-3 py-2.5 font-mono font-bold tabular-nums">{idx + 1}</td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{row.title}</div>
                    <div className="text-[11px] text-slate-500">
                      matched: {row.matchedTerms.length ? row.matchedTerms.join(', ') : 'semantic only'}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums">{row.tfIdfScore.toFixed(3)}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                    {row.bm25Score.toFixed(3)}
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {row.cosineScore.toFixed(3)}
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums font-bold">
                    {row.hybridScore.toFixed(3)}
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
