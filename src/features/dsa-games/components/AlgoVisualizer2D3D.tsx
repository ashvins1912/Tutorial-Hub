import { useEffect, useMemo, useState } from 'react';
import { Box, Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { DsaGameChallenge } from '../types';
import { buildVisualizerSteps } from '../engine/visualizerSteps';

interface AlgoVisualizer2D3DProps {
  challenge: DsaGameChallenge;
}

const POINTER_STYLES: Record<'sky' | 'emerald' | 'amber' | 'rose', string> = {
  sky: 'bg-sky-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-600 text-white',
  rose: 'bg-rose-600 text-white',
};

export function AlgoVisualizer2D3D({ challenge }: AlgoVisualizer2D3DProps) {
  const steps = useMemo(() => buildVisualizerSteps(challenge), [challenge]);
  const [stepIdx, setStepIdx] = useState(0);
  const [mode, setMode] = useState<'2d' | '3d'>('3d');
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [challenge.id]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [playing, steps.length]);

  const current = steps[Math.min(stepIdx, steps.length - 1)];

  const numericMax = useMemo(() => {
    const nums = current.values
      .map((v) => (typeof v === 'number' ? Math.abs(v) : Number.NaN))
      .filter((n) => Number.isFinite(n));
    return nums.length > 0 ? Math.max(...nums, 1) : 1;
  }, [current.values]);

  const allNumeric = useMemo(
    () => current.values.length > 0 && current.values.every((v) => typeof v === 'number'),
    [current.values],
  );

  return (
    <section
      aria-label="Interactive 2D and 3D algorithm visualizer"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-700">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Visual Trace — {current.title}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Step {stepIdx + 1} of {steps.length} · Switch between flat blueprint and extruded isometric view
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Projection mode"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
          >
            <button
              type="button"
              onClick={() => setMode('2d')}
              aria-pressed={mode === '2d'}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                mode === '2d'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              2D Blueprint
            </button>
            <button
              type="button"
              onClick={() => setMode('3d')}
              aria-pressed={mode === '3d'}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                mode === '3d'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              3D Isometric
            </button>
          </div>
        </div>
      </div>

      {/* Stage Canvas */}
      <div className="relative mt-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 px-4 py-7 dark:border-slate-700/80 dark:bg-slate-950/70">
        {current.grid ? (
          <div className="flex flex-col items-center justify-center">
            <div
              className="grid gap-2 transition-transform duration-500 ease-out"
              style={{
                gridTemplateColumns: `repeat(${current.grid.cols}, minmax(48px, 60px))`,
                transform:
                  mode === '3d'
                    ? 'perspective(700px) rotateX(42deg) rotateZ(-22deg)'
                    : 'none',
                transformStyle: 'preserve-3d',
              }}
            >
              {current.grid.cells.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const isLand = cell === '1';
                  const isVisited = current.grid!.visited[rIdx]?.[cIdx];
                  const isCurrent =
                    current.grid!.current?.[0] === rIdx &&
                    current.grid!.current?.[1] === cIdx;
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`flex h-12 items-center justify-center rounded-md border text-sm font-bold tabular-nums transition-all duration-300 ${
                        isCurrent
                          ? 'border-amber-500 bg-amber-400 text-slate-950'
                          : isVisited
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : isLand
                              ? 'border-indigo-400 bg-indigo-100 text-indigo-900 dark:bg-indigo-900/50 dark:text-indigo-100'
                              : 'border-sky-200 bg-sky-50 text-sky-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400'
                      }`}
                      style={
                        mode === '3d'
                          ? {
                              boxShadow: isLand
                                ? isVisited
                                  ? '4px 6px 0px rgba(6, 95, 70, 0.85)'
                                  : '4px 6px 0px rgba(67, 56, 202, 0.45)'
                                : '2px 3px 0px rgba(100, 116, 139, 0.25)',
                              transform: isLand ? 'translateZ(14px)' : 'translateZ(2px)',
                            }
                          : undefined
                      }
                    >
                      {isLand ? (isCurrent ? 'NOW' : isVisited ? 'HIT' : '1') : '0'}
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        ) : (
          <div className="flex min-h-[170px] items-end justify-center overflow-x-auto pb-2 pt-8">
            <div
              className="flex items-end gap-2.5 px-2 transition-transform duration-500 ease-out sm:gap-3"
              style={{
                transform:
                  mode === '3d'
                    ? 'perspective(820px) rotateX(18deg) rotateY(-8deg)'
                    : 'none',
                transformStyle: 'preserve-3d',
              }}
            >
              {current.values.map((val, idx) => {
                const isDone = current.doneIndices?.includes(idx);
                const isActive = current.activeIndices?.includes(idx);
                const isCompare = current.compareIndices?.includes(idx);
                const inWindow =
                  current.windowRange &&
                  idx >= current.windowRange[0] &&
                  idx <= current.windowRange[1];
                const ptrs = (current.pointers ?? []).filter((p) => p.index === idx);

                const barHeight = allNumeric
                  ? Math.max(42, Math.round((Math.abs(Number(val)) / numericMax) * 112))
                  : 58;

                const surfaceClass = isDone
                  ? 'border-emerald-600 bg-emerald-500 text-white'
                  : isActive
                    ? 'border-amber-500 bg-amber-400 text-slate-950'
                    : isCompare
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : inWindow
                        ? 'border-sky-400 bg-sky-100 text-sky-950 dark:border-sky-500 dark:bg-sky-900/50 dark:text-sky-100'
                        : 'border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

                const depthShadow = isDone
                  ? '6px 8px 0px rgba(6, 95, 70, 0.7)'
                  : isActive
                    ? '6px 8px 0px rgba(180, 83, 9, 0.65)'
                    : isCompare
                      ? '6px 8px 0px rgba(67, 56, 202, 0.65)'
                      : '5px 7px 0px rgba(100, 116, 139, 0.35)';

                return (
                  <div key={`${idx}-${String(val)}`} className="relative flex flex-col items-center">
                    {ptrs.length > 0 && (
                      <div className="mb-1.5 flex flex-wrap justify-center gap-1">
                        {ptrs.map((p) => (
                          <span
                            key={p.label}
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${POINTER_STYLES[p.color]}`}
                          >
                            {p.label}
                          </span>
                        ))}
                      </div>
                    )}
                    <div
                      className={`flex min-w-[46px] flex-col items-center justify-center rounded-md border px-2 font-mono text-sm font-bold tabular-nums transition-all duration-300 sm:min-w-[54px] ${surfaceClass}`}
                      style={{
                        height: `${barHeight}px`,
                        boxShadow: mode === '3d' ? depthShadow : undefined,
                        transform:
                          mode === '3d' && (isActive || isDone || isCompare)
                            ? 'translateY(-6px)'
                            : undefined,
                      }}
                    >
                      <span>{String(val)}</span>
                    </div>
                    <span className="mt-1.5 font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                      [{idx}]
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Explanation + State chips */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {current.explanation}
        </p>
        {current.stateChips && current.stateChips.length > 0 && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {current.stateChips.map((chip) => (
              <div
                key={chip.label}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {chip.label}:{' '}
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {chip.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset visualizer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            disabled={stepIdx === 0}
            aria-label="Previous step"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {playing ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Auto Play
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.min(steps.length - 1, s + 1));
            }}
            disabled={stepIdx >= steps.length - 1}
            aria-label="Next step"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(idx);
              }}
              aria-label={`Jump to step ${idx + 1}: ${s.title}`}
              className={`h-2 rounded-full transition-all ${
                idx === stepIdx
                  ? 'w-6 bg-indigo-600'
                  : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
