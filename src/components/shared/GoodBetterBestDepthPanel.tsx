import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type {
  AdvancedInternalPoint,
  MaturityApproach,
  MaturityTier,
  ProductionPitfall,
} from '../../data/springAi2AdvancedDepthData';

interface GoodBetterBestDepthPanelProps {
  sectionIndexLabel?: string;
  internalsIndexLabel?: string;
  updated2026Standard: string;
  goodBetterBest: [MaturityApproach, MaturityApproach, MaturityApproach];
  advancedInternals: AdvancedInternalPoint[];
  productionPitfalls: ProductionPitfall[];
  implementationHeading?: string;
}

type TierFilter = 'all' | MaturityTier;

export const GoodBetterBestDepthPanel: React.FC<GoodBetterBestDepthPanelProps> = ({
  sectionIndexLabel = '06. Good → Better → Best Production Architecture Approaches',
  internalsIndexLabel = '07. Advanced 2026 Internals & Production Failure Diagnostics',
  updated2026Standard,
  goodBetterBest,
  advancedInternals,
  productionPitfalls,
  implementationHeading = 'Reference Implementation',
}) => {
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');

  const visibleTiers =
    tierFilter === 'all'
      ? goodBetterBest
      : goodBetterBest.filter((item) => item.tier === tierFilter);

  return (
    <div className="space-y-6">
      {/* Good -> Better -> Best Architecture Ladder */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              <span>{sectionIndexLabel}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              Compare how starter implementations evolve into resilient team systems and Staff/Principal
              enterprise architectures—including exact latency, cost, and trade-offs.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter maturity tier"
            className="inline-flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0 self-start"
          >
            {[
              { id: 'all' as const, label: 'Compare All 3' },
              { id: 'good' as const, label: 'Good' },
              { id: 'better' as const, label: 'Better' },
              { id: 'best' as const, label: 'Best' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTierFilter(opt.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  tierFilter === opt.id
                    ? 'bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2026 Up-to-Date Standards Strip */}
        <div className="rounded-lg border border-sky-200 dark:border-sky-900/70 bg-sky-50/50 dark:bg-sky-950/25 px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200">
          <strong className="font-semibold text-sky-800 dark:text-sky-300">
            Late-2026 Up-to-Date Baseline:{' '}
          </strong>
          {updated2026Standard}
        </div>

        {/* 3-Column or Focused Tier Comparison */}
        <div
          className={`grid grid-cols-1 gap-4 ${
            visibleTiers.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-1'
          }`}
        >
          {visibleTiers.map((item) => {
            const cardTone =
              item.tier === 'best'
                ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/35 dark:bg-emerald-950/25'
                : item.tier === 'better'
                  ? 'border-sky-300 dark:border-sky-800 bg-sky-50/30 dark:bg-sky-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40';

            const tierTextTone =
              item.tier === 'best'
                ? 'text-emerald-800 dark:text-emerald-300'
                : item.tier === 'better'
                  ? 'text-sky-800 dark:text-sky-300'
                  : 'text-slate-700 dark:text-slate-300';

            return (
              <article
                key={item.tier}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${cardTone}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`inline-flex items-center gap-1.5 font-mono font-bold ${tierTextTone}`}>
                      {item.tier === 'best' ? (
                        <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      {item.badgeLabel}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.headline}
                  </h4>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.architecture}
                  </p>

                  <div className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1 text-xs">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {implementationHeading}
                    </div>
                    <p className="font-mono text-[11px] leading-5 text-slate-700 dark:text-slate-300">
                      {item.springImplementation}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-200/80 dark:border-slate-800 pt-3 text-xs leading-5">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Metrics &amp; SLO:{' '}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {item.metricsAndSlo}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Choose when:{' '}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">{item.whenToUse}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-amber-800 dark:text-amber-300">
                      Trade-off:{' '}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">{item.tradeoff}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Advanced Internals + Production Failure Diagnostics */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
          <Cpu className="w-4 h-4" aria-hidden="true" />
          <span>{internalsIndexLabel}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {advancedInternals.map((point, idx) => (
            <div
              key={point.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-sky-700 dark:text-sky-400 font-semibold">
                  Deep Internal 0{idx + 1}
                </div>
                <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {point.title}
                </h5>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {point.mechanism}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 text-xs text-emerald-800 dark:text-emerald-300">
                <strong className="font-semibold">Production Impact: </strong>
                {point.impact}
              </div>
            </div>
          ))}
        </div>

        {/* Real-World Production Pitfalls & Fixes */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>Production Failure Modes &amp; Principal Fixes</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {productionPitfalls.map((pitfall) => (
              <div
                key={pitfall.symptom}
                className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/35 dark:bg-rose-950/20 p-4 space-y-2 text-xs leading-5"
              >
                <div className="flex items-start gap-2 font-semibold text-rose-900 dark:text-rose-200">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <span>Symptom: {pitfall.symptom}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    Root Cause:{' '}
                  </strong>
                  {pitfall.rootCause}
                </p>
                <p className="text-emerald-900 dark:text-emerald-200 pt-1 border-t border-rose-200/60 dark:border-rose-900/50">
                  <strong className="font-semibold">Principal Fix: </strong>
                  {pitfall.fix}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
