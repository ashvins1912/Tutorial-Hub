import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  runCpuScheduler,
  type CpuAlgorithmId,
  type CpuProcessInput,
} from '../../utils/osSimulationEngines';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

const ALGO_OPTIONS: { id: CpuAlgorithmId; label: string; mode: string; note: string }[] = [
  { id: 'fcfs', label: 'FCFS', mode: 'Non-preemptive', note: 'Schedules strictly by arrival time (single SBI bank counter). Simple, starvation-free, but prone to the Convoy Effect when one huge FD form blocks quick passbook stamps.' },
  { id: 'sjf', label: 'SJF', mode: 'Non-preemptive', note: 'Picks the shortest burst among arrived jobs (D-Mart Express Billing). Minimizes average waiting time for non-preemptive schedules; may starve long Diwali-trolley jobs.' },
  { id: 'srtf', label: 'SRTF', mode: 'Preemptive SJF', note: 'Preempts whenever a newly arrived process has strictly less remaining burst time. Provably minimal average waiting time, like pausing a huge bill for a 1-item milk packet.' },
  { id: 'hrrn', label: 'HRRN', mode: 'Non-preemptive', note: 'Highest Response Ratio Next: R = (W + S) / S. Balances express service with automatic waiting-time aging so long jobs never starve.' },
  { id: 'lrtf', label: 'LRTF', mode: 'Preemptive', note: 'Longest Remaining Time First: prioritizes the process with the highest remaining burst, balancing completion times at high context-switch cost.' },
  { id: 'rr', label: 'Round Robin', mode: 'Preemptive', note: 'Time-sharing workhorse (fair 2-min barber turn): rotates through the ready queue giving each process up to quantum q units for snappy response time.' },
  { id: 'priority-np', label: 'Priority (NP)', mode: 'Non-preemptive', note: 'Runs highest-priority ready job (AIIMS Emergency Triage; lower integer = higher priority) to completion. Requires aging to avoid indefinite blocking.' },
  { id: 'priority-p', label: 'Priority (P)', mode: 'Preemptive', note: 'Immediately preempts running process if a higher-priority emergency job arrives.' },
];

const PRESETS: Record<string, { label: string; processes: CpuProcessInput[]; quantum: number }> = {
  standard: {
    label: 'Balanced Mix',
    quantum: 2,
    processes: [
      { id: 'P1', arrival: 0, burst: 6, priority: 2 },
      { id: 'P2', arrival: 1, burst: 4, priority: 1 },
      { id: 'P3', arrival: 2, burst: 2, priority: 4 },
      { id: 'P4', arrival: 3, burst: 5, priority: 3 },
    ],
  },
  convoy: {
    label: 'Convoy Effect',
    quantum: 2,
    processes: [
      { id: 'P1', arrival: 0, burst: 14, priority: 3 },
      { id: 'P2', arrival: 1, burst: 2, priority: 1 },
      { id: 'P3', arrival: 2, burst: 1, priority: 2 },
      { id: 'P4', arrival: 3, burst: 2, priority: 1 },
    ],
  },
  hrrn: {
    label: 'HRRN Aging Showcase',
    quantum: 3,
    processes: [
      { id: 'P1', arrival: 0, burst: 3, priority: 2 },
      { id: 'P2', arrival: 2, burst: 6, priority: 3 },
      { id: 'P3', arrival: 4, burst: 4, priority: 1 },
      { id: 'P4', arrival: 6, burst: 5, priority: 4 },
      { id: 'P5', arrival: 8, burst: 2, priority: 2 },
    ],
  },
};

const SLICE_PALETTE = [
  'bg-sky-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-600 text-white',
  'bg-indigo-600 text-white',
  'bg-rose-600 text-white',
  'bg-teal-600 text-white',
  'bg-slate-700 text-white',
];

export function OsCpuSchedulingLab() {
  const [processes, setProcesses] = useState<CpuProcessInput[]>(PRESETS.standard.processes);
  const [algorithm, setAlgorithm] = useState<CpuAlgorithmId>('rr');
  const [quantum, setQuantum] = useState<number>(2);
  const [showComparison, setShowComparison] = useState(false);

  const summary = useMemo(
    () => runCpuScheduler(processes, algorithm, quantum),
    [processes, algorithm, quantum]
  );

  const comparisonRows = useMemo(() => {
    if (!showComparison) return [];
    return ALGO_OPTIONS.map((opt) => ({
      ...opt,
      stats: runCpuScheduler(processes, opt.id, quantum),
    }));
  }, [showComparison, processes, quantum]);

  const activeMeta = ALGO_OPTIONS.find((a) => a.id === algorithm) ?? ALGO_OPTIONS[0];

  const colorMap = useMemo(() => {
    const map = new Map<string, string>();
    processes.forEach((p, idx) => {
      map.set(p.id, SLICE_PALETTE[idx % SLICE_PALETTE.length]);
    });
    return map;
  }, [processes]);

  const handleUpdate = (idx: number, field: keyof CpuProcessInput, raw: string) => {
    const val = Math.max(field === 'burst' ? 1 : 0, Math.min(30, Number(raw) || 0));
    setProcesses((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: val } : p)));
  };

  const handleAddProcess = () => {
    if (processes.length >= 8) return;
    const nextNum = processes.length + 1;
    setProcesses((prev) => [
      ...prev,
      { id: `P${nextNum}`, arrival: nextNum, burst: 3, priority: 2 },
    ]);
  };

  const handleDeleteProcess = (idx: number) => {
    if (processes.length <= 1) return;
    setProcesses((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-8">
      <InlineDesiMentalModelBanner topic={OS_MODULE_DESI_MODELS['cpu-scheduling']} />

      {/* Process Times Reference Strip */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
            3.1 Short-Term CPU Scheduling & Process Time Formulas
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Lower priority integer = Higher priority
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { k: 'AT', name: 'Arrival Time', eq: 'Enters Ready Queue' },
            { k: 'BT', name: 'Burst Time', eq: 'Total CPU time needed' },
            { k: 'CT', name: 'Completion Time', eq: 'Time process finishes' },
            { k: 'TAT', name: 'Turnaround Time', eq: 'CT - AT' },
            { k: 'WT', name: 'Waiting Time', eq: 'TAT - BT' },
            { k: 'RT', name: 'Response Time', eq: 'First CPU Start - AT' },
          ].map((item) => (
            <div key={item.k} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="font-mono font-semibold text-sky-700 dark:text-sky-400">{item.k} · {item.name}</div>
              <div className="text-slate-600 dark:text-slate-300 mt-0.5 font-mono text-[11px]">{item.eq}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Interactive Scheduler Workbench */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        {/* Algorithm Selector + Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="CPU Scheduling Algorithm">
            {ALGO_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={algorithm === opt.id}
                onClick={() => setAlgorithm(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  algorithm === opt.id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setProcesses(preset.processes);
                  setQuantum(preset.quantum);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowComparison((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap ${
                showComparison
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {showComparison ? 'Hide Benchmark' : 'Compare All 8'}
            </button>
          </div>
        </div>

        {/* Active Algorithm Callout + Quantum Slider */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {activeMeta.label} · {activeMeta.mode}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{activeMeta.note}</p>
          </div>
          {algorithm === 'rr' && (
            <div className="flex items-center gap-3 shrink-0">
              <label htmlFor="rr-quantum" className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                Time Quantum (q): <strong className="font-mono tabular-nums">{quantum} ms</strong>
              </label>
              <input
                id="rr-quantum"
                type="range"
                min={1}
                max={6}
                step={1}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
                className="w-28 accent-sky-600"
              />
            </div>
          )}
        </div>

        {/* Gantt Chart Stage */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100">Live Gantt Chart</span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Total Span: {summary.totalTime} ms · Context Switches: {summary.contextSwitches}
            </span>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 overflow-x-auto">
            <div className="min-w-[560px]">
              <div className="flex w-full h-12 rounded-md overflow-hidden border border-slate-300 dark:border-slate-700">
                {summary.slices.map((slice, idx) => {
                  const widthPct = summary.totalTime > 0 ? ((slice.end - slice.start) / summary.totalTime) * 100 : 0;
                  const cls =
                    slice.processId === 'IDLE'
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      : colorMap.get(slice.processId) ?? 'bg-sky-600 text-white';
                  return (
                    <div
                      key={`${slice.processId}-${slice.start}-${idx}`}
                      style={{ width: `${widthPct}%` }}
                      title={`${slice.processId}: ${slice.start} -> ${slice.end} (${slice.end - slice.start} ms)`}
                      className={`${cls} flex flex-col items-center justify-center border-r border-white/25 last:border-r-0 px-1 overflow-hidden`}
                    >
                      <span className="text-xs font-mono font-semibold truncate">{slice.processId}</span>
                      <span className="text-[10px] font-mono opacity-85 tabular-nums">
                        {slice.end - slice.start}ms
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex w-full mt-1.5 text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {summary.slices.map((slice, idx) => {
                  const widthPct = summary.totalTime > 0 ? ((slice.end - slice.start) / summary.totalTime) * 100 : 0;
                  return (
                    <div
                      key={`tick-${slice.start}-${idx}`}
                      style={{ width: `${widthPct}%` }}
                      className="flex justify-between pr-0.5"
                    >
                      <span>{slice.start}</span>
                      {idx === summary.slices.length - 1 && <span>{slice.end}</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Avg Turnaround', value: `${summary.avgTurnaround.toFixed(2)} ms` },
            { label: 'Avg Waiting', value: `${summary.avgWaiting.toFixed(2)} ms` },
            { label: 'Avg Response', value: `${summary.avgResponse.toFixed(2)} ms` },
            { label: 'CPU Utilization', value: `${summary.cpuUtilization.toFixed(1)}%` },
            { label: 'Throughput', value: `${summary.throughput.toFixed(2)} proc/ms` },
          ].map((kpi) => (
            <div key={kpi.label} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{kpi.label}</div>
              <div className="text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Editable Process Table & Computed Results */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Workload Editor & Per-Process Metrics
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddProcess}
                disabled={processes.length >= 8}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Process
              </button>
              <button
                type="button"
                onClick={() => setProcesses(PRESETS.standard.processes)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-sans">
                  <th className="py-2 pr-3 font-semibold">PID</th>
                  <th className="py-2 px-2 font-semibold">Arrival (AT)</th>
                  <th className="py-2 px-2 font-semibold">Burst (BT)</th>
                  <th className="py-2 px-2 font-semibold">Priority</th>
                  <th className="py-2 px-2 font-semibold">Start</th>
                  <th className="py-2 px-2 font-semibold">Completion (CT)</th>
                  <th className="py-2 px-2 font-semibold">Turnaround (TAT)</th>
                  <th className="py-2 px-2 font-semibold">Waiting (WT)</th>
                  <th className="py-2 px-2 font-semibold">Response (RT)</th>
                  <th className="py-2 pl-2 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {summary.results.map((r, idx) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-slate-100">{r.id}</td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        aria-label={`${r.id} arrival time`}
                        value={processes[idx]?.arrival ?? r.arrival}
                        onChange={(e) => handleUpdate(idx, 'arrival', e.target.value)}
                        className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        aria-label={`${r.id} burst time`}
                        value={processes[idx]?.burst ?? r.burst}
                        onChange={(e) => handleUpdate(idx, 'burst', e.target.value)}
                        className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={1}
                        max={10}
                        aria-label={`${r.id} priority`}
                        value={processes[idx]?.priority ?? r.priority}
                        onChange={(e) => handleUpdate(idx, 'priority', e.target.value)}
                        className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="py-2 px-2 text-slate-600 dark:text-slate-300">{r.startTime}</td>
                    <td className="py-2 px-2 text-slate-900 dark:text-slate-100 font-semibold">{r.completion}</td>
                    <td className="py-2 px-2 text-sky-700 dark:text-sky-400 font-semibold">{r.turnaround}</td>
                    <td className="py-2 px-2 text-amber-700 dark:text-amber-400 font-semibold">{r.waiting}</td>
                    <td className="py-2 px-2 text-emerald-700 dark:text-emerald-400">{r.response}</td>
                    <td className="py-2 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteProcess(idx)}
                        disabled={processes.length <= 1}
                        aria-label={`Remove ${r.id}`}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* All-8 Algorithm Benchmark Comparison */}
        {showComparison && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              All-Algorithm Benchmark on Current Workload (q = {quantum})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-sans">
                    <th className="py-2 pr-3 font-semibold">Algorithm</th>
                    <th className="py-2 px-2 font-semibold">Avg TAT</th>
                    <th className="py-2 px-2 font-semibold">Avg WT</th>
                    <th className="py-2 px-2 font-semibold">Avg RT</th>
                    <th className="py-2 px-2 font-semibold">Context Switches</th>
                    <th className="py-2 pl-2 font-semibold">CPU Util</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {comparisonRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setAlgorithm(row.id)}
                      className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        row.id === algorithm ? 'bg-sky-50/70 dark:bg-sky-950/30 font-semibold' : ''
                      }`}
                    >
                      <td className="py-2 pr-3 font-sans text-slate-900 dark:text-slate-100">{row.label}</td>
                      <td className="py-2 px-2">{row.stats.avgTurnaround.toFixed(2)} ms</td>
                      <td className="py-2 px-2">{row.stats.avgWaiting.toFixed(2)} ms</td>
                      <td className="py-2 px-2">{row.stats.avgResponse.toFixed(2)} ms</td>
                      <td className="py-2 px-2">{row.stats.contextSwitches}</td>
                      <td className="py-2 pl-2">{row.stats.cpuUtilization.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
