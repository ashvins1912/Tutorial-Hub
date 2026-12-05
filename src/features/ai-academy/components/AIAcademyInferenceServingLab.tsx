import { useMemo, useState } from 'react';
import { Cpu, Gauge, HardDrive, Layers3, Network, ShieldCheck, Zap } from 'lucide-react';
import { simulateInferenceServing, type Accelerator, type Quantization, type ServingModel } from '../services/aiAcademyInferenceServingLab';
import { AIAcademyInferenceEngineInternalsLab } from './AIAcademyInferenceEngineInternalsLab';

export function AIAcademyInferenceServingLab() {
  const [model, setModel] = useState<ServingModel>('7b');
  const [quantization, setQuantization] = useState<Quantization>('fp16');
  const [accelerator, setAccelerator] = useState<Accelerator>('l4');
  const [gpuCount, setGpuCount] = useState(1);
  const [batchSize, setBatchSize] = useState(4);
  const [concurrency, setConcurrency] = useState(16);
  const [cacheHitRate, setCacheHitRate] = useState(20);
  const report = useMemo(() => simulateInferenceServing({ model, quantization, accelerator, gpuCount, batchSize, concurrency, cacheHitRate: cacheHitRate / 100 }), [model, quantization, accelerator, gpuCount, batchSize, concurrency, cacheHitRate]);
  const m = report.metrics;
  const statusText = report.status === 'memory_blocked' ? 'Memory limit exceeded' : report.status === 'scale_recommended' ? 'Scale recommended' : 'Within estimated capacity';
  return <><section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300"><Cpu className="w-4 h-4"/> Phase 9.14 · AI inference & serving</div><h2 className="text-xl font-bold mt-1">Optimize model serving under real constraints</h2><p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">Explore the trade-offs between model size, quantization, GPU memory, batching, concurrency, caching, throughput, tail latency and cost.</p></div><span className={`rounded-lg px-2 py-1 text-xs font-semibold ${report.status === 'memory_blocked' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300' : report.status === 'scale_recommended' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'}`}>{statusText}</span></div>
    <div className="grid sm:grid-cols-3 gap-3">
      <label className="text-xs font-semibold">Model<select value={model} onChange={(event) => setModel(event.target.value as ServingModel)} className="block w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-2"><option value="7b">7B parameters</option><option value="13b">13B parameters</option><option value="70b">70B parameters</option></select></label>
      <label className="text-xs font-semibold">Precision<select value={quantization} onChange={(event) => setQuantization(event.target.value as Quantization)} className="block w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-2"><option value="fp16">FP16</option><option value="int8">INT8</option><option value="int4">INT4</option></select></label>
      <label className="text-xs font-semibold">Accelerator<select value={accelerator} onChange={(event) => setAccelerator(event.target.value as Accelerator)} className="block w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-2"><option value="t4">NVIDIA T4 · 16 GB</option><option value="l4">NVIDIA L4 · 24 GB</option><option value="a100">NVIDIA A100 · 80 GB</option></select></label>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="text-xs">GPU count: <strong>{gpuCount}</strong><input className="block w-full mt-2" type="range" min="1" max="4" value={gpuCount} onChange={(event) => setGpuCount(Number(event.target.value))}/></label>
      <label className="text-xs">Batch size: <strong>{batchSize}</strong><input className="block w-full mt-2" type="range" min="1" max="16" value={batchSize} onChange={(event) => setBatchSize(Number(event.target.value))}/></label>
      <label className="text-xs">Concurrent requests: <strong>{concurrency}</strong><input className="block w-full mt-2" type="range" min="1" max="128" step="1" value={concurrency} onChange={(event) => setConcurrency(Number(event.target.value))}/></label>
      <label className="text-xs">Cache hit rate: <strong>{cacheHitRate}%</strong><input className="block w-full mt-2" type="range" min="0" max="80" step="5" value={cacheHitRate} onChange={(event) => setCacheHitRate(Number(event.target.value))}/></label>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {[
        ['Memory', `${m.totalMemoryGb}/${m.availableMemoryGb} GB`], ['Throughput', `${m.tokensPerSecond} tok/s`], ['Request rate', `${m.requestsPerSecond} req/s`], ['P95 latency', `${m.p95LatencyMs} ms`], ['Replicas', String(m.recommendedReplicas)], ['Cost / 1K', `$${m.estimatedCostPerThousandRequestsUsd.toFixed(4)}`], ['Model weights', `${m.modelMemoryGb} GB`], ['Activations', `${m.activationMemoryGb} GB`],
      ].map(([label, value]) => <div key={label} className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3"><div className="text-base font-bold tabular-nums">{value}</div><div className="text-[11px] text-slate-500">{label}</div></div>)}
    </div>
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2"><div className="flex items-center gap-2 text-sm font-semibold"><Gauge className="w-4 h-4"/> Capacity recommendations</div>{report.recommendations.map((item) => <p key={item} className="text-xs text-slate-600 dark:text-slate-300">• {item}</p>)}</div>
    <div className="grid sm:grid-cols-3 gap-3"><div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><HardDrive className="w-4 h-4"/> Memory model</div><p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Weights + activation allowance must fit available VRAM. KV cache, runtime and fragmentation need extra headroom in real deployments.</p></div><div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><Layers3 className="w-4 h-4"/> Batching</div><p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Continuous batching can improve GPU utilization, but queueing and large batches can worsen p95/p99 latency.</p></div><div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3"><div className="flex items-center gap-2 text-sm font-semibold"><Network className="w-4 h-4"/> Scale & cache</div><p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Use replicas for concurrency and cache only authorization-scoped deterministic outputs. Keep fallback and overload behavior explicit.</p></div></div>
    <p className="flex items-center gap-2 text-[11px] text-slate-500"><Zap className="w-3.5 h-3.5"/> Estimates are simplified teaching assumptions, not hardware benchmarks or cloud price quotes. Validate with load tests.</p>
  </section>
    <AIAcademyInferenceEngineInternalsLab />
  </>;
}
