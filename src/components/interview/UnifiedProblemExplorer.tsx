import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Filter,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ALL_PROBLEM_BANK_SHEETS,
  UNIFIED_PROBLEM_EXPLORER,
  type ProblemBankSheet,
  type UnifiedExplorerDifficulty,
  type UnifiedExplorerProblem,
} from '../../data/unifiedProblemExplorer';
import {
  useProblemStatusTracker,
  type ProblemStatus,
} from '../../hooks/useProblemStatusTracker';
import { StatusCycleButton } from '../shared/ProblemFilterBar';
import { useSprintStore } from '../../store/useSprintStore';

interface ExternalSolverProblem {
  id: string;
  title: string;
  statement: string;
  sourcePlatform?: 'LeetCode' | 'GeeksforGeeks' | 'Custom';
  sourceUrl?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
}

interface UnifiedProblemExplorerProps {
  onOpenLabProblem?: (labProblemId: string) => void;
  onOpenCurriculumTopic?: (topicId: string) => void;
  onAnalyzeInSolver?: (prob: ExternalSolverProblem) => void;
  onSwitchSheetView?: (
    tab: 'patterns28' | 'product-master' | 'bigtech48' | 'highroi45' | 'senior-guide'
  ) => void;
}

const SHEET_BADGE_CLASS: Record<ProblemBankSheet, string> = {
  '28-Pattern': 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900',
  'Product 44': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
  'Master 92': 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900',
  'Big-Tech 48': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
  'High-ROI 50': 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900',
  'Top-450': 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const DIFF_BADGE_CLASS: Record<UnifiedExplorerDifficulty, string> = {
  Easy: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  Hard: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
};

const PAGE_SIZE = 30;

export function UnifiedProblemExplorer({
  onOpenLabProblem,
  onOpenCurriculumTopic,
  onAnalyzeInSolver,
  onSwitchSheetView,
}: UnifiedProblemExplorerProps) {
  const masteredSlugs = useSprintStore((s) => s.masteredSlugs);
  const openTrainerForProblem = useSprintStore((s) => s.openTrainerForProblem);
  const { getStatus, cycleStatus } = useProblemStatusTracker({
    legacySolvedIds: masteredSlugs,
  });

  const { problems, rawRowCount, uniqueCount, multiSheetCount } = UNIFIED_PROBLEM_EXPLORER;

  const [query, setQuery] = useState('');
  const [selectedSheet, setSelectedSheet] = useState<'All' | ProblemBankSheet>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | UnifiedExplorerDifficulty>('All');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | ProblemStatus>('All');
  const [onlyMultiSheet, setOnlyMultiSheet] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const companies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of problems) {
      for (const c of p.companies) counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return ['All', ...[...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([c]) => c)];
  }, [problems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (selectedSheet !== 'All' && !p.sheets.includes(selectedSheet)) return false;
      if (selectedDifficulty !== 'All' && p.difficulty !== selectedDifficulty) return false;
      if (selectedCompany !== 'All' && !p.companies.includes(selectedCompany)) return false;
      if (onlyMultiSheet && p.sheets.length < 2) return false;
      if (selectedStatus !== 'All' && getStatus(p.id) !== selectedStatus) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.number !== undefined && String(p.number) === q.replace(/^#/, '')) ||
        p.topics.some((t) => t.toLowerCase().includes(q)) ||
        p.patterns.some((t) => t.toLowerCase().includes(q)) ||
        p.companies.some((c) => c.toLowerCase().includes(q)) ||
        (p.keyIdea?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [problems, query, selectedSheet, selectedDifficulty, selectedCompany, onlyMultiSheet, selectedStatus, getStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setQuery('');
    setSelectedSheet('All');
    setSelectedDifficulty('All');
    setSelectedCompany('All');
    setSelectedStatus('All');
    setOnlyMultiSheet(false);
    setPage(1);
  };

  const handleOpenProblem = (p: UnifiedExplorerProblem) => {
    if (p.trainerSlug) {
      openTrainerForProblem(p.trainerSlug);
    } else if (p.labProblemId && onOpenLabProblem) {
      onOpenLabProblem(p.labProblemId);
    } else if (p.curriculumTopicId && onOpenCurriculumTopic) {
      onOpenCurriculumTopic(p.curriculumTopicId);
    } else if (onAnalyzeInSolver) {
      onAnalyzeInSolver({
        id: p.id,
        title: p.title,
        difficulty: p.difficulty,
        sourcePlatform: p.url?.includes('leetcode') ? 'LeetCode' : 'Custom',
        sourceUrl: p.url,
        statement:
          p.solverPrompt ||
          p.keyIdea ||
          `Solve "${p.title}" (${p.patterns[0] ?? p.topics[0] ?? 'DSA'}). Compare brute-force and optimal complexity.`,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Deduplication Summary */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Unified Problem Bank Explorer · Deduplicated across 5 Roadmap Sheets</span>
            </div>
            <h2 className="text-xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {uniqueCount} unique problems
              <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                merged from {rawRowCount} rows ({rawRowCount - uniqueCount} duplicates collapsed)
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setOnlyMultiSheet((prev) => !prev);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg border font-medium transition-colors tabular-nums ${
                onlyMultiSheet
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              In 2+ Sheets ({multiSheetCount})
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Search + Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, #number, pattern, topic, or company..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            aria-label="Filter by source sheet"
            value={selectedSheet}
            onChange={(e) => {
              setSelectedSheet(e.target.value as 'All' | ProblemBankSheet);
              setPage(1);
            }}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
          >
            <option value="All">All Sheets (5 merged)</option>
            {ALL_PROBLEM_BANK_SHEETS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Filter by difficulty"
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value as 'All' | UnifiedExplorerDifficulty);
              setPage(1);
            }}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select
            aria-label="Filter by company"
            value={selectedCompany}
            onChange={(e) => {
              setSelectedCompany(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
          >
            {companies.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Companies' : c}</option>
            ))}
          </select>
        </div>

        {/* Status Chips + Optional Legacy Sheet Jump Links */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
            {(['All', 'unattempted', 'in-progress', 'solved'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setSelectedStatus(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-md border font-medium ${
                  selectedStatus === st
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {st === 'All' ? 'Any status' : st === 'in-progress' ? 'In progress' : st === 'unattempted' ? 'Not started' : 'Solved'}
              </button>
            ))}
            <span className="ml-2 text-slate-500 dark:text-slate-400 tabular-nums">
              Showing {visible.length} of {filtered.length}
            </span>
          </div>
          {onSwitchSheetView && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <span>Classic views:</span>
              {(
                [
                  ['patterns28', '28-Pattern'],
                  ['product-master', 'Master 92'],
                  ['bigtech48', 'Big-Tech 48'],
                  ['highroi45', 'High-ROI 50'],
                  ['senior-guide', 'Guide 20+450'],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSwitchSheetView(tab)}
                  className="underline hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Problem Rows */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {visible.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No problems match the current filters. Try clearing your search or selecting All Sheets.
          </div>
        ) : (
          visible.map((p) => {
            const isExpanded = expandedId === p.id;
            const status = getStatus(p.id);
            return (
              <div key={p.id} className="p-3 sm:p-4 space-y-2 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <StatusCycleButton
                      status={status}
                      title={p.title}
                      onClick={() => cycleStatus(p.id)}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {p.number !== undefined && (
                          <span className="text-xs font-mono text-slate-400 tabular-nums">#{p.number}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : p.id)}
                          className="text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          {p.title}
                        </button>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${DIFF_BADGE_CLASS[p.difficulty]}`}>
                          {p.difficulty}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {p.sheets.map((s) => (
                          <span
                            key={s}
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-medium ${SHEET_BADGE_CLASS[s]}`}
                          >
                            {s}
                          </span>
                        ))}
                        {p.patterns.slice(0, 2).map((pat) => (
                          <span
                            key={pat}
                            className="text-[11px] text-slate-600 dark:text-slate-400"
                          >
                            · {pat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenProblem(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                    >
                      {p.trainerSlug ? (
                        <>Trainer <ArrowUpRight className="w-3.5 h-3.5" /></>
                      ) : p.labProblemId ? (
                        <>Open Lab <ArrowUpRight className="w-3.5 h-3.5" /></>
                      ) : p.curriculumTopicId ? (
                        <>Topic <ArrowUpRight className="w-3.5 h-3.5" /></>
                      ) : (
                        <>Solver <Wrench className="w-3.5 h-3.5" /></>
                      )}
                    </button>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label={`Open ${p.title} externally`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : p.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-2 ml-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/60 p-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {p.keyIdea && (
                      <p><strong className="text-slate-900 dark:text-slate-100">Signal / Key Idea:</strong> {p.keyIdea}</p>
                    )}
                    {p.brute && (
                      <p><strong className="text-slate-900 dark:text-slate-100">Brute Force:</strong> {p.brute}</p>
                    )}
                    {p.optimal && (
                      <p><strong className="text-slate-900 dark:text-slate-100">Optimal:</strong> {p.optimal}</p>
                    )}
                    {p.complexity && (
                      <p className="font-mono text-[11px] text-indigo-700 dark:text-indigo-300">{p.complexity}</p>
                    )}
                    {p.companies.length > 0 && (
                      <p><strong className="text-slate-900 dark:text-slate-100">Companies:</strong> {p.companies.join(', ')}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>Page {safePage} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
