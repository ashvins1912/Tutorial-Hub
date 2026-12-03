import { useMemo, useState } from 'react';
import { BookOpen, Database, Search, Sparkles } from 'lucide-react';
import { RAG_LAB_DOCUMENTS, searchRagLabDocuments } from '../services/aiAcademyRagLab';

export function AIAcademyRagRetrievalLab() {
  const [draftQuery, setDraftQuery] = useState('How can RAG reduce unsupported answers?');
  const [query, setQuery] = useState('How can RAG reduce unsupported answers?');
  const [topK, setTopK] = useState(3);
  const results = useMemo(() => searchRagLabDocuments(query, topK), [query, topK]);
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-rag-lab-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-cyan-700 dark:text-cyan-300"><Sparkles className="w-4 h-4"/> Interactive AI lab · Phase 9</div>
          <h2 id="ai-academy-rag-lab-title" className="text-xl font-bold mt-1">RAG retrieval workbench</h2>
          <p className="text-xs text-slate-500 mt-1">Inspect how a query selects evidence from a small, transparent document corpus.</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-[10px] text-slate-500"><Database className="w-3.5 h-3.5 inline mr-1"/>{RAG_LAB_DOCUMENTS.length} local passages · offline</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-2 mt-4">
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Search query</span><input value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') setQuery(draftQuery); }} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm" placeholder="Ask a question about RAG, embeddings or evaluation"/></label>
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Top K</span><select value={topK} onChange={(event) => setTopK(Number(event.target.value))} className="mt-1 h-[42px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"><option value={1}>1 passage</option><option value={2}>2 passages</option><option value={3}>3 passages</option><option value={4}>4 passages</option><option value={5}>5 passages</option></select></label>
        <button type="button" onClick={() => setQuery(draftQuery)} className="self-end h-[42px] rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white px-4 text-xs font-bold inline-flex items-center justify-center gap-2"><Search className="w-4 h-4"/> Retrieve</button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
        <span className="font-bold uppercase tracking-wide">Query terms</span>
        {results.queryTerms.length ? results.queryTerms.map((term) => <span key={term} className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-1">{term}</span>) : <span>Enter at least one searchable term</span>}
      </div>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-3">
        <div>
          <div className="flex items-center justify-between mb-2"><h3 className="text-sm font-bold">Retrieved passages</h3><span className="text-[10px] text-slate-500">{results.results.length} / {results.totalCandidates} returned</span></div>
          {results.results.length ? <div className="space-y-2">{results.results.map((item, index) => (
            <article key={item.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-[10px] text-slate-500">#{index + 1} · {item.source}</div><h4 className="text-sm font-semibold mt-1">{item.title}</h4></div><span className="shrink-0 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-200 px-2 py-1 text-[10px] font-mono">TF-IDF {item.score}</span></div>
              <p className="text-xs leading-5 text-slate-600 dark:text-slate-300 mt-2">{item.excerpt}</p>
              <div className="flex flex-wrap gap-1 mt-2">{item.matchedTerms.map((term) => <span key={term} className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-600 dark:text-slate-300">{term}</span>)}</div>
            </article>
          ))}</div> : <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500">No passages matched these terms. Try another query.</div>}
        </div>
        <aside className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center gap-2 text-xs font-bold"><BookOpen className="w-4 h-4 text-cyan-600"/> Retrieval trace</div>
          <ol className="mt-3 space-y-3 text-xs">
            <li><strong>1. Query parsing</strong><p className="text-slate-500 mt-0.5">Normalize text and extract unique terms.</p></li>
            <li><strong>2. Candidate scoring</strong><p className="text-slate-500 mt-0.5">Compute a small TF-IDF relevance baseline across {results.totalCandidates} local passages.</p></li>
            <li><strong>3. Ranking</strong><p className="text-slate-500 mt-0.5">Sort by score and return the selected top-K passages.</p></li>
            <li><strong>4. Grounding check</strong><p className="text-slate-500 mt-0.5">Inspect whether the returned passages actually support an answer. A high lexical score is not a factuality guarantee.</p></li>
          </ol>
          <div className="mt-4 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-[10px] leading-5 text-amber-900 dark:text-amber-200">
            This is an explainable lexical baseline, not an embedding model or production vector database. A later lab compares dense retrieval and reranking against this baseline.
          </div>
        </aside>
      </div>
    </section>
  );
}
