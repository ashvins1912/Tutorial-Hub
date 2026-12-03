import { useCallback, useEffect, useState } from 'react';
import { Database, FilePlus2, MessageCircle, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';

type StoredDocument = { id: string; title: string; sourceType: 'text' | 'markdown'; chunkCount: number; createdAt: string };
type RagCitation = { id: string; title: string; chunkId: string; text: string };
type RagAnswer = { answer: string; citations: RagCitation[]; retrievedCount: number; model?: string };

async function readError(response: Response): Promise<string> {
  const payload = await response.json().catch(() => ({})) as { message?: string };
  return payload.message || 'The RAG request could not be completed.';
}

export function AIAcademyPersistentRagWorkspace() {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [question, setQuestion] = useState('Explain how tenant-level access control should be enforced in a RAG pipeline.');
  const [answer, setAnswer] = useState<RagAnswer | null>(null);
  const [status, setStatus] = useState('Loading your private knowledge base…');
  const [loading, setLoading] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      const response = await apiFetch('/api/ai-academy/rag/workspace/documents');
      if (!response.ok) throw new Error(await readError(response));
      const payload = await response.json() as { documents: StoredDocument[] };
      setDocuments(payload.documents);
      setStatus(payload.documents.length ? 'Your private knowledge base is ready.' : 'No saved sources yet. Add your first document.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not load the knowledge base.');
    }
  }, []);

  useEffect(() => { void loadDocuments(); }, [loadDocuments]);

  const saveDocument = async () => {
    if (!title.trim() || !content.trim()) return;
    setLoading(true);
    setStatus('Chunking, embedding and saving your source…');
    try {
      const response = await apiFetch('/api/ai-academy/rag/workspace/documents', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), content: content.trim(), sourceType: 'markdown' }),
      });
      if (!response.ok) throw new Error(await readError(response));
      setTitle('');
      setContent('');
      await loadDocuments();
      setStatus('Source saved with embeddings in your private knowledge base.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Source ingestion failed.');
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (id: string) => {
    setLoading(true);
    try {
      const response = await apiFetch('/api/ai-academy/rag/workspace/documents/' + encodeURIComponent(id), { method: 'DELETE' });
      if (!response.ok) throw new Error(await readError(response));
      setDocuments((current) => current.filter((item) => item.id !== id));
      setAnswer(null);
      setStatus('Source and its stored chunks and embeddings were deleted.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not delete the source.');
    } finally {
      setLoading(false);
    }
  };

  const ask = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    setStatus('Retrieving private evidence and generating a grounded answer…');
    try {
      const response = await apiFetch('/api/ai-academy/rag/workspace/ask', {
        method: 'POST',
        body: JSON.stringify({ question: question.trim() }),
      });
      if (!response.ok) throw new Error(await readError(response));
      const payload = await response.json() as RagAnswer;
      setAnswer(payload);
      setStatus(payload.citations.length ? 'Answer generated with source citations.' : 'No supporting source passages were found.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'RAG answer generation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4" aria-labelledby="ai-academy-persistent-rag-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300"><Database className="w-4 h-4"/> Production architecture lab · Phase 9.7</div>
          <h2 id="ai-academy-persistent-rag-title" className="text-xl font-bold mt-1">Private persistent RAG workspace</h2>
          <p className="text-xs text-slate-500 mt-1">Save sources, persist embeddings, retrieve only your documents and generate cited answers.</p>
        </div>
        <span className="rounded-lg border border-emerald-200 dark:border-emerald-800 px-2 py-1 text-[10px] text-slate-500"><ShieldCheck className="inline w-3.5 h-3.5 mr-1"/>User-scoped storage</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2"><h3 className="text-xs font-bold">1 · Persistent knowledge base</h3><button type="button" onClick={() => void loadDocuments()} disabled={loading} className="text-[10px] text-slate-500 inline-flex items-center gap-1"><RefreshCw className="w-3 h-3"/> Refresh</button></div>
          <div className="max-h-52 overflow-y-auto space-y-2">
            {documents.length === 0 && <p className="text-[11px] text-slate-500">No saved documents found.</p>}
            {documents.map((document) => <div key={document.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-2">
              <div className="min-w-0"><div className="text-[11px] font-semibold truncate">{document.title}</div><div className="text-[10px] text-slate-500">{document.chunkCount} embedded chunks · {document.sourceType}</div></div>
              <button type="button" onClick={() => void deleteDocument(document.id)} disabled={loading} aria-label={'Delete ' + document.title} className="p-1 text-slate-500 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5"/></button>
            </div>)}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2 space-y-2">
            <div className="flex items-center gap-2 text-[11px] font-bold"><FilePlus2 className="w-4 h-4"/> Ingest a source</div>
            <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Document title" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-2 text-xs"/>
            <textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={30000} rows={5} placeholder="Paste technical notes or Markdown (up to 30,000 characters)…" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-2 text-xs"/>
            <button type="button" onClick={() => void saveDocument()} disabled={loading || !title.trim() || !content.trim()} className="rounded-lg bg-emerald-700 disabled:opacity-40 text-white px-3 py-2 text-xs font-bold">Chunk, embed and save</button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3">
          <h3 className="text-xs font-bold">2 · Grounded generation</h3>
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={3} maxLength={1000} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-xs"/>
          <button type="button" onClick={() => void ask()} disabled={loading || !question.trim() || !documents.length} className="rounded-lg bg-slate-900 dark:bg-emerald-700 text-white px-3 py-2 text-xs font-bold disabled:opacity-40 inline-flex items-center gap-2"><MessageCircle className="w-3.5 h-3.5"/> Retrieve and generate answer</button>
          {answer && <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
            <p className="text-xs leading-5 whitespace-pre-wrap">{answer.answer}</p>
            <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Sources used · {answer.citations.length}</div>
            {answer.citations.map((citation) => <div key={citation.id} className="border-l-2 border-emerald-500 pl-2"><div className="text-[10px] font-semibold">[{citation.id}] {citation.title}</div><p className="text-[10px] leading-4 text-slate-500 mt-1">{citation.text}</p></div>)}
            <div className="text-[10px] text-slate-500">Retrieved {answer.retrievedCount} passages{answer.model ? ' · ' + answer.model : ''}</div>
          </div>}
        </div>
      </div>
      <p role="status" className="text-[10px] text-slate-500">{status}</p>
      <p className="text-[10px] leading-5 text-slate-500">Security boundary: every document query and deletion is scoped to the authenticated user on the server. Embedding and generation credentials remain server-side. This version persists source chunks and vectors in MongoDB and ranks them in application memory; it is not yet a managed vector-index deployment or a compliance-certified multi-tenant service.</p>
    </section>
  );
}
