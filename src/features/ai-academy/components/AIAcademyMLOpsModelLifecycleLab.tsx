import { useMemo, useState } from 'react';
import { Activity, GitBranch, ShieldCheck, RotateCcw } from 'lucide-react';
import { simulateModelLifecycle, type LifecycleScenario } from '../services/aiAcademyMLOpsModelLifecycleLab';

const scenarios: { id: LifecycleScenario; label: string }[] = [
  { id: 'experiment-comparison', label: 'Experiments' }, { id: 'registry-promotion', label: 'Registry gates' }, { id: 'drift-retraining', label: 'Drift & retraining' }, { id: 'rollback', label: 'Rollback' },
];
export function AIAcademyMLOpsModelLifecycleLab() {
  const [scenario, setScenario] = useState<LifecycleScenario>('experiment-comparison');
  const report = useMemo(() => simulateModelLifecycle(scenario), [scenario]);
  const metrics = [['Champion score', report.metrics.championScore.toFixed(3)], ['Challenger score', report.metrics.challengerScore.toFixed(3)], ['Drift index', report.metrics.driftIndex.toFixed(3)], ['Estimated cost', `$${report.metrics.estimatedCostUsd.toFixed(2)} / 1K`]];
  return <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"><GitBranch className="w-4 h-4"/> Phase 9.15 · Production MLOps</div>
    <div><h2 className="text-xl font-bold">Operate the complete model lifecycle</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-3xl">Track experiments, preserve dataset lineage, gate registry promotions, detect drift, retrain safely and recover with immutable rollback targets.</p></div>
    <div className="flex flex-wrap gap-2">{scenarios.map((item) => <button key={item.id} type="button" onClick={() => setScenario(item.id)} aria-pressed={scenario === item.id} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${scenario === item.id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 dark:border-slate-700'}`}>{item.label}</button>)}</div>
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4"><h3 className="font-semibold">{report.title}</h3><p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{report.summary}</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">{metrics.map(([label,value]) => <div key={label} className="rounded-lg bg-white dark:bg-slate-900 p-3"><div className="font-bold tabular-nums">{value}</div><div className="text-[11px] text-slate-500">{label}</div></div>)}</div></div>
    <div className="grid md:grid-cols-2 gap-4"><div><h4 className="flex items-center gap-2 text-sm font-semibold mb-2"><Activity className="w-4 h-4"/> Lifecycle timeline</h4><ol className="space-y-2">{report.timeline.map((step,index) => <li key={step} className="flex gap-2 text-xs text-slate-600 dark:text-slate-300"><span className="shrink-0 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 w-5 h-5 grid place-items-center font-bold">{index+1}</span>{step}</li>)}</ol></div><div><h4 className="flex items-center gap-2 text-sm font-semibold mb-2"><ShieldCheck className="w-4 h-4"/> Engineering guardrails</h4><ul className="space-y-2">{report.guardrails.map((item) => <li key={item} className="text-xs text-slate-600 dark:text-slate-300">• {item}</li>)}</ul></div></div>
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><RotateCcw className="w-4 h-4"/> Lifecycle decision</div><p className="text-sm mt-1">{report.decision}</p></div>
    <p className="text-[11px] text-slate-500">Offline deterministic teaching simulation. It does not train, register, deploy or modify real models. Scores, drift and cost are illustrative, not benchmark or cloud-price claims.</p>
  </section>;
}
