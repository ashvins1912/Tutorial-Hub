import { useMemo, useState } from 'react';
import { Check, Copy, Database, GitBranch, Layers, Terminal } from 'lucide-react';
import {
  computeReciprocalRankFusion,
  estimateCodingAgentContextCost,
} from './aiPlaygroundEngine';

interface HybridScenario {
  id: string;
  label: string;
  query: string;
  whySingleFails: string;
  bm25Order: string[];
  vectorOrder: string[];
  rerankBoosts: Record<string, number>;
  docs: Record<string, { title: string; tag: string; snippet: string }>;
}

const SCENARIOS: HybridScenario[] = [
  {
    id: 'err-code',
    label: 'Exact error code (ERR_504)',
    query: 'Fix ERR_504 timeout on checkout upstream',
    whySingleFails:
      'Vector embeddings blur rare uppercase codes like ERR_504. BM25 nails the exact code immediately while RRF promotes the doc both signals agree on.',
    bm25Order: ['doc-err504', 'doc-nginx', 'doc-circuit', 'doc-retry', 'doc-cache'],
    vectorOrder: ['doc-retry', 'doc-nginx', 'doc-circuit', 'doc-cache', 'doc-err504'],
    rerankBoosts: {
      'doc-err504': 0.96,
      'doc-nginx': 0.89,
      'doc-retry': 0.72,
      'doc-circuit': 0.68,
      'doc-cache': 0.31,
    },
    docs: {
      'doc-err504': { title: 'Runbook: ERR_504 Gateway Timeout', tag: 'Exact ID', snippet: 'Checkout upstream exceeded 10s read timeout; check connection pool exhaustion.' },
      'doc-nginx': { title: 'Ingress Proxy Timeout Tuning', tag: 'Both match', snippet: 'Configure proxy_read_timeout and keepalive upstream connections cleanly.' },
      'doc-retry': { title: 'Exponential Backoff & Jitter Guide', tag: 'Semantic', snippet: 'Prevent retry storms when downstream payment APIs experience latency spikes.' },
      'doc-circuit': { title: 'Circuit Breaker Thresholds', tag: 'Semantic', snippet: 'Trip breaker after 50% failure rate across 20 rolling checkout calls.' },
      'doc-cache': { title: 'Redis Catalog Cache TTL', tag: 'Distractor', snippet: 'Static product catalog reads cached for 15 minutes at the edge.' },
    },
  },
  {
    id: 'synonym',
    label: 'Paraphrase ("car battery dead")',
    query: 'car battery dead won’t crank',
    whySingleFails:
      'BM25 returns almost zero matches because the service manual uses "vehicle power failure" and "12V starter fault". Dense vectors rescue recall cleanly.',
    bm25Order: ['doc-warranty', 'doc-tires', 'doc-manual', 'doc-starter', 'doc-sku'],
    vectorOrder: ['doc-manual', 'doc-starter', 'doc-sku', 'doc-warranty', 'doc-tires'],
    rerankBoosts: {
      'doc-manual': 0.95,
      'doc-starter': 0.91,
      'doc-sku': 0.77,
      'doc-warranty': 0.38,
      'doc-tires': 0.14,
    },
    docs: {
      'doc-manual': { title: 'Vehicle Power Failure Diagnostics', tag: 'Semantic', snippet: 'Measure resting 12V terminal voltage; below 12.1V indicates deep discharge.' },
      'doc-starter': { title: 'Starter Solenoid & Alternator Check', tag: 'Semantic', snippet: 'Load-test cranking amps before replacing alternator assembly.' },
      'doc-sku': { title: 'SKU-9918 AGM Replacement Pack', tag: 'Hybrid bridge', snippet: 'Cold-cranking 760 CCA battery pack compatible with 2022–2026 sedans.' },
      'doc-warranty': { title: 'General Car Warranty FAQ', tag: 'Weak keyword', snippet: 'Mentions "car" frequently across bumper-to-bumper claim rules.' },
      'doc-tires': { title: 'Car Winter Tire Pressure Sheet', tag: 'Distractor', snippet: 'Mentions "car" repeatedly; zero electrical relevance.' },
    },
  },
  {
    id: 'mixed',
    label: 'Mixed SKU + Intent',
    query: 'SKU-9918 lithium starter power failure',
    whySingleFails:
      'A real production query mixes an exact identifier (SKU-9918) with natural language ("power failure"). Hybrid RRF puts SKU-9918 at #1 reliably.',
    bm25Order: ['doc-sku', 'doc-err504', 'doc-warranty', 'doc-manual', 'doc-starter'],
    vectorOrder: ['doc-manual', 'doc-sku', 'doc-starter', 'doc-warranty', 'doc-err504'],
    rerankBoosts: {
      'doc-sku': 0.98,
      'doc-manual': 0.9,
      'doc-starter': 0.76,
      'doc-err504': 0.42,
      'doc-warranty': 0.35,
    },
    docs: {
      'doc-sku': { title: 'SKU-9918 AGM Replacement Pack', tag: 'Both match', snippet: 'Exact match for SKU-9918 and power-loss starter diagnostics.' },
      'doc-manual': { title: 'Vehicle Power Failure Diagnostics', tag: 'Semantic', snippet: 'Step-by-step voltage isolation and discharge troubleshooting.' },
      'doc-starter': { title: 'Starter Solenoid & Alternator Check', tag: 'Semantic', snippet: 'Relay resistance test when starter clicks but fails to turn.' },
      'doc-err504': { title: 'Runbook: ERR_504 Gateway Timeout', tag: 'Distractor', snippet: 'Checkout service timeout unrelated to hardware SKU.' },
      'doc-warranty': { title: 'General Car Warranty FAQ', tag: 'Weak keyword', snippet: 'Coverage dates and authorized service center terms.' },
    },
  },
];

const CODE_TABS = [
  {
    id: 'rrf-py',
    label: 'Pure Python RRF',
    file: 'rrf_fusion.py',
    code: `def reciprocal_rank_fusion(
    bm25_ids: list[str],
    vector_ids: list[str],
    k: int = 60,
    vector_alpha: float = 0.5,
) -> list[tuple[str, float]]:
    # Scale weights around 1.0 so alpha=0.5 matches classic 1/(k+r) + 1/(k+r)
    w_bm25 = (1.0 - vector_alpha) * 2.0
    w_vec = vector_alpha * 2.0
    scores: dict[str, float] = {}

    for rank, doc_id in enumerate(bm25_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + w_bm25 / (k + rank)

    for rank, doc_id in enumerate(vector_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + w_vec / (k + rank)

    return sorted(scores.items(), key=lambda x: x[1], reverse=True)`,
  },
  {
    id: 'pg-sql',
    label: 'PostgreSQL + pgvector SQL',
    file: 'hybrid_rag_rrf.sql',
    code: `-- Single PostgreSQL query combining tsvector keyword rank + pgvector cosine distance via RRF
WITH params AS (
    SELECT 60::float AS k, $1::vector(384) AS q_emb, $2::text AS q_text, $3::text AS tenant
),
bm25_like AS (
    SELECT d.id, d.title, d.content,
           ROW_NUMBER() OVER (ORDER BY ts_rank_cd(d.tsv, websearch_to_tsquery('english', p.q_text)) DESC) AS r_bm25
    FROM doc_chunks d, params p
    WHERE d.tenant_id = p.tenant
      AND d.tsv @@ websearch_to_tsquery('english', p.q_text)
    LIMIT 30
),
vec_search AS (
    SELECT d.id, d.title, d.content,
           ROW_NUMBER() OVER (ORDER BY d.embedding <=> p.q_emb) AS r_vec
    FROM doc_chunks d, params p
    WHERE d.tenant_id = p.tenant
    LIMIT 30
)
SELECT COALESCE(b.id, v.id) AS doc_id,
       COALESCE(b.title, v.title) AS title,
       COALESCE(b.content, v.content) AS content,
       COALESCE(1.0 / ((SELECT k FROM params) + b.r_bm25), 0.0)
         + COALESCE(1.0 / ((SELECT k FROM params) + v.r_vec), 0.0) AS rrf_score
FROM bm25_like b
FULL OUTER JOIN vec_search v ON b.id = v.id
ORDER BY rrf_score DESC
LIMIT 10;`,
  },
  {
    id: 'rerank-py',
    label: 'Cross-Encoder Reranker',
    file: 'rerank_after_rrf.py',
    code: `from sentence_transformers import CrossEncoder

# Lightweight local reranker: reads (query, chunk) pairs jointly with full cross-attention
reranker = CrossEncoder("BAAI/bge-reranker-base")

def rerank_top_k(query: str, candidates: list[dict], top_n: int = 4) -> list[dict]:
    pairs = [(query, doc["content"]) for doc in candidates]
    scores = reranker.predict(pairs)  # single batched forward pass
    ranked = sorted(
        [{**doc, "rerank_score": float(s)} for doc, s in zip(candidates, scores)],
        key=lambda d: d["rerank_score"],
        reverse=True,
    )
    return ranked[:top_n]`,
  },
  {
    id: 'spanner-gql',
    label: 'Spanner Graph Coding Agent',
    file: 'coding_agent_graph.sql',
    code: `-- GQL traversal inside Spanner Graph: fetch only exact call/import neighbors
-- instead of dumping entire repo files into an expensive coding agent prompt.
GRAPH CodeKnowledgeGraph
MATCH (target:Symbol {name: @symbol_name})
      -[e:CALLS|IMPORTS|TESTS]->{1,2}(dep:Symbol)
RETURN dep.file_path, dep.signature, dep.line_start, dep.line_end,
       COUNT(e) AS hop_distance
ORDER BY hop_distance ASC
LIMIT 12;

-- Combine returned graph node IDs with BM25 + vector RRF for minimal-token,
-- dependency-complete coding agent context windows.`,
  },
];

export function HybridRagRrfLab() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [kConst, setKConst] = useState(60);
  const [vectorAlpha, setVectorAlpha] = useState(0.5);
  const [useReranker, setUseReranker] = useState(true);
  const [codeTabId, setCodeTabId] = useState('rrf-py');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Spanner Graph coding agent spend estimator state
  const [repoFiles, setRepoFiles] = useState(140);
  const [monthlyTasks, setMonthlyTasks] = useState(1200);
  const [dependencyHops, setDependencyHops] = useState(2);

  const scenario = SCENARIOS[scenarioIdx];
  const rrfResults = useMemo(
    () =>
      computeReciprocalRankFusion({
        bm25Ids: scenario.bm25Order,
        vectorIds: scenario.vectorOrder,
        k: kConst,
        vectorAlpha,
        rerankBoosts: scenario.rerankBoosts,
        useReranker,
      }),
    [scenario, kConst, vectorAlpha, useReranker]
  );

  const agentCosts = useMemo(
    () =>
      estimateCodingAgentContextCost({
        repoFiles,
        avgTokensPerFile: 950,
        monthlyTasks,
        dependencyHops,
      }),
    [repoFiles, monthlyTasks, dependencyHops]
  );

  const activeCode = CODE_TABS.find((t) => t.id === codeTabId) ?? CODE_TABS[0];

  const copyCode = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(activeCode.code);
      setCopiedKey(activeCode.id);
      window.setTimeout(() => setCopiedKey((c) => (c === activeCode.id ? null : c)), 1800);
    }
  };

  return (
    <div className="space-y-5">
      {/* Scenario selector + blind-spot explanation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          {SCENARIOS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScenarioIdx(idx)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                scenarioIdx === idx
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-slate-500">
          RRF = w_bm25/(k+r₁) + w_vec/(k+r₂)
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
        <strong className="text-slate-900 dark:text-white">Query: </strong>
        <span className="font-mono">{scenario.query}</span> — {scenario.whySingleFails}
      </div>

      {/* Interactive RRF Controls */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <label className="text-xs">
          <span className="flex justify-between font-semibold">
            <span>Smoothing constant (k)</span>
            <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{kConst}</span>
          </span>
          <input
            type="range"
            min={5}
            max={120}
            step={5}
            value={kConst}
            onChange={(e) => setKConst(Number(e.target.value))}
            className="mt-1.5 w-full accent-sky-600"
          />
          <span className="mt-0.5 block text-[11px] text-slate-500">Standard default k = 60.</span>
        </label>

        <label className="text-xs">
          <span className="flex justify-between font-semibold">
            <span>Weighting α (BM25 ↔ Vector)</span>
            <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {Math.round((1 - vectorAlpha) * 100)}% / {Math.round(vectorAlpha * 100)}%
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={vectorAlpha}
            onChange={(e) => setVectorAlpha(Number(e.target.value))}
            className="mt-1.5 w-full accent-emerald-600"
          />
          <span className="mt-0.5 block text-[11px] text-slate-500">
            0% = exact keywords, 100% = semantics.
          </span>
        </label>

        <div className="flex flex-col justify-center gap-1.5 text-xs">
          <span className="font-semibold">Cross-Encoder reranker (step 3)</span>
          <button
            type="button"
            aria-pressed={useReranker}
            onClick={() => setUseReranker((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              useReranker
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {useReranker ? 'Reranker Enabled (Top-3)' : 'Reranker Disabled'}
          </button>
        </div>
      </div>

      {/* Parallel Retrieval → RRF Merged Ranking Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <tr>
              <th className="px-3.5 py-2.5 font-semibold">Final #</th>
              <th className="px-3.5 py-2.5 font-semibold">Document</th>
              <th className="px-3.5 py-2.5 font-semibold">BM25 Rank</th>
              <th className="px-3.5 py-2.5 font-semibold">Vector Rank</th>
              <th className="px-3.5 py-2.5 font-semibold">RRF Score</th>
              <th className="px-3.5 py-2.5 font-semibold">
                {useReranker ? 'Rerank' : 'Final Score'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rrfResults.map((row, idx) => {
              const doc = scenario.docs[row.docId];
              return (
                <tr key={row.docId} className={idx < 3 ? 'bg-sky-50/40 dark:bg-sky-950/20' : ''}>
                  <td className="px-3.5 py-3 font-mono font-bold tabular-nums">#{idx + 1}</td>
                  <td className="px-3.5 py-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {doc?.title ?? row.docId}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {doc?.tag} · {doc?.snippet}
                    </div>
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    {row.bm25Rank ? `#${row.bm25Rank}` : '—'}
                    <span className="ml-1 text-[10px] text-slate-400">
                      ({row.bm25Contribution.toFixed(4)})
                    </span>
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    {row.vectorRank ? `#${row.vectorRank}` : '—'}
                    <span className="ml-1 text-[10px] text-slate-400">
                      ({row.vectorContribution.toFixed(4)})
                    </span>
                  </td>
                  <td className="px-3.5 py-3 font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                    {row.rrfScore.toFixed(5)}
                  </td>
                  <td className="px-3.5 py-3 font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {useReranker ? row.rerankScore.toFixed(2) : row.finalScore.toFixed(5)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* BM25 vs Vector vs Hybrid Reference Matrix */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <tr>
              <th className="px-3.5 py-2.5 font-semibold">Method</th>
              <th className="px-3.5 py-2.5 font-semibold">Core Strength</th>
              <th className="px-3.5 py-2.5 font-semibold">Weakness</th>
              <th className="px-3.5 py-2.5 font-semibold">Best Use Case</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            <tr>
              <td className="px-3.5 py-2.5 font-semibold">BM25 (Sparse)</td>
              <td className="px-3.5 py-2.5">Exact word, ID, and acronym matching</td>
              <td className="px-3.5 py-2.5">Misses synonyms and paraphrasing</td>
              <td className="px-3.5 py-2.5">Legal codes, SKU lookups, error logs</td>
            </tr>
            <tr>
              <td className="px-3.5 py-2.5 font-semibold">Vector (Dense)</td>
              <td className="px-3.5 py-2.5">Conceptual and semantic similarity</td>
              <td className="px-3.5 py-2.5">Weak on exact numbers or rare jargon</td>
              <td className="px-3.5 py-2.5">Natural language Q&amp;A and summaries</td>
            </tr>
            <tr>
              <td className="px-3.5 py-2.5 font-semibold text-sky-700 dark:text-sky-400">Hybrid (RRF)</td>
              <td className="px-3.5 py-2.5">High rank when either or both signals hit</td>
              <td className="px-3.5 py-2.5">Slightly higher index storage &amp; latency</td>
              <td className="px-3.5 py-2.5">Production RAG across mixed data</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Spanner Graph / Graph-Backed Coding Agent AI Spend Simulator */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <GitBranch className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              Reduce AI Spend: Graph-Backed Coding Agent (Spanner Graph Pattern)
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Compare dumping a repository vs vector search vs traversing exact symbol/import edges to cut input token spend.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Save {agentCosts[2]?.savingsVsNaivePct ?? 0}% tokens vs full dump
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs">
            <span className="flex justify-between font-semibold">
              <span>Repository files in scope</span>
              <span className="font-mono tabular-nums">{repoFiles}</span>
            </span>
            <input
              type="range"
              min={30}
              max={400}
              step={10}
              value={repoFiles}
              onChange={(e) => setRepoFiles(Number(e.target.value))}
              className="mt-1 w-full accent-sky-600"
            />
          </label>
          <label className="text-xs">
            <span className="flex justify-between font-semibold">
              <span>Agent tasks / month</span>
              <span className="font-mono tabular-nums">{monthlyTasks.toLocaleString()}</span>
            </span>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={monthlyTasks}
              onChange={(e) => setMonthlyTasks(Number(e.target.value))}
              className="mt-1 w-full accent-sky-600"
            />
          </label>
          <label className="text-xs">
            <span className="flex justify-between font-semibold">
              <span>Dependency hops</span>
              <span className="font-mono tabular-nums">{dependencyHops}</span>
            </span>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={dependencyHops}
              onChange={(e) => setDependencyHops(Number(e.target.value))}
              className="mt-1 w-full accent-sky-600"
            />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {agentCosts.map((c) => (
            <div
              key={c.strategy}
              className={`rounded-xl border p-3.5 ${
                c.strategy === 'graph'
                  ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/30'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">{c.label}</div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-xl font-bold tabular-nums">
                  ${c.monthlyCostUsd.toFixed(0)}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {c.inputTokens.toLocaleString()} tok/task
                </span>
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>Recall: {c.dependencyRecallPct}%</span>
                <span>~{(c.latencyMs / 1000).toFixed(1)}s</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Copy-Paste Implementation Pack */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {CODE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCodeTabId(t.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  codeTabId === t.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Ready for PostgreSQL + pgvector &amp; Spanner Graph
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2 font-mono">
              <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              {activeCode.file}
            </span>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1.5 rounded border border-slate-700 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-800"
            >
              {copiedKey === activeCode.id ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
          <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{activeCode.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
