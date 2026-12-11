import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, Unlock, RotateCcw } from 'lucide-react';
import { runBankersSafety, type BankerProcessRow } from '../../utils/osSimulationEngines';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

const DEFAULT_BANKER_ROWS: BankerProcessRow[] = [
  { id: 'P0', allocation: [0, 1, 0], max: [7, 5, 3] },
  { id: 'P1', allocation: [2, 0, 0], max: [3, 2, 2] },
  { id: 'P2', allocation: [3, 0, 2], max: [9, 0, 2] },
  { id: 'P3', allocation: [2, 1, 1], max: [2, 2, 2] },
  { id: 'P4', allocation: [0, 0, 2], max: [4, 3, 3] },
];

const COFFMAN_CONDITIONS = [
  {
    name: '1. Mutual Exclusion',
    meaning: 'At least one resource is held in non-shareable mode (like a single-lane Old Delhi bridge fitting only one auto-rickshaw at a time).',
    prevention: 'Spooling or lock-free structures where possible (cannot eliminate for inherently exclusive devices).',
  },
  {
    name: '2. Hold and Wait',
    meaning: 'A process holds allocated resources while waiting for additional ones (refusing to reverse out of the gali while waiting for the oncoming auto to move).',
    prevention: 'Require processes to request all resources upfront or release held locks before requesting more.',
  },
  {
    name: '3. No Preemption',
    meaning: 'Resources cannot be forcibly taken away; only released voluntarily (nobody can crane-lift the auto off the bridge).',
    prevention: 'If a new request cannot be granted, preempt and release currently held resources.',
  },
  {
    name: '4. Circular Wait',
    meaning: 'Closed chain P0 → P1 → ... → Pn → P0 where each waits for a resource held by the next (four-way Silk Board chowk gridlock).',
    prevention: 'Impose a strict total ordering on resource types and require ascending lock acquisition.',
  },
];

export function OsSyncDeadlockLab() {
  // Producer-Consumer Bounded Buffer Simulator
  const BUFFER_CAP = 5;
  const [buffer, setBuffer] = useState<string[]>(['Item-1', 'Item-2']);
  const [nextItemId, setNextItemId] = useState(3);
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [syncLog, setSyncLog] = useState<string[]>([
    'Initialized bounded buffer (N = 5) with semaphores mutex = 1, empty = 3, full = 2.',
  ]);
  const [raceCount, setRaceCount] = useState(0);

  // Banker's Algorithm Simulator
  const [rows, setRows] = useState<BankerProcessRow[]>(DEFAULT_BANKER_ROWS);
  const [available, setAvailable] = useState<number[]>([3, 3, 2]);
  const [reqPid, setReqPid] = useState('P1');
  const [reqVec, setReqVec] = useState<[number, number, number]>([1, 0, 2]);
  const [reqVerdict, setReqVerdict] = useState<{ ok: boolean; msg: string } | null>(null);

  const bankerResult = useMemo(() => runBankersSafety(rows, available), [rows, available]);

  const emptySem = BUFFER_CAP - buffer.length;
  const fullSem = buffer.length;

  const handleProduce = () => {
    if (!syncEnabled) {
      // Simulate unsynchronized race condition overwriting a slot
      setRaceCount((c) => c + 1);
      const item = `Item-${nextItemId}`;
      setNextItemId((n) => n + 1);
      setBuffer((prev) => {
        if (prev.length >= BUFFER_CAP) {
          const copy = [...prev];
          copy[copy.length - 1] = `${item} (OVERWRITE)`;
          return copy;
        }
        return [...prev, item];
      });
      setSyncLog((prev) => [
        `RACE: Producer wrote ${item} without wait(empty)/wait(mutex) — shared counter/slot integrity violated.`,
        ...prev.slice(0, 5),
      ]);
      return;
    }

    if (emptySem === 0) {
      setSyncLog((prev) => [
        'BLOCKED: Producer called wait(empty) when empty == 0. Sleeping until Consumer signals empty.',
        ...prev.slice(0, 5),
      ]);
      return;
    }

    const item = `Item-${nextItemId}`;
    setNextItemId((n) => n + 1);
    setBuffer((prev) => [...prev, item]);
    setSyncLog((prev) => [
      `SAFE: Producer ran wait(empty) -> wait(mutex) -> enqueue(${item}) -> signal(mutex) -> signal(full).`,
      ...prev.slice(0, 5),
    ]);
  };

  const handleConsume = () => {
    if (!syncEnabled) {
      setRaceCount((c) => c + 1);
      setBuffer((prev) => prev.slice(1));
      setSyncLog((prev) => [
        'RACE: Consumer decremented buffer index concurrently without mutex — potential stale/garbage read.',
        ...prev.slice(0, 5),
      ]);
      return;
    }

    if (fullSem === 0) {
      setSyncLog((prev) => [
        'BLOCKED: Consumer called wait(full) when full == 0. Sleeping until Producer signals full.',
        ...prev.slice(0, 5),
      ]);
      return;
    }

    const consumed = buffer[0];
    setBuffer((prev) => prev.slice(1));
    setSyncLog((prev) => [
      `SAFE: Consumer ran wait(full) -> wait(mutex) -> dequeue(${consumed}) -> signal(mutex) -> signal(empty).`,
      ...prev.slice(0, 5),
    ]);
  };

  const handleTestResourceRequest = () => {
    const idx = rows.findIndex((r) => r.id === reqPid);
    if (idx === -1) return;
    const need = bankerResult.needMatrix[idx];

    for (let j = 0; j < 3; j++) {
      if (reqVec[j] > need[j]) {
        setReqVerdict({
          ok: false,
          msg: `Denied: Request [${reqVec.join(', ')}] exceeds ${reqPid}'s declared Need [${need.join(', ')}].`,
        });
        return;
      }
      if (reqVec[j] > available[j]) {
        setReqVerdict({
          ok: false,
          msg: `Must Wait: Request [${reqVec.join(', ')}] exceeds Available [${available.join(', ')}].`,
        });
        return;
      }
    }

    const nextAvail = available.map((a, j) => a - reqVec[j]);
    const nextRows = rows.map((r, i) =>
      i === idx ? { ...r, allocation: r.allocation.map((al, j) => al + reqVec[j]) } : r
    );
    const trial = runBankersSafety(nextRows, nextAvail);
    if (trial.safe) {
      setRows(nextRows);
      setAvailable(nextAvail);
      setReqVerdict({
        ok: true,
        msg: `Granted! New state remains SAFE with sequence <${trial.safeSequence.join(' -> ')}>.`,
      });
    } else {
      setReqVerdict({
        ok: false,
        msg: `Rejected (Unsafe): Granting [${reqVec.join(', ')}] to ${reqPid} would leave ${trial.blockedProcesses.join(', ')} unable to finish.`,
      });
    }
  };

  return (
    <div className="space-y-8">
      <InlineDesiMentalModelBanner topic={OS_MODULE_DESI_MODELS['sync-deadlock']} />

      {/* 4.1 IPC, Race Conditions & Producer-Consumer Semaphore Lab */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              4.1 IPC, Race Conditions & Bounded-Buffer Semaphore Lab
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compare IPC mechanisms (Shared Memory vs Message Passing) and step Producer/Consumer actions with Semaphores ON vs OFF.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSyncEnabled((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              syncEnabled
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
            }`}
          >
            {syncEnabled ? <Lock className="w-3.5 h-3.5" aria-hidden="true" /> : <Unlock className="w-3.5 h-3.5" aria-hidden="true" />}
            {syncEnabled ? 'Semaphores Active (Safe)' : 'Locks Disabled (Race Risk)'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Bounded Buffer Stage */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-3 gap-3 font-mono tabular-nums text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400 font-sans">Binary Mutex</div>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  mutex = {syncEnabled ? 1 : 'OFF'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400 font-sans">Counting: empty</div>
                <div className="text-base font-semibold text-sky-700 dark:text-sky-400 mt-0.5">
                  empty = {emptySem}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400 font-sans">Counting: full</div>
                <div className="text-base font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  full = {fullSem}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Shared Ring Buffer ({buffer.length} / {BUFFER_CAP} slots)
                </span>
                {raceCount > 0 && (
                  <span className="text-rose-700 dark:text-rose-400 font-semibold font-mono tabular-nums">
                    Race Hazards Triggered: {raceCount}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: BUFFER_CAP }).map((_, idx) => {
                  const val = buffer[idx];
                  return (
                    <div
                      key={idx}
                      className={`h-14 rounded-lg border flex flex-col items-center justify-center text-xs font-mono ${
                        val
                          ? val.includes('OVERWRITE')
                            ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                            : 'border-sky-400 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 font-semibold'
                          : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <span className="text-[10px] opacity-70">Slot {idx}</span>
                      <span className="truncate max-w-full px-1">{val ?? 'Empty'}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleProduce}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold"
                >
                  Run Producer (+1)
                </button>
                <button
                  type="button"
                  onClick={handleConsume}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs font-semibold"
                >
                  Run Consumer (-1)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBuffer(['Item-1', 'Item-2']);
                    setNextItemId(3);
                    setRaceCount(0);
                    setSyncLog(['Buffer reset to 2 items.']);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Synchronization Protocol & Trace Log */}
          <div className="lg:col-span-5 space-y-3">
            <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
{`// Producer                  // Consumer
wait(empty);                 wait(full);
wait(mutex);                 wait(mutex);
buffer[in] = item;           item = buffer[out];
signal(mutex);               signal(mutex);
signal(full);                signal(empty);`}
            </pre>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Execution Trace</div>
              <ul className="space-y-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                {syncLog.map((line, i) => (
                  <li key={i} className="leading-snug">{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4.2 Deadlock Conditions & Banker's Algorithm Simulator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-6">
        <div className="space-y-3">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
            4.2 Deadlock Conditions, RAG & Banker's Algorithm Avoidance
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COFFMAN_CONDITIONS.map((c) => (
              <div key={c.name} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{c.name}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{c.meaning}</p>
                <p className="text-[11px] text-sky-700 dark:text-sky-400">Break via: {c.prevention}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Banker's Algorithm */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                Banker's Algorithm Safety & Request Simulator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Edit Available resources or submit a live Resource Request vector to verify whether the OS remains in a Safe State.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  bankerResult.safe
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {bankerResult.safe ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {bankerResult.safe
                    ? `SAFE: <${bankerResult.safeSequence.join(' -> ')}>`
                    : `UNSAFE (Deadlock Risk: ${bankerResult.blockedProcesses.join(', ')})`}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setRows(DEFAULT_BANKER_ROWS);
                  setAvailable([3, 3, 2]);
                  setReqVerdict(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Allocation / Max / Need Table */}
            <div className="lg:col-span-7 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-sans">
                    <th className="py-2 pr-3 font-semibold">Process</th>
                    <th className="py-2 px-2 font-semibold">Allocation (A, B, C)</th>
                    <th className="py-2 px-2 font-semibold">Max (A, B, C)</th>
                    <th className="py-2 pl-2 font-semibold">Need = Max - Alloc</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {rows.map((r, i) => (
                    <tr key={r.id}>
                      <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-slate-100">{r.id}</td>
                      <td className="py-2 px-2 text-slate-700 dark:text-slate-300">[{r.allocation.join(', ')}]</td>
                      <td className="py-2 px-2 text-slate-700 dark:text-slate-300">[{r.max.join(', ')}]</td>
                      <td className="py-2 pl-2 text-sky-700 dark:text-sky-400 font-semibold">
                        [{bankerResult.needMatrix[i].join(', ')}]
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Editable Available Vector */}
              <div className="mt-4 flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">Available Vector:</span>
                {(['A', 'B', 'C'] as const).map((label, j) => (
                  <label key={label} className="inline-flex items-center gap-1.5 text-xs font-mono">
                    <span className="text-slate-500">{label}:</span>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={available[j]}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(15, Number(e.target.value) || 0));
                        setAvailable((prev) => prev.map((v, idx) => (idx === j ? val : v)));
                      }}
                      className="w-14 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Live Request Tester & Step-by-Step Safety Trace */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Test Resource Request
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <select
                    aria-label="Requesting process"
                    value={reqPid}
                    onChange={(e) => setReqPid(e.target.value)}
                    className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {rows.map((r) => (
                      <option key={r.id} value={r.id}>{r.id}</option>
                    ))}
                  </select>
                  {[0, 1, 2].map((j) => (
                    <input
                      key={j}
                      type="number"
                      min={0}
                      max={9}
                      aria-label={`Request resource ${j}`}
                      value={reqVec[j]}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(9, Number(e.target.value) || 0));
                        setReqVec((prev) => {
                          const next = [...prev] as [number, number, number];
                          next[j] = val;
                          return next;
                        });
                      }}
                      className="w-14 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={handleTestResourceRequest}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 font-sans font-semibold"
                  >
                    Check & Grant
                  </button>
                </div>
                {reqVerdict && (
                  <p
                    className={`text-xs font-medium ${
                      reqVerdict.ok
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {reqVerdict.msg}
                  </p>
                )}
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Safety Algorithm Work Vector Trace
                </div>
                <div className="space-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {bankerResult.trace.length === 0 ? (
                    <p>No process has Need &lt;= Available [{available.join(', ')}].</p>
                  ) : (
                    bankerResult.trace.map((t) => (
                      <div key={t.step}>
                        {t.step}. {t.processId}: Need[{t.need.join(',')}] &lt;= Work[{t.workBefore.join(',')}] -&gt; New Work[{t.workAfter.join(',')}]
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
