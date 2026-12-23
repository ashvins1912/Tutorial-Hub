import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  GUIDE_CALLOUT_NOTES,
  SENIOR_MASTERY_GUIDE,
  filterKeywordRules,
  type GuideBigOPoint,
} from '../../data/seniorMasteryGuide';
import { CoreArrayPatternsSection } from './CoreArrayPatternsSection';

interface BruteForceSignalsSectionProps {
  onJumpToTopic?: (topicId: string) => void;
}

type BigOSeriesKey = Exclude<keyof GuideBigOPoint, 'n'>;

const BIG_O_SERIES: readonly { key: BigOSeriesKey; label: string; color: string }[] = [
  { key: 'O_1', label: 'O(1)', color: '#10b981' },
  { key: 'O_logN', label: 'O(log N)', color: '#0ea5e9' },
  { key: 'O_N', label: 'O(N)', color: '#6366f1' },
  { key: 'O_NlogN', label: 'O(N log N)', color: '#f59e0b' },
  { key: 'O_N2', label: 'O(N^2)', color: '#f97316' },
  { key: 'O_2N', label: 'O(2^N)', color: '#ef4444' },
];

export function BruteForceSignalsSection({ onJumpToTopic }: BruteForceSignalsSectionProps) {
  const [keywordQuery, setKeywordQuery] = useState('');
  const [visibleSeries, setVisibleSeries] = useState<Record<BigOSeriesKey, boolean>>({
    O_1: true,
    O_logN: true,
    O_N: true,
    O_NlogN: true,
    O_N2: true,
    O_2N: true,
  });

  const filteredRules = useMemo(
    () => filterKeywordRules(SENIOR_MASTERY_GUIDE.keywordDecoder, keywordQuery),
    [keywordQuery]
  );

  const chartPoints = SENIOR_MASTERY_GUIDE.bigOChart;
  const maxVal = useMemo(() => {
    let max = 1;
    for (const pt of chartPoints) {
      for (const s of BIG_O_SERIES) {
        if (visibleSeries[s.key] && pt[s.key] > max) max = pt[s.key];
      }
    }
    return max;
  }, [chartPoints, visibleSeries]);

  const chartW = 680;
  const chartH = 260;
  const padL = 56;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const getX = (idx: number) =>
    padL + (chartPoints.length <= 1 ? innerW / 2 : (idx / (chartPoints.length - 1)) * innerW);
  const getY = (val: number) => padT + innerH - (val / maxVal) * innerH;

  const toggleSeries = (key: BigOSeriesKey) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Core mental framework */}
      <section className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-5 space-y-1.5">
        <h2 className="text-base font-semibold text-sky-900 dark:text-sky-200">
          {GUIDE_CALLOUT_NOTES.bruteForceFirst.title}
        </h2>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {GUIDE_CALLOUT_NOTES.bruteForceFirst.body}
        </p>
      </section>

      {/* 6 Brute-Force-to-Optimal Families */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          6 Brute-Force-to-Optimal Families
        </h3>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Family
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  When You See
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Brute Idea
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Brute O()
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Bottleneck Question
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Optimal Jump
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {SENIOR_MASTERY_GUIDE.bruteForcePlaybook.map((row) => (
                <tr key={row.family}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.family}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.when}</td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.bruteIdea}</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-rose-700 dark:text-rose-400 whitespace-nowrap">
                    {row.bruteComp}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.bottleneckQ}</td>
                  <td className="py-2.5 px-3 text-emerald-800 dark:text-emerald-300 font-medium">
                    {row.optimalJump}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Searchable 28 Keyword Decoder Rules */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Keyword-to-Pattern Signal Decoder ({filteredRules.length} / {SENIOR_MASTERY_GUIDE.keywordDecoder.length})
          </h3>
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="sm-keyword-search" className="sr-only">
              Search keyword decoder rules
            </label>
            <input
              id="sm-keyword-search"
              type="search"
              value={keywordQuery}
              onChange={(e) => setKeywordQuery(e.target.value)}
              placeholder="Type a phrase (e.g. negative, minimize, shortest, palindrome, modulo)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Prompt Keyword / Phrase
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Trigger Pattern
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Why It Works
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Classic Example
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredRules.map((rule) => (
                <tr key={`${rule.keyword}-${rule.pattern}`}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                    {rule.keyword}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-sky-700 dark:text-sky-400">
                    {rule.pattern}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{rule.why}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {rule.example}
                  </td>
                </tr>
              ))}
              {filteredRules.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500 dark:text-slate-400">
                    No matching signal rules for &ldquo;{keywordQuery}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Constraints-to-Complexity + Interactive Big-O Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Constraints-to-Target-Complexity Guide
          </h3>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Constraint N
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Target Time
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Typical Algorithms
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {SENIOR_MASTERY_GUIDE.constraintsTable.map((row) => (
                  <tr key={row.n}>
                    <td className="py-2 px-3 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.n}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {row.target}
                    </td>
                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{row.algos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Big-O Operation Growth Comparison
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {BIG_O_SERIES.map((series) => {
                const active = visibleSeries[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleSeries(series.key)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      active
                        ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'border-slate-200 dark:border-slate-800 opacity-45 text-slate-500'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: series.color }}
                      aria-hidden="true"
                    />
                    {series.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto max-w-full">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full min-w-[340px] h-auto block"
              role="img"
              aria-label="Big-O complexity operation growth chart"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + innerH * (1 - frac);
                const val = Math.round(maxVal * frac);
                return (
                  <g key={frac}>
                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={y}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
                    >
                      {val.toLocaleString()}
                    </text>
                  </g>
                );
              })}

              {chartPoints.map((pt, idx) => (
                <text
                  key={pt.n}
                  x={getX(idx)}
                  y={chartH - 10}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
                >
                  N={pt.n}
                </text>
              ))}

              {BIG_O_SERIES.filter((s) => visibleSeries[s.key]).map((series) => {
                const d = chartPoints
                  .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(pt[series.key])}`)
                  .join(' ');
                return (
                  <g key={series.key}>
                    <path d={d} fill="none" stroke={series.color} strokeWidth={2.2} />
                    {chartPoints.map((pt, idx) => (
                      <circle
                        key={pt.n}
                        cx={getX(idx)}
                        cy={getY(pt[series.key])}
                        r={3.2}
                        fill={series.color}
                      >
                        <title>{`${series.label} at N=${pt.n}: ${pt[series.key]} ops`}</title>
                      </circle>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="overflow-x-auto max-w-full">
            <table className="w-full text-left border-collapse text-[11px] font-mono tabular-nums">
              <thead className="text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-1 pr-2">N</th>
                  {BIG_O_SERIES.map((s) => (
                    <th key={s.key} className="py-1 px-2 text-right whitespace-nowrap">
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {chartPoints.map((pt) => (
                  <tr key={pt.n}>
                    <td className="py-1 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                      {pt.n}
                    </td>
                    {BIG_O_SERIES.map((s) => (
                      <td
                        key={s.key}
                        className="py-1 px-2 text-right text-slate-700 dark:text-slate-300"
                      >
                        {pt[s.key].toLocaleString()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 18-Row Pattern Cheat Sheet */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Master Pattern Cheat Sheet ({SENIOR_MASTERY_GUIDE.cheatSheet.length} Signals)
        </h3>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Signal
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Pattern
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Time
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Space
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Java Idiom
                </th>
                {onJumpToTopic && (
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 text-right whitespace-nowrap">
                    Guide
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {SENIOR_MASTERY_GUIDE.cheatSheet.map((row) => (
                <tr key={`${row.pattern}-${row.signal}`}>
                  <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{row.signal}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.pattern}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.time}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.space}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-sky-700 dark:text-sky-400">
                    {row.java}
                  </td>
                  {onJumpToTopic && (
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(row.topicId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded px-1"
                      >
                        Open
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Array Patterns & Boyer-Moore Reference */}
      <CoreArrayPatternsSection onJumpToTopic={onJumpToTopic} />
    </div>
  );
}
