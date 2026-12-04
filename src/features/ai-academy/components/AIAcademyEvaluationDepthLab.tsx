import { useMemo } from 'react';
import { BarChart3, Database, FileJson, FlaskConical, ShieldCheck } from 'lucide-react';
import { calculateWilsonInterval, evaluateRetrievalRanking, validateEvaluationDataset, validateEvaluationManifest, validateStructuredOutput } from '../services/aiAcademyTestingPatterns';

const sampleDataset = {
  id: 'support-rag-golden',
  version: '1.2.0',
  sourceDescription: 'Synthetic customer-support question set authored for this lab',
  purpose: 'Regression-test retrieval of policy and troubleshooting facts',
  consentBasis: 'Synthetic data; no customer records',
  cases: [
    { id: 'refund-window', query: 'How long do I have to request a refund?', expectedFacts: ['30-day refund window'], relevantDocumentIds: ['refund-policy'], risk: 'low' as const },
    { id: 'account-recovery', query: 'How can an account owner recover access?', expectedFacts: ['identity verification'], relevantDocumentIds: ['recovery-guide', 'security-policy'], risk: 'high' as const },
    { id: 'data-export', query: 'Can I export my personal data?', expectedFacts: ['authenticated export request'], relevantDocumentIds: ['privacy-policy'], risk: 'high' as const }
  ]
};
const sampleManifest = { runId: 'run-local-001', datasetId: sampleDataset.id, datasetVersion: sampleDataset.version, commitSha: 'a1b2c3d', modelVersion: 'fake-provider-v1', promptVersion: 'support-assistant-v4', configFingerprint: 'retrieval-topk-5-reranker-off', seed: 42 };
export function AIAcademyEvaluationDepthLab() {
  const datasetErrors = validateEvaluationDataset(sampleDataset);
  const manifestErrors = validateEvaluationManifest(sampleManifest);
  const retrieval = evaluateRetrievalRanking(['refund-policy'], ['faq-general','refund-policy','old-policy'], 3);
  const structuredErrors = validateStructuredOutput({ answer: '30 days', citations: ['refund-policy'], confidence: 0.92 }, { required: { answer: 'string', citations: 'array', confidence: 'number' }, allowAdditionalProperties: false });
  const confidence = calculateWilsonInterval(7, 8);
  const rows = useMemo(() => [
    ['Precision@3', retrieval.precisionAtK.toFixed(2)],
    ['Recall@3', retrieval.recallAtK.toFixed(2)],
    ['MRR', retrieval.reciprocalRank.toFixed(2)],
    ['nDCG@3', retrieval.ndcgAtK.toFixed(2)]
  ], [retrieval.precisionAtK, retrieval.recallAtK, retrieval.reciprocalRank, retrieval.ndcgAtK]);
  const checks = [
    ['Dataset provenance and version', datasetErrors],
    ['Run manifest reproducibility', manifestErrors],
    ['Strict structured-output contract', structuredErrors]
  ] as const;
  return <section className="rounded-2xl border border-cyan-200 dark:border-cyan-900 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5">
    <div className="flex flex-wrap justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold tracking-wider text-cyan-700 dark:text-cyan-300"><FlaskConical className="w-4 h-4"/> PHASE 10.4 · EVALUATION ENGINEERING DEEP DIVE</div><h2 className="text-xl font-bold mt-2">Evaluation datasets, retrieval metrics &amp; reproducibility</h2><p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-3xl">Go beyond a single pass-rate score: validate benchmark provenance, enforce output contracts, inspect retrieval ranking and report uncertainty.</p></div><span className="text-xs rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-200 px-3 py-2">Synthetic fixtures · offline</span></div>
    <div className="grid lg:grid-cols-3 gap-3">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><div className="flex gap-2 items-center font-bold text-sm"><Database className="w-4 h-4"/> Dataset contract</div><p className="text-xs text-slate-500 mt-2">{sampleDataset.id} · v{sampleDataset.version}</p><p className="text-xs mt-2">{sampleDataset.cases.length} cases · {sampleDataset.cases.filter(x=>x.risk==='high').length} high-risk</p><p className="text-[11px] text-slate-500 mt-2">Provenance: {sampleDataset.sourceDescription}</p></div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><div className="flex gap-2 items-center font-bold text-sm"><FileJson className="w-4 h-4"/> Structured output</div><p className="text-xs text-slate-500 mt-2">Strict fields: answer, citations, confidence</p><p className="text-xs mt-2">{structuredErrors.length===0?'Schema contract passed':'Schema contract failed'}</p><p className="text-[11px] text-slate-500 mt-2">No implicit coercion; unexpected keys are rejected.</p></div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><div className="flex gap-2 items-center font-bold text-sm"><ShieldCheck className="w-4 h-4"/> Confidence interval</div><p className="text-xs text-slate-500 mt-2">7 / 8 observed successes</p><p className="text-sm font-bold mt-2">{(confidence.lower*100).toFixed(1)}%–{(confidence.upper*100).toFixed(1)}%</p><p className="text-[11px] text-slate-500 mt-2">Wilson 95% interval; small samples remain uncertain.</p></div>
    </div>
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><h3 className="flex items-center gap-2 font-bold text-sm"><BarChart3 className="w-4 h-4"/> Retrieval ranking benchmark</h3><p className="text-xs text-slate-500 mt-1">Relevant document: refund-policy · ranked: faq-general, refund-policy, old-policy</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">{rows.map(([label,value])=><div key={label} className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3"><div className="text-xs text-slate-500">{label}</div><div className="text-lg font-bold tabular-nums mt-1">{value}</div></div>)}</div><p className="text-[11px] text-slate-500 mt-3">Precision@k divides by k; recall@k divides by all relevant documents; MRR rewards the first relevant result; nDCG rewards relevant results near the top.</p></div>
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2"><h3 className="font-bold text-sm">Reproducibility manifest &amp; contract checks</h3><p className="text-[11px] text-slate-500">Run: {sampleManifest.runId} · commit {sampleManifest.commitSha} · fake model {sampleManifest.modelVersion} · prompt {sampleManifest.promptVersion} · seed {sampleManifest.seed}</p>{checks.map(([label,errors])=><div key={label} className="flex flex-wrap justify-between gap-2 text-xs"><span>{label}</span><span className={errors.length?'text-rose-600':'text-emerald-600'}>{errors.length?errors.join('; '):'PASS'}</span></div>)}</div>
    <p className="text-[11px] text-slate-500">The manifest records identifiers and configuration labels, not prompt contents, credentials or private examples. A confidence interval describes sampling uncertainty; it does not correct dataset bias or judge-model error.</p>
  </section>;
}
