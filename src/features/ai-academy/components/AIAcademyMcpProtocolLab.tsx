import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, CircleAlert, Play, ShieldCheck, Workflow } from 'lucide-react';
import { MCP_PROTOCOL_VERSION, createMcpSession, processMcpMessage, runMcpHappyPath } from '../services/aiAcademyMcpProtocolLab';

export function AIAcademyMcpProtocolLab() {
  const [scenario, setScenario] = useState<'happy' | 'denied' | 'invalid'>('happy');
  const [run, setRun] = useState(0);
  const steps = useMemo(() => {
    if (scenario === 'happy') return runMcpHappyPath();
    const state = { ...createMcpSession(scenario === 'denied' ? [] : ['add_numbers']), initialized: true, negotiatedVersion: MCP_PROTOCOL_VERSION };
    const exchange = processMcpMessage(
      scenario === 'denied'
        ? { jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'add_numbers', arguments: { a: 2, b: 3 } } }
        : { jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'add_numbers', arguments: { a: '2', b: 3 } } },
      state
    );
    return [{ method: 'tools/call', requestId: 9, response: exchange.response, trace: exchange.trace }];
  }, [scenario, run]);
  return <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><Workflow className="w-4 h-4"/> Phase 9.10 · MCP protocol engineering</div><h2 className="text-xl font-bold mt-1">Understand the Model Context Protocol lifecycle</h2><p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">Trace JSON-RPC messages from initialization and capability negotiation to tool discovery and execution. This is a deterministic local simulator—not a live MCP client or server.</p></div>
      <span className="text-xs font-mono rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-1">{MCP_PROTOCOL_VERSION}</span>
    </div>
    <div className="flex flex-wrap gap-2">
      {(['happy','denied','invalid'] as const).map((item) => <button key={item} type="button" onClick={() => setScenario(item)} className={`rounded-lg px-3 py-2 text-xs font-semibold border ${scenario === item ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40' : 'border-slate-200 dark:border-slate-700'}`}>{item === 'happy' ? 'Successful lifecycle' : item === 'denied' ? 'Permission denied' : 'Invalid tool arguments'}</button>)}
      <button type="button" onClick={() => setRun((value) => value + 1)} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 text-white px-3 py-2 text-xs font-semibold"><Play className="w-3.5 h-3.5"/> Replay trace</button>
    </div>
    <div className="space-y-3">
      {steps.map((step, index) => <div key={`${step.method}-${index}-${run}`} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="w-4 h-4 text-emerald-600"/> {String(step.method)}</div><span className="text-[11px] font-mono text-slate-500">{step.requestId === null ? 'notification · no id' : `request id: ${String(step.requestId)}`}</span></div>
        <div className="text-xs text-slate-600 dark:text-slate-300">{step.trace.join(' ')}</div>
        {step.response ? <pre className="overflow-x-auto rounded-lg bg-slate-950 text-emerald-200 p-3 text-[11px] leading-5">{JSON.stringify(step.response, null, 2)}</pre> : <div className="text-xs text-slate-500 italic">No response is sent for this notification.</div>}
      </div>)}
    </div>
    <div className="grid sm:grid-cols-2 gap-3">
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><Activity className="w-4 h-4"/> Transport mental model</div><p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-5">stdio is commonly used for a local process; Streamable HTTP supports networked client/server communication. The protocol messages are independent of the transport.</p></div>
      <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="w-4 h-4"/> Security boundary</div><p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-5">Treat tool and resource content as untrusted input. Enforce authorization on the server, validate schemas, protect secrets, validate HTTP origins, and require approval for consequential actions.</p></div>
    </div>
    <p className="flex items-center gap-2 text-[11px] text-slate-500"><CircleAlert className="w-3.5 h-3.5"/> JSON-RPC request IDs correlate responses; notifications omit IDs and must not receive responses.</p>
  </section>;
}
