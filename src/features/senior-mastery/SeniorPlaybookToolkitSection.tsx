import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { GUIDE_CALLOUT_NOTES, SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';

interface SeniorPlaybookToolkitSectionProps {
  section: 'playbook' | 'toolkit' | 'plan';
}

export function SeniorPlaybookToolkitSection({ section }: SeniorPlaybookToolkitSectionProps) {
  const sp = SENIOR_MASTERY_GUIDE.seniorPlaybook;
  const [openScripts, setOpenScripts] = useState<Record<number, boolean>>({ 0: true });

  if (section === 'toolkit') {
    return (
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Java Interview Collections Toolkit ({SENIOR_MASTERY_GUIDE.javaToolkit.length} Core Structures)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Idiomatic Java syntax, common operations, complexity, and interview pitfalls to avoid.
          </p>
        </div>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Data Structure
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Java Type
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Core Operations
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Common Pitfall
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {SENIOR_MASTERY_GUIDE.javaToolkit.map((row) => (
                <tr key={row.ds}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.ds}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-sky-700 dark:text-sky-400">
                    {row.java}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-800 dark:text-slate-200">
                    {row.ops}
                  </td>
                  <td className="py-2.5 px-3 text-rose-700 dark:text-rose-400">{row.pitfall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  if (section === 'plan') {
    return (
      <div className="space-y-5 min-w-0">
        <section className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-5 space-y-1.5">
          <h2 className="text-base font-semibold text-sky-900 dark:text-sky-200">
            {GUIDE_CALLOUT_NOTES.dailyHabit.title}
          </h2>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {GUIDE_CALLOUT_NOTES.dailyHabit.body}
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            8-Week Structured Study Plan (Beginner → Advanced)
          </h3>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Week
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Level
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Topics Covered
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Weekly Goal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {SENIOR_MASTERY_GUIDE.studyPlan.map((row) => (
                  <tr key={row.week}>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.week}
                    </td>
                    <td className="py-2.5 px-3 text-sky-700 dark:text-sky-400 font-medium whitespace-nowrap">
                      {row.level}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">
                      {row.topics}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.goal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // section === 'playbook'
  return (
    <div className="space-y-6 min-w-0">
      {/* 10-Yr vs 3-Yr Rubric */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          3-Year Mid-Level vs. 10-Year Senior Interview Rubric ({sp.rubricComparison.length} Rounds)
        </h2>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Round
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  3-Year Engineer Signal
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  10-Year Senior / Staff Signal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sp.rubricComparison.map((row) => (
                <tr key={row.round}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.round}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                    {row.junior3Yr}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-emerald-800 dark:text-emerald-300">
                    {row.senior10Yr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6 Learning Tips */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          High-Retention Learning Tips ({sp.learningTips.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sp.learningTips.map((tip, idx) => (
            <div
              key={tip.title}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-1.5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Tip {idx + 1}
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {tip.title}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {tip.how}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Stage-by-Stage Interview Scripts */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Word-for-Word Interview Scripts ({sp.interviewScripts.length} Rounds)
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
          {sp.interviewScripts.map((script, idx) => {
            const open = Boolean(openScripts[idx]);
            return (
              <div key={script.round}>
                <button
                  type="button"
                  onClick={() => setOpenScripts((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  aria-expanded={open}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {idx + 1}. {script.round}
                  </span>
                  {open ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {open && (
                  <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {[
                      { label: 'Opening', text: script.opening },
                      { label: 'Clarifying Questions', text: script.clarify },
                      { label: 'Architectural / Algorithmic Reasoning', text: script.reasoning },
                      { label: 'Handling Pushback', text: script.pushback },
                      { label: 'Closing Summary', text: script.closing },
                    ].map((part) => (
                      <div
                        key={part.label}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3 space-y-1"
                      >
                        <div className="font-semibold text-sky-800 dark:text-sky-300">
                          {part.label}
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {part.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 90-Day Plan */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          90-Day Mastery Execution Plan ({sp.ninetyDayPlan.length} Phases)
        </h2>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Phase
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Focus
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Daily Routine
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sp.ninetyDayPlan.map((row) => (
                <tr key={row.phase}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.phase}
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{row.focus}</td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.daily}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
