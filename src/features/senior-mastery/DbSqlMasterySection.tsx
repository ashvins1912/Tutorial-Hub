import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';
import { GuideCodeBlock } from './GuideCodeBlock';

export function DbSqlMasterySection() {
  const db = SENIOR_MASTERY_GUIDE.dbGuide;
  const [selectedPatternId, setSelectedPatternId] = useState(db.sqlQueryPatterns[0]?.id ?? '');
  const [openCookbook, setOpenCookbook] = useState<Record<number, boolean>>({ 0: true });
  const [openQuestions, setOpenQuestions] = useState<Record<number, boolean>>({ 0: true });

  const activePattern =
    db.sqlQueryPatterns.find((p) => p.id === selectedPatternId) ?? db.sqlQueryPatterns[0];

  return (
    <div className="space-y-6 min-w-0">
      {/* SQL Logical Execution Order */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            SQL Logical Execution Order ({db.sqlExecutionOrder.length} Steps)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            SQL does not run top-to-bottom from SELECT. Knowing this order prevents wrong GROUP BY filters and slow joins.
          </p>
        </div>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Step
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  What Happens
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Performance Tip
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {db.sqlExecutionOrder.map((row) => (
                <tr key={row.step}>
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.step}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.what}</td>
                  <td className="py-2.5 px-3 text-sky-800 dark:text-sky-300">{row.perfTip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6 Deep-Dive DB & SQL Modules */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Deep-Dive SQL Query, Indexing &amp; Schema Modules ({db.sqlQueryPatterns.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {db.sqlQueryPatterns.map((mod) => {
            const active = mod.id === activePattern?.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedPatternId(mod.id)}
                aria-pressed={active}
                className={`text-left rounded-lg border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'border-sky-600 dark:border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{mod.category}</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {mod.title}
                </div>
              </button>
            );
          })}
        </div>

        {activePattern && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activePattern.category}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {activePattern.title}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activePattern.summary}
              </p>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <GuideCodeBlock
                code={activePattern.diagram}
                label="Visual Execution / Internals Diagram"
                language="diagram"
              />
              <GuideCodeBlock
                code={activePattern.optimalSql}
                label="Optimal SQL Pattern"
                language="sql"
              />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Key Takeaways
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {activePattern.keyPoints.map((kp) => (
                  <li key={kp}>{kp}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* EXPLAIN ANALYZE Walkthrough */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {db.explainWalkthrough.title}
        </h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <GuideCodeBlock
            code={db.explainWalkthrough.badPlan}
            label="Before: Slow Plan (11,420 ms)"
            language="sql"
          />
          <GuideCodeBlock
            code={db.explainWalkthrough.goodPlan}
            label="After: Optimal Plan (0.14 ms exec / ~0.8 ms total)"
            language="sql"
          />
        </div>
      </section>

      {/* Production SQL Cookbook */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Production SQL Cookbook ({db.sqlCookbook.length} Queries)
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
          {db.sqlCookbook.map((item, idx) => {
            const open = Boolean(openCookbook[idx]);
            return (
              <div key={item.title} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setOpenCookbook((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {idx + 1}. {item.title}
                  </span>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {open && (
                  <div className="px-4 pb-4 space-y-3 min-w-0">
                    <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-3 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                      <span className="font-semibold text-sky-900 dark:text-sky-200">
                        Why This Query Is Optimal:{' '}
                      </span>
                      {item.whyOptimal}
                    </div>
                    <GuideCodeBlock code={item.sql} label={item.title} language="sql" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SQL Anti-Patterns */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          SQL Anti-Patterns vs. Optimal Rewrites ({db.sqlAntiPatterns.length})
        </h2>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Anti-Pattern (Avoid)
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Why It Hurts
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Optimal Fix
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {db.sqlAntiPatterns.map((row) => (
                <tr key={row.bad}>
                  <td className="py-2.5 px-3 font-medium text-rose-700 dark:text-rose-400">
                    {row.bad}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.why}</td>
                  <td className="py-2.5 px-3 font-medium text-emerald-800 dark:text-emerald-300">
                    {row.optimal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 15 Senior DB Interview Q&As */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Senior Database Interview Q&amp;As ({db.seniorDbQuestions.length})
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
          {db.seniorDbQuestions.map((qa, idx) => {
            const open = Boolean(openQuestions[idx]);
            return (
              <div key={qa.q}>
                <button
                  type="button"
                  onClick={() => setOpenQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                >
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {idx + 1}. {qa.q}
                  </span>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {open && (
                  <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-3 space-y-1">
                      <div className="font-semibold text-rose-800 dark:text-rose-300">
                        Naive / Mid-Level Answer
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {qa.naive}
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-3 space-y-1">
                      <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                        10-Year Optimal Answer
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {qa.optimal}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
