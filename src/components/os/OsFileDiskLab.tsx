import { useMemo, useState } from 'react';
import { HardDrive, FolderTree } from 'lucide-react';
import { runDiskScheduler, type DiskAlgoId } from '../../utils/osSimulationEngines';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

const DISK_ALGOS: { id: DiskAlgoId; label: string; summary: string }[] = [
  { id: 'fcfs', label: 'FCFS', summary: 'Services requests strictly in arrival order. Fair, no starvation, but causes wild arm swings.' },
  { id: 'sstf', label: 'SSTF', summary: 'Shortest Seek Time First picks the closest cylinder next. Low average seek, but can starve far outer/inner tracks.' },
  { id: 'scan', label: 'SCAN (Elevator)', summary: 'Sweeps to the disk boundary servicing along the way, then reverses direction.' },
  { id: 'c-scan', label: 'C-SCAN', summary: 'Sweeps in one direction to the boundary, jumps back to 0 without servicing, giving uniform wait times.' },
  { id: 'look', label: 'LOOK', summary: 'Like SCAN, but reverses immediately at the farthest pending request without wasting travel to empty disk ends.' },
  { id: 'c-look', label: 'C-LOOK', summary: 'Like C-SCAN, but jumps directly from highest pending request back to lowest pending request.' },
];

const ALLOCATION_MODES = [
  {
    name: 'Contiguous Allocation',
    access: 'Sequential & Direct O(1)',
    pros: 'Minimal disk head seek; instant offset calculation (start + i).',
    cons: 'Suffers external fragmentation and difficult dynamic file growth.',
  },
  {
    name: 'Linked Allocation (FAT)',
    access: 'Sequential O(N)',
    pros: 'Zero external fragmentation; files grow effortlessly block-by-block.',
    cons: 'Slow random access (pointer chasing) unless links are cached in a File Allocation Table (FAT).',
  },
  {
    name: 'Indexed Allocation (Unix Inode)',
    access: 'Direct O(1) via Index Block',
    pros: 'Supports direct random access without external fragmentation; scales from tiny files to terabytes via indirect pointers.',
    cons: 'Pointer overhead per index block; extra disk read if indirect block is not cached.',
  },
];

export function OsFileDiskLab() {
  // Disk Geometry & Access Time Calculator
  const [rpm, setRpm] = useState(7200);
  const [avgSeekMs, setAvgSeekMs] = useState(6);
  const [transferRateMb, setTransferRateMb] = useState(120);
  const [readSizeKb, setReadSizeKb] = useState(64);

  // Disk Scheduling Simulator
  const [reqInput, setReqInput] = useState('98, 183, 37, 122, 14, 124, 65, 67');
  const [initialHead, setInitialHead] = useState(53);
  const [maxCylinder, setMaxCylinder] = useState(199);
  const [diskAlgo, setDiskAlgo] = useState<DiskAlgoId>('scan');
  const [direction, setDirection] = useState<'up' | 'down'>('up');

  // Unix Inode Capacity Calculator
  const [blockSizeKb, setBlockSizeKb] = useState(4);
  const ptrSizeBytes = 4;
  const ptrsPerBlock = (blockSizeKb * 1024) / ptrSizeBytes;
  const maxInodeBytes =
    (12 + ptrsPerBlock + Math.pow(ptrsPerBlock, 2) + Math.pow(ptrsPerBlock, 3)) *
    (blockSizeKb * 1024);
  const maxInodeTb = maxInodeBytes / Math.pow(1024, 4);

  const avgRotationMs = (60_000 / rpm) / 2;
  const transferTimeMs = ((readSizeKb / 1024) / transferRateMb) * 1000;
  const totalAccessMs = avgSeekMs + avgRotationMs + transferTimeMs;

  const parsedRequests = useMemo(
    () =>
      reqInput
        .split(/[\s,]+/)
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n) && n >= 0 && n <= maxCylinder),
    [reqInput, maxCylinder]
  );

  const diskResult = useMemo(
    () => runDiskScheduler(parsedRequests, initialHead, maxCylinder, diskAlgo, direction),
    [parsedRequests, initialHead, maxCylinder, diskAlgo, direction]
  );

  const allDiskComparison = useMemo(
    () =>
      DISK_ALGOS.map((a) => ({
        ...a,
        totalSeek: runDiskScheduler(parsedRequests, initialHead, maxCylinder, a.id, direction).totalSeek,
      })),
    [parsedRequests, initialHead, maxCylinder, direction]
  );

  const activeDiskMeta = DISK_ALGOS.find((a) => a.id === diskAlgo) ?? DISK_ALGOS[0];

  return (
    <div className="space-y-8">
      <InlineDesiMentalModelBanner topic={OS_MODULE_DESI_MODELS['file-disk']} />

      {/* 6.1 Disk Structure & Access Time + File vs Directory & Inode Implementation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              6.1 Disk Structure & Access Time
            </h2>
            <HardDrive className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Hard disks organize platters into concentric <strong>tracks</strong>, aligned vertically into <strong>cylinders</strong>, subdivided into 512B/4KB <strong>sectors</strong>. Total I/O latency = Seek Time + Rotational Latency + Transfer Time.
          </p>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="os-disk-rpm" className="text-slate-600 dark:text-slate-300">Spindle Speed</label>
                <span className="font-mono font-semibold tabular-nums">{rpm} RPM</span>
              </div>
              <input
                id="os-disk-rpm"
                type="range"
                min={5400}
                max={15000}
                step={600}
                value={rpm}
                onChange={(e) => setRpm(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="os-disk-seek" className="text-slate-600 dark:text-slate-300">Avg Seek Time</label>
                <span className="font-mono font-semibold tabular-nums">{avgSeekMs} ms</span>
              </div>
              <input
                id="os-disk-seek"
                type="range"
                min={1}
                max={15}
                step={1}
                value={avgSeekMs}
                onChange={(e) => setAvgSeekMs(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-slate-500">Transfer Rate (MB/s)</span>
                <input
                  type="number"
                  min={20}
                  max={600}
                  value={transferRateMb}
                  onChange={(e) => setTransferRateMb(Math.max(20, Number(e.target.value) || 20))}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500">Read Size (KB)</span>
                <input
                  type="number"
                  min={4}
                  max={4096}
                  value={readSizeKb}
                  onChange={(e) => setReadSizeKb(Math.max(4, Number(e.target.value) || 4))}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </label>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums space-y-1">
              <div>Avg Rotational Latency (0.5 rev): <strong>{avgRotationMs.toFixed(2)} ms</strong></div>
              <div>Transfer Time: <strong>{transferTimeMs.toFixed(2)} ms</strong></div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-800 text-sky-700 dark:text-sky-400">
                Total Disk Access Time: <strong>{totalAccessMs.toFixed(2)} ms</strong>
              </div>
            </div>
          </div>
        </div>

        {/* File vs Directory & File System Implementation */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              File vs Directory & Allocation Implementation
            </h2>
            <FolderTree className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-900 dark:text-slate-100">File (Inode + Data Blocks)</div>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                Named logical byte stream backed by an Inode (permissions, size, timestamps, block pointers). Multiple hard links can point to the same Inode.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-900 dark:text-slate-100">Directory (Name -&gt; Inode Map)</div>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                Special file storing human-readable filename-to-Inode mappings in a tree/acyclic-graph hierarchy for fast path resolution.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {ALLOCATION_MODES.map((m) => (
              <div key={m.name} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">{m.name}</div>
                <div className="font-mono text-[11px] text-sky-700 dark:text-sky-400">{m.access}</div>
                <p className="text-slate-600 dark:text-slate-300">+ {m.pros}</p>
                <p className="text-slate-500 dark:text-slate-400">- {m.cons}</p>
              </div>
            ))}
          </div>

          {/* Unix Inode Capacity Estimator */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Unix Inode Max File Size (12 Direct + Single + Double + Triple Indirect, 4B ptrs)
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                Pointers/block = {ptrsPerBlock} · Max File Size = <strong className="text-emerald-700 dark:text-emerald-400">{maxInodeTb.toFixed(2)} TB</strong>
              </div>
            </div>
            <select
              aria-label="Inode block size"
              value={blockSizeKb}
              onChange={(e) => setBlockSizeKb(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
            >
              <option value={1}>1 KB Block</option>
              <option value={2}>2 KB Block</option>
              <option value={4}>4 KB Block</option>
              <option value={8}>8 KB Block</option>
            </select>
          </div>
        </div>
      </section>

      {/* 6.2 Interactive Disk Scheduling Simulator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              6.2 Disk Scheduling Algorithms Simulator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Visualize arm head movement across cylinders 0..{maxCylinder} and compare total seek distance across all 6 strategies.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Disk scheduling algorithm">
            {DISK_ALGOS.map((a) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={diskAlgo === a.id}
                onClick={() => setDiskAlgo(a.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  diskAlgo === a.id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-end">
          <label className="md:col-span-6 space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Cylinder Request Queue</span>
            <input
              type="text"
              value={reqInput}
              onChange={(e) => setReqInput(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
          </label>
          <label className="md:col-span-2 space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Initial Head</span>
            <input
              type="number"
              min={0}
              max={maxCylinder}
              value={initialHead}
              onChange={(e) => setInitialHead(Math.max(0, Math.min(maxCylinder, Number(e.target.value) || 0)))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
          </label>
          <label className="md:col-span-2 space-y-1">
            <span className="text-slate-500 dark:text-slate-400">Max Cylinder</span>
            <input
              type="number"
              min={50}
              max={999}
              value={maxCylinder}
              onChange={(e) => setMaxCylinder(Math.max(50, Math.min(999, Number(e.target.value) || 199)))}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
          </label>
          <div className="md:col-span-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => setDirection('up')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                direction === 'up'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Toward Max
            </button>
            <button
              type="button"
              onClick={() => setDirection('down')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                direction === 'down'
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Toward 0
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">{activeDiskMeta.summary}</p>

        {/* Interactive SVG Disk Arm Movement Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 overflow-x-auto">
            <svg
              viewBox={`0 0 640 ${Math.max(180, diskResult.sequence.length * 26 + 44)}`}
              className="w-full min-w-[480px] h-auto"
              role="img"
              aria-label="Disk arm head movement plot"
            >
              {/* Top Cylinder Axis */}
              <line x1="30" y1="24" x2="610" y2="24" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const cyl = Math.round(frac * maxCylinder);
                const x = 30 + frac * 580;
                return (
                  <g key={frac}>
                    <line x1={x} y1="20" x2={x} y2="28" className="stroke-slate-400" strokeWidth="1.5" />
                    <text x={x} y="14" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                      {cyl}
                    </text>
                  </g>
                );
              })}

              {/* Polyline path */}
              <polyline
                fill="none"
                className="stroke-sky-600 dark:stroke-sky-400"
                strokeWidth="2"
                points={diskResult.sequence
                  .map((cyl, idx) => {
                    const x = 30 + (cyl / Math.max(1, maxCylinder)) * 580;
                    const y = 46 + idx * 24;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />

              {/* Points & Labels */}
              {diskResult.sequence.map((cyl, idx) => {
                const x = 30 + (cyl / Math.max(1, maxCylinder)) * 580;
                const y = 46 + idx * 24;
                return (
                  <g key={`${cyl}-${idx}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r={idx === 0 ? 5 : 4}
                      className={idx === 0 ? 'fill-emerald-600' : 'fill-sky-600 dark:fill-sky-400'}
                    />
                    <text
                      x={x + (x > 550 ? -10 : 10)}
                      y={y + 4}
                      textAnchor={x > 550 ? 'end' : 'start'}
                      className="fill-slate-800 dark:fill-slate-200 text-[10px] font-mono font-semibold"
                    >
                      {cyl}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 font-mono tabular-nums text-xs">
              <div className="text-slate-500 dark:text-slate-400 font-sans font-semibold">Selected Policy Metrics</div>
              <div>Total Head Movement: <strong className="text-sky-700 dark:text-sky-400">{diskResult.totalSeek} cylinders</strong></div>
              <div>Avg Seek / Request: <strong>{diskResult.avgSeek.toFixed(1)} cylinders</strong></div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 break-words">
                Order: {diskResult.sequence.join(' -> ')}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                All-6 Seek Distance Comparison
              </div>
              <div className="space-y-1.5 text-xs font-mono tabular-nums">
                {allDiskComparison.map((item) => (
                  <div
                    key={item.id}
                    className={`flex justify-between ${
                      item.id === diskAlgo
                        ? 'text-sky-700 dark:text-sky-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-sans">{item.label}</span>
                    <span>{item.totalSeek} cyl</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
