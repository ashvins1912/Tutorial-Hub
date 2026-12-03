import { useMemo, useState } from 'react';
import { ArrowDownUp, BrainCircuit, Compass, Info, Search } from 'lucide-react';
import { searchRagLabDocuments } from '../services/aiAcademyRagLab';
import { EMBEDDING_QUERY_FIXTURES, rankEmbeddingFixtures } from '../services/aiAcademyEmbeddingLab';

export function AIAcademyEmbeddingSpaceLab() {
  const [queryId, setQueryId] = useState(EMBEDDING_QUERY_FIXTURES[0].id);
  const [topK, setTopK] = useState(3);
  const query = EMBEDDING_QUERY_FIXTURES.find((item) => item.id === queryId) ?? EMBEDDING_QUERY_FIXTURES[0];
  const denseResults = useMemo(() => rankEmbeddingFixtures(query.vector, topK), [query, topK]);
  const lexicalResults = useMemo(() => searchRagLabDocuments(query.query, topK).results, [query, topK]);

  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-embedding-lab-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><BrainCircuit className="w-4 h-4"/> Interactive AI lab · Phase 9.2</div>
          <h2 id="ai-academy-embedding-lab-title" className="text-xl font-bold mt-1">Embedding space explorer</h2>
          <p className="text-xs text-slate-500 mt-1">Explore vector geometry, cosine similarity and nearest-neighbour retrieval.</p>
        </div>
        <span className="rounded-xl border border-violet-200 dark:border-violet-800 px-3 py-2 text-[10px] text-slate-500"><Compass className="w-3.5 h-3.5 inline mr-1"/>{5} illustrative vectors · offline</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 mt-4">
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Query vector scenario</span>
          <select value={queryId} onChange={(event) => setQueryId(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm">
            {EMBEDDING_QUERY_FIXTURES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label className="block"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Nearest neighbours</span>
          <select value={topK} onChange={(event) => setTopK(Number(event.target.value))} className="mt-1 h-[42px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm">
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>Top {value}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-3 rounded-xl bg-violet-50 dark:bg-violet-950/25 border border-violet-100 dark:border-violet-900 p-3">
        <div className="text-xs font-semibold">{query.query}</div>
        <p className="text-[11px] leading-5 text-slate-600 dark:text-slate-300 mt-1">{query.explanation}</p>
        <div className="flex flex-wrap gap-1 mt-2">{query.vector.map((value, index) => <span key={index} className="rounded bg-white dark:bg-slate-900 px-2 py-1 font-mono text-[10px]">d{index + 1}: {value.toFixed(2)}</span>)}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">Dense-vector nearest neighbours</h3><span className="text-[10px] text-slate-500">Cosine similarity</span></div>
          <div className="space-y-3 mt-3">
            {denseResults.map((item, index) => <article key={item.id}>
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="text-[10px] text-slate-500">#{index + 1} · {item.source}</div><div className="text-xs font-semibold mt-0.5">{item.title}</div></div><span className="font-mono text-xs font-bold text-violet-700 dark:text-violet-300">{item.similarity.toFixed(4)}</span></div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-2 overflow-hidden"><div className="h-full rounded-full bg-violet-600" style={{ width: `${Math.max(0, item.similarity) * 100}%` }}/></div>
              <div className="text-[10px] text-slate-500 mt-1">Vector: [{item.vector.map((value) => value.toFixed(2)).join(', ')}]</div>
            </article>)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">Compare retrieval methods</h3><ArrowDownUp className="w-4 h-4 text-slate-400"/></div>
          <div className="mt-3 space-y-3">
            <div><div className="text-[10px] font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">Dense vector · cosine</div><div className="text-xs mt-1">{denseResults.map((item) => item.title).join(' → ')}</div></div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3"><div className="text-[10px] font-bold uppercase tracking-wide text-cyan-700 dark:text-cyan-300">Lexical · TF-IDF baseline</div>{lexicalResults.length ? <div className="text-xs mt-1">{lexicalResults.map((item) => item.title).join(' → ')}</div> : <div className="text-xs text-slate-500 mt-1">No exact lexical terms matched this paraphrased query.</div>}</div>
            <p className="text-[10px] leading-5 text-slate-500">Different rankings are expected: lexical retrieval rewards term overlap, while dense retrieval uses learned semantic geometry in production. This lab's vectors are authored fixtures, not learned embeddings.</p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center gap-2 text-xs font-bold"><Search className="w-4 h-4 text-violet-600"/> How cosine similarity works</div>
        <p className="text-xs leading-5 text-slate-600 dark:text-slate-300 mt-2">Cosine similarity compares the angle between two vectors: dot(A, B) / (||A|| × ||B||). It is insensitive to vector magnitude, but it does not understand meaning by itself—the embedding model must learn useful representations during training.</p>
        <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px] text-slate-500"><Info className="w-3.5 h-3.5"/> A high score means geometrically close under these fixtures, not “factually correct”.</div>
      </div>
    </section>
  );
}
