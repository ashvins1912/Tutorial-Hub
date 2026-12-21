import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Database,
  Gamepad2,
  Search,
  Server,
} from 'lucide-react';
import {
  buildMasteryCatalog,
  buildMasteryTrackSummaries,
  type MasteryCatalogItem,
} from '../engine/fullContentGameBuilder';
import { ALL_SYSTEM_CRISIS_SCENARIOS } from '../data/allSystemDesignScenarios';
import type { ContentLinkTarget, GameLaunchTarget } from '../data/contentGameLinks';
import type { TopView } from '../../../store/usePatternForgeStore';
import type { QuizDomain } from '../types';

interface MasteryMatrixViewProps {
  onCoach: (id: string) => void;
  onReason: (id: string) => void;
  masteredTopicIds: string[];
  sdClearedIds: string[];
  sqlClearedIds: string[];
  onSwitchGame: (target: GameLaunchTarget) => void;
  onNavigateContent?: (target: ContentLinkTarget) => void;
  onToggleMastered?: (topicId: string) => void;
}

export function MasteryMatrixView({
  onCoach,
  onReason,
  masteredTopicIds,
  sdClearedIds,
  sqlClearedIds,
  onSwitchGame,
  onNavigateContent,
  onToggleMastered,
}: MasteryMatrixViewProps) {
  const [selectedDomain, setSelectedDomain] = useState<'ALL' | QuizDomain>('ALL');
  const [query, setQuery] = useState('');
  const [showLimit, setShowLimit] = useState(36);

  const tracks = useMemo(() => buildMasteryTrackSummaries(), []);
  const catalog = useMemo(() => buildMasteryCatalog(), []);
  const masteredSet = useMemo(() => new Set(masteredTopicIds), [masteredTopicIds]);

  const totalItems = catalog.length;
  const totalMastered = useMemo(
    () => catalog.filter((i) => masteredSet.has(i.id)).length,
    [catalog, masteredSet],
  );
  const overallPct = totalItems > 0 ? Math.round((totalMastered / totalItems) * 100) : 0;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      if (selectedDomain !== 'ALL' && item.track !== selectedDomain) return false;
      if (!q) return true;
      return item.searchText.includes(q) || item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
    });
  }, [catalog, selectedDomain, query]);

  const handleOpenContent = (item: MasteryCatalogItem) => {
    if (!onNavigateContent) return;
    onNavigateContent({
      view: item.contentView as Exclude<TopView, 'dsa-games'>,
      label: item.title,
      summary: item.summary,
      algorithmId: item.contentAlgorithmId,
      patternId: item.contentPatternId,
      subSection: item.contentSubSection,
    });
  };

  const handleSwitchToGame = (item: MasteryCatalogItem) => {
    if (item.linkedGameMode === 'arcade') {
      onSwitchGame({
        mode: 'arcade',
        challengeId: item.linkedChallengeId ?? 'two-sum',
        stage: 'foundation',
      });
    } else if (item.linkedGameMode === 'system-design') {
      onSwitchGame({
        mode: 'system-design',
        scenarioId: item.linkedScenarioId ?? 'flash-1m-ticket-drop',
      });
    } else if (item.linkedGameMode === 'sql') {
      onSwitchGame({
        mode: 'sql',
        sqlId: item.linkedSqlId ?? 'sql-ddl-composite-index',
      });
    } else {
      onSwitchGame({ mode: 'quiz', quizDomain: item.track });
    }
  };

  const switchLabelFor = (mode: MasteryCatalogItem['linkedGameMode']) => {
    if (mode === 'arcade') return 'Arcade';
    if (mode === 'system-design') return 'Crisis Sim';
    if (mode === 'sql') return 'SQL Arena';
    return 'Quiz';
  };

  return (
    <div className="space-y-5">
      {/* Top Overview Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              Full-App Engineering Mastery Hub
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Every DSA pattern, algorithm, System Design concept, real-time case study, database topic, OS concept, networking layer, cloud strategy, OOD pattern, AI quiz, and Desi analogy — linked directly to playable games and free zero-LLM drills.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Topics Mastered
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                {totalMastered}/{totalItems} ({overallPct}%)
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Crisis Sims
              </div>
              <div className="text-lg font-bold text-sky-700 dark:text-sky-400">
                {sdClearedIds.length}/{ALL_SYSTEM_CRISIS_SCENARIOS.length}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                SQL Arena
              </div>
              <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                {sqlClearedIds.length}/6
              </div>
            </div>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full bg-indigo-600 transition-all duration-300 dark:bg-sky-400"
            style={{ width: `${Math.min(100, Math.max(0, overallPct))}%` }}
          />
        </div>
      </section>

      {/* Domain Track Cards (One-Click Switch to Quiz or Interactive Game) */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {tracks.map((track) => {
          const trackItems = catalog.filter((i) => i.track === track.domain);
          const done = trackItems.filter((i) => masteredSet.has(i.id)).length;
          const pct = trackItems.length > 0 ? Math.round((done / trackItems.length) * 100) : 0;
          const selected = selectedDomain === track.domain;

          return (
            <div
              key={track.domain}
              className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                selected
                  ? 'border-indigo-500 bg-indigo-50/60 dark:border-sky-400 dark:bg-sky-950/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDomain(selected ? 'ALL' : track.domain);
                    setShowLimit(36);
                  }}
                  className="w-full text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {track.domain}
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                      {done}/{track.itemCount}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    {track.description}
                  </p>
                </button>
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSwitchGame({ mode: 'quiz', quizDomain: track.domain })}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
                >
                  <BrainCircuit className="h-3 w-3" aria-hidden="true" />
                  Quiz ({track.quizCount})
                </button>
                {track.switchMode !== 'quiz' && (
                  <button
                    type="button"
                    onClick={() =>
                      onSwitchGame({
                        mode: track.switchMode,
                        scenarioId: track.switchScenarioId,
                        sqlId: track.switchSqlId,
                        challengeId: track.switchChallengeId,
                        stage: 'foundation',
                      })
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap"
                  >
                    {track.switchMode === 'arcade' ? (
                      <Gamepad2 className="h-3 w-3" aria-hidden="true" />
                    ) : track.switchMode === 'sql' ? (
                      <Database className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Server className="h-3 w-3" aria-hidden="true" />
                    )}
                    Play
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Search & Full Linked Topic Explorer */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="mastery-search" className="sr-only">
              Search all topics, patterns, concepts, and case studies
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="mastery-search"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowLimit(36);
              }}
              placeholder="Filter 320+ topics (e.g. UPI, sliding window, B+ tree, Raft, SOLID, Kadane)..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {filteredItems.length} topics
            </span>
            {selectedDomain !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedDomain('ALL')}
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Show All Domains
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-2 md:divide-y-0 md:gap-px md:bg-slate-100 dark:divide-slate-800 dark:md:bg-slate-800">
          {filteredItems.slice(0, showLimit).map((item) => {
            const isDone = masteredSet.has(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2.5 bg-white p-3.5 transition-colors hover:bg-slate-50/80 dark:bg-slate-900 dark:hover:bg-slate-800/50"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {isDone && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        )}
                        <h3 className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-0.5 font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                        {item.track} · {item.subtitle} · {item.meta}
                      </p>
                    </div>
                  </div>
                  <p className="line-clamp-2 text-[11.5px] leading-snug text-slate-600 dark:text-slate-300">
                    {item.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onReason(item.id)}
                    className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >Reasoning Lab</button>
                  <button type="button" className="rounded-md border border-indigo-400 px-2.5 py-1 text-xs font-semibold"
                    onClick={() => onCoach(item.id)}>Guided practice</button>
                  <button type="button"
                    onClick={() => handleSwitchToGame(item)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
                  >
                    {switchLabelFor(item.linkedGameMode)}
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchGame({ mode: 'quiz', quizDomain: item.track })}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap"
                  >
                    Quiz
                  </button>
                  {onNavigateContent && (
                    <button
                      type="button"
                      onClick={() => handleOpenContent(item)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-sky-700 hover:border-sky-400 dark:border-slate-700 dark:text-sky-400 whitespace-nowrap"
                    >
                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                      Read
                    </button>
                  )}
                  {onToggleMastered && (
                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id)}
                      className={`ml-auto rounded-md px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap ${
                        isDone
                          ? 'text-emerald-700 hover:underline dark:text-emerald-400'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {isDone ? 'Mastered' : 'Mark done'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length > showLimit && (
          <div className="border-t border-slate-200 p-3 text-center dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowLimit((n) => n + 48)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-200"
            >
              Show More ({filteredItems.length - showLimit} remaining)
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
