import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { MEMORY_PROBLEM_BANK } from '../../data/operatingSystemsData';
import {
  runPageReplacement,
  runPartitionAllocation,
  type FitStrategy,
  type PageReplaceAlgo,
} from '../../utils/osSimulationEngines';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

interface OsMemoryManagementLabProps {
  solvedProblemIds: string[];
  onSolveProblem: (problemId: string) => void;
}

const DEFAULT_BLOCKS = [100, 500, 200, 300, 600];
const DEFAULT_REQUESTS = [
  { id: 'P1', size: 212 },
  { id: 'P2', size: 417 },
  { id: 'P3', size: 112 },
  { id: 'P4', size: 426 },
];

export function OsMemoryManagementLab({
  solvedProblemIds,
  onSolveProblem,
}: OsMemoryManagementLabProps) {
  const [fitStrategy, setFitStrategy] = useState<FitStrategy>('best-fit');

  // Paging & TLB interactive translator
  const [pageSizeKb, setPageSizeKb] = useState(4);
  const [logicalAddr, setLogicalAddr] = useState(14500);
  const [tlbHitPct, setTlbHitPct] = useState(90);

  // Page replacement simulator
  const [refInput, setRefInput] = useState('7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2');
  const [framesCount, setFramesCount] = useState(3);
  const [pageAlgo, setPageAlgo] = useState<PageReplaceAlgo>('lru');

  // Problem solving answers
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

  const partitionResult = useMemo(
    () => runPartitionAllocation(DEFAULT_BLOCKS, DEFAULT_REQUESTS, fitStrategy),
    [fitStrategy]
  );

  const pageSizeBytes = pageSizeKb * 1024;
  const pageNumber = Math.floor(logicalAddr / pageSizeBytes);
  const pageOffset = logicalAddr % pageSizeBytes;
  const simulatedFrame = (pageNumber * 3 + 5) % 32;
  const physicalAddr = simulatedFrame * pageSizeBytes + pageOffset;
  const ematNs = (tlbHitPct / 100) * (10 + 100) + (1 - tlbHitPct / 100) * (10 + 200);

  const parsedRef = useMemo(
    () =>
      refInput
        .split(/[\s,]+/)
        .map((s) => Number(s))
        .filter((n) => Number.isInteger(n) && n >= 0 && n <= 99)
        .slice(0, 20),
    [refInput]
  );

  const pageRepResult = useMemo(
    () => runPageReplacement(parsedRef, framesCount, pageAlgo),
    [parsedRef, framesCount, pageAlgo]
  );

  return (
    <div className="space-y-8">
      <InlineDesiMentalModelBanner topic={OS_MODULE_DESI_MODELS.memory} />

      {/* 5.1 Static vs Dynamic Loading & Contiguous Partition Allocation */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              5.1 Loading Strategies & Contiguous Partition Allocation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compare Static vs Dynamic loading and test First Fit, Best Fit, Worst Fit, and Next Fit against real partition blocks.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Partition fit strategy">
            {(
              [
                ['first-fit', 'First Fit'],
                ['best-fit', 'Best Fit'],
                ['worst-fit', 'Worst Fit'],
                ['next-fit', 'Next Fit'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={fitStrategy === id}
                onClick={() => setFitStrategy(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  fitStrategy === id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-semibold text-slate-900 dark:text-slate-100">Static Loading & Linking</div>
            <p className="text-slate-600 dark:text-slate-300">
              Entire program and libraries are loaded into RAM at start time. Faster call dispatch, but wastes RAM on unused error-handling routines and duplicates shared library code.
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="font-semibold text-slate-900 dark:text-slate-100">Dynamic Loading & Shared Libraries (.so / .dll)</div>
            <p className="text-slate-600 dark:text-slate-300">
              Routines load lazily into RAM only when invoked; OS maps one physical copy of libc/shared libraries into multiple processes' virtual address spaces.
            </p>
          </div>
        </div>

        {/* Visual Partition Bar */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
            <span>Requests: P1(212K) · P2(417K) · P3(112K) · P4(426K)</span>
            <span>
              Internal Frag: <strong className="text-amber-700 dark:text-amber-400">{partitionResult.totalInternalFrag} KB</strong>
              {' · '}
              External Frag: <strong className="text-rose-700 dark:text-rose-400">{partitionResult.totalExternalFrag} KB</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            {partitionResult.partitions.map((slot) => {
              const fillPct = slot.allocatedTo ? Math.round((slot.processSize / slot.size) * 100) : 0;
              return (
                <div
                  key={slot.id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2"
                >
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{slot.id}</span>
                    <span className="text-slate-500">{slot.size} KB</span>
                  </div>
                  <div className="h-3 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-sky-600 dark:bg-sky-500" style={{ width: `${fillPct}%` }} />
                  </div>
                  <div className="text-[11px] font-mono tabular-nums">
                    {slot.allocatedTo ? (
                      <>
                        <div className="text-sky-700 dark:text-sky-400 font-semibold">
                          {slot.allocatedTo} ({slot.processSize} KB)
                        </div>
                        <div className="text-slate-500">Unused: {slot.internalFrag} KB</div>
                      </>
                    ) : (
                      <div className="text-slate-500">Free Block ({slot.size} KB)</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {partitionResult.unallocated.length > 0 && (
            <p className="text-xs text-rose-700 dark:text-rose-400 font-medium">
              Unallocated processes (External Fragmentation):{' '}
              {partitionResult.unallocated.map((u) => `${u.id} (${u.size} KB)`).join(', ')}
            </p>
          )}
        </div>
      </section>

      {/* 5.2 Paging, Segmentation & Virtual Memory Page Replacement */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Address Translation & TLB EMAT */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
            5.2 Paging Address Translator & TLB EMAT
          </h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="os-page-size" className="text-slate-600 dark:text-slate-300">Page Size</label>
              <select
                id="os-page-size"
                value={pageSizeKb}
                onChange={(e) => setPageSizeKb(Number(e.target.value))}
                className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
              >
                <option value={1}>1 KB (1024 B)</option>
                <option value={4}>4 KB (4096 B)</option>
                <option value={8}>8 KB (8192 B)</option>
              </select>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="os-logical-addr" className="text-slate-600 dark:text-slate-300">
                  Logical Address (Decimal)
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {logicalAddr}
                </span>
              </div>
              <input
                id="os-logical-addr"
                type="range"
                min={0}
                max={65535}
                step={256}
                value={logicalAddr}
                onChange={(e) => setLogicalAddr(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums space-y-1.5">
              <div>Page Number (p) = floor({logicalAddr} / {pageSizeBytes}) = <strong className="text-sky-700 dark:text-sky-400">{pageNumber}</strong></div>
              <div>Offset (d) = {logicalAddr} mod {pageSizeBytes} = <strong className="text-sky-700 dark:text-sky-400">{pageOffset}</strong></div>
              <div>PageTable[{pageNumber}] -&gt; Frame (f) = <strong className="text-emerald-700 dark:text-emerald-400">{simulatedFrame}</strong></div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-800">
                Physical Address = f * {pageSizeBytes} + d = <strong className="text-slate-900 dark:text-slate-100">{physicalAddr}</strong>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between">
                <label htmlFor="os-tlb-hit" className="text-slate-600 dark:text-slate-300">
                  TLB Hit Ratio (t=10ns, m=100ns)
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {tlbHitPct}%
                </span>
              </div>
              <input
                id="os-tlb-hit"
                type="range"
                min={50}
                max={99}
                value={tlbHitPct}
                onChange={(e) => setTlbHitPct(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <div className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                EMAT = <strong>{ematNs.toFixed(1)} ns</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Virtual Memory Page Replacement Simulator */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              Virtual Memory Page Replacement (FIFO, LRU, Optimal)
            </h2>
            <div className="flex gap-1.5">
              {(['fifo', 'lru', 'optimal'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setPageAlgo(a)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase ${
                    pageAlgo === a
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex-1 min-w-[200px] space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Reference String (comma-separated)</span>
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400 block">Frames: {framesCount}</span>
              <input
                type="range"
                min={2}
                max={5}
                value={framesCount}
                onChange={(e) => setFramesCount(Number(e.target.value))}
                className="w-24 accent-sky-600"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setRefInput('1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5');
                setPageAlgo('fifo');
                setFramesCount(3);
              }}
              className="mt-4 px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold whitespace-nowrap"
            >
              Load Belady's Anomaly
            </button>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-mono tabular-nums">
            <span>Page Faults: <strong className="text-rose-700 dark:text-rose-400">{pageRepResult.faults}</strong></span>
            <span>·</span>
            <span>Page Hits: <strong className="text-emerald-700 dark:text-emerald-400">{pageRepResult.hits}</strong></span>
            <span>·</span>
            <span>Hit Ratio: <strong className="text-sky-700 dark:text-sky-400">{pageRepResult.hitRatio.toFixed(1)}%</strong></span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-mono tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-1.5 px-2 text-left text-slate-500 font-sans">Ref</th>
                  {pageRepResult.steps.map((st, idx) => (
                    <th key={idx} className="py-1.5 px-2 font-semibold text-slate-900 dark:text-slate-100">
                      {st.page}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: framesCount }).map((_, fIdx) => (
                  <tr key={fIdx} className="border-b border-slate-100 dark:border-slate-800/70">
                    <td className="py-1.5 px-2 text-left text-slate-500 font-sans">F{fIdx}</td>
                    {pageRepResult.steps.map((st, idx) => (
                      <td key={idx} className="py-1.5 px-2 text-slate-700 dark:text-slate-300">
                        {st.frames[fIdx] ?? '-'}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="py-1.5 px-2 text-left text-slate-500 font-sans">Status</td>
                  {pageRepResult.steps.map((st, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 px-2 font-semibold ${
                        st.hit
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {st.hit ? 'H' : 'F'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5.3 Memory Management Problem-Solving Session */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              5.3 Memory Management Problem-Solving Session
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Solve classic numerical problems on page table sizing, TLB EMAT, segmentation bounds, demand paging, and multi-level page tables.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Solved: {solvedProblemIds.length} / {MEMORY_PROBLEM_BANK.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MEMORY_PROBLEM_BANK.map((prob, idx) => {
            const chosen = selectedAnswers[prob.id];
            const isCorrect = chosen === prob.correctId;
            return (
              <article
                key={prob.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Problem {idx + 1} · {prob.topic}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {prob.title}
                    </h3>
                  </div>
                  {chosen && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                      )}
                      {isCorrect ? 'Solved' : 'Retry'}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{prob.prompt}</p>

                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {prob.given.join(' · ')}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {prob.answerOptions.map((opt) => {
                    const selected = chosen === opt.id;
                    const right = opt.id === prob.correctId;
                    let cls =
                      'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-400';
                    if (chosen) {
                      if (right) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (selected && !right) {
                        cls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedAnswers((prev) => ({ ...prev, [prob.id]: opt.id }));
                          if (opt.id === prob.correctId) onSolveProblem(prob.id);
                        }}
                        className={`px-3 py-2 rounded-lg border text-left text-xs transition-colors ${cls}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <ol className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
                    {prob.solutionSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
