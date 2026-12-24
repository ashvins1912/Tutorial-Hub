import { ArrowRight } from 'lucide-react';
import {
  BOYER_MOORE_DRY_RUN_INPUT,
  BOYER_MOORE_DRY_RUN_STEPS,
  BOYER_MOORE_PATTERNS,
  CONSTRAINT_RULES,
  CORE_ARRAY_CLUE_TABLE,
  CORE_ARRAY_PATTERNS,
  CORE_ARRAY_PRACTICE_PROBLEMS,
} from '../../data/coreArrayPatternsGuide';
import { GuideCodeBlock } from './GuideCodeBlock';

interface CoreArrayPatternsSectionProps {
  onJumpToTopic?: (topicId: string) => void;
}

export function CoreArrayPatternsSection({ onJumpToTopic }: CoreArrayPatternsSectionProps) {
  return (
    <div className="space-y-6 min-w-0">
      {/* Clue-to-Pattern Quick Table & Constraints */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Boyer-Moore &amp; Core Array Patterns (Java Templates)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Match the exact clue in the problem statement to its pattern before coding. All Java
            snippets assume <code className="font-mono">import java.util.*;</code>.
          </p>
        </div>

        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Clue in the problem
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Pattern
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Time
                </th>
                {onJumpToTopic && (
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 text-right whitespace-nowrap">
                    Guide
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {CORE_ARRAY_CLUE_TABLE.map((row) => (
                <tr key={row.pattern}>
                  <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{row.clue}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.pattern}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.time}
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

        <div className="rounded-lg border border-sky-200/80 dark:border-sky-900/70 bg-sky-50/50 dark:bg-sky-950/20 p-3 space-y-1.5">
          <div className="text-xs font-semibold text-sky-900 dark:text-sky-200">
            Constraints narrow it further (rough limits)
          </div>
          <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700 dark:text-slate-300">
            {CONSTRAINT_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Boyer-Moore Voting & String Search Contrast */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-5 min-w-0">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Boyer-Moore Majority Vote &amp; String Search Distinction
        </h3>

        {BOYER_MOORE_PATTERNS.map((item) => (
          <article key={item.id} className="space-y-2.5 min-w-0 border-t border-slate-100 dark:border-slate-800 pt-4 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {item.title}
              </h4>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Time: {item.time} · Space: {item.space}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch]">
              {item.summary}
            </p>
            {item.plainWhy && (
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-6 max-w-[72ch] border-l-2 border-sky-500 pl-3">
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Why it saves work:{' '}
                </strong>
                {item.plainWhy}
              </p>
            )}
            {item.example && (
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 leading-6 max-w-[72ch]">
                <strong className="font-semibold">Quick example: </strong>
                <span className="font-mono">{item.example}</span>
              </div>
            )}
            <GuideCodeBlock code={item.code} label={item.title} language="java" />
            {item.lineByLine && item.lineByLine.length > 0 && (
              <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="py-1.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap w-20">
                        Lines
                      </th>
                      <th className="py-1.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                        Plain-English Walkthrough
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {item.lineByLine.map((step) => (
                      <tr key={step.lines}>
                        <td className="py-1.5 px-3 font-mono text-sky-700 dark:text-sky-400 font-semibold whitespace-nowrap">
                          {step.lines}
                        </td>
                        <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300 leading-5">
                          {step.meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {item.id === 'boyer-moore-majority' && (
              <div className="space-y-2 pt-1">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Dry run on <code className="font-mono">[{BOYER_MOORE_DRY_RUN_INPUT.join(', ')}]</code>:
                </div>
                <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-center border-collapse text-xs font-mono tabular-nums">
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      <tr className="bg-slate-50 dark:bg-slate-950">
                        <th className="py-1.5 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                          x
                        </th>
                        {BOYER_MOORE_DRY_RUN_STEPS.map((st, idx) => (
                          <td key={idx} className="py-1.5 px-2.5 text-slate-900 dark:text-slate-100">
                            {st.x}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th className="py-1.5 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                          candidate
                        </th>
                        {BOYER_MOORE_DRY_RUN_STEPS.map((st, idx) => (
                          <td key={idx} className="py-1.5 px-2.5 text-sky-700 dark:text-sky-400 font-semibold">
                            {st.candidate}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th className="py-1.5 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                          count
                        </th>
                        {BOYER_MOORE_DRY_RUN_STEPS.map((st, idx) => (
                          <td key={idx} className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                            {st.count}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  The answer is <strong className="text-slate-900 dark:text-slate-100">2</strong>.{' '}
                  {item.note}
                </p>
              </div>
            )}

            {item.preconditions && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong className="font-semibold text-slate-700 dark:text-slate-300">Note:</strong>{' '}
                {item.preconditions}
              </p>
            )}
          </article>
        ))}
      </section>

      {/* 10 Core Array Patterns */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Core Array Patterns ({CORE_ARRAY_PATTERNS.length} Java Snippets)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Requires <code className="font-mono">import java.util.*;</code>. Cyclic sort reuses{' '}
            <code className="font-mono">swap</code> from Dutch national flag.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 min-w-0">
          {CORE_ARRAY_PATTERNS.map((item) => (
            <article
              key={item.id}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2 min-w-0 bg-slate-50/40 dark:bg-slate-950/30"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h4>
                <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {item.time} · {item.space}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-6">
                {item.summary}
              </p>
              {item.plainWhy && (
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-5 border-l-2 border-sky-500 pl-2.5">
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    Why it saves work:{' '}
                  </strong>
                  {item.plainWhy}
                </p>
              )}
              {item.example && (
                <div className="rounded bg-slate-100/80 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-slate-800 dark:text-slate-200 leading-5">
                  {item.example}
                </div>
              )}
              <GuideCodeBlock code={item.code} label={item.title} language="java" />
              {item.lineByLine && item.lineByLine.length > 0 && (
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 leading-5 pt-1">
                  {item.lineByLine.map((step) => (
                    <li key={step.lines} className="flex gap-2">
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-400 shrink-0 w-10">
                        L{step.lines}
                      </span>
                      <span>{step.meaning}</span>
                    </li>
                  ))}
                </ul>
              )}
              {item.preconditions && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.preconditions}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* 12 Practice Problems */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Practice Problems ({CORE_ARRAY_PRACTICE_PROBLEMS.length} LeetCode Classics)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Solve each without looking at the code, and name the clue before you start.
          </p>
        </div>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  LC #
                </th>
                <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Problem
                </th>
                <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Clue / Pattern
                </th>
                {onJumpToTopic && (
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 text-right whitespace-nowrap">
                    Guide
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {CORE_ARRAY_PRACTICE_PROBLEMS.map((p) => (
                <tr key={p.leetcodeId}>
                  <td className="py-2 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {p.leetcodeId}
                  </td>
                  <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">
                    {p.title}
                  </td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{p.clue}</td>
                  {onJumpToTopic && (
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(p.topicId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded px-1"
                      >
                        Topic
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
    </div>
  );
}
