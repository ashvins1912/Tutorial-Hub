import { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  GUIDE_CALLOUT_NOTES,
  SENIOR_MASTERY_GUIDE,
  filterProblemBank,
  paginateSlice,
  type GuideDifficulty,
} from '../../data/seniorMasteryGuide';

interface ProblemBank450SectionProps {
  solvedProblems: Record<string, boolean>;
  onToggleProblemSolved: (id: number) => void;
  onJumpToTopic?: (topicId: string) => void;
}

const PAGE_SIZE = 50;

const DIFF_TEXT: Record<GuideDifficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function ProblemBank450Section({
  solvedProblems,
  onToggleProblemSolved,
  onJumpToTopic,
}: ProblemBank450SectionProps) {
  const allProblems = SENIOR_MASTERY_GUIDE.problemBank;
  const topics = SENIOR_MASTERY_GUIDE.topics;

  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | GuideDifficulty>('All');
  const [status, setStatus] = useState<'All' | 'Todo' | 'Solved'>('All');
  const [topicId, setTopicId] = useState<string>('all');
  const [page, setPage] = useState(1);

  const solvedCount = useMemo(
    () => allProblems.reduce((acc, p) => acc + (solvedProblems[String(p.id)] ? 1 : 0), 0),
    [allProblems, solvedProblems]
  );

  const filtered = useMemo(
    () =>
      filterProblemBank(allProblems, {
        query,
        difficulty,
        status,
        topicId,
        solvedIds: solvedProblems,
      }),
    [allProblems, query, difficulty, status, topicId, solvedProblems]
  );

  const paged = useMemo(() => paginateSlice(filtered, page, PAGE_SIZE), [filtered, page]);

  const resetPageAndSet = <T,>(setter: (val: T) => void) => (val: T) => {
    setPage(1);
    setter(val);
  };

  return (
    <div className="space-y-5 min-w-0">
      <section className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <h2 className="text-base font-semibold text-sky-900 dark:text-sky-200">
            {GUIDE_CALLOUT_NOTES.problemBankIntro.title}
          </h2>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {GUIDE_CALLOUT_NOTES.problemBankIntro.body}
          </p>
        </div>
        <div className="shrink-0 text-left sm:text-right">
          <div className="text-xs text-slate-600 dark:text-slate-400">Solved</div>
          <div className="text-2xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {solvedCount} / {allProblems.length}
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 min-w-0">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="sm-bank-search" className="sr-only">
              Search 450 problem bank
            </label>
            <input
              id="sm-bank-search"
              type="search"
              value={query}
              onChange={(e) => resetPageAndSet(setQuery)(e.target.value)}
              placeholder="Search problem, source (GFG, CodeChef, NeetCode), or keyword..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />
          </div>

          <div className="w-full lg:w-64 shrink-0">
            <label htmlFor="sm-bank-topic" className="sr-only">
              Filter by topic
            </label>
            <select
              id="sm-bank-topic"
              value={topicId}
              onChange={(e) => resetPageAndSet(setTopicId)(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <option value="all">All Topics ({allProblems.length})</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.order}. {t.shortTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => resetPageAndSet(setDifficulty)(d)}
                  aria-pressed={difficulty === d}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    difficulty === d
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['All', 'Todo', 'Solved'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => resetPageAndSet(setStatus)(st)}
                  aria-pressed={status === st}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    status === st
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {st === 'All' ? 'Any' : st}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {filtered.length === 0 ? 0 : paged.startIndex + 1}–{paged.endIndex} of {filtered.length}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 w-10">
                  Done
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  #
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Problem &amp; Source
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Diff
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Trigger Keyword
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Brute Force
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Optimal Approach
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paged.items.map((p) => {
                const isDone = Boolean(solvedProblems[String(p.id)]);
                return (
                  <tr
                    key={p.id}
                    className={
                      isDone ? 'bg-emerald-50/40 dark:bg-emerald-950/15' : undefined
                    }
                  >
                    <td className="py-2.5 px-3 align-top">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => onToggleProblemSolved(p.id)}
                        aria-label={`Mark ${p.name} as ${isDone ? 'not solved' : 'solved'}`}
                        className="w-4 h-4 accent-emerald-600 rounded cursor-pointer mt-0.5"
                      />
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500 dark:text-slate-400 align-top">
                      {p.id}
                    </td>
                    <td className="py-2.5 px-3 align-top min-w-[180px]">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {p.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        <span>{p.source}</span>
                        <span aria-hidden="true">·</span>
                        {onJumpToTopic ? (
                          <button
                            type="button"
                            onClick={() => onJumpToTopic(p.topicId)}
                            className="inline-flex items-center gap-0.5 text-sky-700 dark:text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                          >
                            {p.topic}
                            <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                          </button>
                        ) : (
                          <span>{p.topic}</span>
                        )}
                      </div>
                    </td>
                    <td
                      className={`py-2.5 px-3 font-medium whitespace-nowrap align-top ${
                        DIFF_TEXT[p.difficulty]
                      }`}
                    >
                      {p.difficulty}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 align-top">
                      {p.keyword}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 align-top">
                      {p.brute}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100 font-medium align-top">
                      {p.optimal}
                    </td>
                  </tr>
                );
              })}
              {paged.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    No problems match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={paged.currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Previous
          </button>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Page {paged.currentPage} of {paged.totalPages}
          </span>
          <button
            type="button"
            disabled={paged.currentPage >= paged.totalPages}
            onClick={() => setPage((p) => Math.min(paged.totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
