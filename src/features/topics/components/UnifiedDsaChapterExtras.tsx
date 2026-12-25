import { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Layers,
  ListChecks,
  Search,
} from 'lucide-react';
import { resolveUnifiedDsaChapter } from '../../../data/dsaUnifiedChapterRegistry';
import {
  BOYER_MOORE_DRY_RUN_INPUT,
  BOYER_MOORE_DRY_RUN_STEPS,
  CONSTRAINT_RULES,
  CORE_ARRAY_CLUE_TABLE,
} from '../../../data/coreArrayPatternsGuide';
import { DSA_WRITER_LENSES, getDsaTopicLensNote } from '../../../data/teachingReferenceLenses';
import { getLinkedProblemDeepDivesForTopic } from '../../../data/coreLinkedProblemsDeepDive';
import { GuideCodeBlock } from '../../senior-mastery/GuideCodeBlock';

interface UnifiedDsaChapterExtrasProps {
  curriculumTopicId: string;
}

function isAsciiDiagram(text: string): boolean {
  return text.includes('\n') && (text.includes('->') || text.includes('---') || text.includes('  '));
}

function SimpleBulletList({
  title,
  items,
  ordered = false,
}: {
  title: string;
  items: readonly string[];
  ordered?: boolean;
}) {
  if (!items.length) return null;
  const ListTag = ordered ? 'ol' : 'ul';
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
      <ListTag
        className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch]`}
      >
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ListTag>
    </div>
  );
}

/**
 * Single readable chapter renderer that brings every DSA learning source—
 * plain-language book lenses, Complete DSA Course deep dives & glossary,
 * Senior Mastery visual maps & Java templates, Boyer-Moore / Core Array
 * walkthroughs, Custom DS implementations, and topic-scoped practice—into
 * one calm, scannable textbook view.
 */
export function UnifiedDsaChapterExtras({ curriculumTopicId }: UnifiedDsaChapterExtrasProps) {
  const chapter = useMemo(
    () => resolveUnifiedDsaChapter(curriculumTopicId),
    [curriculumTopicId]
  );
  const topicLens = useMemo(() => getDsaTopicLensNote(curriculumTopicId), [curriculumTopicId]);
  const linkedDeepDives = useMemo(
    () => getLinkedProblemDeepDivesForTopic(curriculumTopicId),
    [curriculumTopicId]
  );
  const [probQuery, setProbQuery] = useState('');
  const [showAllProbs, setShowAllProbs] = useState(false);
  const [showBookGuide, setShowBookGuide] = useState(false);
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

  const lensItems = topicLens
    ? [
        {
          id: 'bhargava',
          label: 'See the Picture First',
          credit: 'Bhargava · Grokking Algorithms',
          text: topicLens.visualPicture,
        },
        {
          id: 'wengrow',
          label: 'Speed vs. Memory Trade-Off',
          credit: 'Wengrow · Common-Sense Guide',
          text: topicLens.practicalTradeoff,
        },
        {
          id: 'karumanchi',
          label: 'Exact Steps & Edge Cases',
          credit: 'Karumanchi · DSA Made Easy',
          text: topicLens.stepsAndTraps,
        },
        {
          id: 'christian-griffiths',
          label: 'Real-World Model & Limits',
          credit: 'Christian & Griffiths · Algorithms to Live By',
          text: topicLens.realWorldLimit,
        },
        {
          id: 'cormen',
          label: 'Why It Is Always Right',
          credit: 'Cormen · Algorithms Unlocked',
          text: topicLens.whyItWorks,
        },
      ]
    : [];

  return (
    <div className="space-y-8 min-w-0">
      {/* 0. Five-Book Plain-Language Study Lenses */}
      {lensItems.length > 0 && (
        <section
          id="chapter-book-lenses"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0 scroll-mt-28"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  Five Simple Angles to Understand This Topic
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-6 max-w-[70ch]">
                Original plain-English explanations inspired by five classic teaching books. No copied passages—just five clear lenses so each idea clicks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBookGuide((v) => !v)}
              aria-expanded={showBookGuide}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              <BookMarked className="w-3.5 h-3.5" aria-hidden="true" />
              {showBookGuide ? 'Hide book guide' : 'About the 5 books'}
            </button>
          </div>

          {showBookGuide && (
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 p-4 divide-y divide-slate-200 dark:divide-slate-800">
              {DSA_WRITER_LENSES.map((writer) => (
                <div key={writer.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {writer.author}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 italic text-xs">
                      {writer.workTitle}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-6 max-w-[72ch]">
                    {writer.plainFocus}
                  </p>
                  <p className="text-xs text-sky-800 dark:text-sky-300">
                    Self-check: {writer.questionToAsk}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 pt-1">
            {lensItems.map((item, idx) => (
              <div
                key={item.id}
                className={`border-l-2 border-slate-200 dark:border-slate-700 pl-4 space-y-1 ${
                  idx === 4 ? 'md:col-span-2 max-w-[74ch]' : ''
                }`}
              >
                <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  {item.credit}
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-7">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 1. Complete DSA Course Narrative Chapters (ALL rich fields inline!) */}
      {chapter.completeLessons.length > 0 && (
        <section
          id="chapter-course-foundations"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0 scroll-mt-28"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Plain-Language Deep Dive ({chapter.completeLessons.length}{' '}
                {chapter.completeLessons.length === 1 ? 'Lesson' : 'Lessons'})
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-6 max-w-[70ch]">
              Key words defined clearly first, followed by step-by-step method, invariants, worked examples, code walkthroughs, and trace checks.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {chapter.completeLessons.map((lesson) => {
              const isOpen = expandedLessonId === lesson.id || chapter.completeLessons.length === 1;
              const rec = lesson as typeof lesson & {
                keyTerms?: readonly { term: string; definition: string; example?: string }[];
                concepts?: readonly string[];
                method?: readonly string[];
                deepDive?: readonly string[];
                implementationSteps?: readonly string[];
                traceExercises?: readonly string[];
              };
              return (
                <article key={lesson.id} className="py-5 first:pt-1 last:pb-1 space-y-4 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch]">
                        {lesson.mentalModel}
                      </p>
                    </div>
                    {chapter.completeLessons.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setExpandedLessonId(isOpen ? null : lesson.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors shrink-0"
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
                    <div className="space-y-6 pt-2">
                      {lesson.promise && (
                        <div className="border-l-2 border-sky-500 pl-4 py-1 text-sm text-slate-800 dark:text-slate-200 leading-7 max-w-[72ch]">
                          <strong className="font-semibold text-slate-900 dark:text-slate-100">
                            What you will learn:{' '}
                          </strong>
                          {lesson.promise}
                        </div>
                      )}

                      {/* Key Words Glossary */}
                      {Array.isArray(rec.keyTerms) && rec.keyTerms.length > 0 && (
                        <div className="space-y-2.5">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Key Words in Plain English
                          </h4>
                          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 p-4">
                            {rec.keyTerms.map((kt, idx) => (
                              <div key={`${kt.term}-${idx}`} className="space-y-0.5">
                                <dt className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                  {kt.term}
                                </dt>
                                <dd className="text-sm text-slate-700 dark:text-slate-300 leading-6">
                                  {kt.definition}
                                  {kt.example && (
                                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                      Example: {kt.example}
                                    </span>
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      )}

                      {Array.isArray(lesson.recognition) && lesson.recognition.length > 0 && (
                        <SimpleBulletList title="How to Spot This Pattern" items={lesson.recognition} />
                      )}

                      {Array.isArray(rec.concepts) && rec.concepts.length > 0 && (
                        <SimpleBulletList title="Core Concepts You Should Know" items={rec.concepts} />
                      )}

                      {Array.isArray(rec.method) && rec.method.length > 0 && (
                        <SimpleBulletList
                          title="Step-by-Step Method"
                          items={rec.method}
                          ordered
                        />
                      )}

                      {Array.isArray(rec.deepDive) && rec.deepDive.length > 0 && (
                        <SimpleBulletList title="How It Works Under the Hood" items={rec.deepDive} />
                      )}

                      {Array.isArray(lesson.workedExample) && lesson.workedExample.length > 0 && (
                        <SimpleBulletList
                          title="Worked Example"
                          items={lesson.workedExample}
                          ordered
                        />
                      )}

                      {Array.isArray(lesson.complexity) && lesson.complexity.length > 0 && (
                        <SimpleBulletList title="Speed & Memory Cost" items={lesson.complexity} />
                      )}

                      {Array.isArray(lesson.correctness) && lesson.correctness.length > 0 && (
                        <SimpleBulletList
                          title="Why It Is Correct (Invariants)"
                          items={lesson.correctness}
                        />
                      )}

                      {Array.isArray(lesson.pitfalls) && lesson.pitfalls.length > 0 && (
                        <SimpleBulletList title="Common Mistakes to Avoid" items={lesson.pitfalls} />
                      )}

                      {Array.isArray(lesson.realWorldApplications) &&
                        lesson.realWorldApplications.length > 0 && (
                          <SimpleBulletList
                            title="Where You See This in Real Software"
                            items={lesson.realWorldApplications}
                          />
                        )}

                      {Array.isArray(rec.implementationSteps) &&
                        rec.implementationSteps.length > 0 && (
                          <SimpleBulletList
                            title="Implementation Checklist"
                            items={rec.implementationSteps}
                            ordered
                          />
                        )}

                      {Array.isArray(lesson.codeExamples) && lesson.codeExamples.length > 0 && (
                        <div className="space-y-4 pt-1">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Code Examples &amp; Explanations ({lesson.codeExamples.length})
                          </h4>
                          {lesson.codeExamples.map((ex, idx) => (
                            <div key={`${lesson.id}-ex-${idx}`} className="space-y-2">
                              <GuideCodeBlock
                                code={ex.code}
                                label={ex.title}
                                language={String(ex.language).toLowerCase()}
                              />
                              {ex.explanation && (
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch] border-l-2 border-slate-200 dark:border-slate-700 pl-3.5">
                                  {ex.explanation}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {Array.isArray(rec.traceExercises) && rec.traceExercises.length > 0 && (
                        <div className="rounded-lg bg-sky-50/60 dark:bg-sky-950/25 p-4 space-y-2">
                          <h4 className="text-sm font-semibold text-sky-950 dark:text-sky-200">
                            Try Tracing These by Hand
                          </h4>
                          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-200 leading-6 max-w-[72ch]">
                            {rec.traceExercises.map((ex, idx) => (
                              <li key={idx}>{ex}</li>
                            ))}
                          </ol>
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
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 min-w-0 scroll-mt-28"
        >
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Clue-to-Pattern Decision Table &amp; Constraint Limits
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Spot the wording in the problem statement first, then pick the matching pattern.
            </p>
          </div>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Clue in the problem
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Pattern
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {CORE_ARRAY_CLUE_TABLE.map((row) => (
                  <tr key={row.pattern}>
                    <td className="py-2.5 px-3.5 text-slate-800 dark:text-slate-200">{row.clue}</td>
                    <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.pattern}
                    </td>
                    <td className="py-2.5 px-3.5 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {row.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400 leading-6">
            {CONSTRAINT_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 3. Senior Mastery Guide Full Chapters (visual diagram + worked problem + Java!) */}
      {chapter.guideTopics.length > 0 && (
        <section id="chapter-senior-guide" className="space-y-6 min-w-0 scroll-mt-28">
          {chapter.guideTopics.map((gTopic) => {
            const mentalIsDiagram = isAsciiDiagram(gTopic.mentalModel);
            return (
              <article
                key={gTopic.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0"
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3.5 space-y-1">
                  <div className="text-xs font-mono text-sky-700 dark:text-sky-400 font-semibold">
                    WORKED GUIDE · {gTopic.level.toUpperCase()} · {gTopic.week}
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {gTopic.title}
                  </h2>
                </div>

                <div className="space-y-4">
                  <details className="rounded-lg bg-slate-50/70 dark:bg-slate-950/50 px-4 py-2.5 max-w-[72ch]">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200">
                      Alternate analogy (optional, if the main mental model did not click)
                    </summary>
                    <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-7">
                      {gTopic.analogy}
                    </p>
                  </details>

                  {mentalIsDiagram ? (
                    <GuideCodeBlock
                      code={gTopic.mentalModel}
                      label="Visual Map & Mental Trace"
                      language="diagram"
                      showLineNumbers={false}
                    />
                  ) : (
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 p-4 space-y-1 max-w-[72ch]">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Mental Model
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 whitespace-pre-line">
                        {gTopic.mentalModel}
                      </p>
                    </div>
                  )}
                </div>

                {gTopic.indications.length > 0 && (
                  <SimpleBulletList title="Signals in Problem Statements" items={gTopic.indications} />
                )}

                {gTopic.patterns.length > 0 && (
                  <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wide">
                        <tr>
                          <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                            Pattern
                          </th>
                          <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                            When to use
                          </th>
                          <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                            Time
                          </th>
                          <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                            Space
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {gTopic.patterns.map((pat) => (
                          <tr key={pat.name}>
                            <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {pat.name}
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-700 dark:text-slate-300 leading-6">
                              {pat.when}
                            </td>
                            <td className="py-2.5 px-3.5 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {pat.time}
                            </td>
                            <td className="py-2.5 px-3.5 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {pat.space}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Canonical Worked Problem + Dry Run Table + Brute vs Optimal Java */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      CANONICAL WORKED PROBLEM
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {gTopic.problem.name}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch]">
                      {gTopic.problem.statement}
                    </p>
                  </div>

                  {gTopic.problem.dryRunRows.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {gTopic.problem.dryRunTitle}
                      </h4>
                      <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                        <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                          <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                            <tr>
                              {gTopic.problem.dryRunColumns.map((col) => (
                                <th
                                  key={col}
                                  className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap"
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
                                  <td
                                    key={cIdx}
                                    className="py-2 px-3 text-slate-700 dark:text-slate-300"
                                  >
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

                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    <div className="space-y-2 min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Brute Force ·{' '}
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {gTopic.problem.bruteForce.time} / {gTopic.problem.bruteForce.space}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-6">
                        {gTopic.problem.bruteForce.idea}
                      </p>
                      <GuideCodeBlock
                        code={gTopic.problem.bruteForce.code}
                        label="Brute Force"
                        language="java"
                      />
                    </div>
                    <div className="space-y-2 min-w-0">
                      <div className="text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                        Optimal ·{' '}
                        <span className="font-mono text-xs opacity-90">
                          {gTopic.problem.optimal.time} / {gTopic.problem.optimal.space}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-6">
                        {gTopic.problem.optimal.idea}
                      </p>
                      <GuideCodeBlock
                        code={gTopic.problem.optimal.code}
                        label="Optimal"
                        language="java"
                      />
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch] border-l-2 border-emerald-500 pl-4">
                    <strong className="font-semibold text-slate-900 dark:text-slate-100">
                      Why optimal wins:{' '}
                    </strong>
                    {gTopic.problem.bottleneck}
                  </p>

                  {gTopic.problem.edgeCases.length > 0 && (
                    <SimpleBulletList title="Edge Cases to Test" items={gTopic.problem.edgeCases} />
                  )}
                </div>

                <div className="space-y-2 pt-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Reusable Java Template: {gTopic.templateTitle}
                  </h3>
                  <GuideCodeBlock
                    code={gTopic.templateCode}
                    label={gTopic.templateTitle}
                    language="java"
                  />
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* 4. Boyer-Moore & Core Array Pattern Java Templates + Line-by-Line Walkthroughs */}
      {chapter.corePatterns.length > 0 && (
        <section
          id="chapter-core-templates"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0 scroll-mt-28"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Code2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Core Java Templates &amp; Line-by-Line Walkthroughs ({chapter.corePatterns.length})
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Every template includes why it beats brute force, a small concrete example, and what each key line does.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {chapter.corePatterns.map((item) => (
              <article key={item.id} className="py-5 first:pt-1 last:pb-1 space-y-3.5 min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    Time: {item.time} · Space: {item.space}
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch]">
                  {item.summary}
                </p>

                {item.plainWhy && (
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-6 max-w-[72ch] border-l-2 border-sky-500 pl-3.5">
                    <strong className="font-semibold text-slate-900 dark:text-slate-100">
                      Why it saves work:{' '}
                    </strong>
                    {item.plainWhy}
                  </p>
                )}

                {item.example && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 leading-6 max-w-[72ch]">
                    <strong className="font-semibold">Quick example: </strong>
                    <span className="font-mono text-[13px]">{item.example}</span>
                  </div>
                )}

                <GuideCodeBlock code={item.code} label={item.title} language="java" />

                {item.lineByLine && item.lineByLine.length > 0 && (
                  <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wide">
                        <tr>
                          <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap w-24">
                            Lines
                          </th>
                          <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                            What happens in plain English
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {item.lineByLine.map((step) => (
                          <tr key={step.lines}>
                            <td className="py-2 px-3 font-mono text-xs text-sky-700 dark:text-sky-400 font-semibold whitespace-nowrap">
                              {step.lines}
                            </td>
                            <td className="py-2 px-3 text-slate-700 dark:text-slate-300 leading-6">
                              {step.meaning}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {item.id === 'boyer-moore-majority' && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Step-by-step table on [{BOYER_MOORE_DRY_RUN_INPUT.join(', ')}]
                    </div>
                    <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-center border-collapse text-xs font-mono tabular-nums">
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          <tr className="bg-slate-50 dark:bg-slate-950">
                            <th className="py-2 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                              x
                            </th>
                            {BOYER_MOORE_DRY_RUN_STEPS.map((st, idx) => (
                              <td key={idx} className="py-2 px-2.5 text-slate-900 dark:text-slate-100">
                                {st.x}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <th className="py-2 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                              candidate
                            </th>
                            {BOYER_MOORE_DRY_RUN_STEPS.map((st, idx) => (
                              <td
                                key={idx}
                                className="py-2 px-2.5 text-sky-700 dark:text-sky-400 font-semibold"
                              >
                                {st.candidate}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <th className="py-2 px-3 text-left font-semibold text-slate-600 dark:text-slate-400">
                              count
                            </th>
                            {BOYER_MOORE_DRY_RUN_STEPS.map((st, idx) => (
                              <td key={idx} className="py-2 px-2.5 text-slate-700 dark:text-slate-300">
                                {st.count}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {item.preconditions && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-5">
                    <strong className="font-semibold text-slate-700 dark:text-slate-300">
                      Assumption:{' '}
                    </strong>
                    {item.preconditions}
                  </p>
                )}
                {item.note && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-5">{item.note}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5. Related Custom Data Structures */}
      {chapter.customDataStructures.length > 0 && (
        <section
          id="chapter-custom-ds"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 min-w-0 scroll-mt-28"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Custom Data Structures Used in Interviews ({chapter.customDataStructures.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {chapter.customDataStructures.map((ds) => {
              const open = expandedCustomDsId === ds.id;
              return (
                <article key={ds.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {ds.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                        {ds.complexity}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedCustomDsId(open ? null : ds.id)}
                      aria-expanded={open}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors shrink-0"
                    >
                      <span>{open ? 'Hide Java Code' : 'View Java Code'}</span>
                      {open ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-7 max-w-[72ch]">
                    {ds.architecture}
                  </p>
                  {open && <GuideCodeBlock code={ds.javaCode} label={ds.name} language="java" />}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 5b. Core Linked Problems Deep Dive (Constraints, Dry Run, Caveats & T1/T2 Twists) */}
      {linkedDeepDives.length > 0 && (
        <section
          id="chapter-linked-deep-dives"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0 scroll-mt-28"
        >
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Linked Core Problems: Constraints, Traces &amp; Twists ({linkedDeepDives.length})
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Inline constraints, step-by-step traces, overflow/mutation caveats, and follow-up twist answers (T1, T2) so nothing is hidden across tabs.
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {linkedDeepDives.map((prob) => (
              <article key={prob.id} className="py-5 first:pt-1 last:pb-1 space-y-3 min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {prob.leetcode} {prob.title}{' '}
                    <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      · {prob.difficulty}
                    </span>
                  </h3>
                  <span className="text-xs font-mono text-sky-700 dark:text-sky-400">
                    {prob.complexity}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  Constraints: {prob.constraints}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-6 border-l-2 border-amber-500 pl-3.5 max-w-[72ch]">
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    Caveat:{' '}
                  </strong>
                  {prob.caveat}
                </p>
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Dry run on <span className="font-mono">{prob.dryRunInput}</span>
                  </div>
                  <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                        <tr>
                          <th className="py-1.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                            Step
                          </th>
                          <th className="py-1.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                            State
                          </th>
                          <th className="py-1.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                            Why
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {prob.dryRunSteps.map((st, idx) => (
                          <tr key={idx}>
                            <td className="py-1.5 px-3 font-mono whitespace-nowrap text-slate-900 dark:text-slate-100">
                              {st.step}
                            </td>
                            <td className="py-1.5 px-3 font-mono text-sky-700 dark:text-sky-400">
                              {st.state}
                            </td>
                            <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">
                              {st.note}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {prob.twists.map((twist) => (
                    <details
                      key={twist.label}
                      open
                      className="rounded-lg bg-slate-50 dark:bg-slate-950/60 p-3 text-xs space-y-1"
                    >
                      <summary className="cursor-pointer font-semibold text-slate-900 dark:text-slate-100">
                        {twist.label}: {twist.prompt}
                      </summary>
                      <p className="text-slate-700 dark:text-slate-300 leading-5 pt-1">
                        {twist.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 6. Inline Top-450 Practice Problems for this Topic */}
      {chapter.top450Problems.length > 0 && (
        <section
          id="chapter-practice-bank"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 min-w-0 scroll-mt-28"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Practice Ladder ({filteredProblems.length} / {chapter.top450Problems.length})
              </h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={probQuery}
                onChange={(e) => setProbQuery(e.target.value)}
                placeholder="Filter problems or clue..."
                aria-label="Filter topic practice problems"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs uppercase tracking-wide">
                <tr>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Problem
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Level
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Signal / Clue
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Optimal Approach
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {visibleProblems.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 px-3.5 font-medium text-slate-900 dark:text-slate-100">
                      {p.name}
                    </td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">
                      {p.difficulty}
                    </td>
                    <td className="py-2.5 px-3.5 text-slate-700 dark:text-slate-300">{p.keyword}</td>
                    <td className="py-2.5 px-3.5 font-mono text-xs text-sky-700 dark:text-sky-400">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors"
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
