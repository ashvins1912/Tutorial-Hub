import { useMemo, useState } from 'react';
import { Bot, ShieldCheck, Play, RotateCcw, LockKeyhole, Wrench } from 'lucide-react';
import { getAgentToolCatalog, runAgentToolCalls, type AgentToolName, type ToolCall } from '../services/aiAcademyAgentToolCallingLab';

const examples: Record<string, ToolCall[]> = {
  research: [
    { id: 'call-search', tool: 'search_docs', input: { query: 'RAG security' } },
    { id: 'call-calc', tool: 'calculator', input: { expression: '(128 * 4) / 2' } },
  ],
  profile: [{ id: 'call-profile', tool: 'read_profile', input: { field: 'level' } }],
  action: [{ id: 'call-ticket', tool: 'create_ticket', input: { title: 'Review retrieval permissions', description: 'Check that every search is scoped to the authenticated tenant.' } }],
};

export function AIAcademyAgentToolCallingLab() {
  const [example, setExample] = useState('research');
  const [allowed, setAllowed] = useState<AgentToolName[]>(['search_docs', 'calculator', 'read_profile']);
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const [retryDemo, setRetryDemo] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [ran, setRan] = useState(false);
  const catalog = useMemo(() => getAgentToolCatalog(), []);
  const calls = examples[example];
  const result = useMemo(() => ran ? runAgentToolCalls(calls, {
    allowedTools: allowed,
    confirmedCallIds: confirmed,
    maxRetries: 1,
    failFirstAttemptFor: retryDemo ? calls.map((call) => call.id) : [],
  }) : null, [calls, allowed, confirmed, retryDemo, ran, runKey]);

  const run = () => { setRan(true); setRunKey((value) => value + 1); };
  const reset = () => { setConfirmed([]); setRan(false); setRetryDemo(false); setRunKey((value) => value + 1); };

  return (
    <section className="rounded-2xl border border-cyan-200 dark:border-cyan-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4" aria-labelledby="ai-academy-agent-tools-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-cyan-700 dark:text-cyan-300"><Bot className="w-4 h-4"/> Agent engineering lab · Phase 9.9</div>
          <h2 id="ai-academy-agent-tools-title" className="text-xl font-bold mt-1">Agent tool-calling &amp; orchestration</h2>
          <p className="text-xs text-slate-500 mt-1">Trace the control loop from proposed tool call to validation, permission checks, execution, retries and result handling.</p>
        </div>
        <span className="rounded-lg border border-cyan-200 dark:border-cyan-800 px-2 py-1 text-[10px] text-slate-500"><ShieldCheck className="inline w-3.5 h-3.5 mr-1"/>Sandbox only</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-bold">1 · Choose a tool-call plan</h3><select value={example} onChange={(event) => { setExample(event.target.value); reset(); }} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-xs"><option value="research">Research + calculator</option><option value="profile">Read learner profile</option><option value="action">Create support ticket</option></select></div>
          <div className="space-y-2">
            {calls.map((call) => <div key={call.id} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold font-mono">{call.tool}</span><span className="text-[10px] text-slate-500">{call.id}</span></div><pre className="mt-2 whitespace-pre-wrap break-words text-[10px] leading-4 text-slate-600 dark:text-slate-300">{JSON.stringify(call.input, null, 2)}</pre></div>)}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
            <h3 className="text-xs font-bold">2 · Tool permission allowlist</h3>
            {catalog.map((tool) => <label key={tool.name} className="flex items-start gap-2 text-[11px]"><input type="checkbox" checked={allowed.includes(tool.name)} onChange={(event) => setAllowed((current) => event.target.checked ? [...current, tool.name] : current.filter((item) => item !== tool.name))} className="mt-0.5"/><span><strong>{tool.name}</strong> — {tool.description} {tool.requiresConfirmation && <span className="text-amber-700 dark:text-amber-300">(confirmation required)</span>}</span></label>)}
          </div>
          <label className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300"><input type="checkbox" checked={retryDemo} onChange={(event) => { setRetryDemo(event.target.checked); setRan(false); setConfirmed([]); }}/><span>Simulate a transient failure on the first attempt (then retry once).</span></label>
          <div className="flex flex-wrap gap-2"><button type="button" onClick={run} className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-700 px-3 py-2 text-xs font-bold text-white"><Play className="w-3.5 h-3.5"/> Run orchestration</button><button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold"><RotateCcw className="w-3.5 h-3.5"/> Reset</button></div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3">
          <div className="flex items-center gap-2"><Wrench className="w-4 h-4 text-cyan-600"/><h3 className="text-xs font-bold">3 · Execution trace</h3></div>
          {!result && <p className="text-xs text-slate-500">Run a plan to inspect each orchestration event.</p>}
          {result?.trace.map((event, index) => <div key={index} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
            <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-mono text-slate-500">STEP {event.step} · {event.tool}</span><span className={`text-[10px] font-bold uppercase ${event.status === 'succeeded' ? 'text-emerald-700 dark:text-emerald-300' : event.status === 'denied' || event.status === 'failed' ? 'text-rose-600' : event.status === 'awaiting_confirmation' ? 'text-amber-700 dark:text-amber-300' : 'text-sky-700 dark:text-sky-300'}`}>{event.status}</span></div>
            <p className="text-[11px] leading-4 text-slate-600 dark:text-slate-300 mt-1">{event.detail}</p>
            {event.status === 'awaiting_confirmation' && <button type="button" onClick={() => { setConfirmed((current) => [...current, event.callId]); setRan(true); setRunKey((value) => value + 1); }} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-1.5 text-[10px] font-bold text-white"><LockKeyhole className="w-3 h-3"/> Confirm this action</button>}
          </div>)}
          {result && Object.entries(result.results).map(([id, value]) => <div key={id} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5"><div className="text-[10px] font-bold text-slate-500">RESULT · {id}</div><pre className="mt-1 whitespace-pre-wrap break-words text-[10px] leading-4">{JSON.stringify(value, null, 2)}</pre></div>)}
          {result?.stopped && <p role="status" className="text-[11px] text-amber-700 dark:text-amber-300">Execution paused until the user confirms the state-changing action.</p>}
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
        <h3 className="text-xs font-bold">Production architecture principles</h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-4 list-disc text-[11px] leading-5 text-slate-600 dark:text-slate-300">
          <li>Validate tool names and JSON schemas server-side; never trust model-generated arguments.</li>
          <li>Authorize every call against the authenticated user's permissions and resource scope.</li>
          <li>Require explicit confirmation for consequential or state-changing operations.</li>
          <li>Use bounded retries, timeouts, idempotency keys, rate limits and a maximum tool-call budget.</li>
          <li>Treat tool output as untrusted data and validate it before returning it to the model.</li>
          <li>Record trace IDs and outcomes while redacting secrets and sensitive payloads.</li>
        </ul>
        <p className="text-[10px] leading-4 text-amber-700 dark:text-amber-300">All tools in this lab are local deterministic simulations. No shell, network, filesystem, external account or real ticket system is accessed.</p>
      </div>
    </section>
  );
}
