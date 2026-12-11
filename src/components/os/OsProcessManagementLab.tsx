import { useState } from 'react';
import { ArrowRight, Layers, RefreshCw } from 'lucide-react';
import { PCB_ATTRIBUTES, PROCESS_STATES_7, type ProcessStateInfo } from '../../data/operatingSystemsData';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type StateId = ProcessStateInfo['id'];

const STATE_COORDS: Record<StateId, { x: number; y: number }> = {
  new: { x: 20, y: 120 },
  ready: { x: 185, y: 120 },
  running: { x: 380, y: 120 },
  waiting: { x: 380, y: 235 },
  'ready-suspended': { x: 185, y: 20 },
  'blocked-suspended': { x: 380, y: 330 },
  terminated: { x: 565, y: 120 },
};

export function OsProcessManagementLab() {
  const [activeStateId, setActiveStateId] = useState<StateId>('running');
  const [activeQueueView, setActiveQueueView] = useState<'queues' | 'context-switch'>('queues');
  const [csStep, setCsStep] = useState(0);

  const activeState = PROCESS_STATES_7.find((s) => s.id === activeStateId) ?? PROCESS_STATES_7[2];

  const contextSwitchSteps = [
    {
      title: '1. Interrupt / System Call Arrives',
      detail: 'Hardware timer expires while Process P0 is running. CPU jumps to kernel interrupt handler.',
    },
    {
      title: '2. Save P0 Context into PCB0',
      detail: 'Kernel stores P0 Program Counter, Stack Pointer, CPU registers, and status flags into PCB0 in kernel memory.',
    },
    {
      title: '3. Short-Term Scheduler Picks P1',
      detail: 'P0 is placed back onto the Ready Queue; Short-Term Scheduler selects P1 from the Ready Queue.',
    },
    {
      title: '4. Dispatcher Restores PCB1 & Flushes Pipeline',
      detail: 'Dispatcher reloads P1 registers, switches Page Table Base Register (CR3), switches to User Mode, and jumps to P1 PC.',
    },
  ];

  return (
    <div className="space-y-8">
      <InlineDesiMentalModelBanner topic={OS_MODULE_DESI_MODELS.processes} />

      {/* 2.1 Program vs Process & Process Memory Layout + PCB */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              2.1 Program vs Process Anatomy
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Passive vs Active</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Program (Passive)</p>
              <p className="text-slate-600 dark:text-slate-300">
                Static executable file stored on disk (ELF/PE binary). Consumes zero CPU or RAM until loaded.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 space-y-1">
              <p className="font-semibold text-sky-900 dark:text-sky-200">Process (Active)</p>
              <p className="text-slate-700 dark:text-slate-300">
                Program in execution with its own virtual address space, Program Counter, open files, and PCB.
              </p>
            </div>
          </div>

          {/* Process Virtual Address Space Stack */}
          <div className="space-y-1.5 pt-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Process Address Space Layout (High to Low Address)
            </p>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              <div className="px-3 py-2 bg-sky-50/80 dark:bg-sky-950/30 flex justify-between">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Stack (grows downward)</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">Local vars, return addrs</span>
              </div>
              <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950 text-center text-slate-400 font-mono text-[11px]">
                Free Virtual Space (Guard Pages)
              </div>
              <div className="px-3 py-2 bg-emerald-50/70 dark:bg-emerald-950/30 flex justify-between">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Heap (grows upward)</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">malloc() / new objects</span>
              </div>
              <div className="px-3 py-2 bg-white dark:bg-slate-900 flex justify-between">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Data & BSS</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">Globals & static vars</span>
              </div>
              <div className="px-3 py-2 bg-white dark:bg-slate-900 flex justify-between">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Text (Code)</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">Read-only machine code</span>
              </div>
            </div>
          </div>
        </div>

        {/* PCB Attributes Table */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              Process Control Block (PCB) & Core Operations
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Kernel Struct (task_struct)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-semibold">PCB Attribute</th>
                  <th className="py-2 font-semibold">Kernel Responsibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {PCB_ATTRIBUTES.map((attr) => (
                  <tr key={attr.field}>
                    <td className="py-2 pr-4 font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {attr.field}
                    </td>
                    <td className="py-2 text-slate-600 dark:text-slate-300">{attr.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
            <span><strong className="text-slate-900 dark:text-slate-100">Creation:</strong> fork() + exec()</span>
            <span aria-hidden="true">·</span>
            <span><strong className="text-slate-900 dark:text-slate-100">Synchronization:</strong> wait() / waitpid()</span>
            <span aria-hidden="true">·</span>
            <span><strong className="text-slate-900 dark:text-slate-100">Termination:</strong> exit() / kill()</span>
          </div>
        </div>
      </section>

      {/* 2.2 Interactive 7-State Process Transition Diagram */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              2.2 Seven-State Process Transition Diagram
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any process state node to inspect its memory residence, allowed transitions, and responsible scheduler.
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Active State: <strong className="text-slate-900 dark:text-slate-100">{activeState.label}</strong>
            {' · '}
            {activeState.memoryLocation}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 overflow-x-auto">
            <svg viewBox="0 0 700 395" className="w-full min-w-[540px] h-auto" role="img" aria-label="Interactive 7-state process transition diagram">
              <defs>
                <marker id="os-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
                </marker>
              </defs>

              {/* Edges */}
              <g className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" fill="none" markerEnd="url(#os-arrow)">
                {/* New -> Ready */}
                <line x1="130" y1="145" x2="182" y2="145" />
                {/* Ready -> Running */}
                <line x1="315" y1="136" x2="376" y2="136" />
                {/* Running -> Ready */}
                <line x1="378" y1="158" x2="318" y2="158" />
                {/* Running -> Terminated */}
                <line x1="510" y1="145" x2="562" y2="145" />
                {/* Running -> Waiting */}
                <line x1="445" y1="170" x2="445" y2="232" />
                {/* Waiting -> Ready */}
                <path d="M 380 260 L 250 260 L 250 174" />
                {/* Ready <-> Ready-Suspended */}
                <line x1="235" y1="120" x2="235" y2="73" />
                <line x1="265" y1="70" x2="265" y2="117" />
                {/* Waiting <-> Blocked-Suspended */}
                <line x1="430" y1="285" x2="430" y2="327" />
                <line x1="460" y1="330" x2="460" y2="288" />
                {/* Blocked-Suspended -> Ready-Suspended */}
                <path d="M 380 355 L 150 355 L 150 45 L 182 45" strokeDasharray="4 3" />
              </g>

              {/* Transition Labels */}
              <g className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                <text x="133" y="138">Admit (LTS)</text>
                <text x="322" y="128">Dispatch</text>
                <text x="322" y="172">Preempt</text>
                <text x="518" y="138">Exit</text>
                <text x="454" y="206">I/O Wait</text>
                <text x="260" y="253">I/O Done</text>
                <text x="275" y="98">MTS Swap</text>
                <text x="470" y="312">MTS Swap</text>
              </g>

              {/* Nodes */}
              {PROCESS_STATES_7.map((st) => {
                const pos = STATE_COORDS[st.id];
                const isSelected = st.id === activeStateId;
                const width = st.id === 'new' || st.id === 'terminated' ? 110 : 130;
                return (
                  <g
                    key={st.id}
                    onClick={() => setActiveStateId(st.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveStateId(st.id);
                      }
                    }}
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width={width}
                      height="50"
                      rx="8"
                      className={
                        isSelected
                          ? 'fill-slate-900 dark:fill-sky-500 stroke-slate-900 dark:stroke-sky-400'
                          : st.memoryLocation === 'Secondary Storage'
                            ? 'fill-amber-50 dark:fill-amber-950/30 stroke-amber-400 dark:stroke-amber-700'
                            : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
                      }
                      strokeWidth="1.5"
                    />
                    <text
                      x={pos.x + width / 2}
                      y={pos.y + 22}
                      textAnchor="middle"
                      className={`text-[11px] font-semibold ${
                        isSelected
                          ? 'fill-white dark:fill-slate-950'
                          : 'fill-slate-900 dark:fill-slate-100'
                      }`}
                    >
                      {st.label}
                    </text>
                    <text
                      x={pos.x + width / 2}
                      y={pos.y + 38}
                      textAnchor="middle"
                      className={`text-[9px] ${
                        isSelected
                          ? 'fill-slate-300 dark:fill-slate-900'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {st.memoryLocation === 'Secondary Storage' ? 'Disk / Swap' : 'RAM'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Selected State · {activeState.memoryLocation}
              </div>
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                {activeState.label}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeState.description}
              </p>
              <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50 p-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                <span className="font-semibold text-amber-800 dark:text-amber-300">Desi Mental Model: </span>
                {activeState.desiAnalogy}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Outgoing Transitions
                </p>
                {activeState.transitions.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Terminal state; PCB is reaped once parent reads exit status.
                  </p>
                ) : (
                  activeState.transitions.map((t) => (
                    <div key={t.to + t.trigger} className="text-xs space-y-0.5 pb-2 border-b border-slate-200/70 dark:border-slate-800 last:border-b-0 last:pb-0">
                      <div className="font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        <span>To {t.to}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{t.trigger}</p>
                      <p className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                        Actor: {t.scheduler}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2.3 Scheduling Queues, Schedulers & Context Switching */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              2.3 Scheduling Queues, Schedulers & Context Switching
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compare Long-Term, Mid-Term, and Short-Term Schedulers alongside the Dispatcher and Context Switch sequence.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveQueueView('queues')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeQueueView === 'queues'
                  ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Schedulers & Queues
            </button>
            <button
              type="button"
              onClick={() => setActiveQueueView('context-switch')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeQueueView === 'context-switch'
                  ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Context Switch Walkthrough
            </button>
          </div>
        </div>

        {activeQueueView === 'queues' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                Long-Term Scheduler (Job)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Moves processes from Job Queue (disk) to Ready Queue (RAM). Runs infrequently (seconds/minutes) and controls the Degree of Multiprogramming with a healthy mix of I/O-bound and CPU-bound processes.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <RefreshCw className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                Mid-Term Scheduler (Swapper)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Temporarily swaps inactive or blocked processes out of RAM to swap disk (Suspended states) when physical memory is congested, preventing thrashing.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Short-Term Scheduler & Dispatcher
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Short-Term Scheduler selects the next Ready PCB every few milliseconds; the Dispatcher performs the actual register switch, mode switch, and PC jump (Dispatch Latency).
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              {contextSwitchSteps.map((st, idx) => (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => setCsStep(idx)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    csStep === idx
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{st.title}</p>
                </button>
              ))}
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {contextSwitchSteps[csStep].detail}
              </p>
              <button
                type="button"
                onClick={() => setCsStep((s) => (s + 1) % contextSwitchSteps.length)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Next Step
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Key insight: Context switching is pure overhead (no useful user instruction executes during dispatch latency) and also incurs indirect cost from TLB and L1/L2 cache misses.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
