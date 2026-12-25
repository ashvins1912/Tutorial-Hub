import { CURRICULUM_TOPICS } from '../features/topics/data/curriculumIndex';
import { DSA28_PATTERNS } from './dsa28Patterns';
import { DSA28_TRICKY_TEMPLATES } from './dsa28PatternTemplates';
import { ALGORITHMS_CATALOG, ALL_PRACTICE_CHALLENGES } from './algorithmsCatalog';
import { ALGORITHM_TUTOR_GUIDES } from './algorithmTutorGuides';

export type SixPillarId =
  | 'explain'
  | 'understand'
  | 'visualize'
  | 'animate'
  | 'simulate'
  | 'curriculum28';

export interface SixPillarLinkMap {
  curriculumTopicId: string;
  curriculumTopicTitle: string;
  pattern28Id: string;
  pattern28Number: number;
  pattern28Title: string;
  algorithmId: string;
  algorithmShortName: string;
  hasTemplate: boolean;
  hasPractice: boolean;
  frameCount: number;
  hasTutorGuide: boolean;
}

/** Canonical mapping from every 28-Pattern ID -> (Curriculum topic ID, primary Algorithm Lab ID). */
export const PATTERN_28_CANONICAL_LINKS: Record<
  string,
  { curriculumTopicId: string; algorithmId: string }
> = {
  'hashmap-hashset-lookup': { curriculumTopicId: 'arrays-hashing', algorithmId: 'hash-table-probing' },
  'prefix-sum-difference-array': { curriculumTopicId: 'prefix-sum-diff-array', algorithmId: 'prefix-sum-hash' },
  'two-pointers-opposite-ends': { curriculumTopicId: 'two-pointers', algorithmId: 'two-pointers' },
  'two-pointers-same-direction': { curriculumTopicId: 'two-pointers', algorithmId: 'two-pointers' },
  'fixed-sliding-window': { curriculumTopicId: 'sliding-window', algorithmId: 'sliding-window' },
  'dynamic-sliding-window': { curriculumTopicId: 'sliding-window', algorithmId: 'sliding-window' },
  'kadanes-algorithm': { curriculumTopicId: 'arrays-hashing', algorithmId: 'kadanes-algorithm' },
  'cyclic-sort': { curriculumTopicId: 'sorting-algorithms', algorithmId: 'cyclic-sort' },
  'merge-intervals': { curriculumTopicId: 'heaps-priority-queues', algorithmId: 'heap-intervals' },
  'matrix-traversal-simulation': { curriculumTopicId: 'arrays-hashing', algorithmId: 'two-pointers' },
  'fast-slow-pointers': { curriculumTopicId: 'linked-lists', algorithmId: 'fast-slow-pointers' },
  'in-place-linked-list-reversal': { curriculumTopicId: 'linked-lists', algorithmId: 'fast-slow-pointers' },
  'monotonic-stack': { curriculumTopicId: 'stacks-monotonic-stack', algorithmId: 'monotonic-stack' },
  'monotonic-deque': { curriculumTopicId: 'queues-monotonic-deque', algorithmId: 'monotonic-deque' },
  'modified-binary-search': { curriculumTopicId: 'binary-search', algorithmId: 'binary-search' },
  'binary-search-on-answer': { curriculumTopicId: 'binary-search', algorithmId: 'binary-search' },
  'top-k-elements-heap': { curriculumTopicId: 'heaps-priority-queues', algorithmId: 'heapify-heapsort' },
  'two-heaps': { curriculumTopicId: 'heaps-priority-queues', algorithmId: 'dual-heaps-median' },
  'k-way-merge': { curriculumTopicId: 'heaps-priority-queues', algorithmId: 'heap-intervals' },
  'tree-dfs': { curriculumTopicId: 'trees-bst-nary', algorithmId: 'depth-first-search' },
  'tree-bfs': { curriculumTopicId: 'trees-bst-nary', algorithmId: 'tree-bfs-dfs' },
  'trie-prefix-tree': { curriculumTopicId: 'tries-radix', algorithmId: 'trie-prefix-autocomplete' },
  'graph-bfs-multi-source': { curriculumTopicId: 'graphs-traversal-dsu', algorithmId: 'tree-bfs-dfs' },
  'topological-sort': { curriculumTopicId: 'graphs-traversal-dsu', algorithmId: 'graph-topo-sort' },
  'union-find-disjoint-set': { curriculumTopicId: 'graphs-traversal-dsu', algorithmId: 'union-find-dsu' },
  'shortest-path-weighted': { curriculumTopicId: 'graphs-traversal-dsu', algorithmId: 'dijkstra-shortest-path' },
  backtracking: { curriculumTopicId: 'backtracking', algorithmId: 'backtracking-trie' },
  'dynamic-programming': { curriculumTopicId: 'dynamic-programming', algorithmId: 'dynamic-programming' },
};

/** Canonical mapping from every Curriculum topic ID -> primary 28-Pattern ID & Algorithm Lab ID. */
export const CURRICULUM_CANONICAL_LINKS: Record<
  string,
  { pattern28Id: string; algorithmId: string }
> = {
  'arrays-hashing': { pattern28Id: 'hashmap-hashset-lookup', algorithmId: 'prefix-sum-hash' },
  'two-pointers': { pattern28Id: 'two-pointers-opposite-ends', algorithmId: 'two-pointers' },
  'sliding-window': { pattern28Id: 'dynamic-sliding-window', algorithmId: 'sliding-window' },
  'prefix-sum-diff-array': { pattern28Id: 'prefix-sum-difference-array', algorithmId: 'prefix-sum-hash' },
  'stacks-monotonic-stack': { pattern28Id: 'monotonic-stack', algorithmId: 'monotonic-stack' },
  'queues-monotonic-deque': { pattern28Id: 'monotonic-deque', algorithmId: 'monotonic-deque' },
  'sorting-algorithms': { pattern28Id: 'cyclic-sort', algorithmId: 'merge-sort-divide-conquer' },
  'linked-lists': { pattern28Id: 'fast-slow-pointers', algorithmId: 'fast-slow-pointers' },
  'binary-search': { pattern28Id: 'modified-binary-search', algorithmId: 'binary-search' },
  'trees-bst-nary': { pattern28Id: 'tree-dfs', algorithmId: 'tree-bfs-dfs' },
  'tries-radix': { pattern28Id: 'trie-prefix-tree', algorithmId: 'trie-prefix-autocomplete' },
  'heaps-priority-queues': { pattern28Id: 'top-k-elements-heap', algorithmId: 'dual-heaps-median' },
  'recursion-divide-conquer': { pattern28Id: 'tree-dfs', algorithmId: 'merge-sort-divide-conquer' },
  backtracking: { pattern28Id: 'backtracking', algorithmId: 'backtracking-trie' },
  'greedy-algorithms': { pattern28Id: 'merge-intervals', algorithmId: 'greedy-algorithms' },
  'graphs-traversal-dsu': { pattern28Id: 'topological-sort', algorithmId: 'dijkstra-shortest-path' },
  'dynamic-programming': { pattern28Id: 'dynamic-programming', algorithmId: 'dynamic-programming' },
  'segment-fenwick-trees': { pattern28Id: 'prefix-sum-difference-array', algorithmId: 'fenwick-tree-bit' },
  'bit-manipulation': { pattern28Id: 'hashmap-hashset-lookup', algorithmId: 'bit-manipulation' },
  'exact-string-matching': { pattern28Id: 'fixed-sliding-window', algorithmId: 'kmp-rabin-karp' },
  'ngram-fuzzy-candidate-retrieval': { pattern28Id: 'trie-prefix-tree', algorithmId: 'kmp-rabin-karp' },
  'confident-fuzzy-reranking': { pattern28Id: 'top-k-elements-heap', algorithmId: 'kmp-rabin-karp' },
};

const TOPIC_BY_ID = new Map(CURRICULUM_TOPICS.map((t) => [t.id, t]));
const PATTERN_BY_ID = new Map(DSA28_PATTERNS.map((p) => [p.id, p]));
const ALGO_BY_ID = new Map(ALGORITHMS_CATALOG.map((a) => [a.id, a]));
const TEMPLATE_IDS = new Set(DSA28_TRICKY_TEMPLATES.map((t) => t.patternId));

const LINKED_TOPIC_TO_CURRICULUM: Record<string, string> = {
  'Arrays & Prefix Sum': 'arrays-hashing',
  'Two Pointers': 'two-pointers',
  'Sliding Window': 'sliding-window',
  'Modified Binary Search': 'binary-search',
  'Linked Lists': 'linked-lists',
  'Monotonic Stack': 'stacks-monotonic-stack',
  'Trees DFS/BFS': 'trees-bst-nary',
  'Heaps & Intervals': 'heaps-priority-queues',
  'Graphs & Topo Sort': 'graphs-traversal-dsu',
  'Union-Find & Shortest Path': 'graphs-traversal-dsu',
  'Backtracking & Tries': 'backtracking',
  'Dynamic Programming': 'dynamic-programming',
};

function buildSummary(
  curriculumTopicId: string,
  pattern28Id: string,
  algorithmId: string
): SixPillarLinkMap {
  const topic = TOPIC_BY_ID.get(curriculumTopicId) ?? CURRICULUM_TOPICS[0];
  const pat = PATTERN_BY_ID.get(pattern28Id) ?? DSA28_PATTERNS[0];
  const algo = ALGO_BY_ID.get(algorithmId) ?? ALGORITHMS_CATALOG[0];
  return {
    curriculumTopicId: topic.id,
    curriculumTopicTitle: topic.shortTitle || topic.title,
    pattern28Id: pat.id,
    pattern28Number: pat.number,
    pattern28Title: pat.shortTitle || pat.title,
    algorithmId: algo.id,
    algorithmShortName: algo.shortName || algo.name,
    hasTemplate: TEMPLATE_IDS.has(pat.id),
    hasPractice: Boolean(ALL_PRACTICE_CHALLENGES[algo.id]),
    frameCount: algo.frames.length,
    hasTutorGuide: Boolean(ALGORITHM_TUTOR_GUIDES[algo.id]),
  };
}

export function getSixPillarsForCurriculum(topicId: string): SixPillarLinkMap {
  const link = CURRICULUM_CANONICAL_LINKS[topicId] ?? CURRICULUM_CANONICAL_LINKS['arrays-hashing'];
  return buildSummary(topicId, link.pattern28Id, link.algorithmId);
}

export function getSixPillarsForPattern28(patternId: string): SixPillarLinkMap {
  const link = PATTERN_28_CANONICAL_LINKS[patternId] ?? PATTERN_28_CANONICAL_LINKS['hashmap-hashset-lookup'];
  return buildSummary(link.curriculumTopicId, patternId, link.algorithmId);
}

export function getSixPillarsForAlgorithm(algorithmId: string): SixPillarLinkMap {
  const algo = ALGO_BY_ID.get(algorithmId) ?? ALGORITHMS_CATALOG[0];
  const exactPat = DSA28_PATTERNS.find(
    (p) => PATTERN_28_CANONICAL_LINKS[p.id]?.algorithmId === algo.id
  );
  const firstTopicLabel = algo.linkedTopics[0] ?? 'Arrays & Prefix Sum';
  const currId =
    (exactPat && PATTERN_28_CANONICAL_LINKS[exactPat.id]?.curriculumTopicId) ||
    LINKED_TOPIC_TO_CURRICULUM[firstTopicLabel] ||
    'arrays-hashing';
  const patId =
    exactPat?.id || CURRICULUM_CANONICAL_LINKS[currId]?.pattern28Id || 'hashmap-hashset-lookup';
  return buildSummary(currId, patId, algo.id);
}
