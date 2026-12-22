import { DSA_GAME_CHALLENGES } from './challenges';
import { DSA_CHALLENGE_CONTENT_LINKS } from './contentGameLinks';
import type { GameLaunchTarget } from './contentGameLinks';
import type { CurriculumTopic } from '../../topics/types';

export interface LinkedTopicMission {
  challengeId: string;
  title: string;
  difficulty: string;
  pattern: string;
  launchTarget: GameLaunchTarget;
}

export interface TopicLevelPointer {
  level: 'Beginner' | 'Intermediate' | 'Expert';
  goal: string;
  actionLabel: string;
  targetTab: 'visualizer' | 'dfd' | 'logic-builder' | 'code' | 'matcher';
  checklist: string[];
}

export interface TopicPuzzleLinkBundle {
  topicId: string;
  missions: LinkedTopicMission[];
  quizTarget: GameLaunchTarget;
  blueprintId?: string;
  levelPointers: [TopicLevelPointer, TopicLevelPointer, TopicLevelPointer];
}

/**
 * Deterministic mapping from each of the 22 Curriculum Topics to matching
 * DSA28 pattern IDs, algorithm IDs, and Concept Engine blueprint IDs so every
 * single topic surfaces real, playable puzzles with zero dead IDs.
 */
const TOPIC_TO_MATCHERS: Record<
  string,
  {
    patterns?: string[];
    algorithms?: string[];
    classicIds?: string[];
    blueprintId?: string;
  }
> = {
  'arrays-hashing': {
    patterns: ['hashmap-hashset-lookup', 'cyclic-sort'],
    algorithms: ['hash-table-probing', 'kadanes-algorithm'],
    classicIds: ['two-sum', 'valid-anagram'],
    blueprintId: 'consistent-hashing',
  },
  'two-pointers': {
    patterns: ['two-pointers-opposite-ends', 'two-pointers-same-direction'],
    algorithms: ['two-pointers'],
    classicIds: ['container-water'],
    blueprintId: 'two-pointers-sliding-window',
  },
  'sliding-window': {
    patterns: ['fixed-sliding-window', 'dynamic-sliding-window'],
    algorithms: ['sliding-window'],
    classicIds: ['longest-unique-substring'],
    blueprintId: 'two-pointers-sliding-window',
  },
  'prefix-sum-diff-array': {
    patterns: ['prefix-sum-difference-array', 'kadanes-algorithm'],
    algorithms: ['prefix-sum-hash', 'kadanes-algorithm'],
    classicIds: ['max-subarray'],
  },
  'stacks-monotonic-stack': {
    patterns: ['monotonic-stack'],
    algorithms: ['monotonic-stack', 'shunting-yard-parser'],
    classicIds: ['valid-parentheses'],
  },
  'queues-monotonic-deque': {
    patterns: ['monotonic-deque'],
    algorithms: ['monotonic-queue-deque'],
    classicIds: ['longest-unique-substring'],
  },
  'sorting-algorithms': {
    patterns: ['merge-intervals', 'cyclic-sort', 'matrix-traversal-simulation'],
    algorithms: ['quickselect-dutch-flag', 'merge-sort-inversions', 'counting-radix-sort'],
    classicIds: ['merge-intervals'],
  },
  'linked-lists': {
    patterns: ['fast-slow-pointers', 'in-place-linked-list-reversal'],
    algorithms: ['fast-slow-pointers'],
    blueprintId: 'lru-cache-eviction',
  },
  'binary-search': {
    patterns: ['modified-binary-search', 'binary-search-on-answer'],
    algorithms: ['binary-search', 'binary-search-answer'],
    classicIds: ['binary-search'],
  },
  'trees-bst-nary': {
    patterns: ['tree-dfs', 'tree-bfs-level-order', 'binary-search-tree-patterns'],
    algorithms: ['tree-bfs-dfs', 'lca-binary-lifting'],
    blueprintId: 'b-plus-tree-indexing',
  },
  'tries-radix': {
    patterns: ['trie-prefix-tree'],
    algorithms: ['trie-prefix-autocomplete', 'aho-corasick'],
    blueprintId: 'two-stage-ngram-fuzzy',
  },
  'heaps-priority-queues': {
    patterns: ['top-k-elements-heap', 'two-heaps', 'k-way-merge'],
    algorithms: ['dual-heaps-median'],
  },
  'recursion-divide-conquer': {
    patterns: ['divide-and-conquer', 'tree-dfs'],
    algorithms: ['merge-sort-inversions', 'karatsuba-binary-exp'],
  },
  backtracking: {
    patterns: ['backtracking-subsets-perms'],
    algorithms: ['backtracking-trie', 'n-queens-bitmask'],
  },
  'greedy-algorithms': {
    patterns: ['greedy-intervals-scheduling', 'merge-intervals', 'kadanes-algorithm'],
    algorithms: ['activity-selection-greedy', 'huffman-coding'],
    classicIds: ['merge-intervals', 'max-subarray'],
  },
  'graphs-traversal-dsu': {
    patterns: ['graph-bfs-multi-source', 'graph-dfs-connected-components', 'topological-sort', 'union-find-dsu'],
    algorithms: ['depth-first-search', 'union-find-dsu', 'topological-sort-kahn', 'dijkstra-shortest-path'],
    classicIds: ['number-of-islands'],
  },
  'dynamic-programming': {
    patterns: ['dp-1d', 'dp-2d-knapsack', 'dp-strings-lcs', 'dp-state-machine'],
    algorithms: ['dynamic-programming', 'knapsack-01', 'lcs-edit-distance'],
    classicIds: ['climbing-stairs'],
  },
  'segment-fenwick-trees': {
    patterns: ['segment-tree-fenwick'],
    algorithms: ['segment-tree-lazy', 'fenwick-tree-bit'],
  },
  'bit-manipulation': {
    patterns: ['bit-manipulation-xor'],
    algorithms: ['bitmask-tricks', 'n-queens-bitmask'],
  },
  'exact-string-matching': {
    patterns: ['string-matching-kmp-rabin-karp'],
    algorithms: ['kmp-string-match', 'rabin-karp-rolling-hash', 'z-algorithm'],
    blueprintId: 'two-stage-ngram-fuzzy',
  },
  'ngram-fuzzy-candidate-retrieval': {
    patterns: ['trie-prefix-tree', 'string-matching-kmp-rabin-karp'],
    algorithms: ['inverted-index-posting', 'bloom-filter-probabilistic', 'trie-prefix-autocomplete'],
    blueprintId: 'two-stage-ngram-fuzzy',
  },
  'confident-fuzzy-reranking': {
    patterns: ['dp-strings-lcs', 'string-matching-kmp-rabin-karp'],
    algorithms: ['levenshtein-edit-distance', 'aho-corasick', 'lcs-edit-distance'],
    blueprintId: 'two-stage-ngram-fuzzy',
  },
};

const CHALLENGE_BY_ID = new Map(DSA_GAME_CHALLENGES.map((c) => [c.id, c]));

/**
 * Resolves real, verified playable Arcade missions, Quiz Blitz target,
 * and Beginner -> Intermediate -> Expert practice pointers for any CurriculumTopic.
 */
export function getTopicPuzzleLinks(topic: CurriculumTopic): TopicPuzzleLinkBundle {
  const matcher = TOPIC_TO_MATCHERS[topic.id] ?? {};
  const patternSet = new Set(matcher.patterns ?? []);
  const algSet = new Set(matcher.algorithms ?? []);
  const chosenIds: string[] = [];
  const seen = new Set<string>();

  const pushIfValid = (id: string) => {
    if (seen.has(id)) return;
    if (!CHALLENGE_BY_ID.has(id)) return;
    seen.add(id);
    chosenIds.push(id);
  };

  // 1. Explicit classic flagship missions first (best onboarding feel)
  for (const id of matcher.classicIds ?? []) pushIfValid(id);

  // 2. Direct topicId / patternId / algorithmId matches in DSA_CHALLENGE_CONTENT_LINKS
  for (const [challengeId, target] of Object.entries(DSA_CHALLENGE_CONTENT_LINKS)) {
    if (chosenIds.length >= 6) break;
    if (
      target.topicId === topic.id ||
      (target.patternId && patternSet.has(target.patternId)) ||
      (target.algorithmId && algSet.has(target.algorithmId))
    ) {
      pushIfValid(challengeId);
    }
  }

  // 3. Fallback keyword scan across all 300 real challenges so no topic is ever empty
  if (chosenIds.length < 3) {
    const terms = topic.title
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    for (const ch of DSA_GAME_CHALLENGES) {
      if (chosenIds.length >= 4) break;
      const hay = `${ch.title} ${ch.pattern} ${ch.summary}`.toLowerCase();
      if (terms.some((t) => hay.includes(t))) pushIfValid(ch.id);
    }
  }

  // Final safety floor to classic fundamentals
  for (const fallback of ['two-sum', 'binary-search', 'climbing-stairs']) {
    if (chosenIds.length >= 3) break;
    pushIfValid(fallback);
  }

  const missions: LinkedTopicMission[] = chosenIds.slice(0, 5).map((id) => {
    const ch = CHALLENGE_BY_ID.get(id)!;
    return {
      challengeId: ch.id,
      title: ch.title,
      difficulty: ch.difficulty,
      pattern: ch.pattern,
      launchTarget: {
        mode: 'arcade',
        challengeId: ch.id,
        stage: 'foundation',
      },
    };
  });

  const easyLadder = topic.problemLadder[0]?.title ?? 'Starter Problem';
  const medLadder = topic.problemLadder[1]?.title ?? topic.problemLadder[0]?.title ?? 'Core Twist';
  const hardLadder = topic.problemLadder[topic.problemLadder.length - 1]?.title ?? 'System Variant';

  const levelPointers: [TopicLevelPointer, TopicLevelPointer, TopicLevelPointer] = [
    {
      level: 'Beginner',
      goal: `Grasp the plain-English mental model of ${topic.shortTitle} and trace every step visually.`,
      actionLabel: 'Open Step Visualizer',
      targetTab: 'visualizer',
      checklist: [
        `Read "${topic.title}" analogy & first 2 mental model rules`,
        'Step through the full animation and turn on "Predict Next Step"',
        `Recognize core clue: ${topic.patternClues[0]?.signal ?? 'input structure'}`,
      ],
    },
    {
      level: 'Intermediate',
      goal: `Reconstruct the loop invariant without peeking and upgrade brute force to optimal.`,
      actionLabel: 'Open Logic Builder',
      targetTab: 'logic-builder',
      checklist: [
        `Assemble all ${topic.logicBlocks.length} logic blocks in exact execution order`,
        `Compare ${topic.solutions.brute.timeComplexity} / ${topic.solutions.brute.spaceComplexity} → ${topic.solutions.optimal.timeComplexity} / ${topic.solutions.optimal.spaceComplexity} in the code viewer`,
        `Solve "${easyLadder}" and twist "${medLadder}"`,
      ],
    },
    {
      level: 'Expert',
      goal: `Handle adversarial edge cases, articulate trade-offs aloud, and solve unseen variants under time pressure.`,
      actionLabel: 'Inspect DFD & Optimal Code',
      targetTab: 'code',
      checklist: [
        'Pass the first linked Arcade mission through the judged Code stage',
        `Defend edge cases on "${hardLadder}"`,
        'Audit all 4 Expert Playbook checkpoints and record your own trap notes',
      ],
    },
  ];

  return {
    topicId: topic.id,
    missions,
    quizTarget: { mode: 'quiz', quizDomain: 'DSA' },
    blueprintId: matcher.blueprintId,
    levelPointers,
  };
}

/**
 * Resolves the direct list of matching CurriculumTopic IDs for any challenge link
 * (used by appCorpusAdapter to wire complete topic <-> game graph edges).
 */
export function getTopicIdsForChallengeLink(link: {
  topicId?: string;
  patternId?: string;
  algorithmId?: string;
}): string[] {
  const out = new Set<string>();
  if (link.topicId && link.topicId in TOPIC_TO_MATCHERS) out.add(link.topicId);
  for (const [topicId, m] of Object.entries(TOPIC_TO_MATCHERS)) {
    if (link.patternId && m.patterns?.includes(link.patternId)) out.add(topicId);
    if (link.algorithmId && m.algorithms?.includes(link.algorithmId)) out.add(topicId);
  }
  return [...out];
}
