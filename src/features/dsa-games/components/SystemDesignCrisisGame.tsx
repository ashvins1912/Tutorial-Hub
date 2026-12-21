import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  Gauge,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ALL_SYSTEM_CRISIS_SCENARIOS as SYSTEM_CRISIS_SCENARIOS } from '../data/allSystemDesignScenarios';
import { SD_SCENARIO_CONTENT_LINKS, type ContentLinkTarget } from '../data/contentGameLinks';
import { evaluateSystemScenario } from '../engine/systemDesignSim';
import type { MitigationLayer, SystemSimEvaluation } from '../types';

interface SystemDesignCrisisGameProps {
  onAttempt?:(id:string,passed:boolean)=>void;
  clearedIds: string[];
  initialScenarioId?: string;
  onScenarioCleared: (scenarioId: string, score: number) => void;
  onNavigateContent?: (target: ContentLinkTarget) => void;
  onPlaySfx?: (kind: 'place' | 'error' | 'clear' | 'submit') => void;
}

const LAYER_LABELS: Record<MitigationLayer, string> = {
  edge: 'Edge / CDN',
  gateway: 'API Gateway',
  compute: 'Compute',
  cache: 'Cache',
  queue: 'Queue / Bus',
  database: 'Primary DB',
};

const HEALTH_COLOR: Record<'nominal' | 'elevated' | 'critical', { fill: string; stroke: string; label: string }> = {
  nominal: { fill: '#10b981', stroke: '#047857', label: 'HEALTHY' },
  elevated: { fill: '#f59e0b', stroke: '#b45309', label: 'STRESSED' },
  critical: { fill: '#ef4444', stroke: '#b91c1c', label: 'CRITICAL' },
};

function formatRps(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M/s`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K/s`;
  return `${n}/s`;
}

export function SystemDesignCrisisGame({
  onAttempt,
  clearedIds,
  initialScenarioId,
  onScenarioCleared,
  onNavigateContent,
  onPlaySfx,
}: SystemDesignCrisisGameProps) {
  const [scenarioId, setScenarioId] = useState(
    () =>
      (initialScenarioId && SYSTEM_CRISIS_SCENARIOS.some((s) => s.id === initialScenarioId)
        ? initialScenarioId
        : SYSTEM_CRISIS_SCENARIOS[0].id),
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [orchestrated, setOrchestrated] = useState<SystemSimEvaluation | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    if (initialScenarioId && SYSTEM_CRISIS_SCENARIOS.some((s) => s.id === initialScenarioId)) {
      setScenarioId(initialScenarioId);
      setSelectedIds([]);
      setOrchestrated(null);
      setShowSolution(false);
    }
  }, [initialScenarioId]);

  const scenario = useMemo(
    () => SYSTEM_CRISIS_SCENARIOS.find((s) => s.id === scenarioId) ?? SYSTEM_CRISIS_SCENARIOS[0],
    [scenarioId],
  );
  const contentLink = SD_SCENARIO_CONTENT_LINKS[scenario.id];

  const liveEval = useMemo(
    () => evaluateSystemScenario(scenario, selectedIds),
    [scenario, selectedIds],
  );

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setSelectedIds([]);
    setOrchestrated(null);
    setShowSolution(false);
  };

  const toggleMitigation = (id: string) => {
    setOrchestrated(null);
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      if (exists) return prev.filter((x) => x !== id);
      const mit = scenario.mitigations.find((m) => m.id === id);
      onPlaySfx?.(mit?.isTrap ? 'error' : 'place');
      return [...prev, id];
    });
  };

  const runOrchestrator = () => {
    const result = evaluateSystemScenario(scenario, selectedIds);
    setOrchestrated(result);
    onAttempt?.(scenario.id,result.allPassed);
    if (result.allPassed) {
      onPlaySfx?.('clear');
      onScenarioCleared(scenario.id, result.score);
    } else {
      onPlaySfx?.('error');
    }
  };

  const nodes: Array<{ id: MitigationLayer; x: number; y: number }> = [
    { id: 'edge', x: 75, y: 78 },
    { id: 'gateway', x: 205, y: 78 },
    { id: 'compute', x: 335, y: 78 },
    { id: 'cache', x: 465, y: 38 },
    { id: 'queue', x: 465, y: 118 },
    { id: 'database', x: 605, y: 78 },
  ];

  const links: Array<[MitigationLayer, MitigationLayer]> = [
    ['edge', 'gateway'],
    ['gateway', 'compute'],
    ['compute', 'cache'],
    ['compute', 'queue'],
    ['cache', 'database'],
    ['queue', 'database'],
  ];

  const activeSim = orchestrated ?? liveEval;
  const stabilized = Boolean(orchestrated?.allPassed);

  return (
    <div className="space-y-5">
      {/* Scenario picker */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SYSTEM_CRISIS_SCENARIOS.map((sc) => {
          const isActive = sc.id === scenario.id;
          const isCleared = clearedIds.includes(sc.id);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                isActive
                  ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    sc.severity === 'P0'
                      ? 'bg-rose-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                  }`}
                >
                  {sc.severity} · #{sc.number}
                </span>
                {isCleared && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    SAVED
                  </span>
                )}
              </div>
              <span className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                {sc.title}
              </span>
              <span className="mt-1 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-400">
                {formatRps(sc.incomingRps)} surge · Budget {sc.budget}
              </span>
            </button>
          );
        })}
      </div>

      {/* Flash Alert Incident Banner */}
      <div
        className={`rounded-2xl border px-5 py-4 transition-colors ${
          stabilized
            ? 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40'
            : 'border-rose-400 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/40'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 lg:flex-nowrap">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            {stabilized ? (
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            )}
            <div>
              <div
                className={`font-mono text-xs font-extrabold uppercase tracking-wider ${
                  stabilized
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {stabilized
                  ? `INCIDENT MITIGATED · GRADE ${orchestrated!.grade} · ${orchestrated!.score} PTS`
                  : scenario.flashAlert}
              </div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                {scenario.incidentStory}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {contentLink && onNavigateContent && (
              <button
                type="button"
                onClick={() => onNavigateContent(contentLink)}
                title={contentLink.summary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 dark:border-sky-700 dark:bg-slate-800 dark:text-sky-200 whitespace-nowrap"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Read Guide
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setOrchestrated(null);
                setShowSolution(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={runOrchestrator}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Run Crisis Test Suite
            </button>
          </div>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: 'Capacity / Target',
            value: `${formatRps(activeSim.rpsCapacity)} / ${formatRps(scenario.incomingRps)}`,
            ok: activeSim.rpsCapacity >= scenario.incomingRps,
            icon: Server,
          },
          {
            label: 'P99 Latency',
            value: `${activeSim.latencyMs} ms`,
            ok: activeSim.latencyMs <= 350,
            icon: Gauge,
          },
          {
            label: 'Error Rate',
            value: `${activeSim.errorRatePct}%`,
            ok: activeSim.errorRatePct <= 2,
            icon: Activity,
          },
          {
            label: 'Primary DB CPU',
            value: `${activeSim.dbCpuPct}%`,
            ok: activeSim.dbCpuPct <= 45,
            icon: Cpu,
          },
          {
            label: 'Budget Used',
            value: `${activeSim.budgetUsed} / ${scenario.budget}`,
            ok: !activeSim.overBudget,
            icon: Database,
          },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className={`rounded-xl border p-3 ${
                metric.ok
                  ? 'border-emerald-200 bg-white dark:border-emerald-900/60 dark:bg-slate-900'
                  : 'border-rose-300 bg-rose-50/40 dark:border-rose-900/70 dark:bg-rose-950/20'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>{metric.label}</span>
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div
                className={`mt-1 font-mono text-lg font-extrabold tabular-nums ${
                  metric.ok
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {metric.value}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {metric.ok ? 'Within SLA' : 'Threshold Breached'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Topology Diagram + Orchestrator Test Results */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Live Traffic Topology Simulator
            </h3>
            <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Uptime: {activeSim.uptimePct}%
            </span>
          </div>
          <svg
            viewBox="0 0 680 156"
            className="h-auto w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950/70"
            role="img"
            aria-label="System architecture topology showing health of edge, gateway, compute, cache, queue, and database nodes"
          >
            {links.map(([fromId, toId]) => {
              const from = nodes.find((n) => n.id === fromId)!;
              const to = nodes.find((n) => n.id === toId)!;
              const fromHealth = activeSim.nodeHealth[fromId];
              const stroke =
                fromHealth === 'critical'
                  ? '#ef4444'
                  : fromHealth === 'elevated'
                    ? '#f59e0b'
                    : '#10b981';
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={from.x + 42}
                  y1={from.y}
                  x2={to.x - 42}
                  y2={to.y}
                  stroke={stroke}
                  strokeWidth={2.5}
                  strokeDasharray={fromHealth === 'nominal' ? 'none' : '6 4'}
                />
              );
            })}

            {nodes.map((node) => {
              const health = activeSim.nodeHealth[node.id];
              const palette = HEALTH_COLOR[health];
              return (
                <g key={node.id} transform={`translate(${node.x - 44}, ${node.y - 26})`}>
                  <rect
                    width={88}
                    height={52}
                    rx={10}
                    fill={palette.fill}
                    stroke={palette.stroke}
                    strokeWidth={2}
                  />
                  <text
                    x={44}
                    y={23}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={10}
                    fontWeight={700}
                  >
                    {LAYER_LABELS[node.id]}
                  </text>
                  <text
                    x={44}
                    y={39}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={9}
                    fontWeight={600}
                    opacity={0.92}
                  >
                    {palette.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Mitigation Deck */}
          <div className="mt-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Deploy Mitigations ({selectedIds.length} active)
            </h4>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {scenario.mitigations.map((m) => {
                const active = selectedIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMitigation(m.id)}
                    aria-pressed={active}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      active
                        ? m.isTrap
                          ? 'border-rose-500 bg-rose-50 ring-1 ring-rose-500 dark:bg-rose-950/40'
                          : 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600 dark:bg-indigo-950/40'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                        {LAYER_LABELS[m.layer]}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums dark:text-slate-100">
                        Cost {m.cost}
                      </span>
                    </div>
                    <span className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {m.name}
                    </span>
                    <span className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {m.shortEffect}
                    </span>
                    <span className="mt-2 text-[11px] font-semibold text-indigo-700 dark:text-indigo-400">
                      {active ? 'DEPLOYED · Click to remove' : 'Click to deploy'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Orchestrator Test Case Verifier */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 dark:border-slate-700">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Orchestrator Verification Suite
            </h3>
            <span className="font-mono text-xs font-bold text-slate-600 tabular-nums dark:text-slate-300">
              {activeSim.testResults.filter((t) => t.passed).length}/{activeSim.testResults.length} PASS
            </span>
          </div>

          {activeSim.trapWarnings.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {activeSim.trapWarnings.map((w) => (
                <div
                  key={w}
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {activeSim.overBudget && (
            <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              Over budget ({activeSim.budgetUsed} / {scenario.budget}) — swap out an expensive or trap option.
            </div>
          )}

          <div className="mt-3 space-y-2.5">
            {activeSim.testResults.map((tc) => (
              <div
                key={tc.id}
                className={`rounded-lg border p-3 ${
                  tc.passed
                    ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {tc.name}
                  </span>
                  {tc.passed ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      PASS
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-rose-700 dark:text-rose-400">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      FAIL
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{tc.message}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-400"
            >
              {showSolution ? 'Hide Architecture Walkthrough' : 'Show Optimal Architecture Debrief'}
            </button>
            {showSolution && (
              <p className="mt-2 rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {scenario.optimalSummary}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
