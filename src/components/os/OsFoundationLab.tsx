import { useState } from 'react';
import { ArrowRight, Cpu, Layers, Shield, RotateCcw, StepForward } from 'lucide-react';
import {
  MODE_SHIFT_STEPS,
  OS_DEFINITION_LENSES,
  OS_TYPE_PROFILES,
  VON_NEUMANN_STAGES,
} from '../../data/operatingSystemsData';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

export function OsFoundationLab() {
  const [activeLensId, setActiveLensId] = useState(OS_DEFINITION_LENSES[0].id);
  const [vnStageIdx, setVnStageIdx] = useState(0);
  const [activeOsTypeId, setActiveOsTypeId] = useState<'uni' | 'multi-prog' | 'multi-task'>('multi-task');
  const [ioWaitPct, setIoWaitPct] = useState(60);
  const [degreeN, setDegreeN] = useState(4);
  const [modeStepIdx, setModeStepIdx] = useState(0);

  const activeLens = OS_DEFINITION_LENSES.find((l) => l.id === activeLensId) ?? OS_DEFINITION_LENSES[0];
  const activeVn = VON_NEUMANN_STAGES[vnStageIdx];
  const activeOsType = OS_TYPE_PROFILES.find((o) => o.id === activeOsTypeId) ?? OS_TYPE_PROFILES[2];
  const activeModeStep = MODE_SHIFT_STEPS[modeStepIdx];

  // Classic multiprogramming CPU utilization model: U = 1 - p^n
  const pWait = ioWaitPct / 100;
  const uniUtil = Math.round((1 - pWait) * 100);
  const multiUtil = Math.round((1 - Math.pow(pWait, degreeN)) * 100);

  return (
    <div className="space-y-8">
      <InlineDesiMentalModelBanner topic={OS_MODULE_DESI_MODELS.foundations} />

      {/* Section 1.1: Defining an OS & Von Neumann Architecture */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
                1.1 Defining an Operating System
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">3 Lenses</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              An OS sits between bare hardware and user programs. Inspect how its responsibilities shift depending on your architectural vantage point.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1" role="tablist" aria-label="OS definition perspectives">
              {OS_DEFINITION_LENSES.map((lens) => (
                <button
                  key={lens.id}
                  type="button"
                  role="tab"
                  aria-selected={lens.id === activeLensId}
                  onClick={() => setActiveLensId(lens.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    lens.id === activeLensId
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {lens.perspective}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeLens.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeLens.summary}
            </p>
            <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50 p-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <span className="font-semibold text-amber-800 dark:text-amber-300">Desi Mental Model: </span>
              {activeLens.desiAnalogy}
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {activeLens.examples.map((ex) => (
                <li key={ex} className="flex items-center gap-2">
                  <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Von Neumann Interactive Architecture Stage */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
                Von Neumann Architecture & Main Memory Significance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Stored-program concept: instructions and data share Main Memory (RAM) over a common bus.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVnStageIdx((i) => (i + 1) % VON_NEUMANN_STAGES.length)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap"
              >
                <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
                Next Cycle Step
              </button>
              <button
                type="button"
                onClick={() => setVnStageIdx(0)}
                aria-label="Reset Von Neumann cycle"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Interactive SVG Block Diagram */}
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
            <svg viewBox="0 0 640 200" className="w-full h-44" role="img" aria-label="Von Neumann architecture flow diagram">
              {/* CPU Box */}
              <rect
                x="24"
                y="20"
                width="210"
                height="160"
                rx="10"
                className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
              <text x="40" y="42" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold">
                CPU Package
              </text>
              {/* Control Unit */}
              <rect
                x="38"
                y="54"
                width="182"
                height="34"
                rx="6"
                className={
                  vnStageIdx === 1
                    ? 'fill-sky-100 dark:fill-sky-900/60 stroke-sky-600 dark:stroke-sky-400'
                    : 'fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700'
                }
                strokeWidth="1.5"
              />
              <text x="50" y="75" className="fill-slate-900 dark:fill-slate-100 text-[11px] font-medium">
                Control Unit (CU) + IR
              </text>
              {/* ALU */}
              <rect
                x="38"
                y="96"
                width="182"
                height="34"
                rx="6"
                className={
                  vnStageIdx === 2
                    ? 'fill-sky-100 dark:fill-sky-900/60 stroke-sky-600 dark:stroke-sky-400'
                    : 'fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700'
                }
                strokeWidth="1.5"
              />
              <text x="50" y="117" className="fill-slate-900 dark:fill-slate-100 text-[11px] font-medium">
                ALU (Arithmetic & Logic)
              </text>
              {/* Registers */}
              <rect
                x="38"
                y="138"
                width="182"
                height="30"
                rx="6"
                className={
                  vnStageIdx === 0 || vnStageIdx === 3
                    ? 'fill-emerald-100 dark:fill-emerald-900/50 stroke-emerald-600 dark:stroke-emerald-400'
                    : 'fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700'
                }
                strokeWidth="1.5"
              />
              <text x="50" y="157" className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono">
                PC / MAR / MDR / Regs
              </text>

              {/* System Bus */}
              <line
                x1="234"
                y1="78"
                x2="376"
                y2="78"
                className={
                  vnStageIdx === 0 || vnStageIdx === 3
                    ? 'stroke-sky-600 dark:stroke-sky-400'
                    : 'stroke-slate-400 dark:stroke-slate-600'
                }
                strokeWidth={vnStageIdx === 0 || vnStageIdx === 3 ? '3' : '1.5'}
              />
              <line
                x1="234"
                y1="118"
                x2="376"
                y2="118"
                className={
                  vnStageIdx === 0 || vnStageIdx === 3
                    ? 'stroke-emerald-600 dark:stroke-emerald-400'
                    : 'stroke-slate-400 dark:stroke-slate-600'
                }
                strokeWidth={vnStageIdx === 0 || vnStageIdx === 3 ? '3' : '1.5'}
              />
              <text x="260" y="70" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
                Address & Control Bus
              </text>
              <text x="262" y="135" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
                Shared Data/Instr Bus
              </text>

              {/* Main Memory (RAM) */}
              <rect
                x="376"
                y="20"
                width="240"
                height="110"
                rx="10"
                className={
                  vnStageIdx === 0 || vnStageIdx === 3
                    ? 'fill-sky-50 dark:fill-sky-950/50 stroke-sky-600 dark:stroke-sky-400'
                    : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
                }
                strokeWidth="1.5"
              />
              <text x="392" y="42" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold">
                Main Memory (RAM)
              </text>
              <text x="392" y="64" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
                [OS Kernel + Page Tables]
              </text>
              <text x="392" y="84" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
                [Program Instructions (Text)]
              </text>
              <text x="392" y="104" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
                [Program Data, Heap & Stack]
              </text>

              {/* Disk / I/O */}
              <rect
                x="376"
                y="142"
                width="240"
                height="38"
                rx="8"
                className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
              <text x="392" y="165" className="fill-slate-700 dark:fill-slate-300 text-[11px]">
                Secondary Storage (SSD/Disk) & I/O
              </text>
            </svg>
          </div>

          {/* Cycle Step Controls + Detail */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VON_NEUMANN_STAGES.map((stage, idx) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setVnStageIdx(idx)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors ${
                    vnStageIdx === idx
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {stage.title}
                </button>
              ))}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1">
              <p>{activeVn.detail}</p>
              <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
                Micro-ops: {activeVn.registers}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1.2: Types of OS & Multiprogramming CPU Utilization Simulator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              1.2 Types of Operating Systems & Architectural Requirements
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compare Uni-programming, Multiprogramming, and Multitasking (Time-Sharing) and test the CPU utilization law U = 1 - p^n.
            </p>
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="OS Types">
            {OS_TYPE_PROFILES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={t.id === activeOsTypeId}
                onClick={() => setActiveOsTypeId(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  t.id === activeOsTypeId
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t.name.replace(' OS', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{activeOsType.name}</span>
              <span aria-hidden="true">·</span>
              <span>{activeOsType.era}</span>
              <span aria-hidden="true">·</span>
              <span>CPU Utilization: {activeOsType.cpuUtilization}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeOsType.mechanism}
            </p>
            <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <span className="font-semibold text-amber-800 dark:text-amber-300">Desi Mental Model: </span>
              {activeOsType.desiAnalogy}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  Hardware Requirements
                </p>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {activeOsType.hardwareReqs.map((req) => (
                    <li key={req}>- {req}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  Engineering Tradeoff
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeOsType.tradeoff}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Response profile: {activeOsType.responseTime}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Multiprogramming Utilization Calculator */}
          <div className="lg:col-span-5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Multiprogramming Gain Model
              </span>
              <span className="font-mono text-xs text-sky-700 dark:text-sky-400">U = 1 - p^n</span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="os-io-wait" className="text-slate-600 dark:text-slate-300">
                    I/O Wait Fraction (p)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {ioWaitPct}% ({pWait.toFixed(2)})
                  </span>
                </div>
                <input
                  id="os-io-wait"
                  type="range"
                  min={10}
                  max={90}
                  step={5}
                  value={ioWaitPct}
                  onChange={(e) => setIoWaitPct(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="os-degree-n" className="text-slate-600 dark:text-slate-300">
                    Processes in Main Memory (n)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {degreeN} processes
                  </span>
                </div>
                <input
                  id="os-degree-n"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={degreeN}
                  onChange={(e) => setDegreeN(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Uni-programming (n = 1)</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {uniUtil}% CPU Busy
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-amber-500" style={{ width: `${uniUtil}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-400">Multiprogramming (n = {degreeN})</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    {multiUtil}% CPU Busy
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-600 dark:bg-emerald-500" style={{ width: `${multiUtil}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1.3: User Mode vs Kernel Mode Shifting */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              1.3 User & Kernel Mode Shifting (APIs, System Calls & Interrupts)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Step through a POSIX read() call to observe how CPU privilege mode flips from Ring 3 (Mode Bit = 1) to Ring 0 (Mode Bit = 0).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setModeStepIdx((prev) => (prev + 1) % MODE_SHIFT_STEPS.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap"
            >
              <StepForward className="w-3.5 h-3.5" aria-hidden="true" />
              Advance Trap Flow
            </button>
            <button
              type="button"
              onClick={() => setModeStepIdx(0)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {MODE_SHIFT_STEPS.map((s, idx) => {
            const isActive = idx === modeStepIdx;
            const modeLabel =
              s.mode === 'user' ? 'User Mode (Bit 1)' : s.mode === 'trap' ? 'Hardware Trap' : 'Kernel Mode (Bit 0)';
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setModeStepIdx(idx)}
                className={`p-3 rounded-lg border text-left transition-colors space-y-1.5 ${
                  isActive
                    ? s.mode === 'kernel'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                      : 'border-sky-500 bg-sky-50 dark:bg-sky-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Step {s.step} · {modeLabel}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {s.label}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>{activeModeStep.actor}</span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="font-mono text-sky-700 dark:text-sky-400">
                Mode Bit = {activeModeStep.mode === 'user' ? '1 (Unprivileged)' : '0 (Privileged)'}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeModeStep.detail}
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0 font-mono tabular-nums">
            {modeStepIdx + 1} / {MODE_SHIFT_STEPS.length}
          </div>
        </div>
      </section>
    </div>
  );
}
