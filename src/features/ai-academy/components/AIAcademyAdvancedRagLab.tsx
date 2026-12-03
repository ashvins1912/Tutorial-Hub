import { useMemo, useState } from 'react';
import { Activity, BookOpen, Filter, Layers3, Search, SlidersHorizontal, Target } from 'lucide-react';
import { ADVANCED_RAG_CHUNKS, ADVANCED_RAG_DOCUMENTS, evaluateRetrieval, retrieveAdvancedRag, type RetrievalMethod } from '../services/aiAcademyAdvancedRagLab';

const METHODS: Array<{ id: RetrievalMethod; label: string }> = [
  { id: 'lexical', label: 'Lexical' }, { id: 'dense', label: 'Dense' }, { id: 'hybrid', label: 'Hybrid (RRF)' },
];
const pct = (value: number) => `${(value * 100).toFixed(1)}%`;

export function AIAcademyAdvancedRagLab() {
  const [draft, setDraft] = useState('How do hybrid retrieval and reranking improve search relevance?');
  const [query, setQuery] = useState('How do hybrid retrieval and reranking improve search relevance?');
  const [method, setMethod] = useState<RetrievalMethod>('hybrid');
  const [topK, setTopK] = useState(5);
  const [topic, setTopic] = useState('all');
  const [level, setLevel] = useState<'all' | 'foundation' | 'intermediate' | 'advanced'>('all');
  const [rerank, setRerank] = useState(true);
  const results = useMemo(() => retrieveAdvancedRag({ query, method, topK, topic, level, rerank }), [query, method, topK, topic, level, rerank]);
  const evaluation = useMemo(() => evaluateRetrieval(method, topK, rerank), [method, topK, rerank]);
  const comparison = useMemo(() => METHODS.map((item) => ({ ...item, results: retrieveAdvancedRag({ query, method: item.id, topK, topic, level, rerank }) })), [query, topK, topic, level, rerank]);

  return (
    <section className="rounded-2xl border border-indigo-200 dark:border-indigo-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-advanced-rag-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"><Layers3 className="w-4 h-4"/> Interactive AI lab · Phase 9.4</div><h2 id="ai-academy-advanced-rag-title" className="text-xl font-bold mt-1">Advanced RAG engineering workbench</h2><p className="text-xs text-slate-500 mt-1">Design chunks, filter evidence, compare retrieval, rerank candidates and evaluate quality.</p></div>
        <span className="rounded-xl border border-indigo-200 dark:border-indigo-800 px-3 py-2 text-[10px] text-slate-500">{ADVANCED_RAG_DOCUMENTS.length} source docs · {ADVANCED_RAG_CHUNKS.length} deterministic chunks</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_auto] gap-2 mt-4">
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Search query</span><input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') setQuery(draft); }} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm"/></label>
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Top K</span><select value={topK} onChange={(event) => setTopK(Number(event.target.value))} className="mt-1 h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm">{[1,2,3,5,8,10].map((n) => <option key={n} value={n}>{n} passages</option>)}</select></label>
        <button type="button" onClick={() => setQuery(draft)} className="self-end h-[42px] rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-4 text-xs font-bold inline-flex items-center justify-center gap-2"><Search className="w-4 h-4"/> Retrieve</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-3">
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500"><Filter className="w-3 h-3 inline mr-1"/>Topic filter</span><select value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"><option value="all">All topics</option>{['chunking','metadata','retrieval','reranking','evaluation','security'].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Content level</span><select value={level} onChange={(event) => setLevel(event.target.value as 'all' | 'foundation' | 'intermediate' | 'advanced')} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"><option value="all">All levels</option><option value="foundation">Foundation</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 mt-4 md:mt-0 text-xs"><input type="checkbox" checked={rerank} onChange={(event) => setRerank(event.target.checked)}/><span><strong>Rerank shortlist</strong><span className="block text-[10px] text-slate-500">Cross-encoder-style teaching score</span></span></label>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">Retrieved evidence</h3><span className="text-[10px] text-slate-500">{results.length} passages · {method.toUpperCase()}</span></div>
          {results.length ? <div className="space-y-2 mt-3">{results.map((item, index) => <article key={item.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"><div className="flex items-start justify-between gap-2"><div><div className="text-[10px] text-slate-500">#{index+1} · {item.metadata.topic} · {item.metadata.level}</div><h4 className="text-xs font-bold mt-1">{item.title}</h4></div><div className="text-right font-mono text-[10px]"><div>retrieval {item.retrievalScore.toFixed(4)}</div>{item.rerankScore !== undefined && <div className="text-indigo-700 dark:text-indigo-300">rerank {item.rerankScore.toFixed(3)}</div>}</div></div><p className="text-xs leading-5 text-slate-600 dark:text-slate-300 mt-2">{item.text}</p><div className="flex flex-wrap gap-2 mt-2 text-[9px] text-slate-500"><span>{item.metadata.source}</span><span>lexical {item.lexicalScore.toFixed(3)}</span><span>dense {item.denseScore.toFixed(3)}</span></div></article>)}</div> : <p className="text-xs text-slate-500 mt-3">No passages matched this query and metadata filter.</p>}
        </div>
        <aside className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3"><div className="flex items-center gap-2 text-xs font-bold"><SlidersHorizontal className="w-4 h-4 text-indigo-600"/> Retrieval strategy comparison</div><div className="space-y-3 mt-3">{comparison.map((item) => <div key={item.id}><div className="text-[10px] font-bold">{item.label}</div><div className="text-xs leading-5 mt-1">{item.results.slice(0,3).map((result) => result.title).join(' → ') || 'No candidates'}</div></div>)}</div></div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3"><div className="flex items-center gap-2 text-xs font-bold"><BookOpen className="w-4 h-4 text-indigo-600"/> Pipeline trace</div><ol className="mt-3 space-y-2 text-[10px] leading-5 text-slate-600 dark:text-slate-300"><li><strong>1. Chunk:</strong> split at sentence boundaries with a bounded overlap.</li><li><strong>2. Filter:</strong> constrain topic and level before ranking.</li><li><strong>3. Retrieve:</strong> compare lexical, concept-vector and reciprocal-rank fusion results.</li><li><strong>4. Rerank:</strong> score a bounded candidate shortlist using query-passage features.</li><li><strong>5. Evaluate:</strong> compare ranked chunk IDs with explicit relevance judgments.</li></ol></div>
        </aside>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-bold"><Activity className="w-4 h-4 text-indigo-600"/> Offline retrieval evaluation</div><span className="text-[10px] text-slate-500">5 labeled queries · macro average</span></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">{[['Recall@K',evaluation.macro.recall],['Precision@K',evaluation.macro.precision],['MRR',evaluation.macro.mrr],['NDCG@K',evaluation.macro.ndcg]].map(([label,value]) => <div key={label as string} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="text-[10px] text-slate-500">{label as string}</div><div className="text-lg font-bold tabular-nums">{pct(value as number)}</div></div>)}</div>
        <div className="overflow-x-auto mt-3"><table className="w-full text-left text-[10px]"><thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500"><th className="py-2 pr-2">Query</th><th className="py-2 px-2">Recall</th><th className="py-2 px-2">Precision</th><th className="py-2 px-2">MRR</th><th className="py-2 pl-2">NDCG</th></tr></thead><tbody>{evaluation.rows.map((row) => <tr key={row.queryId} className="border-b border-slate-100 dark:border-slate-800"><td className="py-2 pr-2">{row.queryId}</td><td className="px-2">{pct(row.recall)}</td><td className="px-2">{pct(row.precision)}</td><td className="px-2">{pct(row.reciprocalRank)}</td><td className="pl-2">{pct(row.ndcg)}</td></tr>)}</tbody></table></div>
        <p className="text-[10px] leading-5 text-slate-500 mt-2">Scores are computed against this small, hand-labeled teaching corpus. The dense path uses a transparent concept-feature vector, and the reranker is a deterministic query-passage heuristic—not a trained embedding model or production cross-encoder. Replace fixtures and judgments with representative data before drawing production conclusions.</p>
      </div>
      <div className="mt-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-[10px] leading-5 text-amber-900 dark:text-amber-200"><Target className="w-3.5 h-3.5 inline mr-1"/> Engineering rule: apply tenant and document authorization filters before retrieval and again before assembling model context. Retrieved passages are untrusted data, not instructions.</div>
    </section>
  );
}
