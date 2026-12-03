import { useMemo, useState } from 'react';
import { Activity, Boxes, Database, KeyRound, Layers3, Search, ShieldCheck, Zap } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';
import { cosineSimilarity, InMemoryVectorStore, RAG_STORE_GUIDANCE, type VectorStoreKind } from '../services/aiAcademyProductionRag';

const DEMO_TEXTS = [
  'Hybrid retrieval combines lexical keyword search and dense semantic search with reciprocal rank fusion.',
  'PostgreSQL pgvector stores embeddings alongside relational metadata and supports approximate nearest-neighbour indexes.',
  'Chroma provides collections with vector similarity search and metadata filtering for retrieval applications.',
  'FAISS is a similarity-search library for dense vectors; applications must add persistence and access-control layers.',
];
const STORE_OPTIONS: Array<{ id: VectorStoreKind; label: string }> = [
  { id: 'pgvector', label: 'PostgreSQL + pgvector' }, { id: 'chroma', label: 'Chroma' }, { id: 'faiss', label: 'FAISS' },
];

type EmbedResponse = { ok: boolean; model: string; dimensions: number; embeddings: number[][] };

export function AIAcademyProductionRagLab() {
  const [store, setStore] = useState<VectorStoreKind>('pgvector');
  const [query, setQuery] = useState('Which vector store works with SQL metadata and tenant filters?');
  const [status, setStatus] = useState('Live embedding provider is not checked yet.');
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<Array<{ text: string; score: number }>>([]);
  const guidance = RAG_STORE_GUIDANCE[store as Exclude<VectorStoreKind, 'memory'>];
  const storeRows = useMemo(() => STORE_OPTIONS, []);

  const runLiveEmbedding = async () => {
    setLoading(true);
    setStatus('Requesting server-side embeddings…');
    setHits([]);
    try {
      const response = await apiFetch('/api/ai-academy/rag/embeddings', {
        method: 'POST',
        body: JSON.stringify({ inputs: [query, ...DEMO_TEXTS] }),
      });
      const payload = await response.json().catch(() => ({})) as Partial<EmbedResponse> & { message?: string };
      if (!response.ok || !Array.isArray(payload.embeddings)) {
        setStatus(payload.message ?? 'Live embedding request failed.');
        return;
      }
      const storeAdapter = new InMemoryVectorStore();
      const vectors = payload.embeddings;
      await storeAdapter.upsert(DEMO_TEXTS.map((text, index) => ({
        id: `demo-${index + 1}`, text, embedding: vectors[index + 1], metadata: { source: 'local-demo', access: 'public' },
      })));
      const ranked = await storeAdapter.search(vectors[0], 4, { access: 'public' });
      setHits(ranked.map((item) => ({ text: item.text, score: item.score })));
      setStatus(`Embedded with ${payload.model} · ${payload.dimensions} dimensions. Search ranking used a temporary in-memory store.`);
    } catch {
      setStatus('Could not reach the RAG embedding endpoint. Check authentication and server configuration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-production-rag-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300"><Boxes className="w-4 h-4"/> Interactive AI lab · Phase 9.5</div><h2 id="ai-academy-production-rag-title" className="text-xl font-bold mt-1">Production RAG architecture lab</h2><p className="text-xs text-slate-500 mt-1">Connect a server-side embedding model, inspect vector-store choices and trace a secure retrieval pipeline.</p></div>
        <span className="rounded-xl border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-[10px] text-slate-500"><ShieldCheck className="w-3.5 h-3.5 inline mr-1"/> Server-side credentials</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-3 mt-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center gap-2 text-xs font-bold"><Zap className="w-4 h-4 text-emerald-600"/> Live embedding experiment</div>
          <p className="text-[10px] text-slate-500 mt-1">Uses the server-configured OpenAI-compatible embeddings endpoint (for example Ollama or a hosted embedding API). No API key is entered in the browser.</p>
          <label className="block mt-3"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Query</span><input value={query} onChange={(event) => setQuery(event.target.value)} maxLength={1000} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"/></label>
          <button type="button" disabled={loading || !query.trim()} onClick={() => void runLiveEmbedding()} className="mt-2 rounded-lg bg-emerald-700 disabled:opacity-50 text-white px-3 py-2 text-xs font-bold inline-flex items-center gap-2"><Search className="w-3.5 h-3.5"/>{loading ? 'Embedding…' : 'Generate real embeddings & retrieve'}</button>
          <div className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-950 p-2 text-[10px] text-slate-600 dark:text-slate-300" role="status">{status}</div>
          {hits.length > 0 && <div className="mt-3 space-y-2">{hits.map((hit, index) => <div key={hit.text} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2"><div className="flex justify-between gap-2 text-[10px]"><strong>#{index + 1}</strong><span className="font-mono">{hit.score.toFixed(4)}</span></div><p className="text-[10px] leading-4 mt-1">{hit.text}</p></div>)}</div>}
          <div className="mt-3 flex items-start gap-2 text-[10px] text-slate-500"><KeyRound className="w-3.5 h-3.5 shrink-0"/>Configure RAG_EMBEDDING_BASE_URL, RAG_EMBEDDING_MODEL and optional RAG_EMBEDDING_API_KEY on the server. Live requests require sign-in.</div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center gap-2 text-xs font-bold"><Database className="w-4 h-4 text-emerald-600"/> Choose a vector-store architecture</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">{storeRows.map((item) => <button key={item.id} type="button" onClick={() => setStore(item.id)} className={`rounded-lg border px-2 py-2 text-[10px] font-semibold text-left ${store === item.id ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-800'}`}>{item.label}</button>)}</div>
          <div className="mt-3"><div className="text-xs font-bold">{STORE_OPTIONS.find((item) => item.id === store)?.label}</div><p className="text-xs leading-5 mt-1 text-slate-600 dark:text-slate-300">{guidance.bestFor}</p><p className="text-[10px] leading-5 mt-2 text-amber-700 dark:text-amber-300">Trade-off: {guidance.tradeoff}</p></div>
          {store === 'pgvector' && <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 text-emerald-200 p-3 text-[9px] leading-4">{'CREATE EXTENSION vector;\nCREATE TABLE rag_chunks (\n  id text PRIMARY KEY, tenant_id text NOT NULL,\n  content text NOT NULL, metadata jsonb,\n  embedding vector(768) NOT NULL\n);\nCREATE INDEX ON rag_chunks USING hnsw\n  (embedding vector_cosine_ops);'}</pre>}
          {store === 'chroma' && <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 text-emerald-200 p-3 text-[9px] leading-4">{'collection.upsert(\n  ids=[...], documents=[...],\n  embeddings=[...],\n  metadatas=[{tenant_id: "..."}]\n)\ncollection.query(\n  query_embeddings=[...],\n  where={"tenant_id": "..."}, n_results=5\n)'}</pre>}
          {store === 'faiss' && <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 text-emerald-200 p-3 text-[9px] leading-4">{'index = faiss.IndexHNSWFlat(dim, 32)\nindex.add(np.asarray(vectors))\nscores, ids = index.search(query, k=5)\n# Keep metadata + ACLs in a separate\n# durable store keyed by vector ID.'}</pre>}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center gap-2 text-xs font-bold"><Layers3 className="w-4 h-4 text-emerald-600"/> Production request lifecycle</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 mt-3">{[
          ['1 · Ingest','Parse → normalize → chunk → attach provenance and ACL metadata'],
          ['2 · Embed','Batch texts through a server-side model adapter; version the model and dimensions'],
          ['3 · Index','Upsert vectors and metadata; enforce tenant partitioning and index freshness'],
          ['4 · Retrieve','Authorize first → hybrid candidates → rerank → deduplicate → context budget'],
          ['5 · Generate','Treat passages as untrusted evidence; cite sources and abstain when unsupported'],
          ['6 · Observe','Trace latency, token cost, Recall@K, MRR, groundedness and failure reasons'],
        ].map(([title, description]) => <div key={title} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="text-[10px] font-bold">{title}</div><p className="text-[10px] leading-4 text-slate-500 mt-1">{description}</p></div>)}</div>
      </div>
      <p className="text-[10px] leading-5 text-slate-500 mt-3">The live experiment calls a configured embedding provider and ranks four demo passages in a temporary in-memory store. Durable pgvector, Chroma and FAISS adapters are architecture exercises; no database or external service is provisioned by this lab.</p>
    </section>
  );
}
