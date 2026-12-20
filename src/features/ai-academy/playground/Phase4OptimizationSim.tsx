import { useMemo, useState } from 'react';
import {
  estimateTrainingMemory,
  type QuantPrecision,
  type TuningMethod,
} from './aiPlaygroundEngine';

const MODEL_PRESETS = [
  { label: '7B (Llama/Qwen)', billions: 7, hiddenSize: 4096, layers: 32 },
  { label: '13B', billions: 13, hiddenSize: 5120, layers: 40 },
  { label: '32B', billions: 32, hiddenSize: 5120, layers: 64 },
  { label: '70B', billions: 70, hiddenSize: 8192, layers: 80 },
];

export function Phase4OptimizationSim() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [method, setMethod] = useState<TuningMethod>('qlora');
  const [precision, setPrecision] = useState<QuantPrecision>('int4');
  const [rank, setRank] = useState(16);
  const [batchSize, setBatchSize] = useState(2);

  const model = MODEL_PRESETS[presetIdx];
  const estimate = useMemo(
    () =>
      estimateTrainingMemory({
        baseParamsBillions: model.billions,
        method,
        precision,
        loraRank: rank,
        hiddenSize: model.hiddenSize,
        targetLayers: model.layers,
        batchSize,
        seqLen: 2048,
      }),
    [model, method, precision, rank, batchSize]
  );

  const maxScale = Math.max(28, Math.ceil(estimate.totalVramGb * 1.12));
  const seg = (gb: number) => `${Math.max(0, (gb / maxScale) * 100)}%`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      {/* Left: Visual VRAM Stack + LoRA Matrix Decomposition */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              GPU VRAM Breakdown · {model.label}
            </h4>
            <p className="text-xs text-slate-500">
              {method === 'full' ? 'Full parameter update (FP16)' : method === 'qlora' ? '4-bit NF4 base + trainable adapters' : `${precision.toUpperCase()} base + LoRA rank r=${rank}`}
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {estimate.totalVramGb.toFixed(1)} GB
            </div>
            <div
              className={`text-[11px] font-semibold ${
                estimate.fitsConsumer24Gb
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : estimate.fitsA100_80Gb
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {estimate.fitsConsumer24Gb
                ? 'Fits 24 GB RTX / Colab L4'
                : estimate.fitsA100_80Gb
                  ? 'Needs 80 GB A100 / H100'
                  : 'Requires multi-GPU sharding'}
            </div>
          </div>
        </div>

        {/* Stacked Animated Memory Bar */}
        <div className="relative pt-3">
          <div className="flex h-9 w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{ width: seg(estimate.baseWeightGb) }}
              title={`Base weights: ${estimate.baseWeightGb} GB`}
            />
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: seg(estimate.adapterGb) }}
              title={`LoRA adapters: ${estimate.adapterGb} GB`}
            />
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: seg(estimate.gradientAndOptimizerGb) }}
              title={`Gradients + Optimizer: ${estimate.gradientAndOptimizerGb} GB`}
            />
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: seg(estimate.kvCacheGb) }}
              title={`KV Cache & Activations: ${estimate.kvCacheGb} GB`}
            />
          </div>
          {/* 24 GB hardware reference line */}
          {24 <= maxScale && (
            <div
              className="absolute -top-1 bottom-0 border-r-2 border-dashed border-emerald-700 dark:border-emerald-400 pointer-events-none"
              style={{ left: `${(24 / maxScale) * 100}%` }}
            >
              <span className="absolute -top-4 -translate-x-1/2 whitespace-nowrap text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                24 GB
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[
            { label: 'Base weights', color: 'bg-sky-600', value: `${estimate.baseWeightGb} GB` },
            { label: 'LoRA adapters', color: 'bg-emerald-500', value: `${estimate.adapterGb} GB` },
            { label: 'Opt + grads', color: 'bg-amber-500', value: `${estimate.gradientAndOptimizerGb} GB` },
            { label: 'KV & act.', color: 'bg-indigo-500', value: `${estimate.kvCacheGb} GB` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.color}`} aria-hidden="true" />
                {item.label}
              </div>
              <div className="mt-1 font-mono font-bold tabular-nums">{item.value}</div>
            </div>
          ))}
        </div>

        {/* Low-rank visual formula */}
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <span className="font-semibold">Low-rank adapter equation (W + B · A)</span>
            <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {estimate.trainablePct}% trainable
            </span>
          </div>
          <div className="flex items-center justify-center gap-3 py-2 text-center font-mono text-xs">
            <div className="flex h-16 w-16 flex-col items-center justify-center rounded border border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
              <span className="font-bold">W₀</span>
              <span className="text-[10px]">frozen</span>
            </div>
            <span className="text-lg font-bold text-slate-400">+</span>
            {method === 'full' ? (
              <div className="flex h-16 w-16 flex-col items-center justify-center rounded border border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <span className="font-bold">ΔW</span>
                <span className="text-[10px]">full</span>
              </div>
            ) : (
              <>
                <div
                  className="flex h-16 flex-col items-center justify-center rounded border border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200 transition-all"
                  style={{ width: `${Math.max(22, Math.min(54, 16 + rank * 0.6))}px` }}
                >
                  <span className="font-bold">B</span>
                  <span className="text-[9px]">d×{rank}</span>
                </div>
                <span className="text-slate-400">×</span>
                <div
                  className="flex w-16 flex-col items-center justify-center rounded border border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200 transition-all"
                  style={{ height: `${Math.max(24, Math.min(56, 18 + rank * 0.6))}px` }}
                >
                  <span className="font-bold">A</span>
                  <span className="text-[9px]">{rank}×d</span>
                </div>
              </>
            )}
          </div>
          <div className="text-center text-[11px] font-mono tabular-nums text-slate-500">
            Trainable parameters: {estimate.trainableParams.toLocaleString()} · Relative decode speed: {estimate.tokensPerSecRelative.toFixed(2)}×
          </div>
        </div>
      </div>

      {/* Right: Controls */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="text-xs font-semibold mb-1.5">Base model size</div>
          <div className="grid grid-cols-2 gap-1.5">
            {MODEL_PRESETS.map((p, idx) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPresetIdx(idx)}
                className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                  presetIdx === idx
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold mb-1.5">Adaptation strategy</div>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['full', 'lora', 'qlora'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`rounded-md py-1.5 text-xs font-semibold uppercase transition ${
                  method === m
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {method === 'lora' && (
          <div>
            <div className="text-xs font-semibold mb-1.5">Base weight quantization</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['fp16', 'int8', 'int4'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPrecision(q)}
                  className={`rounded-md py-1.5 text-xs font-semibold uppercase transition ${
                    precision === q
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="block text-xs">
          <span className="flex justify-between font-semibold">
            <span>LoRA rank (r)</span>
            <span className="font-mono tabular-nums">{rank}</span>
          </span>
          <input
            type="range"
            min={4}
            max={64}
            step={4}
            disabled={method === 'full'}
            value={rank}
            onChange={(e) => setRank(Number(e.target.value))}
            className="mt-1.5 w-full accent-sky-600 disabled:opacity-40"
          />
        </label>

        <label className="block text-xs">
          <span className="flex justify-between font-semibold">
            <span>Micro-batch size (seq 2048)</span>
            <span className="font-mono tabular-nums">{batchSize}</span>
          </span>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={batchSize}
            onChange={(e) => setBatchSize(Number(e.target.value))}
            className="mt-1.5 w-full accent-sky-600"
          />
        </label>
      </div>
    </div>
  );
}
