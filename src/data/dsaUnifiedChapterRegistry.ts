import {
  BOYER_MOORE_PATTERNS,
  CORE_ARRAY_PATTERNS,
  type CoreArrayPatternEntry,
} from './coreArrayPatternsGuide';
import {
  GUIDE_TOPIC_BY_ID,
  SENIOR_MASTERY_GUIDE,
  type GuideCustomDataStructure,
  type GuideProblemBankItem,
  type GuideTopic,
} from './seniorMasteryGuide';
import { DSA_COMPLETE_LESSONS } from './dsaCompleteLessons';

/**
 * Single canonical consolidation registry uniting every scattered DSA reading
 * source inside Tutorial-Hub under the 22 Curriculum topics (`workspace`), so a
 * learner can read and completely understand each topic in ONE single place:
 *   - 20 Senior Mastery Guide chapters (including secondary topics: bst, topo-dsu,
 *     shortest-paths, dp-2d-advanced, seg-bit-math, big-o)
 *   - 13 Boyer-Moore & Core Array Pattern Java templates (+ clue table)
 *   - 23 Complete DSA Course narrative lessons (previously only in ?version=2)
 *   - 12 Custom Data Structures in Java (previously only in Languages Studio)
 *   - Topic-scoped slice of the Top-450 Problem Bank
 */
export interface UnifiedDsaChapterSources {
  guideTopicIds: readonly string[];
  corePatternIds: readonly string[];
  completeLessonIds: readonly string[];
  customDsIds: readonly string[];
  showClueTable?: boolean;
}

export const UNIFIED_DSA_CHAPTER_MAP: Record<string, UnifiedDsaChapterSources> = {
  'arrays-hashing': {
    guideTopicIds: ['arrays-prefix', 'big-o'],
    corePatternIds: [
      'boyer-moore-majority',
      'boyer-moore-majority-3',
      'cyclic-sort-first-missing',
      'kadane-max-subarray',
    ],
    completeLessonIds: ['foundation', 'arrays', 'two-dimensional-arrays', 'hash-set', 'hash-map'],
    customDsIds: ['cds-randset', 'cds-conshash', 'cds-bloom'],
    showClueTable: true,
  },
  'two-pointers': {
    guideTopicIds: ['two-pointers'],
    corePatternIds: ['two-pointers-pair', 'dutch-national-flag'],
    completeLessonIds: ['two-pointers-window'],
    customDsIds: [],
  },
  'sliding-window': {
    guideTopicIds: ['sliding-window'],
    corePatternIds: ['fixed-sliding-window', 'variable-sliding-window'],
    completeLessonIds: ['two-pointers-window'],
    customDsIds: [],
  },
  'prefix-sum-diff-array': {
    guideTopicIds: ['arrays-prefix'],
    corePatternIds: ['prefix-sum-hashmap'],
    completeLessonIds: ['arrays'],
    customDsIds: [],
  },
  'stacks-monotonic-stack': {
    guideTopicIds: ['stacks-queues'],
    corePatternIds: ['monotonic-stack-next-greater'],
    completeLessonIds: ['stacks-queues'],
    customDsIds: [],
  },
  'queues-monotonic-deque': {
    guideTopicIds: ['stacks-queues'],
    corePatternIds: [],
    completeLessonIds: ['queue-deep-dive'],
    customDsIds: ['cds-hit', 'cds-blockingq'],
  },
  'sorting-algorithms': {
    guideTopicIds: ['big-o'],
    corePatternIds: ['dutch-national-flag', 'cyclic-sort-first-missing', 'merge-intervals'],
    completeLessonIds: ['sorting-algorithms'],
    customDsIds: [],
    showClueTable: true,
  },
  'linked-lists': {
    guideTopicIds: ['linked-lists'],
    corePatternIds: [],
    completeLessonIds: ['linked-list', 'fast-slow-pointers'],
    customDsIds: ['cds-lru', 'cds-lfu', 'cds-allone'],
  },
  'binary-search': {
    guideTopicIds: ['binary-search'],
    corePatternIds: ['binary-search-lower-bound'],
    completeLessonIds: ['binary-search', 'searching-algorithms', 'binary-search-on-answer'],
    customDsIds: ['cds-timemap', 'cds-snap'],
  },
  'trees-bst-nary': {
    guideTopicIds: ['trees-bst', 'bst'],
    corePatternIds: [],
    completeLessonIds: ['binary-tree', 'bst'],
    customDsIds: [],
  },
  'tries-radix': {
    guideTopicIds: ['tries'],
    corePatternIds: [],
    completeLessonIds: [],
    customDsIds: ['cds-fs'],
  },
  'heaps-priority-queues': {
    guideTopicIds: ['heaps'],
    corePatternIds: [],
    completeLessonIds: ['heap'],
    customDsIds: ['cds-twitter'],
  },
  'recursion-divide-conquer': {
    guideTopicIds: ['backtracking'],
    corePatternIds: [],
    completeLessonIds: ['foundation'],
    customDsIds: [],
  },
  backtracking: {
    guideTopicIds: ['backtracking'],
    corePatternIds: [],
    completeLessonIds: ['backtracking'],
    customDsIds: [],
  },
  'greedy-algorithms': {
    guideTopicIds: ['greedy-intervals'],
    corePatternIds: ['merge-intervals'],
    completeLessonIds: ['greedy'],
    customDsIds: [],
  },
  'graphs-traversal-dsu': {
    guideTopicIds: ['graphs-bfs-dfs', 'topo-dsu', 'shortest-paths'],
    corePatternIds: [],
    completeLessonIds: ['graphs'],
    customDsIds: [],
  },
  'dynamic-programming': {
    guideTopicIds: ['dp-1d-knapsack', 'dp-2d-advanced'],
    corePatternIds: ['kadane-max-subarray'],
    completeLessonIds: ['dynamic-programming'],
    customDsIds: [],
  },
  'segment-fenwick-trees': {
    guideTopicIds: ['seg-bit-math'],
    corePatternIds: [],
    completeLessonIds: [],
    customDsIds: [],
  },
  'bit-manipulation': {
    guideTopicIds: ['seg-bit-math'],
    corePatternIds: [],
    completeLessonIds: ['bit-manipulation'],
    customDsIds: ['cds-bloom'],
  },
  'exact-string-matching': {
    guideTopicIds: ['strings'],
    corePatternIds: ['boyer-moore-string-search'],
    completeLessonIds: ['strings'],
    customDsIds: [],
  },
  'ngram-fuzzy-candidate-retrieval': {
    guideTopicIds: ['tries', 'strings'],
    corePatternIds: [],
    completeLessonIds: ['strings'],
    customDsIds: ['cds-bloom'],
  },
  'confident-fuzzy-reranking': {
    guideTopicIds: ['dp-2d-advanced'],
    corePatternIds: [],
    completeLessonIds: [],
    customDsIds: [],
  },
};

const ALL_CORE_PATTERNS: readonly CoreArrayPatternEntry[] = [
  ...BOYER_MOORE_PATTERNS,
  ...CORE_ARRAY_PATTERNS,
];
const CORE_PATTERN_BY_ID = new Map(ALL_CORE_PATTERNS.map((p) => [p.id, p]));
const CUSTOM_DS_BY_ID = new Map(
  SENIOR_MASTERY_GUIDE.customDataStructures.map((c) => [c.id, c])
);
const COMPLETE_LESSON_BY_ID = new Map(DSA_COMPLETE_LESSONS.map((l) => [l.id, l]));

const PROBLEMS_BY_GUIDE_TOPIC = new Map<string, GuideProblemBankItem[]>();
for (const p of SENIOR_MASTERY_GUIDE.problemBank) {
  const list = PROBLEMS_BY_GUIDE_TOPIC.get(p.topicId) ?? [];
  list.push(p);
  PROBLEMS_BY_GUIDE_TOPIC.set(p.topicId, list);
}

/** Reverse index: find the canonical Curriculum topic that owns any Senior Guide topicId. */
export function getCurriculumTopicIdForGuideTopic(guideTopicId: string): string {
  for (const [currId, sources] of Object.entries(UNIFIED_DSA_CHAPTER_MAP)) {
    if (sources.guideTopicIds[0] === guideTopicId) return currId;
  }
  for (const [currId, sources] of Object.entries(UNIFIED_DSA_CHAPTER_MAP)) {
    if (sources.guideTopicIds.includes(guideTopicId)) return currId;
  }
  return 'arrays-hashing';
}

export interface ResolvedUnifiedChapter {
  guideTopics: GuideTopic[];
  corePatterns: CoreArrayPatternEntry[];
  completeLessons: (typeof DSA_COMPLETE_LESSONS)[number][];
  customDataStructures: GuideCustomDataStructure[];
  top450Problems: GuideProblemBankItem[];
  showClueTable: boolean;
}

export function resolveUnifiedDsaChapter(curriculumTopicId: string): ResolvedUnifiedChapter {
  const entry = UNIFIED_DSA_CHAPTER_MAP[curriculumTopicId];
  if (!entry) {
    return {
      guideTopics: [],
      corePatterns: [],
      completeLessons: [],
      customDataStructures: [],
      top450Problems: [],
      showClueTable: false,
    };
  }
  const guideTopics = entry.guideTopicIds
    .map((id) => GUIDE_TOPIC_BY_ID.get(id))
    .filter((x): x is GuideTopic => Boolean(x));
  const corePatterns = entry.corePatternIds
    .map((id) => CORE_PATTERN_BY_ID.get(id))
    .filter((x): x is CoreArrayPatternEntry => Boolean(x));
  const completeLessons = entry.completeLessonIds
    .map((id) => COMPLETE_LESSON_BY_ID.get(id))
    .filter((x): x is (typeof DSA_COMPLETE_LESSONS)[number] => Boolean(x));
  const customDataStructures = entry.customDsIds
    .map((id) => CUSTOM_DS_BY_ID.get(id))
    .filter((x): x is GuideCustomDataStructure => Boolean(x));

  const seenProb = new Set<number>();
  const top450Problems: GuideProblemBankItem[] = [];
  for (const gId of entry.guideTopicIds) {
    for (const p of PROBLEMS_BY_GUIDE_TOPIC.get(gId) ?? []) {
      if (!seenProb.has(p.id)) {
        seenProb.add(p.id);
        top450Problems.push(p);
      }
    }
  }

  return {
    guideTopics,
    corePatterns,
    completeLessons,
    customDataStructures,
    top450Problems,
    showClueTable: Boolean(entry.showClueTable),
  };
}
