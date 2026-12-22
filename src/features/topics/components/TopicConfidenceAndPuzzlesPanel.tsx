import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Gamepad2,
  Gauge,
  Network,
  ShieldCheck,
  Target,
} from 'lucide-react';
import type { CurriculumTopic } from '../types';
import { getTopicExpertiseGuide } from '../data/topicExpertisePlaybooks';
import {
  getTopicPuzzleLinks,
  type TopicLevelPointer,
} from '../../dsa-games/data/topicPuzzleLinks';
import type { GameLaunchTarget } from '../../dsa-games/data/contentGameLinks';
import type { TopicVisualizerQuizStats } from '../../visualizer/engine/stepQuiz';
import type { MasteryReviewEntry } from '../../../components/shared/MasteryReviewPanel';
import {
  auditTopicContentScore,
  computeLearnerConfidence,
  getIntelligenceTopicRecommendations,
  type TopicRecommendationItem,
} from '../../../core/intelligence-engine/topicConfidenceAudit';
import { useAccountState } from '../../../hooks/useAccountState';
import { usePatternForgeStore } from '../../../store/usePatternForgeStore';
import { setPendingGlobalSearchTarget } from '../../../utils/globalSearchEngine';

interface TopicConfidenceAndPuzzlesPanelProps {
  topic: CurriculumTopic;
  isMastered: boolean;
  onFocusPlaygroundTab: (tab: TopicLevelPointer['targetTab']) => void;
  onSelectTopic?: (topicId: string) => void;
  onLaunchGame?: (target: GameLaunchTarget) => void;
}

const BAND_TONES: Record<string, string> = {
  Unstarted: 'text-slate-600 dark:text-slate-400',
  'Needs Practice': 'text-amber-700 dark:text-amber-400',
  Developing: 'text-sky-700 dark:text-sky-400',
  Confident: 'text-emerald-700 dark:text-emerald-400',
  'Verified Mastery': 'text-emerald-700 dark:text-emerald-400',
};

export function TopicConfidenceAndPuzzlesPanel({
  topic,
  isMastered,
  onFocusPlaygroundTab,
  onSelectTopic,
  onLaunchGame,
}: TopicConfidenceAndPuzzlesPanelProps) {
  const [selectedLevel, setSelectedLevel] = useState<'Beginner' | 'Intermediate' | 'Expert'>('Beginner');
  const [recs, setRecs] = useState<{
    items: TopicRecommendationItem[];
    confidenceLabel: string;
    latencyMs: number;
  } | null>(null);

  const openGame = usePatternForgeStore((s) => s.openGame);
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);
  const openAlgorithm = usePatternForgeStore((s) => s.openAlgorithm);

  const [checkedMap] = useAccountState<Record<string, boolean[]>>(
    'topic-expertise-checks',
    {},
    'patternforge_topic_checkpoints_v1'
  );
  const [quizStatsMap] = useAccountState<Record<string, TopicVisualizerQuizStats>>(
    'topic-visualizer-quiz-v1',
    {},
    'patternforge_topic_viz_quiz_v1'
  );
  const [reviewsMap] = useAccountState<Record<string, MasteryReviewEntry>>(
    'student-mastery-reviews-v1',
    {},
    'patternforge_student_reviews_v1'
  );

  const guide = useMemo(() => getTopicExpertiseGuide(topic), [topic]);
  const puzzleBundle = useMemo(() => getTopicPuzzleLinks(topic), [topic]);
  const audit = useMemo(() => auditTopicContentScore(topic), [topic]);

  const checkpoints = checkedMap[topic.id] ?? [];
  const checkpointsChecked = guide.masteryCheckpoints.filter((_, i) => Boolean(checkpoints[i])).length;
  const reviewEntry = reviewsMap[`topic:${topic.id}`];
  const selfRatingAvg = useMemo(() => {
    if (!reviewEntry) return 0;
    const vals = [
      reviewEntry.readability,
      reviewEntry.visualDfd,
      reviewEntry.implementation,
      reviewEntry.challenges,
      reviewEntry.confidence,
    ].filter((v) => v > 0);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  }, [reviewEntry]);

  const confidence = useMemo(
    () =>
      computeLearnerConfidence({
        isMastered,
        checkpointsChecked,
        checkpointsTotal: guide.masteryCheckpoints.length,
        visualizerQuiz: quizStatsMap[topic.id],
        selfRatingAvg,
      }),
    [isMastered, checkpointsChecked, guide.masteryCheckpoints.length, quizStatsMap, topic.id, selfRatingAvg]
  );

  // Defer Intelligence Engine graph walk slightly so topic switches stay instant
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      try {
        const result = getIntelligenceTopicRecommendations(topic, 6);
        if (active) setRecs(result);
      } catch {
        if (active) setRecs({ items: [], confidenceLabel: 'Unavailable', latencyMs: 0 });
      }
    }, 80);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [topic]);

  const handleLaunch = (target: GameLaunchTarget) => {
    if (onLaunchGame) {
      onLaunchGame(target);
      return;
    }
    openGame(target);
  };

  const handleOpenRecommendation = (item: TopicRecommendationItem) => {
    const { action } = item;
    if (action.type === 'game') {
      handleLaunch(action.target);
      return;
    }
    if (action.type === 'algorithm') {
      openAlgorithm(action.algorithmId, 'mental');
      return;
    }
    if (action.type === 'curriculum-topic' && onSelectTopic) {
      onSelectTopic(action.topicId);
      return;
    }
    if (action.type === 'view') {
      setPendingGlobalSearchTarget({
        view: action.view,
        subSection: action.subSection,
        docId: item.id,
        title: item.title,
      });
      setActiveView(action.view);
    }
  };

  const activePointer =
    puzzleBundle.levelPointers.find((p) => p.level === selectedLevel) ??
    puzzleBundle.levelPointers[0];

  return (
    <section
      aria-label="Topic confidence audit, level pointers, and linked puzzles"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
            Audited Depth, Confidence &amp; Linked Practice
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real on-disk content verification paired with your tracked practice evidence and Intelligence Engine graph links for {topic.title}.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
          Audit {audit.overall}% · {audit.grade} · Confidence {confidence.score}%
        </div>
      </div>

      {/* Row 1: Audited Content Score & Live Learner Confidence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Audited Content Completeness */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Audited Content Score</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Verified from actual explanation, code, animation frames, drills, and game links.
              </p>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0">
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 leading-none">
                {audit.overall}%
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                {audit.grade}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {audit.dimensions.map((dim) => (
              <div key={dim.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {dim.label}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                    {dim.detail} · <strong className="text-slate-800 dark:text-slate-200">{dim.score}%</strong>
                  </span>
                </div>
                <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      dim.score >= 85
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : dim.score >= 60
                          ? 'bg-sky-600 dark:bg-sky-400'
                          : 'bg-amber-500 dark:bg-amber-400'
                    }`}
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Learner Confidence Level */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Gauge className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span>Your Verified Confidence</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Computed from visualizer predictions, playbook checkpoints, self-rating, and mastery.
              </p>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0">
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 leading-none">
                {confidence.score}%
              </div>
              <div className={`text-[11px] font-semibold mt-0.5 ${BAND_TONES[confidence.band]}`}>
                {confidence.band}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="h-2 w-full rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-200"
                style={{ width: `${confidence.score}%` }}
              />
            </div>

            <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
              {confidence.evidenceSummary}
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <Target className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span>Recommended Next Step · Focus: {confidence.weakestSignal}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {confidence.nextAction}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (confidence.nextActionKind === 'puzzle' && puzzleBundle.missions[0]) {
                    handleLaunch(puzzleBundle.missions[0].launchTarget);
                  } else if (confidence.nextActionKind === 'visualizer-quiz') {
                    onFocusPlaygroundTab('visualizer');
                  } else {
                    onFocusPlaygroundTab('logic-builder');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                {confidence.nextActionKind === 'puzzle'
                  ? 'Launch Linked Mission'
                  : confidence.nextActionKind === 'visualizer-quiz'
                    ? 'Open Visualizer Quiz'
                    : 'Practice Now'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Beginner -> Intermediate -> Expert Practice Pointers */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Beginner → Expert Practice Pointers
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Targeted checkpoints for every mastery stage on {topic.shortTitle}.
            </p>
          </div>
          <div
            role="group"
            aria-label="Choose mastery level pointers"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          >
            {puzzleBundle.levelPointers.map((ptr) => {
              const active = ptr.level === selectedLevel;
              return (
                <button
                  key={ptr.level}
                  type="button"
                  onClick={() => setSelectedLevel(ptr.level)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {ptr.level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
              {activePointer.goal}
            </p>
            <ul className="space-y-1.5">
              {activePointer.checklist.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                >
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onFocusPlaygroundTab(activePointer.targetTab)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            {activePointer.actionLabel}
          </button>
        </div>
      </div>

      {/* Row 3: Linked Playable Puzzles & Quiz Blitz */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Linked Playable Puzzles &amp; Concept Games ({puzzleBundle.missions.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verify this concept hands-on inside Games Arcade with Foundation matching, Pattern Pipeline blocks, and judged code.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleLaunch(puzzleBundle.quizTarget)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <BrainCircuit className="w-3.5 h-3.5" aria-hidden="true" />
            Play DSA Quiz Blitz
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {puzzleBundle.missions.map((mission) => (
            <button
              key={mission.challengeId}
              type="button"
              onClick={() => handleLaunch(mission.launchTarget)}
              className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3 hover:border-sky-500 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                  {mission.difficulty} · {mission.pattern}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {mission.title}
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                <Gamepad2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Play Mission
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Row 4: Intelligence Engine Graph Recommendations */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Network className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Intelligence Engine Recommended Connections
            </h3>
          </div>
          {recs && (
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {recs.confidenceLabel} · {recs.latencyMs} ms
            </span>
          )}
        </div>

        {!recs ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 py-2">
            Indexing multi-pass knowledge graph links…
          </div>
        ) : recs.items.length === 0 ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 py-2">
            No extra graph recommendations found for this topic yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recs.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenRecommendation(item)}
                className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 hover:border-sky-500 transition-colors space-y-1 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span className="truncate">{item.relationLabel}</span>
                  <span className="tabular-nums shrink-0">{item.agreementScore}%</span>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {item.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {item.subtitle}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
