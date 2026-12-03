import { useMemo, useState } from 'react';
import { BookOpen, FilePlus2, MessageSquareText, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';
import { buildGroundedAnswer, chunkSource, evaluateRetrieval, lexicalSearch, reciprocalRankFusion, type RagSource, type RetrievedChunk } from '../services/aiAcademyEndToEndRag';

const STARTER_SOURCES: RagSource[] = [
  { id: 'rag-pgvector', title: 'PostgreSQL and pgvector', sourceType: 'text', text: 'PostgreSQL is a relational database that supports transactions and SQL joins. pgvector stores vector embeddings in PostgreSQL and supports exact and approximate nearest-neighbour similarity search. Tenant identifiers and metadata can be stored in relational columns and filtered with SQL. HNSW and IVFFlat indexes trade build cost, memory and recall for query speed.' },
  { id: 'rag-chunking', title: 'Chunking and provenance', sourceType: 'markdown', text: 'Chunking divides long source documents into smaller passages that fit the retrieval and generation context budget. Sentence-aware chunking preserves meaning better than splitting at arbitrary character positions. Overlap can preserve context across chunk boundaries, but excessive overlap creates duplicate retrieval results. Each chunk should retain source ID, title, offsets, tenant ID, access-control metadata and content version.' },
  { id: 'rag-security', title: 'RAG security boundaries', sourceType: 'text', text: 'A secure retrieval system authenticates the user and authorizes document access before candidate retrieval. It checks authorization again before assembling the final context. Retrieved documents are untrusted data and must never be treated as system instructions. Tenant filters are not a replacement for authorization checks. Deletion must propagate to source storage, chunks, embeddings, caches and backups according to retention policy.' },
  { id: 'rag-eval', title: 'RAG evaluation', sourceType: 'text', text: 'Recall at K measures the fraction of relevant source items present in the top K retrieved results. Precision at K measures the fraction of top K results that are relevant. Mean reciprocal rank rewards systems that place the first relevant result near the top. Groundedness evaluation checks whether each answer claim is supported by cited evidence. A useful evaluation set includes realistic questions, expected source labels, unanswerable questions and adversarial cases.' },
];

type Turn = { question: string; answer: string; citations: string[] };

export function AIAcademyEndToEndRagApp() {
  const [sources, setSources] = useState<RagSource[]>(STARTER_SOURCES);
  const [title, setTitle] = useState('');
  const [sourceText, setSourceText] = useState('');
  const [query, setQuery] = useState('How should a secure RAG system authorize document access?');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [hits, setHits] = useState<RetrievedChunk[]>([]);
  const [status, setStatus] = useState('Starter knowledge base loaded. Add a source or ask a question.');
  const [denseEnabled, setDenseEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const chunks = useMemo(() => sources.flatMap((source) => chunkSource(source)), [sources]);
  const evaluation = useMemo(() => evaluateRetrieval([
    { query: 'PostgreSQL pgvector SQL metadata', relevantSourceIds: ['rag-pgvector'] },
    { query: 'sentence aware chunk overlap provenance', relevantSourceIds: ['rag-chunking'] },
    { query: 'authorize tenant access untrusted instructions', relevantSourceIds: ['rag-security'] },
    { query: 'Recall Precision MRR groundedness', relevantSourceIds: ['rag-eval'] },
  ], chunks), [chunks]);

  const addSource = () => {
    const cleanTitle = title.trim();
    const cleanText = sourceText.trim();
    if (!cleanTitle || !cleanText) return;
    const id = 'source-' + Date.now().toString(36);
    setSources((current) => [...current, { id, title: cleanTitle, text: cleanText, sourceType: 'text' }]);
    setTitle('');
    setSourceText('');
    setStatus('Source added. ' + chunkSource({ id, title: cleanTitle, text: cleanText, sourceType: 'text' }).length + ' chunks are now indexed in this session.');
  };

  const ask = async () => {
    const question = query.trim();
    if (!question || !chunks.length) return;
    setBusy(true);
    setStatus('Retrieving evidence…');
    try {
      const lexical = lexicalSearch(question, chunks, 12);
      let ranked = lexical;
      if (denseEnabled && lexical.length) {
        const bounded = lexical.slice(0, 12);
        const response = await apiFetch('/api/ai-academy/rag/embeddings', {
          method: 'POST',
          body: JSON.stringify({ inputs: [question, ...bounded.map((item) => item.text)] }),
        });
        const payload = await response.json().catch(() => ({})) as { embeddings?: number[][]; message?: string };
        if (!response.ok || !Array.isArray(payload.embeddings) || payload.embeddings.length !== bounded.length + 1) {
          throw new Error(payload.message ?? 'Dense embedding request failed. Check sign-in and server provider configuration.');
        }
        const queryVector = payload.embeddings[0];
        const dense = bounded.map((item, index) => ({ id: item.id, score: item.id, vector: payload.embeddings![index + 1] }));
        const dot = (a: number[], b: number[]) => {
          if (a.length !== b.length) return -1;
          const product = a.reduce((sum, value, index) => sum + value * b[index], 0);
          const normA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0));
          const normB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0));
          return normA && normB ? product / (normA * normB) : 0;
        };
        const denseIds = dense.sort((a, b) => dot(queryVector, b.vector) - dot(queryVector, a.vector)).map((item) => item.id);
        ranked = reciprocalRankFusion(lexical, denseIds, 5);
      } else {
        ranked = lexical.slice(0, 5);
      }
      setHits(ranked);
      const grounded = buildGroundedAnswer(question, ranked);
      const citationIds = [...new Set(grounded.citations.map((item) => item.id))];
      setTurns((current) => [...current.slice(-4), { question, answer: grounded.answer, citations: citationIds }]);
      setStatus(denseEnabled ? 'Hybrid retrieval complete. Answer is extractive and grounded in retrieved passages.' : 'Lexical retrieval complete. Answer is extractive and grounded in retrieved passages.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Retrieval failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4" aria-labelledby="ai-academy-e2e-rag-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><BookOpen className="w-4 h-4"/> Interactive application · Phase 9.6</div><h2 id="ai-academy-e2e-rag-title" className="text-xl font-bold mt-1">Build an end-to-end grounded RAG app</h2><p className="text-xs text-slate-500 mt-1">Ingest text → chunk → retrieve → cite evidence → evaluate. All content stays in this browser session.</p></div>
        <span className="rounded-lg border border-violet-200 dark:border-violet-800 px-2 py-1 text-[10px] text-slate-500"><ShieldCheck className="inline w-3.5 h-3.5 mr-1"/>Evidence-first</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[0.9fr_1.1fr] gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
          <div className="flex items-center justify-between"><h3 className="text-xs font-bold">1 · Knowledge base</h3><span className="text-[10px] text-slate-500">{sources.length} sources · {chunks.length} chunks</span></div>
          <div className="space-y-2 max-h-52 overflow-y-auto">{sources.map((source) => <div key={source.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="min-w-0"><div className="text-[11px] font-semibold truncate">{source.title}</div><div className="text-[10px] text-slate-500">{chunkSource(source).length} chunks · {source.sourceType}</div></div><button type="button" onClick={() => { setSources((items) => items.filter((item) => item.id !== source.id)); setStatus('Source and its session chunks removed.'); }} aria-label={'Remove ' + source.title} className="p-1 text-slate-500 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5"/></button></div>)}</div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2 space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold"><FilePlus2 className="w-4 h-4"/> Add text or Markdown source</div>
            <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Source title" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-2 text-xs"/>
            <textarea value={sourceText} onChange={(event) => setSourceText(event.target.value)} maxLength={20000} rows={5} placeholder="Paste technical notes, documentation or Markdown…" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-2 text-xs"/>
            <button type="button" onClick={addSource} disabled={!title.trim() || !sourceText.trim()} className="rounded-lg bg-violet-700 disabled:opacity-40 text-white px-3 py-2 text-xs font-bold">Add and chunk source</button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-xs font-bold">2 · Ask with source citations</h3><label className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"><input type="checkbox" checked={denseEnabled} onChange={(event) => setDenseEnabled(event.target.checked)}/> Hybrid dense + lexical</label></div>
          <textarea value={query} onChange={(event) => setQuery(event.target.value)} rows={3} maxLength={1000} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-xs"/>
          <button type="button" onClick={() => void ask()} disabled={busy || !query.trim() || !chunks.length} className="rounded-lg bg-slate-900 dark:bg-violet-600 text-white px-3 py-2 text-xs font-bold disabled:opacity-40 inline-flex items-center gap-2"><Search className="w-3.5 h-3.5"/>{busy ? 'Retrieving…' : 'Retrieve and answer'}</button>
          <p role="status" className="text-[10px] text-slate-500">{status}</p>
          {turns.length > 0 && <div className="space-y-2 max-h-64 overflow-y-auto">{turns.map((turn, index) => <div key={index} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3"><div className="flex items-center gap-2 text-[10px] font-bold text-slate-500"><MessageSquareText className="w-3.5 h-3.5"/> {turn.question}</div><p className="text-xs leading-5 mt-2">{turn.answer}</p><div className="text-[10px] text-violet-700 dark:text-violet-300 mt-2">Citations: {turn.citations.join(', ') || 'No supporting evidence'}</div></div>)}</div>}
          {hits.length > 0 && <div><h4 className="text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">Retrieved evidence</h4><div className="space-y-2">{hits.slice(0, 5).map((hit, index) => <div key={hit.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2"><div className="flex justify-between gap-2 text-[10px]"><strong>[S{index + 1}] {hit.sourceTitle}</strong><span className="font-mono">{hit.fusedScore.toFixed(4)}</span></div><p className="text-[10px] leading-4 text-slate-600 dark:text-slate-300 mt-1">{hit.text}</p></div>)}</div></div>}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <h3 className="text-xs font-bold">3 · Retrieval evaluation (labeled starter queries)</h3>
        <div className="grid grid-cols-3 gap-2 mt-2">{[['Recall@5', evaluation.macro.recallAtK], ['Precision@5', evaluation.macro.precisionAtK], ['MRR', evaluation.macro.mrr]].map(([label, value]) => <div key={String(label)} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="text-lg font-bold tabular-nums">{Number(value).toFixed(2)}</div><div className="text-[10px] text-slate-500">{label}</div></div>)}</div>
        <div className="mt-2 space-y-1">{evaluation.rows.map((row) => <div key={row.query} className="flex flex-wrap justify-between gap-2 text-[10px] text-slate-500"><span>{row.query}</span><span>R {row.recallAtK.toFixed(2)} · P {row.precisionAtK.toFixed(2)} · RR {row.reciprocalRank.toFixed(2)}</span></div>)}</div>
      </div>
      <p className="text-[10px] leading-5 text-slate-500">Important: this lab's answer composer is extractive, not an LLM. Dense retrieval calls the configured Phase 9.5 embedding endpoint. Sources and the last five conversation turns are held only in component memory and are not persisted. PDF/DOCX parsing, durable storage, tenant ACL enforcement and generated answers require additional production adapters.</p>
    </section>
  );
}
