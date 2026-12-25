import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  GitBranch,
  Grid2X2,
  Lightbulb,
  MessageSquareQuote,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  SkipBack,
  SkipForward,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  ADVANCED_ALGORITHM_CATEGORIES,
  ALL_PRACTICE_CHALLENGES,
  AlgorithmCategory,
  AlgorithmDefinition,
  CORE_ALGORITHM_CATEGORIES,
  SYSTEMS_ALGORITHM_CATEGORIES,
} from '../../data/algorithmsCatalog';
import { BIG_TECH_36_PROBLEMS } from '../../../server/seed/bigTechTopicSeed';
import { BigTechTopicCategory, CodeLanguage } from '../../types/dsa';
import { usePatternForgeStore } from '../../store/usePatternForgeStore';
import { useSprintStore } from '../../store/useSprintStore';
import { AlgorithmVisualStage } from './AlgorithmVisualStage';
import {
  ArchitectureDiagramId,
  ArchitectureVisualizer as ArchitectureVisualizerBase,
} from './ArchitectureVisualizer';
import { SortingAlgorithmLab as SortingAlgorithmLabBase } from './SortingAlgorithmLab';
import { RecursionBacktrackingLab as RecursionBacktrackingLabBase } from '../../features/recursion-lab/components/RecursionBacktrackingLab';
import { ComplexityDepthToggle } from '../../features/visualizer/components/ComplexityDepthToggle';
import { useAccountState } from '../../hooks/useAccountState';
import { getAlgorithmComplexityProfile } from '../../features/visualizer/data/complexityComparisonData';
import { TopicBridgeBar } from '../shared/TopicBridgeBar';
import { getAlgorithmTutorGuide } from '../../data/algorithmTutorGuides';
import { getAlgorithmUpgradeSpec } from '../../data/algorithmUpgradeLadders';
import {
  getAlgorithmCombinations,
  getAlgorithmFlowStages,
} from '../../data/algorithmCombinationsAndRoadmap';
import { PatternRecognitionDrill as PatternRecognitionDrillBase } from './PatternRecognitionDrill';
import { Master73RoadmapView as Master73RoadmapViewBase } from './Master73RoadmapView';
import { MasteryReviewPanel } from '../shared/MasteryReviewPanel';
import { CategoryMasteryHeatmap } from './CategoryMasteryHeatmap';
import { getAlgorithmLogicBoard } from '../../data/algorithmLogicBoards';
import { LogicBoardMathCard } from '../shared/LogicBoardMathCard';
import { buildAlgorithmFlowMermaidDfd } from '../../utils/studioMermaidBuilders';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { LiveTrafficFlowSimulator } from '../shared/LiveTrafficFlowSimulator';
import { useAsyncCatalog } from '../../hooks/useAsyncCatalog';
import { withStudioBoundary } from '../hoc';
import { SegmentedTabBar } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';
import {
  DSA_DOMAIN_BY_ID,
  DSA_DOMAINS,
  DsaDomainId,
  getDomainForAlgorithmCategory,
} from '../../data/dsaTaxonomy';
import { getAlgorithmIntelligenceReport } from '../../core/intelligence-engine/dsaCodeIntelligence';
import { setPendingGlobalSearchTarget } from '../../utils/globalSearchEngine';
import { Network } from 'lucide-react';
import { SixPillarLearningBar } from '../shared/SixPillarLearningBar';
import { getSixPillarsForAlgorithm } from '../../data/sixPillarLearningMap';

const ArchitectureVisualizer = withStudioBoundary(ArchitectureVisualizerBase, {
  studioName: 'Interactive Architecture Visualizer',
});
const SortingAlgorithmLab = withStudioBoundary(SortingAlgorithmLabBase, {
  studioName: 'Sorting Algorithm Lab',
});
const RecursionBacktrackingLab = withStudioBoundary(RecursionBacktrackingLabBase, {
  studioName: 'Recursion & Backtracking Lab',
});
const PatternRecognitionDrill = withStudioBoundary(PatternRecognitionDrillBase, {
  studioName: 'Pattern Recognition Drill',
});
const Master73RoadmapView = withStudioBoundary(Master73RoadmapViewBase, {
  studioName: '73-Algorithm Master Blueprint',
});

type TierFilter = 'all' | 'core' | 'advanced' | 'systems';
type DetailTab = 'mental' | 'upgrade-trace' | 'triggers' | 'code' | 'practice';

interface TestCaseRunResult {
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
  note?: string;
}

const STORAGE_KEY = 'patternforge_algo_implemented_v1';

const SPEEDS = [
  { label: '0.5×', ms: 2400 },
  { label: '1×', ms: 1400 },
  { label: '2×', ms: 750 },
] as const;

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

function formatVal(val: unknown): string {
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function AlgorithmsStudio({
  onOpenCurriculumTopic,
}: {
  onOpenCurriculumTopic?: (topicId: string) => void;
}) {
  const { data: ALGORITHMS_CATALOG } = useAsyncCatalog('algorithms-catalog');
  const { data: CURATED_INTERVIEW_BANK } = useAsyncCatalog('curated-interview-bank');
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);
  const selectedAlgoId = usePatternForgeStore((s) => s.activeAlgorithmId);
  const setSelectedAlgoId = usePatternForgeStore((s) => s.setActiveAlgorithmId);
  const activeAlgorithmTab = usePatternForgeStore((s) => s.activeAlgorithmTab);
  const studioMode = usePatternForgeStore((s) => s.algorithmsStudioMode);
  const setStudioMode = usePatternForgeStore((s) => s.setAlgorithmsStudioMode);
  const activeArchitectureId = usePatternForgeStore((s) => s.activeArchitectureId);
  const setActiveArchitectureId = usePatternForgeStore((s) => s.setActiveArchitectureId);
  const selectProblem = usePatternForgeStore((s) => s.selectProblem);
  const setCurrentStage = usePatternForgeStore((s) => s.setCurrentStage);
  const openGame = usePatternForgeStore((s) => s.openGame);

  const setSelectedTopic = useSprintStore((s) => s.setSelectedTopic);
  const openTrainerForProblem = useSprintStore((s) => s.openTrainerForProblem);
  const masteredSlugs = useSprintStore((s) => s.masteredSlugs);

  const [tier, setTier] = useState<TierFilter>('all');
  const [domain, setDomain] = useState<'All' | DsaDomainId>('All');
  const [category, setCategory] = useState<'All' | AlgorithmCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState<number>(1400);
  const [detailTab, setDetailTab] = useState<DetailTab>(activeAlgorithmTab);
  const [codeLang, setCodeLang] = useState<CodeLanguage>('python');
  const [copied, setCopied] = useState(false);
  const [revealedTwistIndices, setRevealedTwistIndices] = useState<number[]>([]);
  const [showMasteryHeatmap, setShowMasteryHeatmap] = useState(true);

  // Practice Implementation Lab state (DB-persisted)
  const [implementedIds, setImplementedIds] = useAccountState<string[]>(
    'algorithms-implemented',
    [],
    STORAGE_KEY
  );
  const [userCodeByAlgo, setUserCodeByAlgo] = useState<Record<string, string>>({});
  const [testResultsByAlgo, setTestResultsByAlgo] = useState<
    Record<string, { results: TestCaseRunResult[]; compileError?: string; allPassed: boolean }>
  >({});
  const detailSectionRef = useRef<HTMLElement | null>(null);
  const visualStageRef = useRef<HTMLDivElement | null>(null);

  const coreCount = useMemo(
    () => ALGORITHMS_CATALOG.filter((a) => CORE_ALGORITHM_CATEGORIES.includes(a.category)).length,
    [ALGORITHMS_CATALOG]
  );
  const advancedCount = useMemo(
    () => ALGORITHMS_CATALOG.filter((a) => ADVANCED_ALGORITHM_CATEGORIES.includes(a.category)).length,
    [ALGORITHMS_CATALOG]
  );
  const systemsCount = useMemo(
    () => ALGORITHMS_CATALOG.filter((a) => SYSTEMS_ALGORITHM_CATEGORIES.includes(a.category)).length,
    [ALGORITHMS_CATALOG]
  );

  const tierCategories: AlgorithmCategory[] = useMemo(() => {
    if (tier === 'core') return CORE_ALGORITHM_CATEGORIES;
    if (tier === 'advanced') return ADVANCED_ALGORITHM_CATEGORIES;
    if (tier === 'systems') return SYSTEMS_ALGORITHM_CATEGORIES;
    return [
      ...CORE_ALGORITHM_CATEGORIES,
      ...ADVANCED_ALGORITHM_CATEGORIES,
      ...SYSTEMS_ALGORITHM_CATEGORIES,
    ];
  }, [tier]);

  const availableDomains = useMemo(() => {
    const allowedSet = new Set(tierCategories);
    return DSA_DOMAINS.map((def) => {
      const cats = def.algorithmCategories.filter((cat) => allowedSet.has(cat));
      const count = ALGORITHMS_CATALOG.filter(
        (algo) => allowedSet.has(algo.category) && cats.includes(algo.category)
      ).length;
      return { def, cats, count };
    }).filter((entry) => entry.cats.length > 0 && entry.count > 0);
  }, [tierCategories, ALGORITHMS_CATALOG]);

  const activeDomainCategories: AlgorithmCategory[] = useMemo(() => {
    if (domain === 'All') return [];
    const allowedSet = new Set(tierCategories);
    return DSA_DOMAIN_BY_ID[domain].algorithmCategories.filter((cat) => allowedSet.has(cat));
  }, [domain, tierCategories]);

  const tierAlgorithmCount =
    tier === 'core'
      ? coreCount
      : tier === 'advanced'
        ? advancedCount
        : tier === 'systems'
          ? systemsCount
          : ALGORITHMS_CATALOG.length;

  const visibleAlgorithms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALGORITHMS_CATALOG.filter((algo) => {
      if (tier === 'core' && !CORE_ALGORITHM_CATEGORIES.includes(algo.category)) return false;
      if (tier === 'advanced' && !ADVANCED_ALGORITHM_CATEGORIES.includes(algo.category)) return false;
      if (tier === 'systems' && !SYSTEMS_ALGORITHM_CATEGORIES.includes(algo.category)) return false;
      if (domain !== 'All' && getDomainForAlgorithmCategory(algo.category) !== domain) return false;
      if (category !== 'All' && algo.category !== category) return false;
      if (
        q &&
        !algo.name.toLowerCase().includes(q) &&
        !algo.shortName.toLowerCase().includes(q) &&
        !algo.category.toLowerCase().includes(q) &&
        !algo.tagline.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tier, domain, category, searchQuery, ALGORITHMS_CATALOG]);

  const algorithm: AlgorithmDefinition = useMemo(
    () =>
      ALGORITHMS_CATALOG.find((a) => a.id === selectedAlgoId) ??
      visibleAlgorithms[0] ??
      ALGORITHMS_CATALOG[0],
    [selectedAlgoId, visibleAlgorithms, ALGORITHMS_CATALOG]
  );

  const practiceSpec = ALL_PRACTICE_CHALLENGES[algorithm.id];
  const currentEditorCode = userCodeByAlgo[algorithm.id] ?? practiceSpec?.starterCode ?? '';
  const currentTestRun = testResultsByAlgo[algorithm.id];
  const isCurrentImplemented = implementedIds.includes(algorithm.id);

  const totalFrames = algorithm.frames.length;
  const safeFrameIndex = Math.min(frameIndex, Math.max(0, totalFrames - 1));
  const currentFrame = algorithm.frames[safeFrameIndex] ?? algorithm.frames[0];

  const tutorGuide = useMemo(() => getAlgorithmTutorGuide(algorithm.id), [algorithm.id]);
  const upgradeSpec = useMemo(() => getAlgorithmUpgradeSpec(algorithm), [algorithm]);
  const algoIntel = useMemo(() => getAlgorithmIntelligenceReport(algorithm, 6), [algorithm]);
  const flowStages = useMemo(() => getAlgorithmFlowStages(algorithm), [algorithm]);
  const powerCombos = useMemo(() => getAlgorithmCombinations(algorithm), [algorithm]);
  const logicBoardEnrichment = useMemo(() => getAlgorithmLogicBoard(algorithm), [algorithm]);
  const algoLookup = useMemo(
    () => new Map(ALGORITHMS_CATALOG.map((a) => [a.id, a])),
    []
  );
  const matchedCuratedQuestions = useMemo(() => {
    const slugSet = new Set(algorithm.linkedProblemSlugs);
    const exact = CURATED_INTERVIEW_BANK.filter(
      (q) => slugSet.has(q.slug) || (q.trainerSlug && slugSet.has(q.trainerSlug))
    );
    if (exact.length > 0) return exact.slice(0, 4);
    return CURATED_INTERVIEW_BANK.filter((q) =>
      algorithm.linkedTopics.some((t) =>
        q.topicLabel.toLowerCase().includes(t.split(' ')[0].toLowerCase())
      )
    ).slice(0, 4);
  }, [algorithm]);

  useEffect(() => {
    setFrameIndex(0);
    setIsPlaying(false);
    setRevealedTwistIndices([]);
  }, [selectedAlgoId]);

  useEffect(() => {
    setDetailTab(activeAlgorithmTab);
  }, [activeAlgorithmTab, selectedAlgoId]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeFrameIndex >= totalFrames - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setFrameIndex((prev) => Math.min(prev + 1, totalFrames - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeFrameIndex, totalFrames, speedMs]);

  const handleSelectAlgorithm = (id: string) => {
    setSelectedAlgoId(id);
    setFrameIndex(0);
    setIsPlaying(false);
  };

  const handleTierChange = (nextTier: TierFilter) => {
    setTier(nextTier);
    setDomain('All');
    setCategory('All');
    const nextList = ALGORITHMS_CATALOG.filter((a) => {
      if (nextTier === 'core') return CORE_ALGORITHM_CATEGORIES.includes(a.category);
      if (nextTier === 'advanced') return ADVANCED_ALGORITHM_CATEGORIES.includes(a.category);
      if (nextTier === 'systems') return SYSTEMS_ALGORITHM_CATEGORIES.includes(a.category);
      return true;
    });
    if (nextList.length > 0 && !nextList.some((a) => a.id === selectedAlgoId)) {
      setSelectedAlgoId(nextList[0].id);
      setFrameIndex(0);
      setIsPlaying(false);
    }
  };

  const handleDomainChange = (nextDomain: 'All' | DsaDomainId) => {
    setDomain(nextDomain);
    setCategory('All');
    const list = ALGORITHMS_CATALOG.filter((a) => {
      if (tier === 'core' && !CORE_ALGORITHM_CATEGORIES.includes(a.category)) return false;
      if (tier === 'advanced' && !ADVANCED_ALGORITHM_CATEGORIES.includes(a.category)) return false;
      if (tier === 'systems' && !SYSTEMS_ALGORITHM_CATEGORIES.includes(a.category)) return false;
      if (nextDomain !== 'All' && getDomainForAlgorithmCategory(a.category) !== nextDomain) {
        return false;
      }
      return true;
    });
    if (list.length > 0 && !list.some((a) => a.id === selectedAlgoId)) {
      setSelectedAlgoId(list[0].id);
      setFrameIndex(0);
      setIsPlaying(false);
    }
  };

  const handleCategoryChange = (
    cat: 'All' | AlgorithmCategory,
    options?: { resetTier?: boolean }
  ) => {
    const effectiveTier = options?.resetTier ? 'all' : tier;
    if (options?.resetTier) setTier('all');
    const nextDomain: 'All' | DsaDomainId =
      cat === 'All' ? (options?.resetTier ? 'All' : domain) : getDomainForAlgorithmCategory(cat);
    if (cat !== 'All') {
      setDomain(nextDomain);
    } else if (options?.resetTier) {
      setDomain('All');
    }
    setCategory(cat);
    const list = ALGORITHMS_CATALOG.filter((a) => {
      if (effectiveTier === 'core' && !CORE_ALGORITHM_CATEGORIES.includes(a.category)) return false;
      if (effectiveTier === 'advanced' && !ADVANCED_ALGORITHM_CATEGORIES.includes(a.category)) {
        return false;
      }
      if (effectiveTier === 'systems' && !SYSTEMS_ALGORITHM_CATEGORIES.includes(a.category)) {
        return false;
      }
      if (nextDomain !== 'All' && getDomainForAlgorithmCategory(a.category) !== nextDomain) {
        return false;
      }
      if (cat !== 'All' && a.category !== cat) return false;
      return true;
    });
    if (list.length > 0 && !list.some((a) => a.id === selectedAlgoId)) {
      setSelectedAlgoId(list[0].id);
      setFrameIndex(0);
      setIsPlaying(false);
    }
  };

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (safeFrameIndex >= totalFrames - 1) {
        setFrameIndex(0);
      }
      setIsPlaying(true);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(algorithm.templates[codeLang]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRunPracticeTests = () => {
    if (!practiceSpec) return;
    const code = userCodeByAlgo[algorithm.id] ?? practiceSpec.starterCode;

    let userFn: ((...args: unknown[]) => unknown) | null = null;
    try {
      const factory = new Function(
        `${code}\nreturn typeof ${practiceSpec.functionName} === 'function' ? ${practiceSpec.functionName} : null;`
      );
      userFn = factory() as ((...args: unknown[]) => unknown) | null;
    } catch (err) {
      setTestResultsByAlgo((prev) => ({
        ...prev,
        [algorithm.id]: {
          results: [],
          compileError: err instanceof Error ? err.message : String(err),
          allPassed: false,
        },
      }));
      return;
    }

    if (typeof userFn !== 'function') {
      setTestResultsByAlgo((prev) => ({
        ...prev,
        [algorithm.id]: {
          results: [],
          compileError: `Expected function "${practiceSpec.functionName}" to be defined.`,
          allPassed: false,
        },
      }));
      return;
    }

    const results: TestCaseRunResult[] = practiceSpec.testCases.map((tc) => {
      try {
        const clonedArgs = deepClone(tc.args);
        const actual = userFn!(...clonedArgs);
        const expectedStr = formatVal(tc.expected);
        const actualStr = formatVal(actual);
        return {
          label: tc.label,
          passed: actualStr === expectedStr,
          expected: expectedStr,
          actual: actualStr,
          note: tc.note,
        };
      } catch (err) {
        return {
          label: tc.label,
          passed: false,
          expected: formatVal(tc.expected),
          actual: 'Runtime Error',
          error: err instanceof Error ? err.message : String(err),
          note: tc.note,
        };
      }
    });

    const allPassed = results.length > 0 && results.every((r) => r.passed);
    setTestResultsByAlgo((prev) => ({
      ...prev,
      [algorithm.id]: { results, allPassed },
    }));

    if (allPassed) {
      setImplementedIds((prev) => (prev.includes(algorithm.id) ? prev : [...prev, algorithm.id]));
    }
  };

  const handleResetStarter = () => {
    if (!practiceSpec) return;
    setUserCodeByAlgo((prev) => ({ ...prev, [algorithm.id]: practiceSpec.starterCode }));
    setTestResultsByAlgo((prev) => {
      const next = { ...prev };
      delete next[algorithm.id];
      return next;
    });
  };

  const handleLoadSolution = () => {
    if (!practiceSpec) return;
    setUserCodeByAlgo((prev) => ({ ...prev, [algorithm.id]: practiceSpec.solutionCode }));
  };

  const handleJumpToPractice = () => {
    setDetailTab('practice');
    detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Linked problems pulled directly from the 48-problem bank (explicit slugs first, then topic matches)
  const linkedProblems = useMemo(() => {
    const bySlug = new Map(BIG_TECH_36_PROBLEMS.map((p) => [p.slug, p]));
    const ordered: typeof BIG_TECH_36_PROBLEMS = [];
    const seen = new Set<string>();

    for (const slug of algorithm.linkedProblemSlugs) {
      const prob = bySlug.get(slug);
      if (prob && !seen.has(prob.slug)) {
        ordered.push(prob);
        seen.add(prob.slug);
      }
    }

    for (const prob of BIG_TECH_36_PROBLEMS) {
      if (algorithm.linkedTopics.includes(prob.topicCategory) && !seen.has(prob.slug)) {
        ordered.push(prob);
        seen.add(prob.slug);
      }
    }

    return ordered;
  }, [algorithm]);

  const handleOpenTopicInBank = (topic: BigTechTopicCategory) => {
    setSelectedTopic(topic);
    setActiveView('roadmap');
  };

  const handleOpenProblemTrainer = (slug: string) => {
    openTrainerForProblem(slug);
    setActiveView('roadmap');
  };

  const handleOpenDpLab = () => {
    setActiveView('workspace');
    setCurrentStage(5);
  };

  const isSystemsAlgo = SYSTEMS_ALGORITHM_CATEGORIES.includes(algorithm.category);
  const isAdvancedAlgo = ADVANCED_ALGORITHM_CATEGORIES.includes(algorithm.category);
  const activeTierLabel = isSystemsAlgo
    ? 'Systems & Storage Tier'
    : isAdvancedAlgo
      ? 'Advanced Tier'
      : 'Core Pattern';

  return (
    <div className="space-y-6">
      {/* Mode Switcher: 94-Algorithm Studio, 73-Algorithm Master Blueprint, Pattern Drill, Sorting Lab, Recursion Lab, Architecture */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabBar
          ariaLabel="Algorithms Studio modes"
          activeTab={studioMode}
          onChange={setStudioMode}
          tabs={[
            { id: 'studio', label: `${ALGORITHMS_CATALOG.length}-Algo Studio` },
            { id: 'master-73', label: '73-Algo Blueprint' },
            { id: 'pattern-drill', label: 'Pattern Drill (20)' },
            { id: 'sorting-lab', label: 'Sorting Race' },
            { id: 'recursion-lab', label: 'Recursion Lab' },
            { id: 'architecture', label: 'Architecture SVG' },
          ]}
        />

        {studioMode === 'studio' && (
          <button
            type="button"
            onClick={() => setShowMasteryHeatmap((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              showMasteryHeatmap
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <Grid2X2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showMasteryHeatmap ? 'Hide Mastery Heatmap' : 'Show Mastery Heatmap'}</span>
          </button>
        )}
      </div>

      {/* Context-Aware Desi Mental Model synced to current algorithm & studio mode */}
      {studioMode !== 'sorting-lab' && studioMode !== 'recursion-lab' && (
        <InlineDesiMentalModelBanner
          domain="dsa"
          subjectLabel={
            studioMode === 'studio'
              ? `${algorithm.name} (${algorithm.category})`
              : studioMode === 'master-73'
                ? 'Master 73 Algorithms Roadmap'
                : 'Algorithm Pattern Recognition Drill'
          }
          contextHint={`${algorithm.name} ${algorithm.category} ${studioMode}`}
        />
      )}

      {studioMode === 'studio' && (
        <SixPillarLearningBar
          map={getSixPillarsForAlgorithm(algorithm.id)}
          context="algorithm"
          onOpenExplain={() => {
            setDetailTab('mental');
            detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onOpenUnderstand={() => {
            setDetailTab('code');
            detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onOpenVisualize={() => {
            setIsPlaying(false);
            setFrameIndex(0);
            visualStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          onOpenAnimate={() => {
            visualStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setIsPlaying(true);
          }}
          onOpenSimulate={() => {
            setDetailTab('practice');
            detailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />
      )}

      {studioMode === 'master-73' ? (
        <Master73RoadmapView
          implementedIds={implementedIds}
          onSelectAlgorithm={(algoId, tab = 'mental') => {
            setSelectedAlgoId(algoId);
            setDetailTab(tab);
            setFrameIndex(0);
            setIsPlaying(false);
            setStudioMode('studio');
          }}
        />
      ) : studioMode === 'pattern-drill' ? (
        <PatternRecognitionDrill
          onInspectAlgorithm={(algoId, tab = 'mental') => {
            setSelectedAlgoId(algoId);
            setDetailTab(tab);
            setStudioMode('studio');
          }}
        />
      ) : studioMode === 'sorting-lab' ? (
        <SortingAlgorithmLab />
      ) : studioMode === 'recursion-lab' ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-sky-600 dark:text-sky-400">
              Recursion & Backtracking Visualizer · Call Stack Depth · Base Cases vs. Recursive Steps
            </p>
            <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Interactive Call Stack & Backtracking Lab (N-Queens & Subsets)
            </h1>
          </div>
          <RecursionBacktrackingLab
            onOpenCurriculumModule={(topicId) => onOpenCurriculumTopic?.(topicId)}
          />
        </section>
      ) : studioMode === 'architecture' ? (
        <ArchitectureVisualizer
          selectedId={activeArchitectureId as ArchitectureDiagramId}
          onSelectId={(id) => setActiveArchitectureId(id)}
        />
      ) : (
        <>
      {showMasteryHeatmap && (
        <CategoryMasteryHeatmap
          implementedIds={implementedIds}
          masteredSlugs={masteredSlugs}
          activeCategory={category}
          onSelectCategory={(cat) => {
            handleCategoryChange(cat, { resetTier: true });
          }}
          onSelectAlgorithm={(algoId) => {
            handleSelectAlgorithm(algoId);
          }}
        />
      )}

      {/* Header & Algorithm Tabs Selector */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-sky-600 dark:text-sky-400 tabular-nums leading-relaxed">
              Visual Algorithm Studio · {ALGORITHMS_CATALOG.length} Catalog Entries ({coreCount} Core · {advancedCount} Advanced · {systemsCount} Systems &amp; DB) · Your Coded Progress: {implementedIds.length} / {ALGORITHMS_CATALOG.length}
            </p>
            <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Step-by-Step Animated Algorithm &amp; Implementation Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Instant Search */}
            <div className="relative w-full sm:w-56">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${ALGORITHMS_CATALOG.length} algorithms...`}
                aria-label="Filter algorithms by name or category"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Tier Segmented Toggle */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 w-fit">
              {[
                { id: 'all' as const, label: `All (${ALGORITHMS_CATALOG.length})` },
                { id: 'core' as const, label: `Core (${coreCount})` },
                { id: 'advanced' as const, label: `Advanced (${advancedCount})` },
                { id: 'systems' as const, label: `Systems & DB (${systemsCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTierChange(t.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    tier === t.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2-Level Domain-Grouped Filter (5 canonical domains -> 14 categories) */}
        <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Algorithm study domains">
            <button
              type="button"
              onClick={() => handleDomainChange('All')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                domain === 'All'
                  ? 'border-sky-600 bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              All Domains ({tierAlgorithmCount})
            </button>
            {availableDomains.map(({ def, count }) => (
              <button
                key={def.id}
                type="button"
                onClick={() => handleDomainChange(def.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  domain === def.id
                    ? 'border-sky-600 bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {def.shortLabel} ({count})
              </button>
            ))}
          </div>

          {domain !== 'All' && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-0.5">
              {activeDomainCategories.length > 1 && (
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Domain sub-categories"
                >
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('All')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      category === 'All'
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    All in {DSA_DOMAIN_BY_ID[domain].shortLabel}
                  </button>
                  {activeDomainCategories.map((cat) => {
                    const count = ALGORITHMS_CATALOG.filter((a) => a.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                          category === cat
                            ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {DSA_DOMAIN_BY_ID[domain].label}
                {DSA_DOMAIN_BY_ID[domain].curriculumTopicIds.length > 0 && (
                  <> · {DSA_DOMAIN_BY_ID[domain].curriculumTopicIds.length} curriculum tracks</>
                )}
                {DSA_DOMAIN_BY_ID[domain].pattern28Ids.length > 0 && (
                  <> · {DSA_DOMAIN_BY_ID[domain].pattern28Ids.length} roadmap patterns</>
                )}
                {DSA_DOMAIN_BY_ID[domain].guideTopicIds.length > 0 && (
                  <> · {DSA_DOMAIN_BY_ID[domain].guideTopicIds.length} guide chapters</>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Algorithm Tabs Strip */}
        <div
          role="tablist"
          aria-label="Algorithms"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 pt-1 max-h-[260px] overflow-y-auto pr-1"
        >
          {visibleAlgorithms.map((algo, idx) => {
            const active = algo.id === algorithm.id;
            const mastered = implementedIds.includes(algo.id);
            return (
              <button
                key={algo.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => handleSelectAlgorithm(algo.id)}
                className={`text-left px-3 py-2 rounded-lg border transition-colors min-w-0 ${
                  active
                    ? 'border-sky-600 dark:border-sky-400 bg-sky-50/80 dark:bg-sky-950/40 text-slate-900 dark:text-slate-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                  <span className="truncate">
                    {String(idx + 1).padStart(2, '0')} · {algo.timeComplexity}
                  </span>
                  {mastered && (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-label="Implemented"
                    />
                  )}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{algo.shortName}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Zone Interactive Animation Sandbox (Stage 65% + Live Step Inspector 35%) */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,1fr)] gap-5 items-stretch">
        {/* Left Zone: Interactive Visual Canvas & Playback Controls */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {activeTierLabel} · {algorithm.category}
                  {isCurrentImplemented && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold"> · Implemented</span>
                  )}
                </div>
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                  {algorithm.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">{algorithm.tagline}</p>
              </div>
              <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                Time <strong className="text-slate-900 dark:text-slate-100">{algorithm.timeComplexity}</strong>
                <span className="mx-1.5" aria-hidden="true">·</span>
                Space <strong className="text-slate-900 dark:text-slate-100">{algorithm.spaceComplexity}</strong>
              </div>
            </div>

            <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
              Optimization leap: {algorithm.complexityLeap}
            </div>
          </div>

          {/* Time Complexity Toggle: Recursive Depth vs. Iterative Alternative */}
          <ComplexityDepthToggle
            profile={getAlgorithmComplexityProfile(algorithm)}
            currentDepth={
              currentFrame.stackItems && currentFrame.stackItems.length > 0
                ? currentFrame.stackItems.length
                : safeFrameIndex + 1
            }
            currentStep={safeFrameIndex + 1}
            totalSteps={totalFrames}
          />

          {/* Animated Visualizer Stage */}
          <div ref={visualStageRef} className="py-1">
            <AlgorithmVisualStage algorithm={algorithm} frame={currentFrame} />
          </div>

          {/* Playback Controls & Scrubber */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePlayToggle}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      {safeFrameIndex >= totalFrames - 1 ? 'Replay' : 'Play Animation'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex((i) => Math.max(0, i - 1));
                  }}
                  disabled={safeFrameIndex === 0}
                  aria-label="Previous step"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-35"
                >
                  <SkipBack className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex((i) => Math.min(totalFrames - 1, i + 1));
                  }}
                  disabled={safeFrameIndex >= totalFrames - 1}
                  aria-label="Next step"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-35"
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIndex(0);
                  }}
                  aria-label="Reset animation"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Speed:</span>
                {SPEEDS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setSpeedMs(s.ms)}
                    className={`px-2 py-1 rounded text-xs font-mono border transition-colors ${
                      speedMs === s.ms
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="algo-step-slider"
                className="text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums"
              >
                Step {safeFrameIndex + 1} / {totalFrames}
              </label>
              <input
                id="algo-step-slider"
                type="range"
                min={0}
                max={Math.max(0, totalFrames - 1)}
                value={safeFrameIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setFrameIndex(Number(e.target.value));
                }}
                className="flex-1 accent-sky-600"
              />
            </div>
          </div>
        </div>

        {/* Right Zone: Live Step Annotation, State Watch & Quick Lab Launch */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                Step {currentFrame.step} of {totalFrames}
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {currentFrame.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {currentFrame.explanation}
              </p>
            </div>

            {/* Live Variable State Table */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2">
              <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                Live State Inspector
              </div>
              <dl className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-xs font-mono">
                {currentFrame.variables.map((v) => (
                  <div key={v.name} className="py-1.5 flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">{v.name}</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100 text-right tabular-nums">
                      {v.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Invariant Verification Note */}
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-1">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                Why This Step Works (Invariant)
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {currentFrame.invariantCheck}
              </p>
            </div>
          </div>

          {/* Direct Action Links into Practice Code / 5-Stage Lab / Topic Bank */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex flex-wrap gap-2">
            {practiceSpec && (
              <button
                type="button"
                onClick={handleJumpToPractice}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Practice Code
              </button>
            )}
            {algorithm.featuredLabId && (
              <button
                type="button"
                onClick={() => selectProblem(algorithm.featuredLabId!)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                5-Stage Lab
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {algorithm.hasDpLabLink && (
              <button
                type="button"
                onClick={handleOpenDpLab}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 text-xs font-semibold hover:border-sky-400 transition-colors whitespace-nowrap"
              >
                Guided DP Lab
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            {algorithm.linkedTopics[0] && (
              <button
                type="button"
                onClick={() => handleOpenTopicInBank(algorithm.linkedTopics[0])}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Explore Topic: {algorithm.linkedTopics[0]}
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </aside>
      </section>

      {/* Deep Explanation, Templates & Interactive Practice Implementation Lab */}
      <section
        ref={detailSectionRef}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950">
            {[
              { id: 'mental' as const, label: 'Deep Mental Model' },
              { id: 'upgrade-trace' as const, label: 'DFD, Combos & Ladder' },
              { id: 'triggers' as const, label: 'When to Use & Pitfalls' },
              { id: 'code' as const, label: 'Reusable Code Template' },
              { id: 'practice' as const, label: 'Practice Implementation' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDetailTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  detailTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Category: {algorithm.category} · {linkedProblems.length} linked interview problems
          </div>
        </div>

        {detailTab === 'mental' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Core Algorithmic Intuition
                </h3>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {algorithm.coreIdea}
                </p>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    Formal Loop Invariant
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {algorithm.loopInvariant}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Repeatable Step-by-Step Execution Recipe
                </h3>
                <ol className="space-y-2.5">
                  {algorithm.mentalModelSteps.map((stepText, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 pt-0.5 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="leading-relaxed">{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <LogicBoardMathCard
              title={algorithm.name}
              entityKind="algorithm"
              currentEntityId={algorithm.id}
              enrichment={logicBoardEnrichment}
              onSelectAlgorithm={handleSelectAlgorithm}
              onSelectTopic={onOpenCurriculumTopic}
            />

            {/* Rendered Algorithm Data-Flow Diagram (Mermaid.js) + Live Traffic Simulation */}
            {(() => {
              const algoMermaid = buildAlgorithmFlowMermaidDfd(
                algorithm,
                flowStages.map((s) => ({ stage: s.title, detail: s.summary }))
              );
              return (
                <div className="space-y-4">
                  <FlightMermaidViewer
                    title={`${algorithm.name} — Execution Pipeline & Data Flow (Mermaid.js)`}
                    subtitle="Visualizing preconditions, data-structure setup, core state transitions, and output verification."
                    mermaidCode={algoMermaid}
                    trafficDomain="system-design"
                    compact
                  />
                  <LiveTrafficFlowSimulator
                    mermaidCode={algoMermaid}
                    mermaidTitle={`${algorithm.name} Execution Pipeline`}
                    domain="system-design"
                    compact
                    heading={`Live Algorithmic Data Flow Simulation — ${algorithm.name}`}
                  />
                </div>
              );
            })()}

            {tutorGuide && (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Specialist Tutor Companion
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Plain-English intuition paired with senior interview verbalization and follow-up twists.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {tutorGuide.followUpTwists.length} interview twists · click to test recall
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                      <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Simple Everyday Analogy</span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {tutorGuide.simpleAnalogy}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
                      <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>30-Second Senior Interview Script</span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {tutorGuide.interviewScript30s}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-lg border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 space-y-1">
                    <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Choose This Pattern When
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {tutorGuide.chooseWhen}
                    </p>
                  </div>
                  <div className="rounded-lg border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-300">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Avoid / Pivot When</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {tutorGuide.avoidWhen}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Interviewer Follow-Up Twists (Active Recall)
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {tutorGuide.followUpTwists.map((twist, idx) => {
                      const isRevealed = revealedTwistIndices.includes(idx);
                      return (
                        <div key={idx} className="bg-white dark:bg-slate-900">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedTwistIndices((prev) =>
                                prev.includes(idx)
                                  ? prev.filter((i) => i !== idx)
                                  : [...prev, idx]
                              )
                            }
                            aria-expanded={isRevealed}
                            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-950/60 transition-colors"
                          >
                            <span className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                              <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 tabular-nums pt-0.5">
                                T{idx + 1}
                              </span>
                              <span>{twist.question}</span>
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                                isRevealed ? 'rotate-180 text-sky-500' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {isRevealed && (
                            <div className="px-4 pb-3.5 pt-1 bg-slate-50/70 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
                              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  Invariant Shift:{' '}
                                </span>
                                {twist.invariantShift}
                              </p>
                              <p className="font-mono text-sky-700 dark:text-sky-400 tabular-nums">
                                Complexity Impact: {twist.complexityImpact}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {detailTab === 'upgrade-trace' && (
          <div className="space-y-6">
            {/* Interactive 4-Stage Visual Data Flow Diagram (DFD) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Interactive Visual Data Flow Diagram (DFD)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Click any stage below to sync the animated visualizer above to that phase of execution.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  4-Stage Execution Pipeline
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {flowStages.map((stage, sIdx) => {
                  const mappedFrameIdx =
                    sIdx === 3
                      ? Math.max(0, totalFrames - 1)
                      : Math.min(sIdx, Math.max(0, totalFrames - 1));
                  const isStageActive = safeFrameIndex === mappedFrameIdx;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setFrameIndex(mappedFrameIdx);
                      }}
                      className={`text-left rounded-lg border p-3.5 space-y-2 transition-colors relative ${
                        isStageActive
                          ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/35'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                        <span className="font-bold text-sky-700 dark:text-sky-400">
                          {stage.step} · {stage.role}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          {stage.cost}
                          {sIdx < flowStages.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-slate-400 hidden xl:inline" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {stage.title}
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {stage.summary}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-200/70 dark:border-slate-800 leading-relaxed">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Guardrail: </span>
                        {stage.guardrail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Algorithm Power Combinations ("Combine for Superior Output") */}
            {powerCombos.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <GitBranch className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      <span>Algorithm Power Combinations (Combine for Superior Output)</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      How {algorithm.shortName} composes with complementary algorithms in production engines and senior system/DSA interviews.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {powerCombos.map((combo) => (
                    <div
                      key={combo.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-2.5"
                    >
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {combo.title}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {combo.synergyOutput}
                      </p>
                      <div className="rounded-md border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-[11px] font-mono text-sky-800 dark:text-sky-300 leading-relaxed">
                        {combo.architectureFlow}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Use case: {combo.interviewUseCase}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {combo.partnerIds
                            .filter((pid) => pid !== algorithm.id)
                            .map((pid) => {
                              const partner = algoLookup.get(pid);
                              if (!partner) return null;
                              return (
                                <button
                                  key={pid}
                                  type="button"
                                  onClick={() => handleSelectAlgorithm(pid)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-mono font-semibold text-sky-700 dark:text-sky-400 hover:border-sky-500 transition-colors"
                                >
                                  Inspect {partner.shortName}
                                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Brute -> Better -> Optimal Upgrade Ladder */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Brute Force → Better → Optimal Upgrade Ladder
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    See the exact computational bottleneck eliminated at every optimization step.
                  </p>
                </div>
                <span className="text-xs font-mono text-sky-700 dark:text-sky-400 tabular-nums">
                  {algorithm.complexityLeap}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {[
                  { tier: upgradeSpec.brute, tone: 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50', titleTone: 'text-slate-600 dark:text-slate-400' },
                  { tier: upgradeSpec.better, tone: 'border-amber-200/80 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/15', titleTone: 'text-amber-800 dark:text-amber-300' },
                  { tier: upgradeSpec.optimal, tone: 'border-emerald-300/80 dark:border-emerald-900/70 bg-emerald-50/35 dark:bg-emerald-950/20', titleTone: 'text-emerald-800 dark:text-emerald-300' },
                ].map(({ tier: stage, tone, titleTone }) => (
                  <div key={stage.label} className={`rounded-lg border p-4 space-y-2 ${tone}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${titleTone}`}>{stage.label}</span>
                      <span className="text-[11px] font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                        {stage.time} · {stage.space}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {stage.approach}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 pt-1.5 border-t border-slate-200/60 dark:border-slate-800/70">
                      {stage.bottleneckOrWin}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Frame-Synchronized Dry-Run Variable Trace Table */}
            <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Synchronized Dry-Run Variable Trace Table
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Click any trace row to jump the interactive visual stage above to that exact execution step.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  Active Step {safeFrameIndex + 1} / {algorithm.frames.length}
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Step</th>
                      <th className="py-2.5 px-3 font-semibold">State &amp; Variables</th>
                      <th className="py-2.5 px-3 font-semibold">Invariant Verification</th>
                      <th className="py-2.5 px-3 font-semibold">Action Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {algorithm.frames.map((fr, idx) => {
                      const active = idx === safeFrameIndex;
                      return (
                        <tr
                          key={fr.step}
                          onClick={() => {
                            setIsPlaying(false);
                            setFrameIndex(idx);
                          }}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? 'bg-sky-50/90 dark:bg-sky-950/40 text-slate-900 dark:text-slate-100'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums whitespace-nowrap text-sky-700 dark:text-sky-400">
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] tabular-nums">
                            {fr.variables.map((v) => `${v.name}=${v.value}`).join(' · ')}
                          </td>
                          <td className="py-2.5 px-3 leading-relaxed text-emerald-800 dark:text-emerald-300">
                            {fr.invariantCheck}
                          </td>
                          <td className="py-2.5 px-3 leading-relaxed">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {fr.title}:{' '}
                            </span>
                            {fr.explanation}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {detailTab === 'triggers' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Problem Signals That Trigger {algorithm.shortName}
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {algorithm.whenToUse.map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/40 dark:bg-rose-950/20 p-4">
                <h3 className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                  Eliminator Rule — When This Algorithm Fails
                </h3>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {algorithm.whenItFails}
                </p>
              </div>
            </div>

            {matchedCuratedQuestions.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Matched Blind 75 &amp; NeetCode 150 Interview Questions
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      High-frequency interview problems directly testing {algorithm.shortName} and its follow-up twists.
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                  {matchedCuratedQuestions.map((q) => (
                    <div
                      key={q.slug}
                      className="p-3.5 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {q.leetcodeNumber && <span>LC #{q.leetcodeNumber}</span>}
                          {q.leetcodeNumber && <span aria-hidden="true">·</span>}
                          <span className="font-sans font-semibold text-sm text-slate-900 dark:text-slate-100">
                            {q.title}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{q.difficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span>{q.timeComplexity}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {q.patternTrigger}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {onOpenCurriculumTopic && (
                          <button
                            type="button"
                            onClick={() => onOpenCurriculumTopic(q.topicId)}
                            className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap"
                          >
                            Topic Guide
                          </button>
                        )}
                        {q.trainerSlug && (
                          <button
                            type="button"
                            onClick={() => handleOpenProblemTrainer(q.trainerSlug!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
                          >
                            Trainer
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {detailTab === 'code' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['python', 'js', 'java'] as CodeLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setCodeLang(lang)}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-semibold border transition-colors ${
                      codeLang === lang
                        ? 'border-sky-500 bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'js' ? 'JavaScript' : lang.toUpperCase()}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copied ? 'Copied' : 'Copy Template'}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs leading-6 overflow-x-auto border border-slate-800">
              {algorithm.templates[codeLang]}
            </pre>
          </div>
        )}

        {detailTab === 'practice' && practiceSpec && (
          <div className="space-y-6">
            {/* Challenge Header + 3-Step Structured Blueprint */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {practiceSpec.title}
                    </h3>
                    {isCurrentImplemented && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Implemented
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {practiceSpec.prompt}
                  </p>
                </div>

                {/* Structured 3-Step Blueprint */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                  <div className="text-xs font-mono font-semibold text-sky-700 dark:text-sky-400">
                    3-Step Implementation Blueprint
                  </div>
                  <ol className="space-y-2.5">
                    {practiceSpec.structuredSteps.map((s, idx) => (
                      <li key={s.step} className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          0{idx + 1}. {s.step}:{' '}
                        </span>
                        {s.detail}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Live Test Case Output Panel */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                      <Terminal className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      Unit Test Runner ({practiceSpec.testCases.length} cases)
                    </span>
                    {currentTestRun && (
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums ${
                          currentTestRun.allPassed
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {currentTestRun.results.filter((r) => r.passed).length} / {practiceSpec.testCases.length} Passed
                      </span>
                    )}
                  </div>

                  {currentTestRun?.compileError && (
                    <div className="rounded-md border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs font-mono text-rose-800 dark:text-rose-300">
                      Error: {currentTestRun.compileError}
                    </div>
                  )}

                  {!currentTestRun ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Implement <code className="font-mono font-semibold text-slate-800 dark:text-slate-200">{practiceSpec.functionName}</code> on the right and click Run Tests to execute all unit tests in-browser.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {currentTestRun.results.map((res, idx) => (
                        <div key={idx} className="py-2 first:pt-0 last:pb-0 space-y-1 text-xs font-mono">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                              {res.passed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />
                              )}
                              {res.label}
                            </span>
                            <span className={res.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                              {res.passed ? 'PASS' : 'FAIL'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 pl-5 break-all">
                            Expected: <span className="text-slate-900 dark:text-slate-100">{res.expected}</span>
                            {' · '}
                            Actual: <span className={res.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>{res.actual}</span>
                          </div>
                          {res.error && (
                            <div className="text-[11px] text-rose-700 dark:text-rose-300 pl-5">
                              Exception: {res.error}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Editable JS Practice Editor */}
              <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800 bg-slate-900/90">
                  <div className="text-xs font-mono text-slate-300">
                    JavaScript · fn <span className="text-sky-400 font-semibold">{practiceSpec.functionName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetStarter}
                      className="px-2.5 py-1 rounded-md border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                    >
                      Reset Starter
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadSolution}
                      className="px-2.5 py-1 rounded-md border border-slate-700 text-xs font-medium text-sky-300 hover:bg-slate-800 transition-colors"
                    >
                      Load Solution
                    </button>
                    <button
                      type="button"
                      onClick={handleRunPracticeTests}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition-colors"
                    >
                      <Play className="w-3 h-3" aria-hidden="true" />
                      Run Tests
                    </button>
                  </div>
                </div>
                <textarea
                  value={currentEditorCode}
                  onChange={(e) =>
                    setUserCodeByAlgo((prev) => ({ ...prev, [algorithm.id]: e.target.value }))
                  }
                  spellCheck={false}
                  aria-label={`JavaScript editor for ${practiceSpec.functionName}`}
                  rows={15}
                  className="w-full flex-1 p-4 bg-slate-950 text-slate-100 font-mono text-xs leading-6 focus:outline-hidden resize-y"
                />
              </div>
            </div>

            {/* Platform Practice Ladder */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Platform Practice Ladder (LeetCode · NeetCode · CSES · Grind 75)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Reinforce {algorithm.shortName} across progressive difficulty drills.
                </p>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {practiceSpec.platformDrills.map((drill) => (
                  <div
                    key={`${drill.platform}-${drill.number}-${drill.title}`}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                          {drill.platform} {drill.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {drill.title}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            drill.difficulty === 'Easy'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : drill.difficulty === 'Medium'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {drill.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{drill.focus}</p>
                    </div>
                    {drill.trainerSlug && (
                      <button
                        type="button"
                        onClick={() => handleOpenProblemTrainer(drill.trainerSlug!)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        Open in Trainer
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Linked DSA Topics & Problems Solvable With This Algorithm */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
              DSA Topics & Interview Problems Solved Using {algorithm.shortName}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Launch any problem directly in the full-spec Solution Trainer or jump to its interactive 5-Stage Practice Lab.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {algorithm.linkedTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleOpenTopicInBank(topic)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/40 text-xs font-semibold text-sky-800 dark:text-sky-300 hover:border-sky-400 whitespace-nowrap"
              >
                Topic: {topic}
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {linkedProblems.map((prob) => {
            const isMastered = masteredSlugs.includes(prob.slug);
            const topCompany = [...prob.bigTechFrequency].sort(
              (a, b) => b.frequencyScore - a.frequencyScore
            )[0];

            return (
              <div
                key={prob.slug}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      #{prob.number}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {prob.title}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        prob.difficulty === 'Easy'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : prob.difficulty === 'Medium'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{prob.topicCategory}</span>
                    {isMastered && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                        · <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Mastered
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                    {prob.fullDescription || prob.promptSummary}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>Pattern: {prob.primaryPattern}</span>
                    {topCompany && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-700 dark:text-sky-400 font-semibold">
                          Top Asked: {topCompany.company} {topCompany.frequencyScore}%
                        </span>
                      </>
                    )}
                    {prob.studySheets && prob.studySheets.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{prob.studySheets.join(' · ')}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {prob.labProblemId && (
                    <button
                      type="button"
                      onClick={() => selectProblem(prob.labProblemId!)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      5-Stage Lab
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenProblemTrainer(prob.slug)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
                  >
                    Solve & Train
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Multi-Pass Intelligence Engine Graph Connections (All 113 Algorithms) */}
      <section
        aria-label="Multi-Pass Intelligence Engine connections for this algorithm"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-sky-700 dark:text-sky-400">
              <Network className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>MULTI-PASS INTELLIGENCE GRAPH LINKS</span>
            </div>
            <h2 className="text-sm font-display font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              Connected Topics, Code Tiers, Patterns &amp; Practice Missions
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {algoIntel.activePasses}/6 passes · {algoIntel.reliabilityLabel} · {algoIntel.latencyMs} ms
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {algoIntel.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                const a = item.action;
                if (a.type === 'algorithm') {
                  setSelectedAlgoId(a.algorithmId);
                  return;
                }
                if (a.type === 'game') {
                  openGame(a.target);
                  return;
                }
                if (a.type === 'curriculum-topic') {
                  setPendingGlobalSearchTarget({
                    view: 'workspace',
                    subSection: a.topicId,
                    docId: item.id,
                    title: item.title,
                  });
                  setActiveView('workspace');
                  return;
                }
                if (a.type === 'pattern28') {
                  setPendingGlobalSearchTarget({
                    view: 'roadmap',
                    subSection: a.patternId,
                    docId: item.id,
                    title: item.title,
                  });
                  setActiveView('roadmap');
                  return;
                }
                if (a.type === 'view') {
                  setPendingGlobalSearchTarget({
                    view: a.view,
                    subSection: a.subSection,
                    docId: item.id,
                    title: item.title,
                  });
                  setActiveView(a.view);
                }
              }}
              className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1 hover:border-sky-500 transition-colors min-w-0"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-sky-700 dark:text-sky-400">
                <span className="truncate font-semibold">{item.relationLabel}</span>
                <span className="tabular-nums shrink-0">{item.confidencePct}%</span>
              </div>
              <div className="flex items-start justify-between gap-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <span className="line-clamp-2">{item.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" aria-hidden="true" />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {item.subtitle}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Senior Architect DFD & Use-Case Review + Student Zero-to-Expertise Self-Rating */}
      <MasteryReviewPanel
        entityKey={`algo:${algorithm.id}`}
        entityTitle={algorithm.name}
        entityKind="algorithm"
        codeLevelDfd={upgradeSpec.codeLevelDfd}
        realWorldUseCases={upgradeSpec.realWorldUseCases}
        challengesFaced={upgradeSpec.challengesFaced}
        verifiedChecklist={[
          { label: 'Simple Analogy', detail: tutorGuide ? 'Verified · 30s Script' : 'Core Model' },
          { label: 'Visual & Trace', detail: `${algorithm.frames.length} Interactive Frames` },
          { label: 'Unit-Tested Lab', detail: `${practiceSpec?.testCases.length ?? 0} Live JS Cases` },
          { label: 'Follow-Up Twists', detail: `${tutorGuide?.followUpTwists.length ?? 0} Recall Traps` },
        ]}
      />
        </>
      )}

      <TopicBridgeBar studioId="algorithms" />
    </div>
  );
}
