import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Blocks,
  Bookmark,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Database,
  FlaskConical,
  Gauge,
  Grid3X3,
  HelpCircle,
  Layers,
  Link2,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Shuffle,
  Sparkles,
  Target,
  UploadCloud,
} from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';
import { analyzeProblemStatement } from '../../core/engine/UniversalLogicEngine';
import {
  ALL_UNIVERSAL_STRATEGIES,
  STRATEGY_META_MAP,
  matchAlgorithmsAndTopics,
} from '../../core/engine/catalogStrategyBridge';
import { useAsyncCatalog } from '../../hooks/useAsyncCatalog';
import {
  buildStaticSystemProblemCatalog,
  mergeDbInterviewProblems,
  type SystemProblemSource,
  type SystemSolverProblem,
} from './systemProblemsAdapter';
import { InlineDesiMentalModelBanner } from '../../components/shared/InlineDesiMentalModelBanner';
import type {
  CognitiveDomain,
  SocraticPhase,
  SupportedCodeLanguage,
  WorkspaceKind,
} from '../../core/knowledge-base/types';
import type {
  ArrayTracePresetId,
  InvariantPresetId,
} from '../../core/step-generators/workspaceGenerators';
import type { AdaptiveTelemetryState } from '../../core/knowledge-base/types';
import {
  completeMicroDrillFromState,
  getInitialTelemetryState,
  trackProblemCompleteFromState,
  trackProblemDropFromState,
} from '../../core/telemetry/adaptiveTelemetry';
import { useAccountState } from '../../hooks/useAccountState';
import { useContentBootstrapStore } from '../../store/useContentBootstrapStore';
import type { AlgorithmDetailTab } from '../../store/usePatternForgeStore';
import { ArrayPointerVisualizer } from '../workspaces/ArrayPointerVisualizer';
import { InvariantTrackerTable } from '../workspaces/InvariantTrackerTable';
import { LogicPieceBuilder } from '../workspaces/LogicPieceBuilder';
import { TruthEliminationGrid } from '../workspaces/TruthEliminationGrid';
import { AdaptiveCoachPanel } from './AdaptiveCoachPanel';
import { GuidedLogicBuilderPanel } from './GuidedLogicBuilderPanel';
import { OptimizationCheckerPanel } from './OptimizationCheckerPanel';
import {
  PulledProblemActionStrip,
  SavedAndSharedLibraryPanel,
  type SolverLibraryItem,
} from './PulledProblemLibraryPanel';

interface UniversalSolverStudioProps {
  onOpenCurriculumTopic?: (topicId: string) => void;
  onOpenLabProblem?: (problemId: string) => void;
  onOpenAlgorithm?: (algoId: string, tab?: AlgorithmDetailTab) => void;
  externalProblem?: {
    id: string;
    title: string;
    statement: string;
    sourcePlatform?: 'LeetCode' | 'GeeksforGeeks' | 'Custom';
    sourceUrl?: string;
    difficulty?: 'Easy' | 'Medium' | 'Hard';
    examples?: string[];
    constraints?: string[];
    topics?: string[];
  } | null;
  onConsumeExternalProblem?: () => void;
}

const DOMAIN_LABELS: Record<CognitiveDomain, string> = {
  DSA_ALGORITHMIC: 'DSA & Algorithmic',
  MATHEMATICAL_LOGIC: 'Mathematical Logic',
  DEDUCTIVE_CONSTRAINT: 'Deductive Constraint',
  GAME_THEORY_INVARIANT: 'Game Theory & Invariants',
  SYSTEM_STATE_LOGIC: 'System & State Logic',
};

type MobilePane = 'problem' | 'guided' | 'optimizer' | 'visualizer' | 'saved';

export const UniversalSolverStudio: React.FC<UniversalSolverStudioProps> = ({
  onOpenCurriculumTopic,
  onOpenLabProblem,
  onOpenAlgorithm,
  externalProblem,
  onConsumeExternalProblem,
}) => {
  const {
    data: {
      pureLogicModules: PURE_LOGIC_MODULES,
      sampleProblems: SAMPLE_PROBLEMS,
    },
  } = useAsyncCatalog('solver-strategies');
  const staticCatalog = useMemo(() => buildStaticSystemProblemCatalog(), []);
  const [systemCatalog, setSystemCatalog] = useState<SystemSolverProblem[]>(staticCatalog);
  const [catalogOpen, setCatalogOpen] = useState<boolean>(false);
  const [catalogSource, setCatalogSource] = useState<'All' | SystemProblemSource>('All');
  const [catalogDifficulty, setCatalogDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [catalogTopic, setCatalogTopic] = useState<string>('All');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [activeSystemProblem, setActiveSystemProblem] = useState<SystemSolverProblem | null>(
    staticCatalog[0] ?? null,
  );

  // LeetCode / GeeksforGeeks URL Importer state
  const [urlInput, setUrlInput] = useState<string>('');
  const [urlLoading, setUrlLoading] = useState<boolean>(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [importedUrlMeta, setImportedUrlMeta] = useState<{
    sourcePlatform: 'LeetCode' | 'GeeksforGeeks';
    sourceUrl: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    examples: string[];
    constraints: string[];
    topics: string[];
  } | null>(null);

  // Flag-controlled DB Content Sync state
  const pullFlagEnabled = useContentBootstrapStore((s) => s.pullFlagEnabled);
  const bootstrapStatus = useContentBootstrapStore((s) => s.status);
  const bootstrapStorageMode = useContentBootstrapStore((s) => s.storageMode);
  const bootstrapTotalItems = useContentBootstrapStore((s) => s.totalItems);
  const bootstrapCollections = useContentBootstrapStore((s) => s.collections);
  const isPushingContent = useContentBootstrapStore((s) => s.isPushing);
  const setPullFlagEnabled = useContentBootstrapStore((s) => s.setPullFlagEnabled);
  const pullFromDb = useContentBootstrapStore((s) => s.pullFromDb);
  const pushToDb = useContentBootstrapStore((s) => s.pushToDb);

  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_PROBLEMS[0].id);
  const [problemInput, setProblemInput] = useState<string>(SAMPLE_PROBLEMS[0].statement);
  const [problemTitle, setProblemTitle] = useState<string>(SAMPLE_PROBLEMS[0].title);
  const [activeWorkspaceOverride, setActiveWorkspaceOverride] = useState<WorkspaceKind | null>(
    null,
  );
  const [rightTab, setRightTab] = useState<
    'guided' | 'optimizer' | 'workspace' | 'code' | 'coach' | 'logic-modules' | 'saved-shared'
  >('guided');
  const [libraryRefreshSignal, setLibraryRefreshSignal] = useState<number>(0);
  const [mobilePane, setMobilePane] = useState<MobilePane>('problem');
  const [codeLang, setCodeLang] = useState<SupportedCodeLanguage>('python');
  const [selectedTierIdx, setSelectedTierIdx] = useState<number>(2); // Optimal by default
  const [completedPhases, setCompletedPhases] = useState<SocraticPhase[]>([]);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [revealedPhases, setRevealedPhases] = useState<SocraticPhase[]>(['DECONSTRUCT']);
  const [telemetry, setTelemetry] = useAccountState<AdaptiveTelemetryState>(
    'solver-adaptive-telemetry',
    getInitialTelemetryState(),
    'patternforge_universal_adaptive_telemetry_v1',
  );
  const [toast, setToast] = useState<{ kind: 'success' | 'warn'; text: string } | null>(null);

  // Merge live MongoDB interview problems when connected (non-blocking)
  useEffect(() => {
    let active = true;
    void apiFetch('/api/interview-problems?limit=100')
      .then(async (res) => {
        if (!res.ok || !active) return;
        const data = await res.json();
        if (Array.isArray(data?.problems) && data.problems.length > 0 && active) {
          setSystemCatalog(mergeDbInterviewProblems(staticCatalog, data.problems));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [staticCatalog]);

  useEffect(() => {
    if (externalProblem) {
      setSelectedSampleId(externalProblem.id);
      setProblemTitle(externalProblem.title);
      setProblemInput(externalProblem.statement);
      setActiveSystemProblem(null);
      if (externalProblem.sourcePlatform === 'LeetCode' || externalProblem.sourcePlatform === 'GeeksforGeeks') {
        setImportedUrlMeta({
          sourcePlatform: externalProblem.sourcePlatform,
          sourceUrl: externalProblem.sourceUrl ?? '',
          difficulty: externalProblem.difficulty ?? 'Medium',
          examples: externalProblem.examples ?? [],
          constraints: externalProblem.constraints ?? [],
          topics: externalProblem.topics ?? [],
        });
      } else {
        setImportedUrlMeta(null);
      }
      setActiveWorkspaceOverride(null);
      setCompletedPhases([]);
      setRevealedPhases(['DECONSTRUCT']);
      setHintsUsed(0);
      setRightTab('guided');
      setToast({
        kind: 'success',
        text: `Loaded "${externalProblem.title}" into Universal Logic Solver.`,
      });
      onConsumeExternalProblem?.();
    }
  }, [externalProblem, onConsumeExternalProblem]);

  const analysis = useMemo(
    () => analyzeProblemStatement(`${problemTitle}\n${problemInput}`),
    [problemTitle, problemInput]
  );

  const catalogMatches = useMemo(
    () =>
      matchAlgorithmsAndTopics(
        `${problemTitle} ${problemInput}`,
        importedUrlMeta?.topics ?? []
      ),
    [problemTitle, problemInput, importedUrlMeta]
  );

  const handleImportProblemUrl = async (overrideUrl?: string) => {
    const targetUrl = (overrideUrl ?? urlInput).trim();
    if (!targetUrl) {
      setUrlError('Paste a LeetCode or GeeksforGeeks problem URL first.');
      return;
    }
    setUrlLoading(true);
    setUrlError(null);
    try {
      const res = await apiFetch('/api/solver/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });
      const data = (await res.json()) as {
        error?: string;
        cached?: boolean;
        problem?: {
          sourcePlatform: 'LeetCode' | 'GeeksforGeeks';
          sourceUrl: string;
          slug: string;
          title: string;
          difficulty: 'Easy' | 'Medium' | 'Hard';
          statement: string;
          examples: string[];
          constraints: string[];
          topics: string[];
        };
      };
      if (!res.ok || !data.problem) {
        throw new Error(data.error || `Could not fetch URL (HTTP ${res.status})`);
      }

      const fetched = data.problem;
      const constraintsText =
        fetched.constraints.length > 0
          ? `\n\nConstraints:\n${fetched.constraints.join('\n')}`
          : '';
      const topicsText =
        fetched.topics.length > 0 ? `\n\nTopics: ${fetched.topics.join(', ')}` : '';

      setSelectedSampleId(`url-${fetched.slug}`);
      setActiveSystemProblem(null);
      setProblemTitle(fetched.title);
      setProblemInput(`${fetched.statement}${constraintsText}${topicsText}`);
      setImportedUrlMeta({
        sourcePlatform: fetched.sourcePlatform,
        sourceUrl: fetched.sourceUrl,
        difficulty: fetched.difficulty,
        examples: fetched.examples,
        constraints: fetched.constraints,
        topics: fetched.topics,
      });
      setActiveWorkspaceOverride(null);
      setCompletedPhases([]);
      setRevealedPhases(['DECONSTRUCT']);
      setHintsUsed(0);
      setRightTab('guided');
      setToast({
        kind: 'success',
        text: `Imported "${fetched.title}" from ${fetched.sourcePlatform} (${fetched.difficulty}). Step-by-step Guided Logic Coach is ready!`,
      });
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Failed to fetch problem URL.');
    } finally {
      setUrlLoading(false);
    }
  };

  const handleLoadLibraryItem = (item: SolverLibraryItem) => {
    setSelectedSampleId(`lib-${item.publicId}`);
    setActiveSystemProblem(null);
    setProblemTitle(item.title);
    setProblemInput(item.statement);
    if (item.sourcePlatform === 'LeetCode' || item.sourcePlatform === 'GeeksforGeeks') {
      setImportedUrlMeta({
        sourcePlatform: item.sourcePlatform,
        sourceUrl: item.sourceUrl,
        difficulty: item.difficulty,
        examples: item.examples,
        constraints: item.constraints,
        topics: item.topics,
      });
    } else {
      setImportedUrlMeta(null);
    }
    setActiveWorkspaceOverride(null);
    setCompletedPhases([]);
    setRevealedPhases(['DECONSTRUCT']);
    setHintsUsed(0);
    setRightTab('guided');
    setMobilePane('problem');
    setToast({
      kind: 'success',
      text: `Loaded "${item.title}" (${item.visibility === 'shared' ? 'Shared on Platform' : 'Saved for Future'}) into Solver Studio.`,
    });
  };

  const activeWorkspace: WorkspaceKind =
    activeWorkspaceOverride ?? analysis.recommendedWorkspace;

  const topStrategy = analysis.topStrategy;

  // Map detected strategy to best default visualizer preset
  const arrayPreset: ArrayTracePresetId = useMemo(() => {
    const id = topStrategy?.strategy.id ?? '';
    if (
      id.includes('ngram') ||
      id.includes('fuzzy') ||
      id.includes('symspell') ||
      id.includes('minhash') ||
      id.includes('bk-tree')
    ) {
      return 'ngram-fuzzy';
    }
    if (id.includes('two-pointers')) return 'two-pointers';
    if (id.includes('binary-search')) return 'binary-search';
    return 'sliding-window';
  }, [topStrategy]);

  const invariantPreset: InvariantPresetId = useMemo(() => {
    const norm = analysis.deconstruction.normalizedText;
    if (norm.includes('nim') || norm.includes('pile') || norm.includes('stone')) return 'nim-xor';
    if (norm.includes('chameleon') || norm.includes('modulo 3')) return 'chameleon-mod3';
    return 'chessboard-parity';
  }, [analysis.deconstruction.normalizedText]);

  const catalogTopics = useMemo(() => {
    const set = new Set<string>();
    for (const p of systemCatalog) set.add(p.topic);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [systemCatalog]);

  const filteredSystemProblems = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return systemCatalog.filter((item) => {
      if (catalogSource !== 'All' && item.source !== catalogSource) return false;
      if (catalogDifficulty !== 'All' && item.difficulty !== catalogDifficulty) return false;
      if (catalogTopic !== 'All' && item.topic !== catalogTopic) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.statement.toLowerCase().includes(q) ||
        item.companies.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [systemCatalog, catalogSource, catalogDifficulty, catalogTopic, catalogSearch]);

  const handleLoadSystemProblem = (item: SystemSolverProblem) => {
    setSelectedSampleId(item.id);
    setActiveSystemProblem(item);
    setImportedUrlMeta(null);
    setProblemTitle(item.title);
    setProblemInput(item.statement);
    setActiveWorkspaceOverride(null);
    setCompletedPhases([]);
    setRevealedPhases(['DECONSTRUCT']);
    setHintsUsed(0);
    setToast({
      kind: 'success',
      text: `Loaded "${item.title}" (${item.source} · ${item.difficulty}) into Solver Studio.`,
    });
  };

  const handleLoadRandomUnsolved = () => {
    const pool = filteredSystemProblems.length > 0 ? filteredSystemProblems : systemCatalog;
    const unsolved = pool.filter((p) => !telemetry.completedProblemIds.includes(p.id));
    const candidates = unsolved.length > 0 ? unsolved : pool;
    if (candidates.length === 0) return;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    handleLoadSystemProblem(picked);
  };

  const handleLoadSample = (sampleId: string) => {
    const found = systemCatalog.find((s) => s.id === sampleId);
    if (found) {
      handleLoadSystemProblem(found);
      return;
    }
    const sample = SAMPLE_PROBLEMS.find((s) => s.id === sampleId);
    if (!sample) return;
    setSelectedSampleId(sample.id);
    setActiveSystemProblem(null);
    setProblemTitle(sample.title);
    setProblemInput(sample.statement);
    setActiveWorkspaceOverride(null);
    setCompletedPhases([]);
    setRevealedPhases(['DECONSTRUCT']);
    setHintsUsed(0);
    setToast(null);
  };

  const handleTogglePhaseComplete = (phase: SocraticPhase) => {
    setCompletedPhases((prev) =>
      prev.includes(phase) ? prev.filter((p) => p !== phase) : [...prev, phase],
    );
  };

  const handleRevealHint = (phase: SocraticPhase) => {
    if (!revealedPhases.includes(phase)) {
      setRevealedPhases((prev) => [...prev, phase]);
      setHintsUsed((h) => h + 1);
    }
  };

  const handleLogDrop = (phase: SocraticPhase) => {
    const res = trackProblemDropFromState(
      telemetry,
      selectedSampleId || `custom-${problemTitle.slice(0, 16)}`,
      problemTitle || 'Custom Problem',
      analysis.deconstruction.primaryDomain,
      phase,
    );
    setTelemetry(res.state);
    setToast({
      kind: 'warn',
      text: `Drop diagnosed at ${phase}. Queued "${res.createdDrill.title}" in Adaptive Coach.`,
    });
    setRightTab('coach');
  };

  const handleCompleteProblem = () => {
    const independent = hintsUsed === 0;
    const res = trackProblemCompleteFromState(
      telemetry,
      selectedSampleId || `custom-${problemTitle.slice(0, 16)}`,
      problemTitle || 'Custom Problem',
      analysis.deconstruction.primaryDomain,
      hintsUsed,
      independent,
    );
    setTelemetry(res.state);
    setToast({
      kind: 'success',
      text: `Mastery ${res.reviewItem.masteryScore}% recorded! Next SM-2 review scheduled in ${res.reviewItem.intervalDays} day(s). Tier: ${res.state.unlockedTier}.`,
    });
  };

  const handleCompleteDrill = (drillId: string) => {
    const next = completeMicroDrillFromState(telemetry, drillId);
    setTelemetry(next);
    setToast({
      kind: 'success',
      text: 'Micro-drill completed! Cognitive gap marked repaired.',
    });
  };

  const pendingDrillCount = telemetry.microDrills.filter((d) => !d.completed).length;

  return (
    <div className="max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 space-y-5">
      {/* Studio Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            <Brain className="w-4 h-4" />
            <span>Universal Logic & DSA Mastery Engine</span>
            <span className="text-slate-400">·</span>
            <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
              {ALL_UNIVERSAL_STRATEGIES.length} Indexed Strategies (All 94 Algos · 22 Topics · Logic)
            </span>
            <span className="text-slate-400">·</span>
            <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
              Retrieval {analysis.totalElapsedMs}ms
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Universal Problem Solver Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            Paste any LeetCode or GeeksforGeeks URL or problem prompt. The engine indexes all 108 algorithms, 22 curriculum topics, and 16 power combinations to guide you step by step with OK/Understand checkpoints toward an optimized solution.
          </p>
        </div>

        {/* Telemetry Quick Strip */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <span>Unlocked Tier:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {telemetry.unlockedTier}
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span>SM-2 Queue:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {telemetry.sm2Queue.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRightTab('coach')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              pendingDrillCount > 0
                ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>
              Adaptive Coach{pendingDrillCount > 0 ? ` (${pendingDrillCount} drill)` : ''}
            </span>
          </button>
        </div>
      </div>

      <InlineDesiMentalModelBanner
        domain="dsa"
        subjectLabel={problemTitle || 'Universal Problem Solver'}
        contextHint={`${problemTitle} ${problemInput.slice(0, 180)} ${activeSystemProblem?.topic ?? ''} ${activeSystemProblem?.hintSummary ?? ''}`}
        variant="compact"
      />

      {/* Feedback Toast */}
      {toast && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3 ${
            toast.kind === 'success'
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
              : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Unified System Problem Library Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCatalogOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>System Problem Library ({systemCatalog.length})</span>
              {catalogOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleLoadRandomUnsolved}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              Random Unsolved
            </button>

            <button
              type="button"
              onClick={() => {
                setRightTab('saved-shared');
                setMobilePane('saved');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                rightTab === 'saved-shared'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-indigo-500'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              Saved &amp; Shared
            </button>

            <span className="hidden sm:inline text-xs text-slate-400" aria-hidden="true">
              |
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              {SAMPLE_PROBLEMS.slice(0, 5).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample.id)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    selectedSampleId === sample.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {sample.title.split(' ').slice(0, 3).join(' ')}
                </button>
              ))}
            </div>
          </div>

          {activeSystemProblem && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span className="text-slate-800 dark:text-slate-200 font-semibold">
                {activeSystemProblem.source}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeSystemProblem.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSystemProblem.topic}</span>
              {activeSystemProblem.algorithmId && onOpenAlgorithm && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenAlgorithm(activeSystemProblem.algorithmId!, 'mental')}
                    className="inline-flex items-center gap-1 font-sans font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    Open in 94-Algo Studio
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </>
              )}
              {activeSystemProblem.curriculumTopicId && onOpenCurriculumTopic && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenCurriculumTopic(activeSystemProblem.curriculumTopicId!)}
                    className="inline-flex items-center gap-1 font-sans font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Open Topic Guide
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </>
              )}
              {activeSystemProblem.labProblemId && onOpenLabProblem && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenLabProblem(activeSystemProblem.labProblemId!)}
                    className="inline-flex items-center gap-1 font-sans font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Open 5-Stage Lab
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Internal / Admin DB Sync Controls (collapsed by default; open via ?admin=1) */}
        <details
          open={typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === '1'}
          className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs"
        >
          <summary className="cursor-pointer select-none inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">
            <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Admin &amp; Content Sync Controls</span>
          </summary>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 p-2.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
              <span className="font-sans font-semibold text-slate-800 dark:text-slate-200">
                Startup DB Pull Flag:
              </span>
              <button
                type="button"
                onClick={() => void setPullFlagEnabled(!pullFlagEnabled)}
                className={`px-2 py-0.5 rounded font-semibold border transition-colors ${
                  pullFlagEnabled
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {pullFlagEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
              <span>·</span>
              <span>
                Source: {bootstrapStorageMode} ({bootstrapStatus})
              </span>
              {bootstrapTotalItems > 0 && (
                <>
                  <span>·</span>
                  <span>
                    {bootstrapCollections.length} collections ({bootstrapTotalItems} synced docs)
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void pushToDb(true)}
                disabled={isPushingContent}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 disabled:opacity-50"
              >
                <UploadCloud className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{isPushingContent ? 'Pushing...' : 'Push All Content to DB'}</span>
              </button>
              <button
                type="button"
                onClick={() => void pullFromDb(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500"
              >
                <RefreshCw className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Pull Now</span>
              </button>
            </div>
          </div>
        </details>

        {/* Expandable Full System Problem Catalog Browser */}
        {catalogOpen && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
              <div className="relative lg:col-span-4">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search by title, company, pattern, or keyword..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                aria-label="Filter problems by source bank"
                value={catalogSource}
                onChange={(e) => setCatalogSource(e.target.value as 'All' | SystemProblemSource)}
                className="lg:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Banks ({systemCatalog.length})</option>
                {(
                  [
                    '94-Algo Studio',
                    '22 Topic Tracks',
                    'Curated Bank',
                    '5-Stage Labs',
                    'Big Tech Vault',
                    'Product Co. Bank',
                    '45 High-ROI',
                    'Matrix Bank',
                    'Logic Presets',
                    'DB Interview Catalog',
                  ] as const
                ).map((src) => {
                  const count = systemCatalog.filter((p) => p.source === src).length;
                  if (count === 0) return null;
                  return (
                    <option key={src} value={src}>
                      {src} ({count})
                    </option>
                  );
                })}
              </select>

              <select
                aria-label="Filter problems by topic"
                value={catalogTopic}
                onChange={(e) => setCatalogTopic(e.target.value)}
                className="lg:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Topics ({catalogTopics.length})</option>
                {catalogTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter problems by difficulty"
                value={catalogDifficulty}
                onChange={(e) =>
                  setCatalogDifficulty(e.target.value as 'All' | 'Easy' | 'Medium' | 'Hard')
                }
                className="lg:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="All">Any Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span>
                Showing {Math.min(filteredSystemProblems.length, 60)} of{' '}
                {filteredSystemProblems.length} matching system problems
              </span>
              <span>
                {telemetry.completedProblemIds.length} solved in Universal Studio
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
              {filteredSystemProblems.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No problems match these filters. Try clearing the search or switching bank.
                </div>
              ) : (
                filteredSystemProblems.slice(0, 60).map((item) => {
                  const isSelected = selectedSampleId === item.id;
                  const isSolved = telemetry.completedProblemIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        handleLoadSystemProblem(item);
                        setCatalogOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                        isSelected
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/40'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {isSolved && (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{item.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.source} · {item.topic}
                          {item.companies.length > 0
                            ? ` · ${item.companies.slice(0, 3).join(', ')}`
                            : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                        <span
                          className={
                            item.difficulty === 'Easy'
                              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                              : item.difficulty === 'Hard'
                                ? 'text-rose-700 dark:text-rose-400 font-semibold'
                                : 'text-amber-700 dark:text-amber-400 font-semibold'
                          }
                        >
                          {item.difficulty}
                        </span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-sans font-semibold">
                          Load
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>

      {/* Main Split Workspace (Desktop 12-Col Split, Mobile Tabbed) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: Problem Input, Deconstructor, Ranked Confidence, 4-Phase Socratic Blueprint */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobilePane === 'problem' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* LeetCode & GeeksforGeeks URL Importer */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Link2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Pull Problem from LeetCode or GeeksforGeeks URL</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Live Parser + Guided Coach
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleImportProblemUrl();
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://leetcode.com/problems/two-sum/ or https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1"
                aria-label="LeetCode or GeeksforGeeks problem URL"
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="submit"
                disabled={urlLoading}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
              >
                {urlLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Pulling...</span>
                  </>
                ) : (
                  <span>Pull &amp; Coach</span>
                )}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Quick try:</span>
              <button
                type="button"
                onClick={() => {
                  const sample = 'https://leetcode.com/problems/lru-cache/';
                  setUrlInput(sample);
                  void handleImportProblemUrl(sample);
                }}
                className="text-sky-700 dark:text-sky-400 hover:underline font-medium"
              >
                LeetCode LRU Cache
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => {
                  const sample = 'https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1';
                  setUrlInput(sample);
                  void handleImportProblemUrl(sample);
                }}
                className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
              >
                GFG Kadane&apos;s Algorithm
              </button>
            </div>

            {urlError && (
              <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-800 dark:text-rose-200">
                {urlError}
              </div>
            )}
          </div>

          {/* Problem Statement Input */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="universal-problem-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Problem Statement (Any Domain · Typo-Tolerant)
              </label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {analysis.deconstruction.paddedTrigrams.length} trigrams
              </span>
            </div>
            <input
              type="text"
              value={problemTitle}
              onChange={(e) => {
                setProblemTitle(e.target.value);
                setSelectedSampleId('custom');
              }}
              placeholder="Problem title..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <textarea
              id="universal-problem-input"
              rows={4}
              value={problemInput}
              onChange={(e) => {
                setProblemInput(e.target.value);
                setSelectedSampleId('custom');
                setActiveWorkspaceOverride(null);
              }}
              placeholder="Paste any LeetCode/GFG prompt, math puzzle, zebra riddle, game theory problem, or systems brief..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {/* Stage 1 Deconstruction Summary */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-slate-500 dark:text-slate-400">Detected Domain:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {DOMAIN_LABELS[analysis.deconstruction.primaryDomain]}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  Ceiling:{' '}
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {analysis.deconstruction.hardestCeiling}
                  </span>
                </div>
              </div>

              {analysis.deconstruction.constraints.length > 0 && (
                <div className="space-y-1">
                  {analysis.deconstruction.constraints.map((c) => (
                    <div
                      key={c.raw}
                      className="rounded-md bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 px-2.5 py-1.5 text-[11px] text-slate-700 dark:text-slate-300"
                    >
                      <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                        {c.label} → {c.ceiling}
                      </span>{' '}
                      <span className="text-slate-500 dark:text-slate-400">· {c.reason}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Save Pulled Problem for Future or Share on Platform */}
            <PulledProblemActionStrip
              title={problemTitle}
              statement={problemInput}
              sourcePlatform={importedUrlMeta?.sourcePlatform ?? 'Custom'}
              sourceUrl={importedUrlMeta?.sourceUrl ?? urlInput.trim()}
              difficulty={importedUrlMeta?.difficulty ?? activeSystemProblem?.difficulty ?? 'Medium'}
              examples={importedUrlMeta?.examples ?? []}
              constraints={importedUrlMeta?.constraints ?? []}
              topics={
                importedUrlMeta?.topics?.length
                  ? importedUrlMeta.topics
                  : activeSystemProblem?.topic
                    ? [activeSystemProblem.topic]
                    : []
              }
              recommendedPattern={topStrategy?.strategy.name ?? ''}
              complexitySummary={
                topStrategy
                  ? `${topStrategy.strategy.optimalTime} · ${topStrategy.strategy.optimalSpace}`
                  : analysis.deconstruction.hardestCeiling
              }
              onNotify={(kind, text) => setToast({ kind, text })}
              onLibraryChanged={() => setLibraryRefreshSignal((v) => v + 1)}
            />
          </div>

          {/* Stage 2 + 3 Ranked Recommendations & Confidence Meters */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Gauge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Calibrated Strategy Reranker (Top 3)</span>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {analysis.retrieval.evaluatedCount} eval · {analysis.retrieval.prunedCount} pruned ·{' '}
                {analysis.retrieval.elapsedMs}ms
              </span>
            </div>

            <div className="space-y-2.5">
              {analysis.recommendations.slice(0, 3).map((rec, idx) => {
                const pct = Math.round(rec.confidence * 100);
                const isTop = idx === 0;
                return (
                  <div
                    key={rec.strategy.id}
                    className={`rounded-lg border p-3 space-y-2 ${
                      isTop
                        ? 'border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span className="font-mono text-indigo-600 dark:text-indigo-400">
                            #{idx + 1}
                          </span>
                          <span>{rec.strategy.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                          {rec.strategy.category} · {rec.strategy.optimalTime} ·{' '}
                          {rec.strategy.optimalSpace}
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-bold text-indigo-700 dark:text-indigo-300">
                        {pct}%
                      </span>
                    </div>

                    {/* Confidence Meter Bar */}
                    <div
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${rec.strategy.name} confidence ${pct}%`}
                      className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct >= 75
                            ? 'bg-emerald-500'
                            : pct >= 50
                              ? 'bg-indigo-500'
                              : 'bg-amber-500'
                        } ${
                          pct >= 95
                            ? 'w-full'
                            : pct >= 85
                              ? 'w-11/12'
                              : pct >= 75
                                ? 'w-9/12'
                                : pct >= 65
                                  ? 'w-8/12'
                                  : pct >= 55
                                    ? 'w-7/12'
                                    : pct >= 45
                                      ? 'w-6/12'
                                      : pct >= 35
                                        ? 'w-4/12'
                                        : pct >= 20
                                          ? 'w-3/12'
                                          : 'w-1/12'
                        }`}
                      />
                    </div>

                    {isTop && (
                      <>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {rec.strategy.mentalModel}
                        </p>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-0.5">
                          <span>Domain {Math.round(rec.breakdown.domainAlignment * 100)}%</span>
                          <span>·</span>
                          <span>Clues {Math.round(rec.breakdown.exactClueScore * 100)}%</span>
                          <span>·</span>
                          <span>N-Gram {Math.round(rec.breakdown.ngramOverlap * 100)}%</span>
                          {rec.breakdown.penaltyDeduction > 0 && (
                            <>
                              <span>·</span>
                              <span className="text-rose-600 dark:text-rose-400">
                                Penalty -{Math.round(rec.breakdown.penaltyDeduction * 100)}%
                              </span>
                            </>
                          )}
                        </div>

                        {/* Reasoning Trace */}
                        <ul className="space-y-1 pt-1 border-t border-indigo-200/60 dark:border-indigo-900/60 text-[11px] text-slate-600 dark:text-slate-300">
                          {rec.reasoningTrace.map((line, rIdx) => (
                            <li key={rIdx}>• {line}</li>
                          ))}
                        </ul>

                        {/* Quick Jump into 94-Algo Studio or Curriculum Topic */}
                        {(() => {
                          const meta = STRATEGY_META_MAP[rec.strategy.id];
                          const linkedAlgoId = meta?.algorithmId;
                          const linkedTopicId = rec.strategy.curriculumTopicId ?? meta?.curriculumTopicId;
                          if (!linkedAlgoId && !linkedTopicId) return null;
                          return (
                            <div className="flex flex-wrap items-center gap-2 pt-1.5">
                              {linkedAlgoId && onOpenAlgorithm && (
                                <button
                                  type="button"
                                  onClick={() => onOpenAlgorithm(linkedAlgoId, 'mental')}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                                >
                                  <span>Open Algorithm Visualizer</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              )}
                              {linkedTopicId && onOpenCurriculumTopic && (
                                <button
                                  type="button"
                                  onClick={() => onOpenCurriculumTopic(linkedTopicId)}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 hover:underline"
                                >
                                  <span>Open Curriculum Track</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {/* Pitfall Warnings */}
                        {rec.pitfallWarnings.length > 0 && (
                          <div className="rounded-md border border-amber-200 dark:border-amber-900/80 bg-amber-50/70 dark:bg-amber-950/30 p-2 text-[11px] text-amber-900 dark:text-amber-200 space-y-0.5">
                            <div className="font-semibold flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>Pitfall Guardrails</span>
                            </div>
                            {rec.pitfallWarnings.slice(0, 2).map((p, pIdx) => (
                              <div key={pIdx}>• {p}</div>
                            ))}
                          </div>
                        )}

                        {rec.strategy.curriculumTopicId && onOpenCurriculumTopic && (
                          <button
                            type="button"
                            onClick={() => onOpenCurriculumTopic(rec.strategy.curriculumTopicId!)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
                          >
                            <span>Deep-Dive in Curriculum Workbench</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4-Phase Socratic Blueprint with Drop & Completion Intelligence */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>4-Phase Socratic Problem-Solving Blueprint</span>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {completedPhases.length}/4 done · {hintsUsed} hint(s)
              </span>
            </div>

            <div className="space-y-2.5">
              {analysis.blueprint.map((step) => {
                const isDone = completedPhases.includes(step.phase);
                const isRevealed = revealedPhases.includes(step.phase);
                return (
                  <div
                    key={step.phase}
                    className={`rounded-lg border p-3 space-y-2 transition-colors ${
                      isDone
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePhaseComplete(step.phase)}
                        className="flex items-center gap-2 text-left text-xs font-semibold text-slate-900 dark:text-slate-100"
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border text-[10px] ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-400 dark:border-slate-600'
                          }`}
                        >
                          {isDone ? '✓' : ''}
                        </span>
                        <span>{step.label}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLogDrop(step.phase)}
                        className="text-[11px] font-medium text-amber-700 dark:text-amber-400 hover:underline shrink-0"
                      >
                        Stuck Here · Log Drop
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400">{step.objective}</p>

                    {isRevealed ? (
                      <div className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 space-y-1 text-xs">
                        <p className="text-slate-800 dark:text-slate-200 font-medium">
                          {step.guidingPrompt}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Checkpoint: {step.checkpointCriteria}
                        </p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRevealHint(step.phase)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Reveal Socratic Guiding Prompt (+1 hint)</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Complete to compute Mastery Score & schedule SM-2 review
              </span>
              <button
                type="button"
                onClick={handleCompleteProblem}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Complete Problem & Schedule SM-2</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANE: Dynamic Interactive Workspace, Logic Piece Builder, 3-Tier Code, Adaptive Coach */}
        <div
          className={`lg:col-span-7 space-y-4 ${
            mobilePane !== 'problem' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Right Pane View Tabs (Responsive Desktop + Tablet/Mobile) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-2.5 sm:px-3 py-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => setRightTab('guided')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'guided'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Step-by-Step Coach</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('optimizer')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'optimizer'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>Optimization Checker</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('workspace')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'workspace'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Interactive Workspace</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('code')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'code'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Brute → Better → Optimal</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('saved-shared')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'saved-shared'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Saved &amp; Shared</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('logic-modules')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'logic-modules'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Pure Logic &amp; Math</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('coach')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  rightTab === 'coach'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>Adaptive Coach{pendingDrillCount > 0 ? ` (${pendingDrillCount})` : ''}</span>
              </button>
            </div>

            {rightTab === 'workspace' && (
              <div className="flex items-center gap-1 text-[11px]">
                {(
                  [
                    { id: 'array-pointer', label: 'Array/N-Gram', Icon: Sparkles },
                    { id: 'truth-grid', label: 'Truth Grid', Icon: Grid3X3 },
                    { id: 'invariant-tracker', label: 'Invariant Lab', Icon: FlaskConical },
                    { id: 'logic-builder', label: 'Pieces', Icon: Blocks },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveWorkspaceOverride(id)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors ${
                      activeWorkspace === id
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Step-by-Step Guided Logic Coach */}
          {rightTab === 'guided' && (
            <GuidedLogicBuilderPanel
              problemTitle={problemTitle}
              problemStatement={problemInput}
              sourceBadge={importedUrlMeta?.sourcePlatform ?? activeSystemProblem?.source}
              sourceUrl={importedUrlMeta?.sourceUrl}
              examples={importedUrlMeta?.examples}
              constraints={importedUrlMeta?.constraints}
              analysis={analysis}
              catalogMatches={catalogMatches}
              codeLang={codeLang}
              onChangeCodeLang={setCodeLang}
              onOpenAlgorithm={onOpenAlgorithm}
              onOpenCurriculumTopic={onOpenCurriculumTopic}
            />
          )}

          {/* Dedicated Optimization Checker View */}
          {rightTab === 'optimizer' && (
            <OptimizationCheckerPanel
              problemTitle={problemTitle}
              analysis={analysis}
              catalogMatches={catalogMatches}
              onOpenAlgorithm={onOpenAlgorithm}
              onJumpToOptimalCode={() => {
                setSelectedTierIdx(2);
                setRightTab('code');
              }}
            />
          )}

          {/* Interactive Workspace Content */}
          {rightTab === 'workspace' && (
            <div className="space-y-4">
              {activeWorkspace === 'array-pointer' && (
                <ArrayPointerVisualizer
                  initialPreset={arrayPreset}
                  strategyName={topStrategy?.strategy.name}
                />
              )}
              {activeWorkspace === 'truth-grid' && <TruthEliminationGrid />}
              {activeWorkspace === 'invariant-tracker' && (
                <InvariantTrackerTable initialPreset={invariantPreset} />
              )}
              {activeWorkspace === 'logic-builder' && <LogicPieceBuilder />}

              {/* Always offer Complete-in-Pieces Builder below primary visualizer */}
              {activeWorkspace !== 'logic-builder' && (
                <div>
                  <LogicPieceBuilder
                    initialChallengeId={
                      arrayPreset === 'ngram-fuzzy'
                        ? 'piece-ngram-pipeline'
                        : activeWorkspace === 'invariant-tracker'
                          ? 'piece-invariant-proof'
                          : 'piece-sliding-window'
                    }
                  />
                </div>
              )}
            </div>
          )}

          {/* 3-Tier Multi-Language Code Progression */}
          {rightTab === 'code' && topStrategy && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {topStrategy.strategy.name} · 3-Tier Progression
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Compare Brute Force → Better → Optimal side by side in TypeScript, Python, and Java
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  {(['typescript', 'python', 'java'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setCodeLang(lang)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                        codeLang === lang
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {lang === 'typescript' ? 'TypeScript' : lang === 'python' ? 'Python' : 'Java'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {topStrategy.strategy.approaches.map((app, idx) => (
                    <button
                      key={app.tier}
                      type="button"
                      onClick={() => setSelectedTierIdx(idx)}
                      className={`text-left rounded-lg border p-2.5 transition-colors ${
                        selectedTierIdx === idx
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {app.tier}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                        {app.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                        {app.timeComplexity} · {app.spaceComplexity}
                      </div>
                    </button>
                  ))}
                </div>

                {(() => {
                  const chosen = topStrategy.strategy.approaches[selectedTierIdx];
                  return (
                    <div className="space-y-2.5">
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                        Key Insight: {chosen.keyInsight}
                      </p>
                      <pre className="rounded-lg bg-slate-950 text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto border border-slate-800">
                        {chosen.code[codeLang]}
                      </pre>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* Pure Logic & Math Curriculum Modules */}
          {rightTab === 'logic-modules' && (
            <div className="space-y-3">
              {PURE_LOGIC_MODULES.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {mod.category} · {mod.difficulty}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {mod.title}
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {mod.complexitySummary}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mod.summary}
                  </p>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                    Mental Model: {mod.mentalModel}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Patterns: {mod.keyPatterns.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Saved for Future & Shared on Platform Pulled Problems */}
          {rightTab === 'saved-shared' && (
            <SavedAndSharedLibraryPanel
              refreshSignal={libraryRefreshSignal}
              onLoadProblem={handleLoadLibraryItem}
              onNotify={(kind, text) => setToast({ kind, text })}
            />
          )}

          {/* Adaptive Telemetry & Micro-Drills */}
          {rightTab === 'coach' && (
            <AdaptiveCoachPanel
              telemetry={telemetry}
              onCompleteDrill={handleCompleteDrill}
            />
          )}
        </div>
      </div>

      {/* Mobile / Tablet Bottom Tab Bar (< lg) */}
      <nav
        aria-label="Mobile studio panes"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur px-2 py-2 grid grid-cols-5 gap-1"
      >
        {(
          [
            { id: 'problem', label: 'Problem', Icon: Compass },
            { id: 'guided', label: 'Coach', Icon: MessageSquare },
            { id: 'optimizer', label: 'Optimize', Icon: Gauge },
            { id: 'visualizer', label: 'Visual', Icon: Sparkles },
            { id: 'saved', label: 'Saved', Icon: Bookmark },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMobilePane(id);
              if (id === 'guided') setRightTab('guided');
              else if (id === 'optimizer') setRightTab('optimizer');
              else if (id === 'visualizer') setRightTab('workspace');
              else if (id === 'saved') setRightTab('saved-shared');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
              mobilePane === id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
