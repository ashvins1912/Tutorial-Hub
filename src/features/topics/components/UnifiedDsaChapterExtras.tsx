import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Code2, Layers, ListChecks, Search } from 'lucide-react';
import { resolveUnifiedDsaChapter } from '../../../data/dsaUnifiedChapterRegistry';
import {
  BOYER_MOORE_DRY_RUN_INPUT,
  BOYER_MOORE_DRY_RUN_STEPS,
  CONSTRAINT_RULES,
  CORE_ARRAY_CLUE_TABLE,
} from '../../../data/coreArrayPatternsGuide';
import { GuideCodeBlock } from '../../senior-mastery/GuideCodeBlock';

interface UnifiedDsaChapterExtrasProps {
  curriculumTopicId: string;
}

/**
 * Renders every companion reading source for the active DSA topic inline in a
 * single readable chapter flow—eliminating tab hopping across Topic Bank,
 * Quick Revision Hub, Languages Studio, and the Version 2 Library.
 */
export function UnifiedDsaChapterExtras({ curriculumTopicId }: UnifiedDsaChapterExtrasProps) {
  const chapter = useMemo(
    () => resolveUnifiedDsaChapter(curriculumTopicId),
    [curriculumTopicId]
  );
  const [probQuery, setProbQuery] = useState('');
  const [showAllProbs, setShowAllProbs] = useState(false);
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [expandedCustomDsId, setExpandedCustomDsId] = useState<string | null>(null);

  const filteredProblems = useMemo(() => {
    const q = probQuery.trim().toLowerCase();
    if (!q) return chapter.top450Problems;
    return chapter.top450Problems.filter((p) =>
      `${p.name} ${p.keyword} ${p.optimal} ${p.difficulty}`.toLowerCase().includes(q)
    );
  }, [chapter.top450Problems, probQuery]);

  const visibleProblems = showAllProbs ? filteredProblems : filteredProblems.slice(0, 15);

  return (
    <div className="space-y-5 min-w-0">
      {/* 1. Complete DSA Course Narrative Chapters (previously only in ?version=2 Library) */}
      {chapter.completeLessons.length > 0 && (
        <section
          id="chapter-course-foundations"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 min-w-0 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Deep Concept Reading ({chapter.completeLessons.length} Course{' '}
              {chapter.completeLessons.length === 1 ? 'Lesson' : 'Lessons'})
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            First-principles explanations, recognition clues, correctness notes, and pitfalls merged from the Complete DSA Course.
          </p>
          <div className="space-y-3">
            {chapter.completeLessons.map((lesson) => {
              const isOpen = expandedLessonId === lesson.id || chapter.completeLessons.length === 1;
              return (
                <article
                  key={lesson.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-w-[75ch]">
                        {lesson.mentalModel}
                      </p>
                    </div>
                    {chapter.completeLessons.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setExpandedLessonId(isOpen ? null : lesson.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 shrink-0"
                        aria-expanded={isOpen}
                      >
                        <span>{isOpen ? 'Collapse' : 'Read full'}</span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>

                  {isOpen && (
                    <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      {lesson.promise && (
                        <p className="leading-relaxed">
                          <strong className="font-semibold text-slate-900 dark:text-slate-100">
                            Goal:{' '}
                          </strong>
                          {lesson.promise}
                        </p>
                      )}
                      {Array.isArray(lesson.recognition) && lesson.recognition.length > 0 && (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                            When to recognize it
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                            {lesson.recognition.map((r, idx) => (
                              <li key={idx}>{typeof r === 'string' ? r : JSON.stringify(r)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(lesson.workedExample) && lesson.workedExample.length > 0 && (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                            Worked example
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                            {lesson.workedExample.map((step, idx) => (
                              <li key={idx}>{typeof step === 'string' ? step : JSON.stringify(step)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(lesson.complexity) && lesson.complexity.length > 0 && (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                            Complexity
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                            {lesson.complexity.map((c, idx) => (
                              <li key={idx}>{typeof c === 'string' ? c : JSON.stringify(c)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(lesson.correctness) && lesson.correctness.length > 0 && (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                            Correctness invariants
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                            {lesson.correctness.map((c, idx) => (
                              <li key={idx}>{typeof c === 'string' ? c : JSON.stringify(c)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(lesson.pitfalls) && lesson.pitfalls.length > 0 && (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                            Common mistakes
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                            {lesson.pitfalls.map((pit, idx) => (
                              <li key={idx}>{typeof pit === 'string' ? pit : JSON.stringify(pit)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(lesson.realWorldApplications) && lesson.realWorldApplications.length > 0 && (
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                            Real-world applications
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                            {lesson.realWorldApplications.map((app, idx) => (
                              <li key={idx}>{typeof app === 'string' ? app : JSON.stringify(app)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(lesson.codeExamples) && lesson.codeExamples.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            Course Code Examples ({lesson.codeExamples.length})
                          </div>
                          {lesson.codeExamples.map((ex, idx) => (
                            <div key={`${lesson.id}-ex-${idx}`} className="space-y-1">
                              <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                {ex.title} ({ex.language})
                              </div>
                              <GuideCodeBlock
                                code={ex.code}
                                label={`${ex.title} · ${ex.language}`}
                                language={String(ex.language).toLowerCase()}
                              />
                              {ex.explanation && (
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                  {ex.explanation}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Clue-to-Pattern Quick Table (shown on Arrays & Sorting hubs) */}
      {chapter.showClueTable && (
        <section
          id="chapter-clue-table"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 min-w-0 scroll-mt-24"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Clue-to-Pattern Decision Table &amp; Constraint Limits
          </h2>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Clue in the problem
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Pattern
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {CORE_ARRAY_CLUE_TABLE.map((row) => (
                  <tr key={row.pattern}>
                    <td className="py-2 px-3 text-slate-800 dark:text-slate-200">{row.clue}</td>
                    <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.pattern}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {row.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-600 dark:text-slate-400">
            {CONSTRAINT_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 3. Senior Mastery Guide Full Chapters (including secondary topics!) */}
      {chapter.guideTopics.length > 0 && (
        <section
          id="chapter-senior-guide"
          className="space-y-4 min-w-0 scroll-mt-24"
        >
          {chapter.guideTopics.map((gTopic) => (
            <article
              key={gTopic.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 min-w-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <div className="text-[11px] font-mono text-sky-700 dark:text-sky-400 font-semibold">
                    SENIOR MASTERY GUIDE · {gTopic.level.toUpperCase()} · {gTopic.week}
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {gTopic.title}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">Analogy</div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{gTopic.analogy}</p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">Mental Model</div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {gTopic.mentalModel}
                  </p>
                </div>
              </div>

              {gTopic.indications.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Interview Signals
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                    {gTopic.indications.map((sig, i) => (
                      <li key={i}>{sig}</li>
                    ))}
                  </ul>
                </div>
              )}

              {gTopic.patterns.length > 0 && (
                <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                          Pattern
                        </th>
                        <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                          When to use
                        </th>
                        <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                          Time
                        </th>
                        <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                          Space
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {gTopic.patterns.map((pat) => (
                        <tr key={pat.name}>
                          <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {pat.name}
                          </td>
                          <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{pat.when}</td>
                          <td className="py-2 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {pat.time}
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {pat.space}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Canonical Worked Problem + Dry Run Table + Brute vs Optimal Java */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/40 dark:bg-slate-950/30">
                <div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    CANONICAL WORKED PROBLEM
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {gTopic.problem.name}
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                    {gTopic.problem.statement}
                  </p>
                </div>

                {gTopic.problem.dryRunRows.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {gTopic.problem.dryRunTitle}
                    </div>
                    <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <table className="w-full text-left border-collapse text-[11px] font-mono tabular-nums">
                        <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                          <tr>
                            {gTopic.problem.dryRunColumns.map((col) => (
                              <th
                                key={col}
                                className="py-1.5 px-2.5 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {gTopic.problem.dryRunRows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Brute Force · {gTopic.problem.bruteForce.time} / {gTopic.problem.bruteForce.space}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {gTopic.problem.bruteForce.idea}
                    </p>
                    <GuideCodeBlock code={gTopic.problem.bruteForce.code} label="Brute Force (Java)" language="java" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Optimal · {gTopic.problem.optimal.time} / {gTopic.problem.optimal.space}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {gTopic.problem.optimal.idea}
                    </p>
                    <GuideCodeBlock code={gTopic.problem.optimal.code} label="Optimal (Java)" language="java" />
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    Why optimal wins (bottleneck removed):{' '}
                  </strong>
                  {gTopic.problem.bottleneck}
                </p>

                {gTopic.problem.edgeCases.length > 0 && (
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <strong className="font-semibold text-slate-900 dark:text-slate-100">
                      Edge cases:{' '}
                    </strong>
                    {gTopic.problem.edgeCases.join(' · ')}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Reusable Java Template: {gTopic.templateTitle}
                </div>
                <GuideCodeBlock code={gTopic.templateCode} label={gTopic.templateTitle} language="java" />
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 4. Boyer-Moore & Core Array Pattern Java Templates */}
      {chapter.corePatterns.length > 0 && (
        <section
          id="chapter-core-templates"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 min-w-0 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Code2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Core Java Templates &amp; Boyer-Moore ({chapter.corePatterns.length})
            </h2>
          </div>
          <div className="space-y-4">
            {chapter.corePatterns.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 p-4 space-y-2 min-w-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {item.time} · {item.space}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
                <GuideCodeBlock code={item.code} label={item.title} language="java" />
                {item.id === 'boyer-moore-majority' && (
                  <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <table className="w-full text-center border-collapse text-xs font-mono tabular-nums">
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        <tr className="bg-slate-50 dark:bg-slate-950">
                          <th className="py-1.5 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                            x ([{BOYER_MOORE_DRY_RUN_INPUT.join(',')}])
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
                )}
                {item.preconditions && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.preconditions}</p>
                )}
                {item.note && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{item.note}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5. Related Custom Data Structures (previously only in Languages Studio) */}
      {chapter.customDataStructures.length > 0 && (
        <section
          id="chapter-custom-ds"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 min-w-0 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Custom Data Structures Used in Interviews ({chapter.customDataStructures.length})
            </h2>
          </div>
          <div className="space-y-2.5">
            {chapter.customDataStructures.map((ds) => {
              const open = expandedCustomDsId === ds.id;
              return (
                <article
                  key={ds.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {ds.name}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                        {ds.complexity}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedCustomDsId(open ? null : ds.id)}
                      aria-expanded={open}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 shrink-0"
                    >
                      <span>{open ? 'Hide Java Code' : 'View Java Code'}</span>
                      {open ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {ds.architecture}
                  </p>
                  {open && (
                    <GuideCodeBlock code={ds.javaCode} label={ds.name} language="java" />
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Inline Top-450 Practice Problems for this Topic */}
      {chapter.top450Problems.length > 0 && (
        <section
          id="chapter-practice-bank"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 min-w-0 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Practice Ladder for This Topic ({filteredProblems.length} / {chapter.top450Problems.length})
              </h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={probQuery}
                onChange={(e) => setProbQuery(e.target.value)}
                placeholder="Filter problems or clue..."
                aria-label="Filter topic practice problems"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Problem
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Level
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Signal / Clue
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Optimal Approach
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {visibleProblems.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {p.name}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                      {p.difficulty}
                    </td>
                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{p.keyword}</td>
                    <td className="py-2 px-3 font-mono text-[11px] text-sky-700 dark:text-sky-400">
                      {p.optimal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredProblems.length > 15 && (
            <button
              type="button"
              onClick={() => setShowAllProbs((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors"
            >
              {showAllProbs
                ? 'Show top 15'
                : `Show all ${filteredProblems.length} problems in this topic`}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
