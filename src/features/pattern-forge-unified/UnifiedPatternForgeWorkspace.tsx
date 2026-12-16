import { PatternStudy } from '../start/PatternStudy';
import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  GraduationCap,
  ShieldCheck,
  Target,
} from 'lucide-react';
import type { LessonStageId } from '../../../shared/learningContract';
import {
  FIVE_STAGE_LIFECYCLE,
  PATTERN_FORGE_CURRICULUM,
  PATTERN_FORGE_TOPICS,
} from '../../../shared/patternForgeCurriculum';
import { auditCurriculumGovernance } from '../../../shared/learningValidator';
import { useUnifiedLearningStore } from './useUnifiedLearningStore';
import { StageUnderstandView } from './components/StageUnderstandView';
import { TraceVisualizationPlayer } from './components/TraceVisualizationPlayer';
import { StageImplementView } from './components/StageImplementView';
import { StagePracticeView } from './components/StagePracticeView';
import { StageMasterView } from './components/StageMasterView';
import { InlineDesiMentalModelBanner } from '../../components/shared/InlineDesiMentalModelBanner';
import './patternForgeMotion.css';

interface UnifiedPatternForgeWorkspaceProps {
  externalTopicId?: string | null;
  onConsumeExternalTopic?: () => void;
}

const STAGE_ICONS: Record<LessonStageId, React.ComponentType<{ className?: string }>> = {
  understand: BookOpen,
  visualize: Eye,
  implement: Code2,
  practice: Target,
  master: GraduationCap,
};

export const UnifiedPatternForgeWorkspace: React.FC<UnifiedPatternForgeWorkspaceProps> = ({
  externalTopicId,
  onConsumeExternalTopic,
}) => {
  const activeTopicId = useUnifiedLearningStore((s) => s.activeTopicId);
  const activeStage = useUnifiedLearningStore((s) => s.activeStage);
  const activeWorkspaceTab = useUnifiedLearningStore((s) => s.activeWorkspaceTab);
  const setActiveTopicId = useUnifiedLearningStore((s) => s.setActiveTopicId);
  const setActiveStage = useUnifiedLearningStore((s) => s.setActiveStage);
  const setActiveWorkspaceTab = useUnifiedLearningStore((s) => s.setActiveWorkspaceTab);
  const hydrateFromServer = useUnifiedLearningStore((s) => s.hydrateFromServer);
  const evidenceByTopic = useUnifiedLearningStore((s) => s.evidenceByTopic);
  const revisionsByTopic = useUnifiedLearningStore((s) => s.revisionsByTopic);
  const getTopicMastery = useUnifiedLearningStore((s) => s.getTopicMastery);

  const [sidebarFilter, setSidebarFilter] = useState<'all' | 'pilot' | 'inventory'>('all');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  // Consume each external navigation request at most once. A parent callback may
  // legitimately change identity after it clears the request; that must not cause
  // this effect to dispatch another store update.
  const lastConsumedExternalTopicRef = React.useRef<string | null>(null);

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  useEffect(() => {
    if (
      !externalTopicId ||
      !PATTERN_FORGE_TOPICS.some((t) => t.id === externalTopicId) ||
      lastConsumedExternalTopicRef.current === externalTopicId
    ) {
      return;
    }

    // Mark before invoking parent/store callbacks so synchronous renders cannot
    // re-enter the same navigation request.
    lastConsumedExternalTopicRef.current = externalTopicId;
    setActiveTopicId(externalTopicId, 'understand');
    onConsumeExternalTopic?.();
  }, [externalTopicId, onConsumeExternalTopic, setActiveTopicId]);

  const activeTopic = useMemo(
    () => PATTERN_FORGE_TOPICS.find((t) => t.id === activeTopicId) ?? PATTERN_FORGE_TOPICS[0],
    [activeTopicId]
  );

  const activeMastery = useMemo(
    () => getTopicMastery(activeTopic.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeTopic.id, evidenceByTopic]
  );

  const governanceAudit = useMemo(() => auditCurriculumGovernance(PATTERN_FORGE_TOPICS), []);

  const filteredTopics = useMemo(() => {
    if (sidebarFilter === 'pilot') return PATTERN_FORGE_TOPICS.filter((t) => t.isPilotReference);
    if (sidebarFilter === 'inventory') return PATTERN_FORGE_TOPICS.filter((t) => !t.isPilotReference);
    return PATTERN_FORGE_TOPICS;
  }, [sidebarFilter]);

  const revisionList = useMemo(
    () =>
      Object.values(revisionsByTopic).sort(
        (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
      ),
    [revisionsByTopic]
  );

  return (
    <div className="pf-motion-shell mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <div className={`grid grid-cols-1 items-start gap-6 ${
        isSidebarCollapsed
          ? 'lg:grid-cols-[4rem_minmax(0,1fr)]'
          : 'lg:grid-cols-[17rem_minmax(0,1fr)]'
      }`}>
        <aside className="pf-motion-panel min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className={`flex items-center border-b border-slate-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50 dark:border-slate-800 dark:from-sky-950/50 dark:via-slate-900 dark:to-indigo-950/40 ${
            isSidebarCollapsed ? 'justify-center p-2' : 'justify-between gap-2 p-3'
          }`}>
            {!isSidebarCollapsed && (
              <span className="min-w-0 truncate text-sm font-bold text-slate-950 dark:text-white">
                Pattern Forge
              </span>
            )}
            <button
              type="button"
              aria-label={isSidebarCollapsed ? 'Expand left sidebar' : 'Collapse left sidebar'}
              aria-expanded={!isSidebarCollapsed}
              aria-controls="pf-sidebar-content"
              onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {isSidebarCollapsed
                ? <ChevronRight className="h-4 w-4" aria-hidden="true" />
                : <ChevronLeft className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>

          <div id="pf-sidebar-content" hidden={isSidebarCollapsed} className="space-y-4 p-4">
            <div className="space-y-2 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Tutorial Hub · Learning Engine
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Build durable problem-solving skills through a guided, five-stage path.
              </p>
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {governanceAudit.publishedCount} pilots
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  v{PATTERN_FORGE_CURRICULUM.version}
                </span>
              </div>
            </div>
          </div>

            <nav
              aria-label="Pattern Forge workspace"
              className={`grid gap-1 p-2 ${isSidebarCollapsed ? 'grid-cols-3 lg:grid-cols-1' : ''}`}
            >
              <button
                type="button"
                aria-label="Learn"
                aria-current={activeWorkspaceTab === 'learn' ? 'page' : undefined}
                onClick={() => setActiveWorkspaceTab('learn')}
                title="Learn"
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  isSidebarCollapsed ? 'justify-center px-0' : ''
                } ${
                  activeWorkspaceTab === 'learn'
                    ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!isSidebarCollapsed && <span>Learn</span>}
              </button>
              <button
                type="button"
                aria-label={`Revisions, ${revisionList.length}`}
                aria-current={activeWorkspaceTab === 'revisions' ? 'page' : undefined}
                onClick={() => setActiveWorkspaceTab('revisions')}
                title="Revisions"
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  isSidebarCollapsed ? 'justify-center px-0' : 'justify-between'
                } ${
                  activeWorkspaceTab === 'revisions'
                    ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`flex items-center ${isSidebarCollapsed ? '' : 'gap-3'}`}>
                  <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!isSidebarCollapsed && <span>Revisions</span>}
                </span>
                {!isSidebarCollapsed && <span className="tabular-nums">{revisionList.length}</span>}
              </button>
              <button
                type="button"
                aria-label="Quality governance"
                aria-current={activeWorkspaceTab === 'governance' ? 'page' : undefined}
                onClick={() => setActiveWorkspaceTab('governance')}
                title="Governance"
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  isSidebarCollapsed ? 'justify-center px-0' : ''
                } ${
                  activeWorkspaceTab === 'governance'
                    ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!isSidebarCollapsed && <span>Governance</span>}
              </button>
            </nav>

            {!isSidebarCollapsed && activeWorkspaceTab === 'learn' && (
              <section aria-label="Curriculum topics" className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="mb-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Curriculum · {filteredTopics.length} patterns
                </div>
                <div className="grid grid-cols-3 gap-1 border-b border-slate-200 pb-3 text-[10px] dark:border-slate-800 sm:text-[11px]">
                  {([
                    ['all', 'All (28)'],
                    ['pilot', 'Pilot (3)'],
                    ['inventory', 'Queue (25)'],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSidebarFilter(key)}
                      className={`rounded-md py-1.5 font-medium transition-colors whitespace-nowrap ${
                        sidebarFilter === key
                          ? 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="-mx-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTopics.map((topic) => {
                    const isSelected = topic.id === activeTopic.id;
                    const topicMastery = getTopicMastery(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setActiveTopicId(topic.id, 'understand')}
                        className={`pf-topic-row w-full text-left px-4 py-3 transition-colors ${
                          isSelected
                            ? 'bg-sky-50/80 dark:bg-sky-950/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={`text-xs font-semibold truncate ${
                              isSelected
                                ? 'text-sky-900 dark:text-sky-200'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {String(topic.number).padStart(2, '0')}. {topic.shortTitle}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                            {topicMastery.overallScorePct > 0 ? `${topicMastery.overallScorePct}%` : ''}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <span
                            className={
                              topic.verificationStatus === 'Published'
                                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {topic.verificationStatus}
                          </span>
                          <span className="mx-1" aria-hidden="true">·</span>
                          <span>{topicMastery.level}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
        </aside>

        <main className="min-w-0 space-y-6">
      {activeWorkspaceTab === 'learn' && (
          <div className="min-w-0 space-y-6">
            {/* Active Topic Metadata & 5-Stage Lifecycle Bar */}
            <div className="pf-motion-panel pf-topic-header rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Pattern #{activeTopic.number} · {activeTopic.groupTitle} ·{' '}
                    <span
                      className={
                        activeTopic.verificationStatus === 'Published'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-amber-700 dark:text-amber-400 font-medium'
                      }
                    >
                      {activeTopic.verificationStatus}
                    </span>{' '}
                    · v{activeTopic.version.version}
                  </div>
                  <h2 className="mt-1 text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                    {activeTopic.title}
                  </h2>
                </div>

                <div className="text-right font-mono tabular-nums">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Mastery Standing
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {activeMastery.level} · {activeMastery.overallScorePct}%
                  </div>
                </div>
              </div>

              <InlineDesiMentalModelBanner
                domain="dsa"
                subjectLabel={activeTopic.title}
                contextHint={`${activeTopic.title} ${activeTopic.groupTitle} ${activeStage}`}
                variant="compact"
              />

              {/* 5-Stage Horizontal Stepper */}
              <nav aria-label="Five-Stage Learning Lifecycle" className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {FIVE_STAGE_LIFECYCLE.map((stage) => {
                  const Icon = STAGE_ICONS[stage.id];
                  const active = activeStage === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStage(stage.id)}
                      className={`pf-stage-button text-left px-3 py-2.5 rounded-lg border transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-50/80 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {stage.order}. {stage.title}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {stage.subtitle}
                      </div>
                    </button>
                  );
                })}
              </nav>
              <div className="pf-stage-progress" role="progressbar" aria-label="Learning stage progress" aria-valuemin={1} aria-valuemax={FIVE_STAGE_LIFECYCLE.length} aria-valuenow={FIVE_STAGE_LIFECYCLE.findIndex((stage) => stage.id === activeStage) + 1}>
                <div className="pf-stage-progress__track">
                  <div className="pf-stage-progress__fill" style={{ width: `${((FIVE_STAGE_LIFECYCLE.findIndex((stage) => stage.id === activeStage) + 1) / FIVE_STAGE_LIFECYCLE.length) * 100}%` }} />
                </div>
                <span className="pf-stage-progress__label">Stage {FIVE_STAGE_LIFECYCLE.findIndex((stage) => stage.id === activeStage) + 1} of {FIVE_STAGE_LIFECYCLE.length}</span>
              </div>
            </div>

            {/* Active Stage Content */}
            <div key={activeStage} className="pf-stage-content space-y-4">
            <PatternStudy key={activeTopic.id} id={activeTopic.id} stage={activeStage} />
            {activeStage === 'understand' && (
              <StageUnderstandView
                topic={activeTopic}
                onSelectTopic={(id) => setActiveTopicId(id, 'understand')}
                onAdvanceStage={() => setActiveStage('visualize')}
              />
            )}
            {activeStage === 'visualize' && (
              <TraceVisualizationPlayer
                topic={activeTopic}
                onAdvanceStage={() => setActiveStage('implement')}
              />
            )}
            {activeStage === 'implement' && (
              <StageImplementView
                topic={activeTopic}
                onAdvanceStage={() => setActiveStage('practice')}
              />
            )}
            {activeStage === 'practice' && (
              <StagePracticeView
                topic={activeTopic}
                onAdvanceStage={() => setActiveStage('master')}
              />
            )}
            {activeStage === 'master' && <StageMasterView topic={activeTopic} />}
            </div>
          </div>
      )}

      {/* TAB 2: ADAPTIVE REVISION QUEUE */}
      {activeWorkspaceTab === 'revisions' && (
        <section className="pf-motion-panel rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-slate-100">
              Adaptive Spaced-Revision Queue (Day 1 · 3 · 7 · 14 · 30)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Topics enter revision once you pass conceptual checks or verify code implementations. Struggles automatically pull topics forward for reinforcement.
            </p>
          </div>

          {revisionList.length === 0 ? (
            <div className="p-8 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
              No patterns are scheduled for revision yet. Complete Stage 1 Concept Check or verify a solution in Stage 3 to start your adaptive retention ladder.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {revisionList.map((rev) => (
                <div
                  key={rev.id}
                  className="py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {rev.topicTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      Interval: Day {rev.intervalDays} · Status: {rev.status} · Due{' '}
                      {new Date(rev.dueAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {rev.adjustmentReason}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTopicId(rev.topicId, 'master')}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 whitespace-nowrap"
                  >
                    Open Recall Check
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: CONTENT QUALITY GOVERNANCE AUDIT */}
      {activeWorkspaceTab === 'governance' && (
        <section className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Registered Patterns</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {governanceAudit.totalTopics}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Published Reference Pilot</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {governanceAudit.publishedCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Structurally Valid Queue</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {governanceAudit.structurallyValidOnlyCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">DAG &amp; Unique ID Check</div>
              <div className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                {governanceAudit.uniqueIdsValid && governanceAudit.prerequisiteGraphAcyclic
                  ? 'Verified Acyclic & Unique'
                  : 'Integrity Error'}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                Canonical Content Contract Governance Ledger
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Structurally valid inventory records are explicitly separated from Code Verified / Published reference lessons.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Canonical ID &amp; Pattern</th>
                    <th className="px-4 py-3 font-medium">Version</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Checks Passed</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {governanceAudit.topicReports.map((rep) => {
                    const passedCount = rep.checks.filter((c) => c.passed).length;
                    return (
                      <tr key={rep.topicId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {rep.title}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">{rep.topicId}</div>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          v{rep.version}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              rep.verificationStatus === 'Published'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {rep.verificationStatus === 'Published' && (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {rep.verificationStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {passedCount} / {rep.checks.length}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setActiveTopicId(rep.topicId, 'understand')}
                            className="text-sky-700 dark:text-sky-400 font-semibold hover:underline"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
        </main>
      </div>
    </div>
  );
};
