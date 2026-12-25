import type { AlgorithmCategory } from './algorithmsCatalog';

export type DsaDomainId =
  | 'arrays-strings'
  | 'linear-search'
  | 'trees-graphs'
  | 'dp-greedy-math'
  | 'systems-db';

export interface DsaDomainDefinition {
  id: DsaDomainId;
  order: number;
  label: string;
  shortLabel: string;
  summary: string;
  algorithmCategories: AlgorithmCategory[];
  curriculumTopicIds: string[];
  pattern28Ids: string[];
  guideTopicIds: string[];
  lineByLinePatternIds: string[];
}

/**
 * Single canonical 5-domain DSA & Pattern taxonomy bridging all five parallel
 * study collections in PatternForge without duplicating any content:
 *  - 14 Algorithm Studio categories (113 algorithms)
 *  - 22 Curriculum Workbench topics
 *  - 28 Roadmap Patterns
 *  - 20 Senior Mastery Guide HTML topics (+ 450 problems)
 *  - 20 Line-by-Line Coding Patterns
 */
export const DSA_DOMAINS: DsaDomainDefinition[] = [
  {
    id: 'arrays-strings',
    order: 1,
    label: 'Arrays, Strings & Windows',
    shortLabel: 'Arrays & Strings',
    summary:
      'Hash lookups, prefix sums, two pointers, sliding windows, intervals, matrix scans, and exact/fuzzy string matching.',
    algorithmCategories: ['Array & String Patterns', 'Advanced String Algorithms'],
    curriculumTopicIds: [
      'arrays-hashing',
      'two-pointers',
      'sliding-window',
      'prefix-sum-diff-array',
      'exact-string-matching',
      'ngram-fuzzy-candidate-retrieval',
    ],
    pattern28Ids: [
      'hashmap-hashset-lookup',
      'prefix-sum-difference-array',
      'two-pointers-opposite-ends',
      'two-pointers-same-direction',
      'fixed-sliding-window',
      'dynamic-sliding-window',
      'kadanes-algorithm',
      'cyclic-sort',
      'merge-intervals',
      'matrix-traversal-simulation',
    ],
    guideTopicIds: ['arrays-prefix', 'strings', 'two-pointers', 'sliding-window'],
    lineByLinePatternIds: ['two-pointers', 'sliding-window', 'cyclic-sort', 'merge-intervals'],
  },
  {
    id: 'linear-search',
    order: 2,
    label: 'Search, Sort, Lists & Range',
    shortLabel: 'Search & Linear',
    summary:
      'Binary search over indices or answers, sorting, linked lists, monotonic stacks/deques, and range-query trees.',
    algorithmCategories: ['Searching & Sorting', 'Range Queries & Advanced Trees'],
    curriculumTopicIds: [
      'stacks-monotonic-stack',
      'queues-monotonic-deque',
      'sorting-algorithms',
      'linked-lists',
      'binary-search',
      'segment-fenwick-trees',
    ],
    pattern28Ids: [
      'fast-slow-pointers',
      'in-place-linked-list-reversal',
      'monotonic-stack',
      'monotonic-deque',
      'modified-binary-search',
      'binary-search-on-answer',
    ],
    guideTopicIds: ['big-o', 'binary-search', 'linked-lists', 'stacks-queues'],
    lineByLinePatternIds: [
      'fast-slow-pointers',
      'in-place-linked-list-reversal',
      'modified-binary-search',
    ],
  },
  {
    id: 'trees-graphs',
    order: 3,
    label: 'Trees, Heaps & Graphs',
    shortLabel: 'Trees & Graphs',
    summary:
      'Priority queues, top-K & k-way merges, DFS/BFS traversals, tries, topological sort, union-find, and shortest paths.',
    algorithmCategories: ['Tree & Graph Traversal', 'Advanced Graph Algorithms'],
    curriculumTopicIds: ['trees-bst-nary', 'tries-radix', 'heaps-priority-queues', 'graphs-traversal-dsu'],
    pattern28Ids: [
      'top-k-elements-heap',
      'two-heaps',
      'k-way-merge',
      'tree-dfs',
      'tree-bfs',
      'trie-prefix-tree',
      'graph-bfs-multi-source',
      'topological-sort',
      'union-find-disjoint-set',
      'shortest-path-weighted',
    ],
    guideTopicIds: [
      'trees-bst',
      'bst',
      'heaps',
      'tries',
      'graphs-bfs-dfs',
      'topo-dsu',
      'shortest-paths',
    ],
    lineByLinePatternIds: [
      'two-heaps',
      'top-k-elements',
      'k-way-merge',
      'islands-matrix-traversal',
      'breadth-first-search',
      'depth-first-search',
      'topological-sort',
    ],
  },
  {
    id: 'dp-greedy-math',
    order: 4,
    label: 'DP, Greedy & Math',
    shortLabel: 'DP & Math',
    summary:
      'Recursion, backtracking, greedy choices, 1D/2D/advanced dynamic programming, bitmasks, number theory, and heuristics.',
    algorithmCategories: [
      'Optimization & Decision Making',
      'Advanced Dynamic Programming',
      'Number Theory & Geometry',
      'Randomized & Heuristic Algorithms',
      'Specialized Algorithms',
    ],
    curriculumTopicIds: [
      'recursion-divide-conquer',
      'backtracking',
      'greedy-algorithms',
      'dynamic-programming',
      'bit-manipulation',
      'confident-fuzzy-reranking',
    ],
    pattern28Ids: ['backtracking', 'dynamic-programming'],
    guideTopicIds: ['backtracking', 'greedy-intervals', 'dp-1d-knapsack', 'dp-2d-advanced', 'seg-bit-math'],
    lineByLinePatternIds: [
      'fibonacci-numbers',
      'subsets-backtracking',
      'knapsack-01',
      'palindromic-subsequence',
      'longest-common-substring',
      'bitwise-xor',
    ],
  },
  {
    id: 'systems-db',
    order: 5,
    label: 'Systems & DB Algorithms',
    shortLabel: 'Systems & DB',
    summary:
      'Probabilistic sketches, caching/memory structures, storage & query engines, and distributed consensus protocols.',
    algorithmCategories: [
      'Probabilistic & Memory Systems',
      'Database Storage & Query Engines',
      'Distributed Systems & Consensus',
    ],
    curriculumTopicIds: [],
    pattern28Ids: [],
    guideTopicIds: [],
    lineByLinePatternIds: [],
  },
];

export const DSA_DOMAIN_BY_ID: Record<DsaDomainId, DsaDomainDefinition> = DSA_DOMAINS.reduce(
  (acc, domain) => {
    acc[domain.id] = domain;
    return acc;
  },
  {} as Record<DsaDomainId, DsaDomainDefinition>
);

const ALGO_CATEGORY_TO_DOMAIN = new Map<AlgorithmCategory, DsaDomainId>();
const CURRICULUM_TO_DOMAIN = new Map<string, DsaDomainId>();
const PATTERN28_TO_DOMAIN = new Map<string, DsaDomainId>();
const GUIDE_TOPIC_TO_DOMAIN = new Map<string, DsaDomainId>();
const LINE_BY_LINE_TO_DOMAIN = new Map<string, DsaDomainId>();

for (const domain of DSA_DOMAINS) {
  for (const cat of domain.algorithmCategories) ALGO_CATEGORY_TO_DOMAIN.set(cat, domain.id);
  for (const id of domain.curriculumTopicIds) CURRICULUM_TO_DOMAIN.set(id, domain.id);
  for (const id of domain.pattern28Ids) PATTERN28_TO_DOMAIN.set(id, domain.id);
  for (const id of domain.guideTopicIds) GUIDE_TOPIC_TO_DOMAIN.set(id, domain.id);
  for (const id of domain.lineByLinePatternIds) LINE_BY_LINE_TO_DOMAIN.set(id, domain.id);
}

export function getDomainForAlgorithmCategory(category: AlgorithmCategory): DsaDomainId {
  return ALGO_CATEGORY_TO_DOMAIN.get(category) ?? 'arrays-strings';
}

export function getCategoriesForDomain(domainId: 'All' | DsaDomainId): AlgorithmCategory[] {
  if (domainId === 'All') {
    return DSA_DOMAINS.flatMap((d) => d.algorithmCategories);
  }
  return DSA_DOMAIN_BY_ID[domainId].algorithmCategories;
}

export function getDomainForCurriculumTopic(topicId: string): DsaDomainId | undefined {
  return CURRICULUM_TO_DOMAIN.get(topicId);
}

export function getDomainForPattern28(patternId: string): DsaDomainId | undefined {
  return PATTERN28_TO_DOMAIN.get(patternId);
}

export function getDomainForGuideTopic(guideTopicId: string): DsaDomainId | undefined {
  return GUIDE_TOPIC_TO_DOMAIN.get(guideTopicId);
}

export function getDomainForLineByLinePattern(patternId: string): DsaDomainId | undefined {
  return LINE_BY_LINE_TO_DOMAIN.get(patternId);
}
