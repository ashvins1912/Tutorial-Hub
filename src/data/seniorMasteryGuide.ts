import rawGuide from './seniorMasteryGuide.json';

export type GuideLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type GuideDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface GuideTopicPattern {
  name: string;
  when: string;
  time: string;
  space: string;
}

export interface GuideCodeVariant {
  idea: string;
  time: string;
  space: string;
  code: string;
}

export interface GuideCanonicalProblem {
  name: string;
  statement: string;
  edgeCases: string[];
  dryRunTitle: string;
  dryRunColumns: string[];
  dryRunRows: string[][];
  bruteForce: GuideCodeVariant;
  bottleneck: string;
  optimal: GuideCodeVariant;
}

export interface GuidePracticeItem {
  name: string;
  difficulty: GuideDifficulty;
  hint: string;
}

export interface GuideTopic {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  level: GuideLevel;
  week: string;
  analogy: string;
  mentalModel: string;
  indications: string[];
  patterns: GuideTopicPattern[];
  problem: GuideCanonicalProblem;
  templateTitle: string;
  templateCode: string;
  practice: GuidePracticeItem[];
}

export interface GuideRoadmapEdge {
  from: string;
  to: string;
}

export interface GuideCheatSheetRow {
  signal: string;
  pattern: string;
  time: string;
  space: string;
  java: string;
  topicId: string;
}

export interface GuideBigOPoint {
  n: number;
  O_1: number;
  O_logN: number;
  O_N: number;
  O_NlogN: number;
  O_N2: number;
  O_2N: number;
}

export interface GuideConstraintRow {
  n: string;
  target: string;
  algos: string;
}

export interface GuideJavaToolkitRow {
  ds: string;
  java: string;
  ops: string;
  pitfall: string;
}

export interface GuideStudyPlanRow {
  week: string;
  level: string;
  topics: string;
  goal: string;
}

export interface GuideBruteForceFamily {
  family: string;
  when: string;
  bruteIdea: string;
  bruteComp: string;
  bottleneckQ: string;
  optimalJump: string;
}

export interface GuideKeywordRule {
  keyword: string;
  pattern: string;
  why: string;
  example: string;
}

export interface GuideProblemBankItem {
  id: number;
  name: string;
  topicId: string;
  topic: string;
  source: string;
  difficulty: GuideDifficulty;
  keyword: string;
  brute: string;
  optimal: string;
}

export interface GuideSdFrameworkStep {
  step: string;
  time: string;
  whatToDo: string;
  sayOutLoud: string;
}

export interface GuideSdEstimationNumber {
  metric: string;
  value: string;
  usage: string;
}

export interface GuideSdTradeoffRow {
  decision: string;
  optionA: string;
  optionB: string;
}

export interface GuideSdSubConcept {
  name: string;
  mechanics: string;
  ruleOfThumb: string;
}

export interface GuideSdQA {
  q: string;
  a: string;
}

export interface GuideSdCoreTopic {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  category: string;
  summary: string;
  diagram: string;
  keyPoints: string[];
  realWorld: string;
  whatIs: string;
  whyUsed: string;
  whenToUse: string;
  howItWorks: string;
  reasoning: string;
  failureModes: string;
  subConcepts: GuideSdSubConcept[];
  workedExample: string;
  interviewProbes: GuideSdQA[];
}

export interface GuideSdRealWorldApp {
  id: string;
  order: number;
  name: string;
  domain: string;
  difficulty: string;
  requirements: string;
  estimation: string;
  architecture: string;
  dataModel: string;
  deepDive: string[];
  interviewQA: GuideSdQA[];
}

export interface GuideSdEstimationFormula {
  metric: string;
  formula: string;
  example: string;
}

export interface GuideSdRedFlag {
  mistake: string;
  whyFails: string;
  sayInstead: string;
}

export interface GuideSystemDesign {
  interviewFramework: GuideSdFrameworkStep[];
  estimationNumbers: GuideSdEstimationNumber[];
  tradeoffMatrix: GuideSdTradeoffRow[];
  coreTopics: GuideSdCoreTopic[];
  realWorldApps: GuideSdRealWorldApp[];
  estimationFormulas: GuideSdEstimationFormula[];
  seniorRedFlags: GuideSdRedFlag[];
}

export interface GuideSqlExecutionStep {
  step: string;
  what: string;
  perfTip: string;
}

export interface GuideSqlQueryPattern {
  id: string;
  title: string;
  category: string;
  summary: string;
  diagram: string;
  optimalSql: string;
  keyPoints: string[];
}

export interface GuideSqlAntiPattern {
  bad: string;
  why: string;
  optimal: string;
}

export interface GuideSeniorDbQuestion {
  q: string;
  naive: string;
  optimal: string;
}

export interface GuideSqlCookbookEntry {
  title: string;
  whyOptimal: string;
  sql: string;
}

export interface GuideExplainWalkthrough {
  title: string;
  badPlan: string;
  goodPlan: string;
}

export interface GuideDbMastery {
  sqlExecutionOrder: GuideSqlExecutionStep[];
  sqlQueryPatterns: GuideSqlQueryPattern[];
  sqlAntiPatterns: GuideSqlAntiPattern[];
  seniorDbQuestions: GuideSeniorDbQuestion[];
  sqlCookbook: GuideSqlCookbookEntry[];
  explainWalkthrough: GuideExplainWalkthrough;
}

export interface GuideCustomDataStructure {
  id: string;
  order: number;
  name: string;
  frequency: string;
  signal: string;
  complexity: string;
  architecture: string;
  javaCode: string;
  seniorFollowUp: string;
}

export interface GuideRubricRow {
  round: string;
  junior3Yr: string;
  senior10Yr: string;
}

export interface GuideLearningTip {
  title: string;
  how: string;
}

export interface GuideInterviewScript {
  round: string;
  opening: string;
  clarify: string;
  reasoning: string;
  pushback: string;
  closing: string;
}

export interface GuideNinetyDayPhase {
  phase: string;
  focus: string;
  daily: string;
}

export interface GuideSeniorPlaybook {
  rubricComparison: GuideRubricRow[];
  learningTips: GuideLearningTip[];
  interviewScripts: GuideInterviewScript[];
  ninetyDayPlan: GuideNinetyDayPhase[];
}

export interface SeniorMasteryGuideData {
  topics: GuideTopic[];
  roadmapEdges: GuideRoadmapEdge[];
  cheatSheet: GuideCheatSheetRow[];
  bigOChart: GuideBigOPoint[];
  constraintsTable: GuideConstraintRow[];
  javaToolkit: GuideJavaToolkitRow[];
  studyPlan: GuideStudyPlanRow[];
  bruteForcePlaybook: GuideBruteForceFamily[];
  keywordDecoder: GuideKeywordRule[];
  problemBank: GuideProblemBankItem[];
  systemDesign: GuideSystemDesign;
  dbGuide: GuideDbMastery;
  customDataStructures: GuideCustomDataStructure[];
  seniorPlaybook: GuideSeniorPlaybook;
}

export const SENIOR_MASTERY_GUIDE = rawGuide as SeniorMasteryGuideData;

export const GUIDE_CALLOUT_NOTES = {
  bruteForceFirst: {
    title: 'How to Think Brute Force First on Any Unseen Problem',
    body: 'Ask: "If I had infinite CPU time, what exact space would I enumerate — all pairs, all subarrays, all possible answer values, all subsets, or all paths?" Write that brute-force complexity first, compare it against constraint N, then eliminate the inner loop\'s repeated work.',
  },
  problemBankIntro: {
    title: 'Complete Top-450 Interview Problem Bank (LeetCode / NeetCode / GFG 450 / CodeChef)',
    body: 'All 450 distinct problems mapped across 20 topics with exact trigger keywords, brute-force baselines, and optimal Java patterns. Filter by topic, difficulty, source, or solved status — progress saves automatically in your browser.',
  },
  systemDesignIntro: {
    title: 'How to Win Any 45-Minute System Design Interview',
    body: 'Never jump straight to drawing boxes! Lead the conversation through the 6 structured stages below, state tradeoffs explicitly ("Why X over Y?"), and proactively spot your own bottlenecks before the interviewer asks.',
  },
  dailyHabit: {
    title: 'Daily Habit to Become an Expert',
    body: 'For every problem, spend 10 minutes on Stage 1-3 (read constraints, identify keywords, state brute force, spot the bottleneck, dry-run on paper) BEFORE writing Java. Re-solve any problem you needed a hint on 3 days later from a blank screen.',
  },
} as const;

export const GUIDE_LEVEL_META: readonly { id: GuideLevel; label: string }[] = [
  { id: 'Beginner', label: 'Level 1: Foundations, Arrays, Strings & Linear Patterns (Weeks 1-3)' },
  { id: 'Intermediate', label: 'Level 2: Backtracking, Trees, BST, Heaps, Tries, Greedy & Graphs (Weeks 4-6)' },
  { id: 'Advanced', label: 'Level 3: Shortest Paths, All 10 DP Families, SegTree, BIT & Math (Weeks 6-8)' },
];

export const GUIDE_TOPICS = SENIOR_MASTERY_GUIDE.topics;
export const GUIDE_TOPIC_BY_ID: ReadonlyMap<string, GuideTopic> = new Map(
  GUIDE_TOPICS.map((topic) => [topic.id, topic])
);

export function resolveGuideTopicId(topicId: string): string {
  if (GUIDE_TOPIC_BY_ID.has(topicId)) return topicId;
  return GUIDE_TOPICS[0]?.id ?? '';
}

export function filterGuideTopics(
  topics: readonly GuideTopic[],
  level: 'All' | GuideLevel,
  query: string
): GuideTopic[] {
  const needle = query.trim().toLowerCase();
  return topics.filter((t) => {
    if (level !== 'All' && t.level !== level) return false;
    if (!needle) return true;
    const haystack = [
      t.title,
      t.shortTitle,
      t.week,
      t.analogy,
      t.mentalModel,
      ...t.indications,
      ...t.patterns.flatMap((p) => [p.name, p.when]),
      t.problem.name,
      t.problem.statement,
      t.templateTitle,
      ...t.practice.map((p) => p.name),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function filterKeywordRules(
  rules: readonly GuideKeywordRule[],
  query: string
): GuideKeywordRule[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...rules];
  return rules.filter((r) =>
    `${r.keyword} ${r.pattern} ${r.why} ${r.example}`.toLowerCase().includes(needle)
  );
}

export function filterProblemBank(
  problems: readonly GuideProblemBankItem[],
  opts: {
    query?: string;
    difficulty?: 'All' | GuideDifficulty;
    status?: 'All' | 'Todo' | 'Solved';
    topicId?: string;
    solvedIds?: Readonly<Record<string, boolean>>;
  }
): GuideProblemBankItem[] {
  const needle = (opts.query ?? '').trim().toLowerCase();
  const diff = opts.difficulty ?? 'All';
  const status = opts.status ?? 'All';
  const topicId = opts.topicId ?? 'all';
  const solvedMap = opts.solvedIds ?? {};

  return problems.filter((p) => {
    if (diff !== 'All' && p.difficulty !== diff) return false;
    if (topicId !== 'all' && p.topicId !== topicId) return false;
    const isSolved = Boolean(solvedMap[String(p.id)]);
    if (status === 'Solved' && !isSolved) return false;
    if (status === 'Todo' && isSolved) return false;
    if (!needle) return true;
    return `${p.name} ${p.source} ${p.topic} ${p.keyword} ${p.brute} ${p.optimal}`
      .toLowerCase()
      .includes(needle);
  });
}

export function filterRealWorldApps(
  apps: readonly GuideSdRealWorldApp[],
  query: string
): GuideSdRealWorldApp[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...apps];
  return apps.filter((a) =>
    `${a.name} ${a.domain} ${a.difficulty} ${a.requirements} ${a.architecture} ${a.dataModel}`
      .toLowerCase()
      .includes(needle)
  );
}

export function paginateSlice<T>(items: readonly T[], page: number, pageSize: number): {
  items: T[];
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const totalPages = Math.max(1, Math.ceil(items.length / Math.max(1, pageSize)));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(items.length, startIndex + pageSize);
  return {
    items: items.slice(startIndex, endIndex),
    currentPage,
    totalPages,
    startIndex,
    endIndex,
  };
}

export function computeGuideLevelCounts(topics: readonly GuideTopic[]): Record<GuideLevel, number> {
  return topics.reduce<Record<GuideLevel, number>>(
    (acc, t) => {
      acc[t.level] = (acc[t.level] ?? 0) + 1;
      return acc;
    },
    { Beginner: 0, Intermediate: 0, Advanced: 0 }
  );
}

export function computeRoadmapLayers(
  topics: readonly GuideTopic[],
  edges: readonly GuideRoadmapEdge[]
): { level: number; topicIds: string[] }[] {
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  topics.forEach((t) => {
    inDegree.set(t.id, 0);
    adj.set(t.id, []);
  });
  edges.forEach((e) => {
    if (!inDegree.has(e.from) || !inDegree.has(e.to)) return;
    adj.get(e.from)!.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  });

  const depth = new Map<string, number>();
  const queue: string[] = [];
  topics.forEach((t) => {
    if ((inDegree.get(t.id) ?? 0) === 0) {
      depth.set(t.id, 0);
      queue.push(t.id);
    }
  });

  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    const uDepth = depth.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      depth.set(v, Math.max(depth.get(v) ?? 0, uDepth + 1));
      inDegree.set(v, (inDegree.get(v) ?? 0) - 1);
      if (inDegree.get(v) === 0) queue.push(v);
    }
  }

  const byLayer = new Map<number, string[]>();
  topics.forEach((t) => {
    const d = depth.get(t.id) ?? 0;
    const list = byLayer.get(d) ?? [];
    list.push(t.id);
    byLayer.set(d, list);
  });

  return [...byLayer.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([level, topicIds]) => ({ level, topicIds }));
}
