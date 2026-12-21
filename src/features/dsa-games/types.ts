export type GameTier = 'foundations' | 'patterns' | 'mastery';

export type ComplexityClass =
  | 'O(1)'
  | 'O(log N)'
  | 'O(N)'
  | 'O(N log N)'
  | 'O(N²)'
  | 'O(N² log N)'
  | 'O(N · 2^N)'
  | 'O(N² · 2^N)'
  | 'O(2^N)';

export type FoundationSlotId = 'budget' | 'structure' | 'invariant';

export type PipelineSlotId = 'init' | 'loop' | 'transition' | 'return';

export type GameGrade = 'S' | 'A' | 'B' | 'C';

export type StageId = 'foundation' | 'pipeline' | 'code';

export type GameShellState = 'title' | 'playing' | 'paused' | 'gameover';

export interface FoundationCard {
  id: string;
  label: string;
  detail: string;
  /** Correct slot if optimal; null if this card is a distractor trap. */
  targetSlot: FoundationSlotId | null;
  explanation: string;
}

export interface PipelineBlock {
  id: string;
  label: string;
  codeHint: string;
  /** Correct ordered slot if optimal; null if this block is a distractor trap. */
  targetSlot: PipelineSlotId | null;
  explanation: string;
}

export interface CodeTestCase {
  id: string;
  label: string;
  args: unknown[];
  expected: unknown;
  hidden?: boolean;
  /** Optional unordered comparison (e.g., pair indices can match in any order). */
  unorderedArray?: boolean;
}

export interface BenchmarkSpec {
  /** Input sizes N to run in ascending order for empirical slope detection. */
  sizes: number[];
  /** JS expression string evaluated inside the worker to generate args array for size N. */
  generatorCode: string;
  /** Minimum inner repeats per size so sub-millisecond functions become measurable. */
  repeatsBySize?: number[];
}

export interface DsaGameChallenge {
  topic?: string;
  id: string;
  number: number;
  title: string;
  pattern: string;
  tier: GameTier;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  summary: string;
  constraints: string[];
  desiAnalogy: {
    hook: string;
    intuition: string;
  };
  examples: Array<{
    input: string;
    output: string;
    note?: string;
  }>;
  targetTime: ComplexityClass;
  targetSpace: ComplexityClass;
  bruteTime: ComplexityClass;
  bruteSpace: ComplexityClass;
  foundationPrompt: string;
  foundationCards: FoundationCard[];
  pipelinePrompt: string;
  pipelineBlocks: PipelineBlock[];
  functionName: string;
  starterCode: string;
  referenceSolution: string;
  hints: string[];
  testCases: CodeTestCase[];
  benchmark: BenchmarkSpec;
  complexityTips: {
    time: string;
    space: string;
  };
  /** Optional special comparator name implemented safely inside runner. */
  compareMode?: 'exact' | 'unordered-array';
  bruteSolution?: string;
  sourceMeta?: {
    platform: string;
    query: string;
    url?: string;
    citations: Array<{ url: string; title: string }>;
    importedAt: string;
  };
}

export interface TestCaseResult {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  actual?: unknown;
  expected?: unknown;
  error?: string;
  durationMs: number;
}

export interface EmpiricalPoint {
  size: number;
  avgMs: number;
  repeats: number;
}

export interface ComplexityVerdict {
  unmeasured?: boolean;
  detectedTime: ComplexityClass;
  detectedSpace: ComplexityClass;
  targetTime: ComplexityClass;
  targetSpace: ComplexityClass;
  timeOptimal: boolean;
  spaceOptimal: boolean;
  timeReason: string;
  spaceReason: string;
  empiricalTimeClass: ComplexityClass | null;
  empiricalRatio: number | null;
  empiricalPoints: EmpiricalPoint[];
}

export interface SubmissionResult {
  ok: boolean;
  compileError?: string;
  timedOut?: boolean;
  runtimeError?: string;
  passedCount: number;
  totalCount: number;
  testResults: TestCaseResult[];
  complexity: ComplexityVerdict;
  totalRuntimeMs: number;
  submittedAt: string;
}

export interface ScoreBreakdown {
  foundationPoints: number;
  pipelinePoints: number;
  correctnessPoints: number;
  timePoints: number;
  spacePoints: number;
  bonusPoints: number;
  streakMultiplier: number;
  totalPoints: number;
  grade: GameGrade;
}

export interface ChallengeRecord {
  challengeId: string;
  completed: boolean;
  bestScore: number;
  bestGrade: GameGrade;
  foundationCleared: boolean;
  foundationMistakes: number;
  pipelineCleared: boolean;
  pipelineMistakes: number;
  codePassed: boolean;
  bestTimeComplexity: ComplexityClass | null;
  bestSpaceComplexity: ComplexityClass | null;
  hintsUsed: number;
  attempts: number;
  savedCode: string;
  lastPlayedAt: string;
}

export type BadgeRarity = 'core' | 'rare' | 'legendary';

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  rarity: BadgeRarity;
  iconKey:
    | 'trophy'
    | 'compass'
    | 'layers'
    | 'shield'
    | 'zap'
    | 'target'
    | 'feather'
    | 'flame'
    | 'sparkles'
    | 'award'
    | 'graduation'
    | 'crown'
    | 'globe'
    | 'server'
    | 'database'
    | 'brain';
  ruleText: string;
}

export interface DsaGamesPersistedState {
  version: 1;
  totalScore: number;
  xp: number;
  currentStreak: number;
  bestStreak: number;
  unlockedBadgeIds: string[];
  records: Record<string, ChallengeRecord>;
  customChallenges?: DsaGameChallenge[];
  sdClearedIds?: string[];
  sqlClearedIds?: string[];
  masteredTopicIds?: string[];
  quizDomainsCleared?: string[];
  quizBestScore?: number;
  muted: boolean;
}

/* ---------- 2D / 3D Visualizer Types ---------- */
export interface VizStep {
  title: string;
  explanation: string;
  values: Array<string | number>;
  activeIndices?: number[];
  compareIndices?: number[];
  doneIndices?: number[];
  pointers?: Array<{ index: number; label: string; color: 'sky' | 'emerald' | 'amber' | 'rose' }>;
  windowRange?: [number, number];
  stateChips?: Array<{ label: string; value: string }>;
  grid?: {
    rows: number;
    cols: number;
    cells: string[][];
    visited: boolean[][];
    current?: [number, number];
  };
}

/* ---------- System Design Live-Ops Crisis Simulator Types ---------- */
export type MitigationLayer = 'edge' | 'gateway' | 'compute' | 'cache' | 'queue' | 'database';

export interface SystemMitigation {
  id: string;
  name: string;
  layer: MitigationLayer;
  cost: number;
  shortEffect: string;
  why: string;
  /** Positive reduces load/latency/errors. */
  rpsCapacityBoost: number;
  latencyDeltaMs: number;
  errorRateDeltaPct: number;
  dbCpuDeltaPct: number;
  tags: string[];
  isTrap?: boolean;
  trapReason?: string;
}

export interface SystemTestCase {
  id: string;
  name: string;
  description: string;
  requiredTags?: string[];
  forbiddenTags?: string[];
  maxLatencyMs?: number;
  maxErrorPct?: number;
  maxDbCpuPct?: number;
  minRpsCapacity?: number;
  failReason: string;
  passReason: string;
}

export interface SystemCrisisScenario {
  id: string;
  number: number;
  title: string;
  flashAlert: string;
  subtitle: string;
  severity: 'P0' | 'P1';
  incomingRps: number;
  budget: number;
  baseMetrics: {
    rpsCapacity: number;
    latencyMs: number;
    errorRatePct: number;
    dbCpuPct: number;
  };
  incidentStory: string;
  mitigations: SystemMitigation[];
  testCases: SystemTestCase[];
  optimalSummary: string;
}

export interface SystemSimEvaluation {
  rpsCapacity: number;
  latencyMs: number;
  errorRatePct: number;
  dbCpuPct: number;
  uptimePct: number;
  budgetUsed: number;
  overBudget: boolean;
  testResults: Array<{
    id: string;
    name: string;
    passed: boolean;
    message: string;
  }>;
  allPassed: boolean;
  score: number;
  grade: GameGrade;
  trapWarnings: string[];
  nodeHealth: Record<MitigationLayer, 'nominal' | 'elevated' | 'critical'>;
}

/* ---------- SQL & Database Query Mastery Arena Types ---------- */
export type SqlCategory = 'DDL' | 'DML' | 'Operators' | 'Joins & Group' | 'Window & CTE';

export interface SqlTableFixture {
  name: string;
  columns: Array<{ name: string; type: string; key?: string }>;
  rows: Array<Record<string, string | number | null>>;
}

export interface SqlGameChallenge {
  id: string;
  number: number;
  title: string;
  category: SqlCategory;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  goalSummary: string;
  tables: SqlTableFixture[];
  starterSql: string;
  optimalSql: string;
  hints: string[];
  clauseBlocks: string[];
  expectedHeaders?: string[];
  expectedRows?: Array<Array<string | number | null>>;
  /** Rule checks evaluated case-insensitively on stripped SQL. */
  requiredPatterns: Array<{ regexSource: string; label: string; tip: string }>;
  forbiddenPatterns?: Array<{ regexSource: string; label: string; warning: string }>;
  explanation: string;
}

export interface SqlJudgeResult {
  passed: boolean;
  score: number;
  grade: GameGrade;
  checks: Array<{ label: string; passed: boolean; message: string }>;
  warnings: string[];
  resultHeaders?: string[];
  resultRows?: Array<Array<string | number | null>>;
  expectedHeaders?: string[];
  expectedRows?: Array<Array<string | number | null>>;
}

/* ---------- Quiz Blitz Types ---------- */
export type QuizDomain =
  | 'DSA'
  | 'System Design'
  | 'Case Studies'
  | 'SQL & DB'
  | 'OS Internals'
  | 'Networking'
  | 'Cloud & DevOps'
  | 'OOD & SOLID'
  | 'AI Engineering'
  | 'Desi Models'
  | 'FDE';

export interface QuizQuestionItem {
  id: string;
  domain: QuizDomain;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  /** Optional reference ID linking to a specific pattern, concept, case study, or module for mastery tracking. */
  sourceRefId?: string;
  /** Optional direct navigation link back to the source lesson/studio. */
  contentView?: string;
  contentLabel?: string;
  contentSubSection?: string;
}

export type GameModeId = 'brain' | 'interview-games' | 'advanced' | 'coach' | 'reasoning' | 'arcade' | 'system-design' | 'sql' | 'quiz' | 'mastery';
