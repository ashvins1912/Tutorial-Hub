import {
  GUIDE_TOPICS,
  SENIOR_MASTERY_GUIDE,
  type GuideProblemBankItem,
  type GuideSdRealWorldApp,
  type GuideTopic,
} from './seniorMasteryGuide';
import type { TopView } from '../store/usePatternForgeStore';
import {
  GLOBAL_SEARCH_NAVIGATE_EVENT,
  setPendingGlobalSearchTarget,
} from '../utils/globalSearchEngine';

/**
 * Canonical cross-link registry bridging existing PatternForge studios
 * (22 Curriculum tracks, 28 Patterns, 168+ curated problems, 17 SD Blueprints,
 * 30 Case Studies, DB Internals, Languages) directly into the verbatim
 * HTML-sourced Senior Mastery Guide datasets without duplicating content.
 */

export const CURRICULUM_TO_GUIDE_TOPIC: Record<string, string> = {
  'arrays-hashing': 'arrays-prefix',
  'two-pointers': 'two-pointers',
  'sliding-window': 'sliding-window',
  'prefix-sum-diff-array': 'arrays-prefix',
  'stacks-monotonic-stack': 'stacks-queues',
  'queues-monotonic-deque': 'stacks-queues',
  'sorting-algorithms': 'big-o',
  'linked-lists': 'linked-lists',
  'binary-search': 'binary-search',
  'trees-bst-nary': 'trees-bst',
  'tries-radix': 'tries',
  'heaps-priority-queues': 'heaps',
  'recursion-divide-conquer': 'backtracking',
  backtracking: 'backtracking',
  'greedy-algorithms': 'greedy-intervals',
  'graphs-traversal-dsu': 'graphs-bfs-dfs',
  'dynamic-programming': 'dp-1d-knapsack',
  'segment-fenwick-trees': 'seg-bit-math',
  'bit-manipulation': 'seg-bit-math',
  'exact-string-matching': 'strings',
  'ngram-fuzzy-candidate-retrieval': 'tries',
  'confident-fuzzy-reranking': 'dp-2d-advanced',
};

export const PATTERN28_TO_GUIDE_TOPIC: Record<string, string> = {
  'hashmap-hashset-lookup': 'arrays-prefix',
  'prefix-sum-difference-array': 'arrays-prefix',
  'two-pointers-opposite-ends': 'two-pointers',
  'two-pointers-same-direction': 'two-pointers',
  'fixed-sliding-window': 'sliding-window',
  'dynamic-sliding-window': 'sliding-window',
  'kadanes-algorithm': 'arrays-prefix',
  'cyclic-sort': 'arrays-prefix',
  'merge-intervals': 'greedy-intervals',
  'matrix-traversal-simulation': 'arrays-prefix',
  'fast-slow-pointers': 'linked-lists',
  'in-place-linked-list-reversal': 'linked-lists',
  'monotonic-stack': 'stacks-queues',
  'monotonic-deque': 'stacks-queues',
  'modified-binary-search': 'binary-search',
  'binary-search-on-answer': 'binary-search',
  'top-k-elements-heap': 'heaps',
  'two-heaps': 'heaps',
  'k-way-merge': 'heaps',
  'tree-dfs': 'trees-bst',
  'tree-bfs': 'trees-bst',
  'trie-prefix-tree': 'tries',
  'graph-bfs-multi-source': 'graphs-bfs-dfs',
  'topological-sort': 'topo-dsu',
  'union-find-disjoint-set': 'topo-dsu',
  'shortest-path-weighted': 'shortest-paths',
  backtracking: 'backtracking',
  'dynamic-programming': 'dp-1d-knapsack',
};

export const BLUEPRINT_TO_GUIDE_APP: Record<string, string> = {
  'bookmyshow-ticketing': 'app-ticketmaster',
  'irctc-tatkal': 'app-ticketmaster',
  'instagram-social': 'app-newsfeed',
  'whatsapp-messaging': 'app-chat',
  'uber-geospatial': 'app-uber',
  'slack-ms-teams': 'app-chat',
  'google-search-engine': 'app-crawler',
  'payment-gateway-ledger': 'app-payments',
  'url-shortener-ratelimiter': 'app-tinyurl',
  'youtube-netflix-streaming': 'app-youtube',
};

export const CASE_STUDY_TO_GUIDE_APP: Record<string, string> = {
  upi: 'app-payments',
  stripe: 'app-payments',
  netflix: 'app-youtube',
  irctc: 'app-ticketmaster',
  whatsapp: 'app-chat',
  slack: 'app-chat',
  uber: 'app-uber',
  instagram: 'app-newsfeed',
  youtube: 'app-youtube',
  amazon: 'app-ecommerce',
  'google-drive': 'app-dropbox',
  'google-search': 'app-crawler',
  bookmyshow: 'app-ticketmaster',
  'twitter-x': 'app-newsfeed',
  bitly: 'app-tinyurl',
};

const topicById = new Map<string, GuideTopic>(GUIDE_TOPICS.map((t) => [t.id, t]));
const appById = new Map<string, GuideSdRealWorldApp>(
  SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps.map((a) => [a.id, a])
);

const problemCountByTopic = new Map<string, number>();
for (const p of SENIOR_MASTERY_GUIDE.problemBank) {
  problemCountByTopic.set(p.topicId, (problemCountByTopic.get(p.topicId) ?? 0) + 1);
}

export function normalizeProblemTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const problemByNormalizedTitle = new Map<string, GuideProblemBankItem>();
for (const p of SENIOR_MASTERY_GUIDE.problemBank) {
  const key = normalizeProblemTitle(p.name);
  if (!problemByNormalizedTitle.has(key)) {
    problemByNormalizedTitle.set(key, p);
  }
}

export function getGuideTopicById(topicId: string | undefined): GuideTopic | undefined {
  if (!topicId) return undefined;
  return topicById.get(topicId);
}

export function getGuideTopicForCurriculum(curriculumId: string): GuideTopic | undefined {
  return getGuideTopicById(CURRICULUM_TO_GUIDE_TOPIC[curriculumId]);
}

export function getGuideTopicForPattern28(patternId: string): GuideTopic | undefined {
  return getGuideTopicById(PATTERN28_TO_GUIDE_TOPIC[patternId]);
}

export function getGuideProblemCount(topicId: string): number {
  return problemCountByTopic.get(topicId) ?? 0;
}

export function findGuideProblemByTitle(title: string): GuideProblemBankItem | undefined {
  return problemByNormalizedTitle.get(normalizeProblemTitle(title));
}

export function getGuideAppForBlueprint(blueprintId: string): GuideSdRealWorldApp | undefined {
  const appId = BLUEPRINT_TO_GUIDE_APP[blueprintId];
  return appId ? appById.get(appId) : undefined;
}

export function getGuideAppForCaseStudy(caseStudyId: string): GuideSdRealWorldApp | undefined {
  const appId = CASE_STUDY_TO_GUIDE_APP[caseStudyId];
  return appId ? appById.get(appId) : undefined;
}

export function navigateToSeniorGuideTarget(
  setActiveView: (view: TopView) => void,
  targetView: TopView,
  targetSubSection: string,
  title: string
): void {
  setPendingGlobalSearchTarget({
    view: targetView,
    subSection: targetSubSection,
    docId: `senior-link:${targetView}:${targetSubSection}`,
    title,
  });
  setActiveView(targetView);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GLOBAL_SEARCH_NAVIGATE_EVENT));
  }
}
