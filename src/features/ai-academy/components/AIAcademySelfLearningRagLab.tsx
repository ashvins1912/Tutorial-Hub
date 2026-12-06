import { useMemo, useState } from 'react';
import { CheckCircle2, GitBranch, Layers3, RefreshCw, Sparkles } from 'lucide-react';
import {
  createReflection, consolidateReflections, KNOWLEDGE_TYPE_WEIGHTS,
  type ReflectionRecord,
} from '../services/aiAcademySelfLearningRag';

const FIXTURES = [
  { sourceId: 'raw:celery-redelivery', novelty: 'workers may receive a task more than once after acknowledgement failures', topic: 'at-least-once task delivery', relatedSourceIds: ['raw:worker-crash'], relatedTopics: ['worker crash recovery'], openQuestion: 'whether every reflection write has a stable idempotency key' },
  { sourceId: 'raw:db-uniqueness', novelty: 'database uniqueness constraints prevent concurrent duplicate derived records', topic: 'idempotent persistence', relatedSourceIds: ['raw:celery-redelivery'], relatedTopics: ['task retries and worker crash recovery'], openQuestion: 'how concurrent consolidation claims are serialized without long database locks' },
  { sourceId: 'raw:summary-lineage', novelty: 'normalized lineage makes derived summaries auditable and invalidatable', topic: 'derived knowledge provenance', relatedSourceIds: ['raw:db-uniqueness'], relatedTopics: ['unique writes and transactional commits'], openQuestion: 'how source deletion invalidates every dependent summary and cache' },
];

export function AIAcademySelfLearningRagLab() {
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [summary, setSummary] = useState<ReturnType<typeof consolidateReflections> | null>(null);
  const [status, setStatus] = useState('Generate three independent reflections, then consolidate them.');
  const generated = useMemo(() => new Set(reflections.map((item) => item.id)), [reflections]);

  const addReflection = (index: number) => {
    const fixture = FIXTURES[index];
    const candidate = createReflection(fixture);
    if (generated.has(candidate.id)) {
      setStatus('Duplicate blocked: this source set already has a reflection identity.');
      return;
    }
    setReflections((current) => [...current, candidate]);
    setSummary(null);
    setStatus('Reflection created in this browser-only teaching simulation. No model or database was called.');
  };

  const consolidate = () => {
    try {
      setSummary(consolidateReflections(reflections));
      setStatus('Consolidation complete. Inspect the source lineage below.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Consolidation failed.');
    }
  };

  const reset = () => {
    setReflections([]);
    setSummary(null);
    setStatus('Simulation reset. Generate three independent reflections, then consolidate them.');
  };

  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4" aria-labelledby="self-learning-rag-lab-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><Sparkles className="w-4 h-4"/> Interactive knowledge-memory lab</div>
          <h2 id="self-learning-rag-lab-title" className="text-xl font-bold mt-1">Reflection → consolidation → lineage</h2>
          <p className="text-xs text-slate-500 mt-1">Explore the lifecycle of derived knowledge, duplicate protection and source traceability.</p>
        </div>
        <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold"><RefreshCw className="w-3.5 h-3.5"/> Reset</button>
      </div>

      <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs leading-5 text-amber-900 dark:text-amber-200">
        Teaching simulation only: reflections are deterministic examples, not live LLM output. Records stay in component memory and are not persisted to PostgreSQL or sent to a worker.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {FIXTURES.map((fixture, index) => (
          <article key={fixture.sourceId} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Raw source {index + 1}</div>
            <h3 className="font-semibold text-sm">{fixture.sourceId.replace('raw:', '').replaceAll('-', ' ')}</h3>
            <p className="text-xs text-slate-500 leading-5">{fixture.novelty}.</p>
            <button type="button" onClick={() => addReflection(index)} disabled={generated.has(`reflection:${[fixture.sourceId, ...fixture.relatedSourceIds].sort().join('+')}`)} className="w-full rounded-lg bg-violet-700 disabled:opacity-50 text-white px-3 py-2 text-xs font-bold">
              {generated.has(`reflection:${[fixture.sourceId, ...fixture.relatedSourceIds].sort().join('+')}`) ? 'Reflection generated' : 'Generate reflection'}
            </button>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-600 dark:text-slate-300" role="status">{status}</div>
        <button type="button" onClick={consolidate} disabled={reflections.length < 3} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 px-3 py-2 text-xs font-bold disabled:opacity-40"><Layers3 className="w-4 h-4"/> Consolidate {reflections.length}/3</button>
      </div>

      {reflections.length > 0 && <div className="space-y-2">
        <h3 className="font-bold text-sm">Derived reflections</h3>
        {reflections.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300"><CheckCircle2 className="w-3.5 h-3.5"/> {item.id}</div>
          <ol className="list-decimal pl-5 mt-2 space-y-1 text-xs leading-5">{item.sentences.map((sentence) => <li key={sentence}>{sentence}</li>)}</ol>
          <div className="mt-2 text-[10px] text-slate-500">Sources: {item.sourceIds.join(' · ')}</div>
        </article>)}
      </div>}

      {summary && <article className="rounded-xl border border-emerald-300 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300"><GitBranch className="w-4 h-4"/> Consolidated summary</div>
        <p className="text-sm leading-6">{summary.content}</p>
        <div className="text-xs font-mono break-all">{summary.id}</div>
        <div className="text-xs text-slate-600 dark:text-slate-300">Direct lineage: {summary.sourceIds.length} source reflection links</div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">{summary.sourceIds.map((sourceId) => <li key={sourceId} className="rounded bg-white/70 dark:bg-slate-900/70 p-2">{sourceId}</li>)}</ul>
        <div className="text-xs text-slate-600 dark:text-slate-300 mt-2">Transitive raw evidence: {summary.evidenceSourceIds.length} records</div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">{summary.evidenceSourceIds.map((sourceId) => <li key={sourceId} className="rounded bg-white/70 dark:bg-slate-900/70 p-2">{sourceId}</li>)}</ul>
      </article>}

      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
        <h3 className="font-bold text-xs mb-2">Retrieval score thought experiment</h3>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {(['raw', 'reflection', 'summary'] as const).map((kind) => <div key={kind} className="rounded-lg border border-slate-200 dark:border-slate-700 p-2"><div className="font-semibold capitalize">{kind}</div><div className="font-mono mt-1">0.72 × {KNOWLEDGE_TYPE_WEIGHTS[kind]} = {(0.72 * KNOWLEDGE_TYPE_WEIGHTS[kind]).toFixed(3)}</div></div>)}
        </div>
        <p className="text-[10px] text-slate-500 mt-2">Type boosts are a heuristic, not calibrated relevance probabilities. Always evaluate ranking and resolve derived results back to primary evidence.</p>
      </div>
    </section>
  );
}
