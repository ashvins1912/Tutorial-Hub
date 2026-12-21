import { useState } from 'react';
import { CheckCircle2, Circle, Eye, EyeOff } from 'lucide-react';
import { SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';
import { GuideCodeBlock } from './GuideCodeBlock';

interface CustomDataStructuresSectionProps {
  masteredCustomDs: Record<string, boolean>;
  onToggleCustomDsMastered: (id: string) => void;
}

export function CustomDataStructuresSection({
  masteredCustomDs,
  onToggleCustomDsMastered,
}: CustomDataStructuresSectionProps) {
  const items = SENIOR_MASTERY_GUIDE.customDataStructures;
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? '');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const active = items.find((item) => item.id === selectedId) ?? items[0];
  if (!active) return null;

  const isMastered = Boolean(masteredCustomDs[active.id]);
  const isRevealed = Boolean(revealedIds[active.id]);

  return (
    <div className="space-y-5 min-w-0">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              12 Production Custom Data Structures (Java)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Design the internal pointer layout before revealing the optimal Java implementation.
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {Object.values(masteredCustomDs).filter(Boolean).length} / {items.length} mastered
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {items.map((item) => {
            const isActive = item.id === active.id;
            const done = Boolean(masteredCustomDs[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-pressed={isActive}
                className={`text-left rounded-lg border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'border-sky-600 dark:border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {String(item.order).padStart(2, '0')} · {item.frequency}
                  </span>
                  {done && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                      Done
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {item.name}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">#{active.order}</span>
              <span aria-hidden="true">·</span>
              <span>Frequency: {active.frequency}</span>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {active.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onToggleCustomDsMastered(active.id)}
            aria-pressed={isMastered}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 self-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              isMastered
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400'
            }`}
          >
            {isMastered ? (
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Circle className="w-4 h-4" aria-hidden="true" />
            )}
            {isMastered ? 'Mastered' : 'Mark Mastered'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Trigger Signal
            </h4>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {active.signal}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Complexity Guarantees
            </h4>
            <p className="text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-relaxed">
              {active.complexity}
            </p>
          </div>
        </div>

        <GuideCodeBlock
          code={active.architecture}
          label="Internal Architecture Diagram"
          language="diagram"
        />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Java Implementation (Active Recall)
            </h4>
            <button
              type="button"
              onClick={() =>
                setRevealedIds((prev) => ({ ...prev, [active.id]: !prev[active.id] }))
              }
              aria-expanded={isRevealed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {isRevealed ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Hide Optimal Java Code
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Reveal Optimal Java Code
                </>
              )}
            </button>
          </div>
          {isRevealed && (
            <GuideCodeBlock
              code={active.javaCode}
              label={`${active.name} — Java`}
              language="java"
            />
          )}
        </div>

        <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-1">
          <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            10-Year Concurrency &amp; Production Follow-Up
          </h4>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {active.seniorFollowUp}
          </p>
        </div>
      </article>
    </div>
  );
}
