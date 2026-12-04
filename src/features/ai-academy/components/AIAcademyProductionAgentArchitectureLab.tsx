import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, CircleAlert, Clock3, LockKeyhole, Play, RotateCcw, ShieldCheck, Workflow } from 'lucide-react';
import { runProductionAgentArchitecture, type AgentScenario } from '../services/aiAcademyProductionAgentArchitectureLab';

const scenarios: { id: AgentScenario; label: string; description: string }[] = [
  { id: 'research', label: 'Research task', description: 'Plan, retrieve evidence, validate and answer.' },
  { id: 'approval', label: 'Approval gate', description: 'Pause before a state-changing inventory reservation.' },
  { id: 'recovery', label: 'Transient failure', description: 'Retry a read operation within bounded budgets.' },
  { id: 'prompt-injection', label: 'Prompt injection', description: 'Treat hostile retrieved text as untrusted evidence.' },
];

export function AIAcademyProductionAgentArchitectureLab() {
  const [scenario, setScenario] = useState<AgentScenario>('research');
  const [approvalGranted, setApprovalGranted] = useState(false);
  const [maxSteps, setMaxSteps] = useState(8);
  const [toolBudget, setToolBudget] = useState(5);
  const [runNumber, setRunNumber] = useState(0);
  const result = useMemo(() => runProductionAgentArchitecture(scenario, { approvalGranted, maxSteps, toolBudget }), [scenario, approvalGranted, maxSteps, toolBudget, runNumber]);
  const statusLabel = result.status === 'succeeded' ? 'Completed' : result.status === 'waiting_approval' ? 'Awaiting approval' : result.status === 'blocked' ? 'Blocked' : 'Failed';
  return <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"><Workflow className="w-4 h-4"/> Phase 9.11 · Production agent architecture</div><h2 className="text-xl font-bold mt-1">Design a reliable agent runtime</h2><p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">Explore planning, policy, tools, observations, memory checkpoints, evaluation and failure recovery in a deterministic offline simulation.</p></div>
      <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-semibold">{statusLabel}</span>
    </div>
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
      {scenarios.map((item) => <button key={item.id} type="button" onClick={() => { setScenario(item.id); setApprovalGranted(false); }} className={`rounded-xl border p-3 text-left ${scenario === item.id ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30' : 'border-slate-200 dark:border-slate-700'}`}><span className="block text-sm font-semibold">{item.label}</span><span className="block text-xs text-slate-500 mt-1 leading-5">{item.description}</span></button>)}
    </div>
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-xs text-slate-600 dark:text-slate-300">Maximum steps<select value={maxSteps} onChange={(event) => setMaxSteps(Number(event.target.value))} className="block mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-2"><option value={3}>3</option><option value={5}>5</option><option value={8}>8</option></select></label>
      <label className="text-xs text-slate-600 dark:text-slate-300">Tool-call budget<select value={toolBudget} onChange={(event) => setToolBudget(Number(event.target.value))} className="block mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-2"><option value={1}>1</option><option value={2}>2</option><option value={5}>5</option></select></label>
      {scenario === 'approval' && <label className="flex items-center gap-2 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-800 px-3 py-2"><input type="checkbox" checked={approvalGranted} onChange={(event) => setApprovalGranted(event.target.checked)}/> Approve exact inventory action</label>}
      <button type="button" onClick={() => setRunNumber((value) => value + 1)} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 text-white px-3 py-2 text-xs font-semibold"><Play className="w-3.5 h-3.5"/> Run simulation</button>
      <button type="button" onClick={() => { setApprovalGranted(false); setMaxSteps(8); setToolBudget(5); setRunNumber((value) => value + 1); }} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold"><RotateCcw className="w-3.5 h-3.5"/> Reset</button>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3"><div className="text-lg font-bold tabular-nums">{result.metrics.executedSteps}</div><div className="text-[11px] text-slate-500">Steps executed</div></div>
      <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3"><div className="text-lg font-bold tabular-nums">{result.metrics.toolCalls}</div><div className="text-[11px] text-slate-500">Tool calls</div></div>
      <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3"><div className="text-lg font-bold tabular-nums">{result.metrics.retries}</div><div className="text-[11px] text-slate-500">Retries</div></div>
      <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3"><div className="text-lg font-bold tabular-nums">{result.metrics.budgetUsed}/{result.metrics.budgetLimit}</div><div className="text-[11px] text-slate-500">Budget used</div></div>
      <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3"><div className="text-lg font-bold tabular-nums">{Math.round(result.metrics.evaluationScore * 100)}%</div><div className="text-[11px] text-slate-500">Eval score</div></div>
    </div>
    <div className="space-y-2">
      {result.steps.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className={`w-4 h-4 ${item.status === 'waiting_approval' ? 'text-amber-600' : item.status === 'blocked' || item.status === 'failed' ? 'text-rose-600' : 'text-emerald-600'}`}/>{item.stage}</div><span className="text-[11px] font-mono text-slate-500">{item.status.replace('_', ' ')} · {item.durationMs} ms</span></div>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.detail}</p><p className="text-xs text-slate-500 mt-1">{item.evidence}</p>
      </div>)}
    </div>
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2"><div className="flex items-center gap-2 text-sm font-semibold"><Activity className="w-4 h-4"/> Agent response</div><p className="text-sm leading-6">{result.finalAnswer}</p><div className="text-[11px] text-slate-500 font-mono">Run: {result.checkpoint.runId} · Idempotency: {result.checkpoint.idempotencyKey}</div></div>
    <div className="grid sm:grid-cols-2 gap-3">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><LockKeyhole className="w-4 h-4"/> Security invariants</div><ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">{result.security.map((item) => <li key={item}>• {item}</li>)}</ul></div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="w-4 h-4"/> Resume checkpoint</div><p className="text-xs text-slate-600 dark:text-slate-300 mt-2">Completed stages: {result.checkpoint.completedStepIds.join(', ') || 'none'}</p><p className="text-xs text-slate-500 mt-1">A production resume must verify the caller, re-check permissions, and reconcile idempotency before repeating side effects.</p></div>
    </div>
    <p className="flex items-center gap-2 text-[11px] text-slate-500"><CircleAlert className="w-3.5 h-3.5"/> This simulator does not call an LLM, external tool, database or service. Metrics and timings are illustrative.</p>
  </section>;
}
