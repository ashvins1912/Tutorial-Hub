import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  ExternalLink,
  Layers,
  RotateCcw,
  Search,
  Shuffle,
  Workflow,
} from 'lucide-react';
import {
  AGENTIC_AI_PDF_URL,
  AGENTIC_CHAPTERS_20,
  AGENTIC_COMPARISON_MATRICES,
  AGENTIC_PILLARS,
  AGENTIC_QA_200,
  AGENTIC_READINESS_CHECKLISTS,
  type AgenticPillarId,
  type AgenticQAItem,
} from '../../data/agenticAiMasterbook200Data';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type WorkspaceMode = 'chapters' | 'flashcards' | 'diagrams-matrices' | 'checklists';
type DeckFilter = 'all' | 'unmastered' | 'bookmarked' | AgenticPillarId;

interface AgenticMasterbookProgress {
  masteredNumbers: number[];
  bookmarkedNumbers: number[];
  checkedChecklistIds: string[];
}

const INITIAL_PROGRESS: AgenticMasterbookProgress = {
  masteredNumbers: [],
  bookmarkedNumbers: [],
  checkedChecklistIds: [],
};

function sanitizeProgress(raw: AgenticMasterbookProgress | null | undefined): AgenticMasterbookProgress {
  return {
    masteredNumbers: Array.isArray(raw?.masteredNumbers) ? raw.masteredNumbers : [],
    bookmarkedNumbers: Array.isArray(raw?.bookmarkedNumbers) ? raw.bookmarkedNumbers : [],
    checkedChecklistIds: Array.isArray(raw?.checkedChecklistIds) ? raw.checkedChecklistIds : [],
  };
}

export function AgenticAiMasterbook200View({initialItem}:{initialItem?:string} = {}) {
  const initialChapter=AGENTIC_QA_200.find(q=>String(q.number)===initialItem)?.chapterId ?? AGENTIC_CHAPTERS_20.find(c=>c.id===initialItem)?.id;
  const [mode, setMode] = useState<WorkspaceMode>('chapters');
  const [pillarFilter, setPillarFilter] = useState<'all' | AgenticPillarId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapter ?? AGENTIC_CHAPTERS_20[0].id);
  const [revealedMap, setRevealedMap] = useState<Record<number, boolean>>({});
  const [allExpanded, setAllExpanded] = useState<boolean>(true);

  // Flashcard drill state
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('all');
  const [deckChapterId, setDeckChapterId] = useState<string>('all');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [cardRevealed, setCardRevealed] = useState<boolean>(false);

  // Diagram showcase filter
  const [selectedDiagramChapterId, setSelectedDiagramChapterId] = useState<string>(
    AGENTIC_CHAPTERS_20[0].id
  );

  const [rawProgress, setProgress] = useAccountState<AgenticMasterbookProgress>(
    'ai-agentic-masterbook-200',
    INITIAL_PROGRESS,
    'patternforge_agentic_ai_200_v1'
  );
  const progress = sanitizeProgress(rawProgress);

  const masteredSet = useMemo(() => new Set(progress.masteredNumbers), [progress.masteredNumbers]);
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedNumbers),
    [progress.bookmarkedNumbers]
  );
  const checkedSet = useMemo(
    () => new Set(progress.checkedChecklistIds),
    [progress.checkedChecklistIds]
  );

  const totalQuestions = AGENTIC_QA_200.length;
  const masteredCount = progress.masteredNumbers.length;
  const masteredPct = Math.round((masteredCount / Math.max(1, totalQuestions)) * 100);

  const totalChecklistItems = useMemo(
    () => AGENTIC_READINESS_CHECKLISTS.reduce((sum, list) => sum + list.items.length, 0),
    []
  );

  const toggleMastered = (num: number) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.masteredNumbers.includes(num);
      return {
        ...cur,
        masteredNumbers: exists
          ? cur.masteredNumbers.filter((n) => n !== num)
          : [...cur.masteredNumbers, num],
      };
    });
  };

  const toggleBookmarked = (num: number) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.bookmarkedNumbers.includes(num);
      return {
        ...cur,
        bookmarkedNumbers: exists
          ? cur.bookmarkedNumbers.filter((n) => n !== num)
          : [...cur.bookmarkedNumbers, num],
      };
    });
  };

  const toggleChecklistItem = (id: string) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.checkedChecklistIds.includes(id);
      return {
        ...cur,
        checkedChecklistIds: exists
          ? cur.checkedChecklistIds.filter((item) => item !== id)
          : [...cur.checkedChecklistIds, id],
      };
    });
  };

  const filteredChapters = useMemo(() => {
    if (pillarFilter === 'all') return AGENTIC_CHAPTERS_20;
    return AGENTIC_CHAPTERS_20.filter((ch) => ch.pillar === pillarFilter);
  }, [pillarFilter]);

  const activeChapterIndex = AGENTIC_CHAPTERS_20.findIndex((ch) => ch.id === selectedChapterId);
  const activeChapter = AGENTIC_CHAPTERS_20[activeChapterIndex] ?? AGENTIC_CHAPTERS_20[0];

  const activeChapterQuestions = useMemo(
    () => AGENTIC_QA_200.filter((q) => q.chapterId === activeChapter.id),
    [activeChapter.id]
  );

  const globalSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return AGENTIC_QA_200.filter((item) => {
      if (pillarFilter !== 'all' && item.pillar !== pillarFilter) return false;
      const numToken = `q${item.number}`;
      return (
        numToken.includes(q) ||
        String(item.number) === q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        (item.bullets ?? []).some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, pillarFilter]);

  const displayedQuestions: AgenticQAItem[] =
    searchQuery.trim().length > 0 ? globalSearchMatches : activeChapterQuestions;

  const isItemRevealed = (num: number) =>
    revealedMap[num] !== undefined ? revealedMap[num] : allExpanded;

  const toggleItemReveal = (num: number) => {
    setRevealedMap((prev) => ({
      ...prev,
      [num]: !(prev[num] !== undefined ? prev[num] : allExpanded),
    }));
  };

  const handleToggleExpandAll = () => {
    const next = !allExpanded;
    setAllExpanded(next);
    setRevealedMap({});
  };

  // Flashcard deck builder
  const flashcardDeck = useMemo(() => {
    let list = AGENTIC_QA_200.filter((q) => {
      if (deckChapterId !== 'all' && q.chapterId !== deckChapterId) return false;
      if (deckFilter === 'unmastered') return !masteredSet.has(q.number);
      if (deckFilter === 'bookmarked') return bookmarkedSet.has(q.number);
      if (deckFilter !== 'all') return q.pillar === deckFilter;
      return true;
    });
    if (shuffleSeed > 0) {
      list = [...list];
      let seed = shuffleSeed * 9301 + 49297;
      for (let i = list.length - 1; i > 0; i--) {
        seed = (seed * 9301 + 49297) % 233280;
        const j = seed % (i + 1);
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return list;
  }, [deckFilter, deckChapterId, masteredSet, bookmarkedSet, shuffleSeed]);

  const safeCardIndex = flashcardDeck.length > 0 ? cardIndex % flashcardDeck.length : 0;
  const activeFlashcard = flashcardDeck[safeCardIndex] ?? null;

  const activeDiagramChapter =
    AGENTIC_CHAPTERS_20.find((c) => c.id === selectedDiagramChapterId) ?? AGENTIC_CHAPTERS_20[0];

  const getPillarShortLabel = (pillarId: AgenticPillarId) =>
    AGENTIC_PILLARS.find((p) => p.id === pillarId)?.shortLabel ?? pillarId;

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="ai-llm"
        subjectLabel={`Agentic AI Ch ${String(activeChapter.page).padStart(2, '0')}: ${activeChapter.title}`}
        contextHint={`agentic ai ${activeChapter.title} ${activeChapter.pillar} ${activeChapter.summary} ${searchQuery}`}
        variant="compact"
      />
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Agentic AI Masterbook</span>
              <span aria-hidden="true">·</span>
              <span>Design, Build, Deploy &amp; Evaluate</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">20 Chapters · 200 Interview Q&amp;As</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              Agentic AI — 200 Most Asked Interview Questions &amp; Answers
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Complete interactive study workbench covering autonomous agent architectures, ReAct &amp;
              Tree of Thoughts planning, layered memory, tool calling &amp; MCP, Agentic RAG,
              LangGraph stateful workflows, multi-agent orchestration, guardrails, observability,
              production deployment, and FinOps cost engineering.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0 min-w-[260px]">
            <div className="w-full space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Interview Mastery</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {masteredCount}/{totalQuestions} mastered · {progress.bookmarkedNumbers.length} saved (
                  {masteredPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                  style={{ width: `${masteredPct}%` }}
                />
              </div>
            </div>

            <a
              href={AGENTIC_AI_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Open Original PDF (21 Pages)
            </a>
          </div>
        </div>

        {/* Workspace Mode Switcher */}
        <div
          role="tablist"
          aria-label="Agentic AI Masterbook Workspace Modes"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'chapters', label: '20-Chapter Explorer (Q1–Q200)', icon: BookOpen },
              { id: 'flashcards', label: 'Flashcard Interview Drill', icon: Layers },
              {
                id: 'diagrams-matrices',
                label: `Diagrams & ${AGENTIC_COMPARISON_MATRICES.length} Matrices`,
                icon: Workflow,
              },
              {
                id: 'checklists',
                label: `Production & Interview Checklists (${progress.checkedChecklistIds.length}/${totalChecklistItems})`,
                icon: ClipboardCheck,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== MODE 1: 20-CHAPTER EXPLORER (Q1–Q200) ==================== */}
      {mode === 'chapters' && (
        <div className="space-y-4">
          {/* Pillar Filter + Search Toolbar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPillarFilter('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pillarFilter === 'all'
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All 6 Pillars
              </button>
              {AGENTIC_PILLARS.map((pillar) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => {
                    setPillarFilter(pillar.id);
                    const firstInPillar = AGENTIC_CHAPTERS_20.find((c) => c.pillar === pillar.id);
                    if (firstInPillar) setSelectedChapterId(firstInPillar.id);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    pillarFilter === pillar.id
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {pillar.shortLabel}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all 200 Q&As (e.g., Q118, MCP, RAGAS)..."
                aria-label="Search all 200 Agentic AI interview questions"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
            {/* Left Sidebar: 20 Chapters */}
            <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Masterbook Chapters
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {filteredChapters.length} / 20
                </span>
              </div>
              <div className="max-h-[760px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredChapters.map((chapter) => {
                  const chapterQs = AGENTIC_QA_200.filter((q) => q.chapterId === chapter.id);
                  const doneInChapter = chapterQs.filter((q) => masteredSet.has(q.number)).length;
                  const isActive =
                    searchQuery.trim().length === 0 && chapter.id === activeChapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => {
                        setSelectedChapterId(chapter.id);
                        setSearchQuery('');
                      }}
                      className={`w-full text-left px-4 py-3 transition-colors ${
                        isActive
                          ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        <span>
                          Page {String(chapter.page).padStart(2, '0')} · {chapter.qRange}
                        </span>
                        <span
                          className={
                            doneInChapter === chapterQs.length
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : ''
                          }
                        >
                          {doneInChapter}/{chapterQs.length}
                        </span>
                      </div>
                      <div className="text-xs font-semibold mt-1 leading-snug">{chapter.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {getPillarShortLabel(chapter.pillar)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Main Panel */}
            <div className="min-w-0 space-y-5">
              {searchQuery.trim().length === 0 ? (
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <span>Chapter {String(activeChapter.page).padStart(2, '0')} of 20</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeChapter.qRange}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">{getPillarShortLabel(activeChapter.pillar)}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                        {activeChapter.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {activeChapter.summary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleExpandAll}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 self-start"
                    >
                      {allExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          Hide Answers (Self-Test)
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          Reveal All Answers
                        </>
                      )}
                    </button>
                  </div>

                  {activeChapter.mermaidCode && (
                    <FlightMermaidViewer
                      title={activeChapter.diagramTitle ?? activeChapter.title}
                      subtitle={
                        activeChapter.diagramSubtitle ??
                        'Interactive architecture flow from the Agentic AI Masterbook.'
                      }
                      mermaidCode={activeChapter.mermaidCode}
                      trafficDomain="system-design"
                      compact
                    />
                  )}
                </section>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Search Results for &ldquo;{searchQuery}&rdquo;
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                      {displayedQuestions.length} matching question
                      {displayedQuestions.length === 1 ? '' : 's'} across 200 Q&amp;As
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
                  >
                    Clear Search
                  </button>
                </div>
              )}

              {/* Q&A List */}
              <div className="space-y-3">
                {displayedQuestions.length === 0 && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      No matching interview questions found.
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Try searching by question number (e.g., Q80, Q118, Q161) or keywords like
                      ReAct, LangGraph, RAGAS, MCP, or Guardrails.
                    </p>
                  </div>
                )}

                {displayedQuestions.map((item) => {
                  const revealed = isItemRevealed(item.number);
                  const isMastered = masteredSet.has(item.number);
                  const isBookmarked = bookmarkedSet.has(item.number);

                  return (
                    <article
                      key={item.number}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleItemReveal(item.number)}
                          aria-expanded={revealed}
                          className="text-left flex-1 min-w-0 group"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            <span className="font-semibold text-sky-700 dark:text-sky-400">
                              Q{item.number}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Page {item.page}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans">{getPillarShortLabel(item.pillar)}</span>
                            {isMastered && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-sans text-emerald-700 dark:text-emerald-400 font-medium">
                                  Mastered
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors mt-1 leading-snug">
                            {item.question}
                          </h4>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleBookmarked(item.number)}
                            aria-label={
                              isBookmarked
                                ? `Remove Q${item.number} bookmark`
                                : `Bookmark Q${item.number}`
                            }
                            aria-pressed={isBookmarked}
                            className={`p-2 rounded-lg border transition-colors ${
                              isBookmarked
                                ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleMastered(item.number)}
                            aria-pressed={isMastered}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                              isMastered
                                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">
                              {isMastered ? 'Mastered' : 'Mark Done'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleItemReveal(item.number)}
                            aria-label={revealed ? 'Hide answer' : 'Show answer'}
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                          >
                            {revealed ? (
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {revealed && (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {item.answer}
                          </p>

                          {item.bullets && item.bullets.length > 0 && (
                            <ul className="space-y-1.5 pl-4 list-disc text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {item.bullets.map((bullet) => (
                                <li key={bullet}>{bullet}</li>
                              ))}
                            </ul>
                          )}

                          {item.codeExample && (
                            <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                              <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                  {item.codeExample.label}
                                </span>
                                <CopyButton text={item.codeExample.code} label="Copy" />
                              </div>
                              <pre className="p-3.5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                                <code>{item.codeExample.code}</code>
                              </pre>
                            </div>
                          )}

                          {item.comparisonTable && (
                            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                                    {item.comparisonTable.headers.map((header) => (
                                      <th
                                        key={header}
                                        className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100"
                                      >
                                        {header}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                  {item.comparisonTable.rows.map((row) => (
                                    <tr key={row[0]}>
                                      {row.map((cell, cellIdx) => (
                                        <td
                                          key={`${row[0]}-${cellIdx}`}
                                          className={`px-3.5 py-2.5 leading-relaxed ${
                                            cellIdx === 0
                                              ? 'font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap'
                                              : 'text-slate-700 dark:text-slate-300'
                                          }`}
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Chapter Takeaways + Prev/Next Footer */}
              {searchQuery.trim().length === 0 && (
                <>
                  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-5 space-y-2.5">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Chapter {activeChapter.page} Key Takeaways
                    </h4>
                    <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeChapter.keyTakeaways.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </section>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={activeChapterIndex <= 0}
                      onClick={() =>
                        setSelectedChapterId(AGENTIC_CHAPTERS_20[activeChapterIndex - 1].id)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 disabled:opacity-40 whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Previous Chapter
                    </button>

                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Page {activeChapter.page} / 20 · {activeChapter.qRange}
                    </span>

                    <button
                      type="button"
                      disabled={activeChapterIndex >= AGENTIC_CHAPTERS_20.length - 1}
                      onClick={() =>
                        setSelectedChapterId(AGENTIC_CHAPTERS_20[activeChapterIndex + 1].id)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-40 whitespace-nowrap"
                    >
                      Next Chapter
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 2: FLASHCARD & MOCK INTERVIEW DRILL ==================== */}
      {mode === 'flashcards' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All 200' },
                  { id: 'unmastered', label: `Unmastered (${totalQuestions - masteredCount})` },
                  { id: 'bookmarked', label: `Bookmarked (${progress.bookmarkedNumbers.length})` },
                  ...AGENTIC_PILLARS.map((p) => ({ id: p.id, label: p.shortLabel })),
                ] as { id: DeckFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDeckFilter(opt.id);
                    setCardIndex(0);
                    setCardRevealed(false);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    deckFilter === opt.id
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter flashcards by chapter"
                value={deckChapterId}
                onChange={(e) => {
                  setDeckChapterId(e.target.value);
                  setCardIndex(0);
                  setCardRevealed(false);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="all">All 20 Chapters</option>
                {AGENTIC_CHAPTERS_20.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    P{ch.page}: {ch.title} ({ch.qRange})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setCardIndex(0);
                  setCardRevealed(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                Shuffle Deck
              </button>

              {shuffleSeed > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShuffleSeed(0);
                    setCardIndex(0);
                    setCardRevealed(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-sky-500 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Ordered
                </button>
              )}
            </div>
          </div>

          {!activeFlashcard ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                No cards match this filter.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch back to All 200 or bookmark questions during study to drill them here.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeckFilter('all');
                  setDeckChapterId('all');
                }}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Reset Deck Filters
              </button>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>
                  Card {safeCardIndex + 1} of {flashcardDeck.length} · Q{activeFlashcard.number} ·
                  Page {activeFlashcard.page}
                </span>
                <span className="font-sans">{getPillarShortLabel(activeFlashcard.pillar)}</span>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100 leading-snug text-balance">
                  {activeFlashcard.question}
                </h3>
                {!cardRevealed && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Formulate your whiteboard/verbal interview answer first, then reveal the model
                    response to grade yourself.
                  </p>
                )}
              </div>

              {!cardRevealed ? (
                <button
                  type="button"
                  onClick={() => setCardRevealed(true)}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors"
                >
                  Reveal Answer
                </button>
              ) : (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                    {activeFlashcard.answer}
                  </p>

                  {activeFlashcard.bullets && (
                    <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeFlashcard.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}

                  {activeFlashcard.comparisonTable && (
                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                            {activeFlashcard.comparisonTable.headers.map((h) => (
                              <th
                                key={h}
                                className="px-3.5 py-2 font-semibold text-slate-900 dark:text-slate-100"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {activeFlashcard.comparisonTable.rows.map((row) => (
                            <tr key={row[0]}>
                              {row.map((cell, idx) => (
                                <td
                                  key={`${row[0]}-${idx}`}
                                  className={`px-3.5 py-2 ${
                                    idx === 0
                                      ? 'font-semibold text-slate-900 dark:text-slate-100'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!masteredSet.has(activeFlashcard.number)) {
                          toggleMastered(activeFlashcard.number);
                        }
                        setCardIndex((i) => i + 1);
                        setCardRevealed(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Got It — Mark Mastered &amp; Next
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!bookmarkedSet.has(activeFlashcard.number)) {
                          toggleBookmarked(activeFlashcard.number);
                        }
                        setCardIndex((i) => i + 1);
                        setCardRevealed(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors whitespace-nowrap"
                    >
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      Needs Review — Bookmark &amp; Next
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((i) => (i - 1 + flashcardDeck.length) % flashcardDeck.length);
                    setCardRevealed(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((i) => (i + 1) % flashcardDeck.length);
                    setCardRevealed(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
                >
                  Skip / Next
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 3: DIAGRAMS & COMPARISON MATRICES ==================== */}
      {mode === 'diagrams-matrices' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                Interactive Agentic AI Architecture Diagrams (All 20 Chapters)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any chapter blueprint to inspect its Mermaid flow diagram and animate live
                request traffic across stages.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {AGENTIC_CHAPTERS_20.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedDiagramChapterId(ch.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedDiagramChapterId === ch.id
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  P{ch.page}: {ch.title}
                </button>
              ))}
            </div>

            {activeDiagramChapter.mermaidCode && (
              <FlightMermaidViewer
                title={activeDiagramChapter.diagramTitle ?? activeDiagramChapter.title}
                subtitle={activeDiagramChapter.diagramSubtitle ?? activeDiagramChapter.summary}
                mermaidCode={activeDiagramChapter.mermaidCode}
                trafficDomain="system-design"
              />
            )}
          </section>

          <section className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                Complete Comparison Matrices &amp; Tech Stack Reference ({AGENTIC_COMPARISON_MATRICES.length}{' '}
                Tables)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every side-by-side comparison table from the Masterbook consolidated for rapid
                interview revision.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {AGENTIC_COMPARISON_MATRICES.map((matrix) => (
                <article
                  key={matrix.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {matrix.title}
                    </h4>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Page {matrix.chapterPage} · Q{matrix.questionNumber}
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                          {matrix.headers.map((header) => (
                            <th
                              key={header}
                              className="px-3 py-2 font-semibold text-slate-900 dark:text-slate-100"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {matrix.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((cell, idx) => (
                              <td
                                key={`${row[0]}-${idx}`}
                                className={`px-3 py-2 leading-relaxed ${
                                  idx === 0
                                    ? 'font-semibold text-slate-900 dark:text-slate-100'
                                    : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== MODE 4: PRODUCTION & INTERVIEW CHECKLISTS ==================== */}
      {mode === 'checklists' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {AGENTIC_READINESS_CHECKLISTS.map((checklist) => {
            const doneHere = checklist.items.filter((i) => checkedSet.has(i.id)).length;
            return (
              <section
                key={checklist.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {checklist.sourceRef}
                    </div>
                    <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                      {checklist.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {checklist.summary}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                    {doneHere}/{checklist.items.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {checklist.items.map((item) => {
                    const checked = checkedSet.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleChecklistItem(item.id)}
                        aria-pressed={checked}
                        className={`w-full text-left rounded-lg border p-3 transition-colors flex items-start gap-3 ${
                          checked
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30'
                            : 'border-slate-200 dark:border-slate-800 hover:border-sky-400'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            checked
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                        <span className="space-y-0.5">
                          <span
                            className={`block text-xs font-semibold ${
                              checked
                                ? 'text-emerald-900 dark:text-emerald-200 line-through'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className="block text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.detail}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
