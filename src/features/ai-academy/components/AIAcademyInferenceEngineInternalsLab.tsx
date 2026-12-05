import { useMemo, useState } from 'react';
import { Activity, Boxes, Cpu, Gauge, Layers3, Network, Zap } from 'lucide-react';
import { simulateInferenceEngine } from '../services/aiAcademyInferenceEngineInternals';

export function AIAcademyInferenceEngineInternalsLab() {
  const [promptTokens, setPromptTokens] = useState(4096);
  const [outputTokens, setOutputTokens] = useState(512);
  const [concurrency, setConcurrency] = useState(16);
  const [blockSize, setBlockSize] = useState<16 | 32 | 64>(16);
  const [kvCacheGb, setKvCacheGb] = useState(8);
  const [prefixReuseTokens, setPrefixReuseTokens] = useState(1024);
  const [chunkedPrefill, setChunkedPrefill] = useState(true);
  const [continuousBatching, setContinuousBatching] = useState(true);
  const [cudaGraphs, setCudaGraphs] = useState(true);
  const report = useMemo(() => simulateInferenceEngine({
    promptTokens, outputTokens, concurrency, blockSize, kvCacheGb, prefixReuseTokens,
    chunkedPrefill, continuousBatching, cudaGraphs,
  }), [promptTokens, outputTokens, concurrency, blockSize, kvCacheGb, prefixReuseTokens, chunkedPrefill, continuousBatching, cudaGraphs]);
  const m = report.metrics;
  const toggleClass = (enabled: boolean) => enabled
    ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200'
    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300';
  const metric = (label: string, value: string, hint: string) => (
    <div key={label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3">
      <div className="text-lg font-bold tabular-nums">{value}</div>
      <div className="text-xs font-semibold">{label}</div>
      <div className="text-[10px] text-slate-500 mt-1">{hint}</div>
    </div>
  );
  return <section className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"><Cpu className="w-4 h-4"/> Inference engine internals · interactive lab</div>
        <h3 className="text-xl font-bold mt-1">Inside a production-style LLM request</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">Explore prefill, decode, paged KV-cache allocation, prefix reuse, continuous batching, chunked prefill and CUDA Graphs. Change the workload and see how memory and latency estimates respond.</p>
      </div>
      <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${report.status === 'kv_cache_pressure' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'}`}>
        {report.status === 'kv_cache_pressure' ? 'KV-cache budget exceeded' : 'Within estimated KV budget'}
      </span>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
      {report.stages.map((stage, index) => <div key={stage.name} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="text-[10px] uppercase tracking-wide text-indigo-600 dark:text-indigo-300 font-bold">Stage {index + 1}</div>
        <div className="text-sm font-bold mt-1">{stage.name}</div>
        <p className="text-[11px] text-slate-500 mt-1">{stage.detail}</p>
      </div>)}
    </div>

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <label className="text-xs font-semibold">Prompt tokens: <strong>{promptTokens.toLocaleString()}</strong><input aria-label="Prompt tokens" className="block w-full mt-2" type="range" min="256" max="16384" step="256" value={promptTokens} onChange={e => setPromptTokens(Number(e.target.value))}/></label>
      <label className="text-xs font-semibold">Output tokens: <strong>{outputTokens.toLocaleString()}</strong><input aria-label="Output tokens" className="block w-full mt-2" type="range" min="64" max="2048" step="64" value={outputTokens} onChange={e => setOutputTokens(Number(e.target.value))}/></label>
      <label className="text-xs font-semibold">Concurrent sequences: <strong>{concurrency}</strong><input aria-label="Concurrent sequences" className="block w-full mt-2" type="range" min="1" max="64" value={concurrency} onChange={e => setConcurrency(Number(e.target.value))}/></label>
      <label className="text-xs font-semibold">KV-cache budget: <strong>{kvCacheGb} GB</strong><input aria-label="KV cache budget" className="block w-full mt-2" type="range" min="1" max="32" value={kvCacheGb} onChange={e => setKvCacheGb(Number(e.target.value))}/></label>
      <label className="text-xs font-semibold">Reusable prefix: <strong>{prefixReuseTokens.toLocaleString()} tokens</strong><input aria-label="Reusable prefix tokens" className="block w-full mt-2" type="range" min="0" max="8192" step="256" value={Math.min(prefixReuseTokens, promptTokens)} onChange={e => setPrefixReuseTokens(Number(e.target.value))}/></label>
      <label className="text-xs font-semibold">Paged block size<select aria-label="Paged block size" value={blockSize} onChange={e => setBlockSize(Number(e.target.value) as 16 | 32 | 64)} className="block w-full mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-2"><option value="16">16 tokens</option><option value="32">32 tokens</option><option value="64">64 tokens</option></select></label>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <button type="button" aria-pressed={continuousBatching} onClick={() => setContinuousBatching(v => !v)} className={`rounded-xl border p-3 text-left ${toggleClass(continuousBatching)}`}><span className="flex items-center gap-2 text-sm font-semibold"><Layers3 className="w-4 h-4"/> Continuous batching</span><span className="block text-[11px] mt-1">Admit new work as sequences finish</span></button>
      <button type="button" aria-pressed={chunkedPrefill} onClick={() => setChunkedPrefill(v => !v)} className={`rounded-xl border p-3 text-left ${toggleClass(chunkedPrefill)}`}><span className="flex items-center gap-2 text-sm font-semibold"><Boxes className="w-4 h-4"/> Chunked prefill</span><span className="block text-[11px] mt-1">Break long prompts into scheduler-friendly chunks</span></button>
      <button type="button" aria-pressed={cudaGraphs} onClick={() => setCudaGraphs(v => !v)} className={`rounded-xl border p-3 text-left ${toggleClass(cudaGraphs)}`}><span className="flex items-center gap-2 text-sm font-semibold"><Zap className="w-4 h-4"/> CUDA Graphs</span><span className="block text-[11px] mt-1">Model lower repeated launch overhead</span></button>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {metric('KV cache required', `${m.kvRequiredGb} GB`, `${m.kvUtilizationPct}% of configured budget`)}
      {metric('KV bytes / token', `${(m.kvBytesPerToken / 1024).toFixed(0)} KiB`, 'K + V across all layers')}
      {metric('Paged block waste', `${m.blockWastePct}%`, `${m.allocatedKvTokens.toLocaleString()} allocated token slots`)}
      {metric('Prefix prefill saved', `${(prefixReuseTokens * Math.max(0, concurrency - 1)).toLocaleString()}`, 'Repeated prompt tokens avoided')}
      {metric('Effective prefill', `${m.effectivePrefillTokens.toLocaleString()} tokens`, `${m.prefillMs} ms estimated prefill`)}
      {metric('Time to first token', `${m.estimatedTtftMs} ms`, 'Includes simplified scheduler overhead')}
      {metric('Decode throughput', `${m.decodeTokensPerSecond} tok/s`, 'Illustrative aggregate rate')}
      {metric('Estimated p95', `${m.estimatedP95Ms} ms`, 'Simplified end-to-end estimate')}
    </div>

    <div className="grid sm:grid-cols-2 gap-3">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center gap-2 text-sm font-semibold"><Activity className="w-4 h-4"/> Scheduler snapshot</div>
        <div className="grid grid-cols-2 gap-2 mt-3 text-center">
          <div className="rounded-lg bg-slate-100 dark:bg-slate-800 p-2"><div className="text-xl font-bold">{m.activeSequences}</div><div className="text-[11px] text-slate-500">Active sequences</div></div>
          <div className="rounded-lg bg-slate-100 dark:bg-slate-800 p-2"><div className="text-xl font-bold">{m.queuedSequences}</div><div className="text-[11px] text-slate-500">Queued sequences</div></div>
        </div>
        <p className="text-[11px] text-slate-500 mt-2">The active-sequence cap is a teaching simplification, not a runtime scheduler limit.</p>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center gap-2 text-sm font-semibold"><Network className="w-4 h-4"/> Engine recommendations</div>
        <ul className="mt-2 space-y-1">{report.recommendations.map(item => <li key={item} className="text-xs text-slate-600 dark:text-slate-300">• {item}</li>)}</ul>
      </div>
    </div>
    <details className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
      <summary className="cursor-pointer text-sm font-semibold"><Gauge className="w-4 h-4 inline mr-2"/>Model assumptions and limitations</summary>
      <ul className="mt-2 space-y-1">{report.assumptions.map(item => <li key={item} className="text-xs text-slate-500">• {item}</li>)}</ul>
    </details>
  </section>;
}
