import type { GenericIntelligenceEngine } from './GenericIntelligenceEngine';
import type { RankedKnowledgeResult } from './types';
import type { GlobalSearchAction } from '../../utils/globalSearchEngine';
import {
  buildGuidedLogicPack,
  parseCompleteProblemText,
  type GuidedLogicPack,
  type ParsedProblemDetails,
} from './sevenStepPrompts';

export * from './sevenStepPrompts';

export type ConstraintTierId = 'n20' | 'n1000' | 'n1e5' | 'n1e8';

export type BottleneckPatternId =
  | 'hash-or-bsearch'
  | 'sliding-or-prefix'
  | 'two-pointers'
  | 'heap-topk'
  | 'graph-traversal'
  | 'dynamic-programming'
  | 'backtracking-recursion';

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ConstraintTierSpec {
  id: ConstraintTierId;
  inputLabel: string;
  targetTime: string;
  likelyPatterns: string;
  opsNote: string;
}

export interface BottleneckPatternSpec {
  id: BottleneckPatternId;
  bottleneckQuestion: string;
  patternName: string;
  coreDataStructure: string;
  timeHint: string;
  triggerKeywords: string[];
  caveat: string;
}

export interface DetectedClue {
  id: string;
  label: string;
  implication: string;
}

export interface EdgeCaseItem {
  id: string;
  label: string;
  whyItBreaks: string;
  critical: boolean;
}

export interface EngineMatchedResource {
  id: string;
  title: string;
  subtitle: string;
  domain: string;
  relationLabel: string;
  confidencePct: number;
  hopDistance: number;
  action?: GlobalSearchAction;
}

export interface StarterProblemPreset {
  id: string;
  label: string;
  difficulty: ProblemDifficulty;
  kind: 'problem' | 'topic-drill';
  prompt: string;
}

export interface SevenStepAnalysis {
  rawInput: string;
  problemTitle: string;
  isTopicDifficultyPrompt: boolean;
  difficulty: ProblemDifficulty;
  inputOutputSummary: {
    inputs: string;
    outputs: string;
  };
  detectedClues: DetectedClue[];
  edgeCases: EdgeCaseItem[];
  detectedBoundText: string;
  expectedTierId: ConstraintTierId;
  constraintRationale: string;
  eliminatedApproaches: string[];
  tinyExample: {
    input: string;
    goal: string;
    manualTraceHint: string[];
  };
  bruteForceSummary: string;
  repeatedWorkDescription: string;
  expectedPatternId: BottleneckPatternId;
  alternativePatternNote: string | null;
  dryRunNormal: {
    input: string;
    checkpoints: string[];
  };
  dryRunTricky: {
    label: string;
    input: string;
    checkpoints: string[];
  };
  spaceReviewPrompt: string;
  referenceInsight: string;
  decodeLens: DecodeProblemLens;
  parsedDetails: ParsedProblemDetails;
  guidedPrompts: GuidedLogicPack;
  engineRecommendations: EngineMatchedResource[];
  engineMeta: {
    reliabilityLabel: string;
    latencyMs: number;
    queryUsed: string;
    activePasses: number;
    topPassSummary: string;
  };
}

export interface WhatIfTwist {
  question: string;
  impact: string;
  newPattern: string;
}

export interface DecodeProblemLens {
  deconstructedStory: string;
  stateToTrack: string;
  coreInvariant: string;
  budAudit: {
    bottleneck: string;
    unnecessaryWork: string;
    duplicatedWork: string;
  };
  whatIfTwists: WhatIfTwist[];
  triggerPhrase: string;
}

export interface DecodeFilterSpec {
  letter: string;
  title: string;
  summary: string;
  prompts: string[];
}

export interface HabitComparisonRow {
  stage: string;
  noviceHabit: string;
  solverHabit: string;
}

export interface BrainTrainingTechniqueSpec {
  id: string;
  title: string;
  rule: string;
  howToApply: string;
}

export interface StepCorrection {
  stepNumber: number;
  stepTitle: string;
  mistake: string;
  correction: string;
  techniqueRule: string;
}

export interface StepEvaluationResult {
  passed: boolean;
  headline: string;
  feedback: string;
  correction?: StepCorrection;
}

export interface SavedTechniqueRecord {
  id: string;
  createdAt: number;
  problemTitle: string;
  difficulty: ProblemDifficulty;
  constraintTierLabel: string;
  patternName: string;
  triggerPhrase: string;
  unlockSentence: string;
  oneKeyInsight: string;
  spaceCheckDone: boolean;
  correctionsLearned: string[];
}

export const DECODE_MENTAL_MODEL: DecodeFilterSpec[] = [
  {
    letter: 'D',
    title: 'Deconstruct the Story',
    summary: 'Strip away real-world fluff and translate the prompt into raw math or structures.',
    prompts: ['"Delivery trucks with fuel limits" → weighted graph with capacity constraint.'],
  },
  {
    letter: 'E',
    title: 'Establish State & Invariant',
    summary: 'Lock down what you track at each step and the rule that stays true always.',
    prompts: [
      'State: current index, remaining budget, window sum, or visited set.',
      'Invariant: e.g. "everything left of pointer i is already sorted/valid."',
    ],
  },
  {
    letter: 'C',
    title: 'Constrain the Search Space',
    summary: 'Use input limits (N) and properties (sorted, unique, positive-only) to cross off algorithms.',
    prompts: ['Check N ≤ 20, N ≤ 10³, N ≤ 10⁵, or N ≥ 10⁸ before inventing logic.'],
  },
  {
    letter: 'O',
    title: 'Optimize with B.U.D.',
    summary: 'Inspect your brute-force idea for the three hidden sources of wasted time.',
    prompts: [
      'Bottlenecks: the slowest step holding everything back.',
      'Unnecessary work: calculations you never actually need.',
      'Duplicated work: sub-results you recompute over and over.',
    ],
  },
  {
    letter: 'E',
    title: 'Execute & Prove',
    summary: 'Attack your optimized logic with a breaker case before typing a single line of code.',
    prompts: ['Empty, single element, all duplicates, negative values, or extreme limits.'],
  },
];

export const NOVICE_VS_SOLVER_HABITS: HabitComparisonRow[] = [
  {
    stage: 'Reading',
    noviceHabit: 'Looks for a familiar memorized problem',
    solverHabit: 'Translates the story into abstract structure',
  },
  {
    stage: 'Stuck',
    noviceHabit: 'Jumps straight to the solution code',
    solverHabit: 'Reads only the pattern tag first',
  },
  {
    stage: 'Coding',
    noviceHabit: 'Codes immediately and debugs by trial',
    solverHabit: 'Dry-runs logic on paper against breaker cases',
  },
  {
    stage: 'Finished',
    noviceHabit: 'Moves straight to the next problem',
    solverHabit: 'Logs the one trigger clue they missed',
  },
];

export const BRAIN_TRAINING_TECHNIQUES: BrainTrainingTechniqueSpec[] = [
  {
    id: '20-10-10',
    title: 'The 20-10-10 Struggle Rule',
    rule: '20m Paper → 10m Tag Only → 10m Intuition Only',
    howToApply:
      'Struggle on paper for 20 minutes. If stuck, peek ONLY at the topic/pattern tag for 10 more minutes. Still stuck? Read high-level intuition (never code), close it, and write it yourself.',
  },
  {
    id: 'block-blind',
    title: 'Block Practice, Then Blind Mix',
    rule: '3 Days Same Pattern → Day 4 Tag-Hidden Mix',
    howToApply:
      'Spend 3 days solving 5–6 problems of one pattern (e.g., Sliding Window) to build fluency. On day 4, solve random problems with tags hidden to train real recognition.',
  },
  {
    id: 'what-if',
    title: 'The "What If?" Twist',
    rule: 'Mutate 1 constraint after solving',
    howToApply:
      'Ask "What if it wasn’t sorted?" or "What if negatives appeared?" Changing one rule forces you to understand why the algorithm works, not just how.',
  },
  {
    id: 'trigger-log',
    title: '1-Line Trigger Log',
    rule: '1 Trigger Phrase + 1 Unlock Sentence',
    howToApply:
      'For every problem you didn’t solve cleanly, save just two lines: the exact Trigger phrase that hinted at the pattern, and the single Unlock sentence that made it click.',
  },
];

function buildDecodeLens(
  patternId: BottleneckPatternId,
  rawInput: string,
  clues: DetectedClue[]
): DecodeProblemLens {
  const hasNeg = /\bnegative\b/i.test(rawInput);
  const triggerPhrase =
    clues[0]?.label ??
    (patternId === 'sliding-or-prefix'
      ? 'Contiguous subarray / substring'
      : patternId === 'graph-traversal'
        ? 'Connected nodes / dependencies / shortest path'
        : patternId === 'heap-topk'
          ? 'Dynamic Top-K / smallest or largest'
          : patternId === 'two-pointers'
            ? 'Sorted order / pairs / in-place'
            : patternId === 'dynamic-programming'
              ? 'Choices with overlapping subproblems'
              : patternId === 'backtracking-recursion'
                ? 'All possible combinations / subsets'
                : 'Repeated lookup or monotonic search range');

  switch (patternId) {
    case 'sliding-or-prefix':
      return {
        deconstructedStory: hasNeg
          ? 'Find intervals [l..r] where prefix[r+1] - prefix[l] == target across signed integers.'
          : 'Find longest/shortest contiguous slice [l..r] preserving a monotonic validity predicate.',
        stateToTrack: hasNeg
          ? 'runningSum + Map<prefixSum, count> (seeded with {0: 1})'
          : 'left, right window indices + active frequency map / running total',
        coreInvariant: hasNeg
          ? 'map.get(s) equals the exact count of prior prefixes summing to s before index i.'
          : 'Every element inside [left..right] satisfies the window rule after each shrink step.',
        budAudit: {
          bottleneck: 'Re-scanning each subarray from start to end inside nested loops.',
          unnecessaryWork: 'Checking invalid subarrays whose prefix/window constraint is already broken.',
          duplicatedWork: 'Adding overlapping interior elements (i+1 .. j-1) over and over.',
        },
        whatIfTwists: [
          hasNeg
            ? {
                question: 'What if all numbers were guaranteed strictly positive?',
                impact: 'Window sum becomes monotonic — expanding raises sum, shrinking lowers sum.',
                newPattern: 'Switch to O(1)-space Sliding Window (drop the HashMap).',
              }
            : {
                question: 'What if negative numbers were allowed?',
                impact: 'Shrinking left no longer guarantees the window sum decreases.',
                newPattern: 'Switch to Prefix Sum + Hash Map.',
              },
          {
            question: 'What if the subarray did NOT have to be contiguous?',
            impact: 'Order no longer binds elements into adjacent windows.',
            newPattern: 'Switch to Sorting + Two Pointers or Dynamic Programming (Knapsack).',
          },
        ],
        triggerPhrase,
      };
    case 'heap-topk':
      return {
        deconstructedStory: 'Maintain the K extremum items by score/frequency from an N-item stream.',
        stateToTrack: 'Bounded Priority Queue of size ≤ K (+ frequency HashMap if counting)',
        coreInvariant: 'Heap root always holds the weakest item currently inside the top-K winners.',
        budAudit: {
          bottleneck: 'Full O(N log N) sort over all N items.',
          unnecessaryWork: 'Ordering the bottom N - K elements that get discarded.',
          duplicatedWork: 'Re-scanning the array K times to pull max on each pass.',
        },
        whatIfTwists: [
          {
            question: 'What if you need the running median of an infinite stream?',
            impact: 'A single heap cannot expose both the lower max and upper min.',
            newPattern: 'Two Heaps (Max-Heap for lower half + Min-Heap for upper half).',
          },
          {
            question: 'What if K is close to N (e.g., K = N / 2) and values are bounded integers?',
            impact: 'Heap overhead climbs toward O(N log N).',
            newPattern: 'Bucket Sort by frequency or Quickselect for O(N) average.',
          },
        ],
        triggerPhrase,
      };
    case 'graph-traversal':
      return {
        deconstructedStory: 'Model entities as vertices V and relationships/rules as edges E; traverse without revisiting cycles.',
        stateToTrack: 'Adjacency list + visited/color state + queue (BFS) or indegree array (Kahn)',
        coreInvariant: 'Every enqueued/visited node is discovered at its minimum hop distance (BFS) or after all prerequisites (Topo).',
        budAudit: {
          bottleneck: 'Restarting traversal from scratch per query or scanning all edges per node.',
          unnecessaryWork: 'Traversing already-settled nodes or exploring cycles repeatedly.',
          duplicatedWork: 'Recomputing subtree heights/reachability across shared descendants.',
        },
        whatIfTwists: [
          {
            question: 'What if edges carried positive weights instead of unit cost?',
            impact: 'FIFO BFS no longer guarantees shortest path on first visit.',
            newPattern: 'Switch to Dijkstra (Min-Heap ordered by cumulative distance).',
          },
          {
            question: 'What if negative edge weights or cycles existed?',
            impact: 'Greedy Dijkstra locks wrong distances permanently.',
            newPattern: 'Switch to Bellman-Ford (V-1 relaxations + cycle check).',
          },
        ],
        triggerPhrase,
      };
    case 'two-pointers':
      return {
        deconstructedStory: 'Converge two indices across a linear monotonic sequence to eliminate impossible pairs in O(1) per step.',
        stateToTrack: 'Two indices (left, right) or (slow, fast) plus optional accumulator',
        coreInvariant: 'No valid answer ever exists strictly outside the discarded pointer bounds.',
        budAudit: {
          bottleneck: 'Checking every (i, j) pair with nested loops — O(N²).',
          unnecessaryWork: 'Testing even larger partners when sum already exceeds target.',
          duplicatedWork: 'Allocating filtered/reversed copies when in-place mutation works.',
        },
        whatIfTwists: [
          {
            question: 'What if the array was NOT sorted and you had to return original indices?',
            impact: 'Sorting destroys original indices and costs O(N log N).',
            newPattern: 'Switch to Hash Map complement lookup (O(N) time, O(N) space).',
          },
          {
            question: 'What if duplicates must NOT appear in output pairs/triplets?',
            impact: 'Naive pointer increments emit identical tuples repeatedly.',
            newPattern: 'Add while-loops skipping equal adjacent values after each hit.',
          },
        ],
        triggerPhrase,
      };
    case 'dynamic-programming':
      return {
        deconstructedStory: 'Break a multi-step optimal/counting choice into indexed subproblems with optimal substructure.',
        stateToTrack: 'dp[i] (or rolling prev1, prev2) capturing minimum context needed to extend forward',
        coreInvariant: 'Before computing dp[i], every prerequisite smaller state dp[j < i] holds its exact final answer.',
        budAudit: {
          bottleneck: 'Exponential O(2^N) branching tree from pure recursion.',
          unnecessaryWork: 'Carrying full decision path arrays when only the best scalar matters.',
          duplicatedWork: 'Re-solving identical subproblem index i via different prior choices.',
        },
        whatIfTwists: [
          {
            question: 'What if you had to reconstruct the actual chosen elements (not just max score)?',
            impact: 'Rolling variables discard decision history.',
            newPattern: 'Keep full dp table + parent/choice pointer array to backtrack the answer.',
          },
          {
            question: 'What if choices were arranged in a circle (first & last adjacent)?',
            impact: 'Taking index 0 now restricts index N-1.',
            newPattern: 'Run linear DP twice: [0..N-2] and [1..N-1], then take max.',
          },
        ],
        triggerPhrase,
      };
    case 'backtracking-recursion':
      return {
        deconstructedStory: 'Systematically explore a bounded decision tree (N ≤ 20) restoring state on return.',
        stateToTrack: 'currentPath, startIndex (or used[] bitmask), remaining target',
        coreInvariant: 'After each recursive call returns, currentPath matches its exact state before that branch.',
        budAudit: {
          bottleneck: 'Exploring all 2^N / N! leaves even after constraints are violated.',
          unnecessaryWork: 'Continuing down branches whose running sum already exceeds target.',
          duplicatedWork: 'Re-building equivalent combinations from duplicate candidate values.',
        },
        whatIfTwists: [
          {
            question: 'What if N increased from 18 to 1000?',
            impact: '2^1000 is impossible — enumeration explodes.',
            newPattern: 'Switch from listing all paths to counting/optimizing with Dynamic Programming.',
          },
          {
            question: 'What if input candidates contained duplicate values?',
            impact: 'Separate branches generate identical subsets/combinations.',
            newPattern: 'Sort candidates first and skip identical siblings at the same recursion depth.',
          },
        ],
        triggerPhrase,
      };
    default:
      return {
        deconstructedStory: 'Replace repeated linear scans with O(1) indexed lookup or O(log N) monotonic halving.',
        stateToTrack: 'seen Map/Set OR binary search bounds [lo, hi] with safe midpoint',
        coreInvariant: 'Lookup checks prior history before inserting self; Binary Search always traps the answer inside [lo, hi].',
        budAudit: {
          bottleneck: 'Linear inner search scanning elements/range repeatedly.',
          unnecessaryWork: 'Inspecting the dead half of a monotonic answer space.',
          duplicatedWork: 'Re-checking values already seen earlier in the array.',
        },
        whatIfTwists: [
          {
            question: 'What if memory must be strictly O(1) extra space?',
            impact: 'Hash Map lookup cannot be allocated.',
            newPattern: 'Sort + Two Pointers or Binary Search (trading O(N log N) time for O(1) space).',
          },
          {
            question: 'What if the predicate is NOT monotonic (goes true → false → true)?',
            impact: 'Halving the range may discard the valid region.',
            newPattern: 'Verify monotonicity first; otherwise fall back to scan, DP, or segment decomposition.',
          },
        ],
        triggerPhrase,
      };
  }
}

export const CONSTRAINT_COMPLEXITY_TABLE: ConstraintTierSpec[] = [
  {
    id: 'n20',
    inputLabel: 'N ≤ 20',
    targetTime: 'O(2^N) or O(N!)',
    likelyPatterns: 'Backtracking, Recursion, Bitmask DP',
    opsNote: '2^20 ≈ 10^6 operations — exploring every choice or subset comfortably finishes under 1s.',
  },
  {
    id: 'n1000',
    inputLabel: 'N ≤ 10^3',
    targetTime: 'O(N^2)',
    likelyPatterns: 'Nested Loops, 2D DP, All-Pairs Comparison',
    opsNote: '10^3 × 10^3 = 10^6 operations — comparing every pair (i, j) passes comfortably.',
  },
  {
    id: 'n1e5',
    inputLabel: 'N ≤ 10^5',
    targetTime: 'O(N log N) or O(N)',
    likelyPatterns: 'Two Pointers, Sliding Window, Hash Map, Prefix Sum, Heap',
    opsNote: '10^5 squared is 10^10 (TLE). You must drop to a single pass or sorting/heap N log N.',
  },
  {
    id: 'n1e8',
    inputLabel: 'N ≥ 10^8',
    targetTime: 'O(log N) or O(1)',
    likelyPatterns: 'Binary Search, Math Formula, Bit Manipulation',
    opsNote: 'Even a single O(N) loop risks timing out at ~10^8 ops/sec — halve the search space or compute directly.',
  },
];

export const BOTTLENECK_PATTERN_RULES: BottleneckPatternSpec[] = [
  {
    id: 'hash-or-bsearch',
    bottleneckQuestion: 'Repeatedly searching for an element or complement?',
    patternName: 'Hash Map / Hash Set or Binary Search',
    coreDataStructure: 'HashMap / HashSet (O(1)) · Binary Search (O(log N))',
    timeHint: 'O(N) or O(N log N)',
    triggerKeywords: ['lookup', 'complement', 'target', 'search', 'exists', 'pair sum', 'frequency', 'binary search', 'answer space'],
    caveat: 'Use Hash Map when order does not matter; use Binary Search when sorted or monotonic.',
  },
  {
    id: 'sliding-or-prefix',
    bottleneckQuestion: 'Checking all contiguous subarrays or substrings?',
    patternName: 'Sliding Window or Prefix Sum',
    coreDataStructure: 'Two Window Bounds + Freq Map · Running Prefix HashMap',
    timeHint: 'O(N)',
    triggerKeywords: ['subarray', 'substring', 'contiguous', 'window', 'longest', 'shortest segment', 'sum equals k'],
    caveat: 'If negative numbers exist, Sliding Window loses monotonicity — switch to Prefix Sum + Hash Map.',
  },
  {
    id: 'two-pointers',
    bottleneckQuestion: 'Working with a sorted array, palindromes, or in-place pairs?',
    patternName: 'Two Pointers',
    coreDataStructure: 'Left/Right or Slow/Fast Indices',
    timeHint: 'O(N) time · O(1) space',
    triggerKeywords: ['sorted', 'two sum ii', '3sum', 'palindrome', 'container', 'reverse', 'cycle', 'in-place', 'remove duplicates'],
    caveat: 'Verify that moving one pointer strictly rules out impossible states without skipping answers.',
  },
  {
    id: 'heap-topk',
    bottleneckQuestion: 'Finding the top K, smallest, or largest elements dynamically?',
    patternName: 'Heap (Priority Queue)',
    coreDataStructure: 'Bounded Min-Heap / Max-Heap of size K',
    timeHint: 'O(N log K)',
    triggerKeywords: ['top k', 'kth', 'largest', 'smallest', 'median', 'merge k', 'schedule', 'stream', 'priority'],
    caveat: 'Keep a min-heap of size K for K largest (not a max-heap over all N) to save both time and memory.',
  },
  {
    id: 'graph-traversal',
    bottleneckQuestion: 'Tasks with dependencies, shortest paths, grids, or trees?',
    patternName: 'Graphs & Trees (BFS, DFS, Topological Sort)',
    coreDataStructure: 'Adjacency List · Queue (BFS) · Stack/Recursion (DFS) · Indegree',
    timeHint: 'O(V + E)',
    triggerKeywords: ['graph', 'tree', 'dependency', 'prerequisite', 'course', 'network', 'shortest path', 'island', 'grid', 'topo', 'bfs', 'dfs', 'diameter', 'lca', 'cycle'],
    caveat: 'Always track a visited set on graphs to prevent infinite cycles; use BFS for unweighted shortest path.',
  },
  {
    id: 'dynamic-programming',
    bottleneckQuestion: 'Making sequential choices that create overlapping subproblems?',
    patternName: 'Dynamic Programming',
    coreDataStructure: '1D/2D DP Table or Rolling State Variables',
    timeHint: 'O(states × transitions)',
    triggerKeywords: ['dp', 'dynamic programming', 'ways to', 'min cost', 'max profit', 'subsequence', 'knapsack', 'rob', 'climb', 'edit distance', 'partition', 'optimal'],
    caveat: 'Define state meaning in one plain-English sentence before writing any transition or loop.',
  },
  {
    id: 'backtracking-recursion',
    bottleneckQuestion: 'Generating all valid subsets, permutations, or combinations?',
    patternName: 'Backtracking & Recursion',
    coreDataStructure: 'Decision Tree + Choose / Explore / Unchoose Path',
    timeHint: 'O(2^N) or O(N!)',
    triggerKeywords: ['all possible', 'combinations', 'permutations', 'subsets', 'backtrack', 'n-queens', 'generate all', 'word search'],
    caveat: 'Always undo (pop) your choice after returning from recursion and prune dead branches early.',
  },
];

export const STARTER_PROBLEMS: StarterProblemPreset[] = [
  {
    id: 'subarray-sum-k',
    label: 'Subarray Sum = K (Full)',
    difficulty: 'Medium',
    kind: 'problem',
    prompt: `560. Subarray Sum Equals K
Given an array of integers nums and an integer k, return the total number of contiguous subarrays whose sum equals to k.

Example 1:
Input: nums = [1, 1, 1], k = 2
Output: 2
Explanation: Subarrays [1,1] at indices (0,1) and (1,2).

Constraints:
1 <= nums.length <= 2 * 10^4
-1000 <= nums[i] <= 1000
-10^7 <= k <= 10^7`,
  },
  {
    id: 'longest-unique-substring',
    label: 'Longest Unique Substring (Full)',
    difficulty: 'Medium',
    kind: 'problem',
    prompt: `3. Longest Substring Without Repeating Characters
Given a string s, find the length of the longest contiguous substring without repeating duplicate characters.

Example 1:
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.

Constraints:
0 <= s.length <= 5 * 10^4
s consists of English letters, digits, symbols and spaces.`,
  },
  {
    id: 'course-schedule',
    label: 'Course Schedule (Full)',
    difficulty: 'Medium',
    kind: 'problem',
    prompt: `207. Course Schedule
There are numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [a, b] indicates that you must take course b before course a. Determine if it is possible for you to finish all courses.

Example 1:
Input: numCourses = 2, prerequisites = [[1,0]]
Output: true
Explanation: Take course 0 first, then course 1.

Constraints:
1 <= numCourses <= 2000
0 <= prerequisites.length <= 5000`,
  },
  {
    id: 'top-k-frequent',
    label: 'Top K Frequent (Full)',
    difficulty: 'Medium',
    kind: 'problem',
    prompt: `347. Top K Frequent Elements
Given an integer array nums with duplicates and an integer k, return the k most frequent elements in better than O(N log N) time.

Example 1:
Input: nums = [1, 1, 1, 2, 2, 3], k = 2
Output: [1, 2]

Constraints:
1 <= nums.length <= 10^5
-10^4 <= nums[i] <= 10^4`,
  },
  {
    id: 'binary-search-huge',
    label: 'Koko / Search Range (N ≥ 10^8)',
    difficulty: 'Easy',
    kind: 'problem',
    prompt: `Minimum Feasible Value Search
Given a sorted monotonic answer range up to N >= 10^9, find the minimum feasible integer value satisfying the target condition without scanning linearly.

Example 1:
Input: range = [1, 10^9], target = 625
Output: 25

Constraints:
1 <= N <= 10^9`,
  },
  {
    id: 'all-subsets-backtrack',
    label: 'All Valid Subsets (N ≤ 20)',
    difficulty: 'Medium',
    kind: 'problem',
    prompt: `39. Combination Sum
Given a list of unique integers candidates and a target integer, return all possible unique combinations where the chosen numbers sum to target.

Example 1:
Input: candidates = [2, 3, 6, 7], target = 7
Output: [[2, 2, 3], [7]]

Constraints:
1 <= candidates.length <= 18`,
  },
  {
    id: 'topic-medium-trees',
    label: 'Medium Trees (Topic Drill)',
    difficulty: 'Medium',
    kind: 'topic-drill',
    prompt: 'Medium Trees',
  },
  {
    id: 'topic-hard-graphs',
    label: 'Hard Graphs (Topic Drill)',
    difficulty: 'Hard',
    kind: 'topic-drill',
    prompt: 'Hard Graphs',
  },
];

export const SEVEN_STEPS_META = [
  { num: 1, short: 'Dissect', title: 'Dissect the Problem', duration: '2–3 min' },
  { num: 2, short: 'Constraints', title: 'Predict Time Complexity', duration: '1 min' },
  { num: 3, short: 'Hand Trace', title: 'Solve Small Example by Hand', duration: '2 min' },
  { num: 4, short: 'Brute Force', title: 'Find Brute Force & Bottleneck', duration: '2 min' },
  { num: 5, short: 'Pattern', title: 'Match Bottleneck to Pattern', duration: '1 min' },
  { num: 6, short: 'Dry Run', title: 'Dry Run Before Typing', duration: '2 min' },
  { num: 7, short: 'Code & Review', title: 'Code Cleanly & Capture Insight', duration: '2 min' },
] as const;

interface ClueRule {
  id: string;
  regex: RegExp;
  label: string;
  implication: string;
}

const CLUE_RULES: ClueRule[] = [
  {
    id: 'sorted',
    regex: /\bsorted\b|\bascending\b|\bmonotonic\b/i,
    label: 'Sorted / monotonic order',
    implication: 'Signals Binary Search (O(log N)) or opposite-end Two Pointers (O(N)).',
  },
  {
    id: 'contiguous',
    regex: /\bcontiguous\b|\bsubarray\b|\bsubstring\b|\bwindow\b/i,
    label: 'Contiguous subarray / substring',
    implication: 'Rules out sorting; points to Sliding Window (positive) or Prefix Sum (with negatives).',
  },
  {
    id: 'shortest-path',
    regex: /\bshortest path\b|\bminimum steps\b|\bfewest moves\b|\blevel order\b/i,
    label: 'Shortest path / minimum steps',
    implication: 'Points to BFS for unweighted graphs/grids or Dijkstra for weighted non-negative edges.',
  },
  {
    id: 'min-max',
    regex: /\bminimum\b|\bmaximum\b|\bmin\b|\bmax\b|\blongest\b|\bshortest\b|\bfirst\b/i,
    label: 'Minimum / maximum optimization',
    implication: 'Check Binary Search on Answer, Greedy, Sliding Window, or DP optimal substructure.',
  },
  {
    id: 'all-possible',
    regex: /\ball possible\b|\bcombinations?\b|\bpermutations?\b|\bsubsets?\b|\bgenerate all\b/i,
    label: 'All possible combinations / subsets',
    implication: 'Requires enumerating a decision tree with Backtracking / Recursion (watch N <= 20).',
  },
  {
    id: 'negatives',
    regex: /\bnegative\b|\bnegatives\b|\b<\s*0\b/i,
    label: 'Negative values allowed',
    implication: 'Breaks Sliding Window monotonicity and Dijkstra! Prefer Prefix Sum + Hash Map or Bellman-Ford.',
  },
  {
    id: 'duplicates',
    regex: /\bduplicate\b|\bduplicates\b|\brepeat(?:ing|ed)?\b|\bfrequen(?:cy|t)\b/i,
    label: 'Duplicates / frequency counts',
    implication: 'Need a Hash Map/Set to track counts or careful skip-duplicate guards.',
  },
  {
    id: 'dependencies',
    regex: /\bdependenc(?:y|ies)\b|\bprerequisite\b|\bcourse\b|\bordering\b|\btopological\b/i,
    label: 'Task dependencies / ordering',
    implication: 'Model as a directed graph and check cycle detection + Kahn’s Topological Sort.',
  },
  {
    id: 'top-k',
    regex: /\btop\s*k\b|\bkth\b|\bk\s*(?:largest|smallest|most frequent)\b|\bmedian\b/i,
    label: 'Dynamic Top-K / K-th selection',
    implication: 'Keep a bounded Heap (Priority Queue) of size K instead of sorting the entire input.',
  },
  {
    id: 'tree-graph',
    regex: /\btree\b|\bbst\b|\bnode\b|\bgraph\b|\bedge\b|\bgrid\b|\bisland\b/i,
    label: 'Tree / graph / grid structure',
    implication: 'Choose DFS postorder for subtree aggregation, BFS for shortest path, or DSU for connectivity.',
  },
  {
    id: 'dp-overlap',
    regex: /\bdp\b|\bways to\b|\bsubsequence\b|\bknapsack\b|\bprofit\b|\brob\b|\bpartition\b|\bclimb\b/i,
    label: 'Overlapping choice subproblems',
    implication: 'Define a DP state summarizing prior decisions so identical subproblems are computed once.',
  },
];

function detectDifficulty(text: string): ProblemDifficulty {
  if (/\bhard\b|\bexpert\b|\bnp-hard\b|\btsp\b|\bsystem\b/i.test(text)) return 'Hard';
  if (/\beasy\b|\bbeginner\b|\bbasic\b/i.test(text)) return 'Easy';
  return 'Medium';
}

function isTopicDifficultyOnly(raw: string): boolean {
  const words = raw.trim().split(/\s+/);
  return words.length <= 4 && /\b(easy|medium|hard)\b/i.test(raw);
}

function extractMaxInputBound(lower: string): number | null {
  // Parse explicit scientific/multiplier expressions attached to N, length, or size (not element value ranges like nums[i])
  const lengthRegex =
    /(?:\bn\b|[a-z_]+\.length|numcourses|nodes|vertices)\s*(?:<=|≤|<|=)\s*(?:(\d+(?:\.\d+)?)\s*[×*x]\s*10\^?(\d+)|10\^(\d+)|(\d+(?:\.\d+)?)e(\d+)|(\d+(?:\.\d+)?))/gi;
  let maxVal: number | null = null;
  for (const m of lower.matchAll(lengthRegex)) {
    let val: number;
    if (m[1] && m[2]) {
      val = parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
    } else if (m[3]) {
      val = Math.pow(10, parseInt(m[3], 10));
    } else if (m[4] && m[5]) {
      val = parseFloat(m[4]) * Math.pow(10, parseInt(m[5], 10));
    } else {
      val = parseFloat(m[6]);
    }
    if (Number.isFinite(val) && (maxVal === null || val > maxVal)) {
      maxVal = val;
    }
  }
  // Handle "10^4" / "10^5" / "10^9" standalone bound expressions on lines without [i]
  if (maxVal === null) {
    const sanitized = lower.replace(/[^\n]*\[i\][^\n]*/g, '');
    const powerRegex = /(?:(\d+)\s*[×*x]\s*)?10\^(\d+)|(\d+)e(\d+)/gi;
    for (const m of sanitized.matchAll(powerRegex)) {
      const mult = m[1] ? parseInt(m[1], 10) : m[3] ? parseInt(m[3], 10) : 1;
      const exp = m[2] ? parseInt(m[2], 10) : parseInt(m[4], 10);
      const val = mult * Math.pow(10, exp);
      if (Number.isFinite(val) && (maxVal === null || val > maxVal)) {
        maxVal = val;
      }
    }
  }
  return maxVal;
}

function detectConstraintTier(text: string, difficulty: ProblemDifficulty): {
  tierId: ConstraintTierId;
  boundText: string;
} {
  const lower = text.toLowerCase();

  // Check explicit huge-range phrasing like "N >= 10^9"
  if (/\b(?:n|range)\s*(?:>=|≥|>)\s*(?:10\^?[789]|1e[789]|100000000)/i.test(lower)) {
    return { tierId: 'n1e8', boundText: 'N ≥ 10^8 (huge range)' };
  }

  // Prefer accurate numeric bound parsed from N / *.length constraints
  const parsedMax = extractMaxInputBound(lower);
  if (parsedMax !== null) {
    if (parsedMax >= 1e8) return { tierId: 'n1e8', boundText: 'N ≥ 10^8 (huge range)' };
    if (parsedMax >= 1e4) return { tierId: 'n1e5', boundText: `N ≤ ${parsedMax.toLocaleString('en-US')}` };
    if (parsedMax <= 20) return { tierId: 'n20', boundText: `N ≤ ${parsedMax}` };
    return { tierId: 'n1000', boundText: `N ≤ ${parsedMax.toLocaleString('en-US')}` };
  }

  if (/\b(all possible|permutations?|subsets?|backtrack)\b/i.test(lower)) {
    return { tierId: 'n20', boundText: 'Typical N ≤ 20' };
  }
  if (/10\^?5|1e5|100000|10\^?6|1e6/i.test(lower)) {
    return { tierId: 'n1e5', boundText: 'N ≤ 10^5' };
  }
  if (/10\^?3|1e3|1000|500|2000|5000|2d\s*dp|matrix/i.test(lower)) {
    return { tierId: 'n1000', boundText: 'N ≤ 10^3' };
  }

  // Reasonable defaults for short topic+difficulty prompts
  if (/\b(backtrack|subset|permutation|combination)\b/i.test(lower)) {
    return { tierId: 'n20', boundText: 'Typical N ≤ 20' };
  }
  if (/\b(binary search|math|bit)\b/i.test(lower)) {
    return { tierId: 'n1e8', boundText: 'Typical range up to 10^9' };
  }
  if (/\b(2d dp|edit distance|knapsack|lcs)\b/i.test(lower) && difficulty !== 'Easy') {
    return { tierId: 'n1000', boundText: 'Typical N ≤ 10^3' };
  }
  return { tierId: 'n1e5', boundText: 'Typical interview N ≤ 10^5' };
}

function detectExpectedPattern(text: string, tierId: ConstraintTierId): {
  patternId: BottleneckPatternId;
  altNote: string | null;
} {
  const lower = text.toLowerCase();

  if (/\b(all possible|combinations?|permutations?|subsets?|n-queens|generate all|backtrack)\b/i.test(lower)) {
    return { patternId: 'backtracking-recursion', altNote: null };
  }
  if (/\b(top\s*k|kth|k\s*(?:largest|smallest|most frequent)|median|merge k|priority queue|heap)\b/i.test(lower)) {
    return {
      patternId: 'heap-topk',
      altNote: 'Alternative: Bucket Sort achieves O(N) for Top-K Frequent when frequencies are bounded by N.',
    };
  }
  if (/\b(dependenc\w*|prerequisites?|courses?|topological|graphs?|shortest paths?|islands?|grids?|trees?|bsts?|lca|diameter|bfs|dfs|dijkstra)\b/i.test(lower)) {
    return {
      patternId: 'graph-traversal',
      altNote: /\bnegative\b/i.test(lower)
        ? 'Negative edge weights detected — replace Dijkstra with Bellman-Ford.'
        : 'Trees are acyclic graphs — DFS postorder avoids needing a visited set.',
    };
  }
  if (/\b(subarrays?|substrings?|contiguous|sliding windows?|prefix sums?)\b/i.test(lower)) {
    const hasNeg = /\bnegative\b/i.test(lower);
    return {
      patternId: 'sliding-or-prefix',
      altNote: hasNeg
        ? 'Negatives break Sliding Window shrink/expand monotonicity — use Prefix Sum + Hash Map!'
        : 'Non-negative values allow O(1) space Sliding Window with left/right bounds.',
    };
  }
  if (/\b(dp|dynamic programming|ways to|subsequences?|knapsack|rob\w*|climb\w*|edit distance|partitions?)\b/i.test(lower)) {
    return {
      patternId: 'dynamic-programming',
      altNote: 'Check if transitions only read the previous 1–2 states so you can compress O(N) space to O(1).',
    };
  }
  if (/\b(sorted|palindromes?|revers\w*|cycles?|slow|fast|two pointers|3sum|container|in-place)\b/i.test(lower)) {
    if (tierId === 'n1e8' || /\bminimum feasible|minimum capacity|search range\b/i.test(lower)) {
      return {
        patternId: 'hash-or-bsearch',
        altNote: 'Because the search range is huge (N ≥ 10^8), Binary Search halves it in ~30 steps.',
      };
    }
    return { patternId: 'two-pointers', altNote: null };
  }
  if (tierId === 'n20') {
    return { patternId: 'backtracking-recursion', altNote: null };
  }
  return {
    patternId: 'hash-or-bsearch',
    altNote:
      tierId === 'n1e8'
        ? 'For huge N ≥ 10^8, prefer Binary Search or a closed-form math/bit formula.'
        : 'If input is unsorted and you need O(1) complement lookup, trade O(N) space for a Hash Map.',
  };
}

function buildPatternSpecificScaffolding(
  patternId: BottleneckPatternId,
  rawInput: string,
  difficulty: ProblemDifficulty
) {
  const hasNeg = /\bnegative\b/i.test(rawInput);

  switch (patternId) {
    case 'sliding-or-prefix':
      return {
        title: isTopicDifficultyOnly(rawInput)
          ? `${difficulty} Subarray / Window Drill`
          : hasNeg
            ? 'Contiguous Subarray Sum with Negatives'
            : 'Longest / Shortest Contiguous Segment',
        inputs: 'Array/string nums of length N (plus target k or uniqueness rule)',
        outputs: 'Count, max length, or indices of qualifying contiguous slice',
        tinyInput: hasNeg ? 'nums = [1, -1, 5, -2, 3], k = 3' : 's = "abcbda"',
        goal: hasNeg
          ? 'Count subarrays summing to 3 without missing negative dips.'
          : 'Find the longest substring with all unique characters.',
        manualTraceHint: hasNeg
          ? [
              'Keep running sum as you read left→right: [1, 0, 5, 3, 6].',
              'At index i, ask: "Have I seen (prefixSum - k) before?"',
              'If prefixSum = 5 and k = 3, look up 5 - 3 = 2 in your seen-frequency map.',
              'Seed map with {0: 1} so subarrays starting at index 0 are counted.',
            ]
          : [
              'Expand right pointer one char at a time while tracking seen chars.',
              'At second "b" (index 3), jump left past the first "b" to index 2.',
              'Record window length = right - left + 1 at every valid step.',
            ],
        bruteForce: 'Try every (start, end) pair and re-sum or re-scan elements from start to end — O(N^2) or O(N^3).',
        repeatedWork: 'Adjacent windows overlap on N-1 elements; you repeatedly recompute sums/frequencies you just saw.',
        dryRunNormal: {
          input: hasNeg ? 'nums = [1, 2, 1, 2], k = 3' : 's = "abcabcbb"',
          checkpoints: [
            hasNeg ? 'Verify map starts with {0: 1} before index 0.' : 'Verify left never moves backward (use Math.max).',
            'Check length/count update timing: update AFTER restoring window invariant.',
            'Confirm single-pass index bounds stay inside 0..N-1.',
          ],
        },
        dryRunTricky: {
          label: hasNeg ? 'All zeros / duplicate prefixes' : 'All identical characters',
          input: hasNeg ? 'nums = [0, 0, 0], k = 0 (expected: 6)' : 's = "bbbb" (expected: 1)',
          checkpoints: [
            hasNeg ? 'Confirm map stores counts (not just boolean) so repeated sums add correctly.' : 'Confirm left skips past duplicate index cleanly.',
            'Confirm empty input [] / "" returns 0.',
          ],
        },
        spacePrompt: hasNeg
          ? 'Prefix Sum + HashMap needs O(N) auxiliary space; explain why in-place O(1) fails with negative numbers.'
          : 'If input is ASCII/lowercase letters only, a fixed int[26]/int[128] array achieves O(1) space.',
        insight: hasNeg
          ? 'Counting subarrays with negatives turns into "how many prior prefix sums equal currentSum - k?"'
          : 'Never shrink left backward; advance right once and jump left directly to restore the window invariant.',
      };

    case 'heap-topk':
      return {
        title: isTopicDifficultyOnly(rawInput) ? `${difficulty} Heap / Top-K Drill` : 'Dynamic Top-K Selection',
        inputs: 'Array/stream of N elements + integer K',
        outputs: 'Top K items (or K-th element) in required order',
        tinyInput: 'nums = [4, 1, 4, 2, 4, 2], k = 2',
        goal: 'Return the 2 most frequent items without sorting every element.',
        manualTraceHint: [
          'Count frequencies first: {4: 3, 2: 2, 1: 1}.',
          'Track only the K=2 best candidates seen so far.',
          'Whenever a 3rd item enters, evict the smallest frequency immediately.',
        ],
        bruteForce: 'Sort all N distinct items by score and slice the first K — O(N log N).',
        repeatedWork: 'Sorting establishes exact relative order among the bottom N - K elements that we throw away.',
        dryRunNormal: {
          input: 'nums = [1, 1, 1, 2, 2, 3], k = 2',
          checkpoints: [
            'Verify min-heap (not max-heap) is used to evict the weakest of the top K.',
            'Check eviction runs strictly when heap.size() > K.',
            'Confirm return format matches expected array/order.',
          ],
        },
        dryRunTricky: {
          label: 'Ties & K == unique count',
          input: 'nums = [5, 5, 6, 6], k = 2',
          checkpoints: [
            'Check heap comparison handles equal frequencies without dropping items.',
            'Verify K == 1 and K == N both terminate cleanly.',
          ],
        },
        spacePrompt: 'Can you use Bucket Sort by frequency (size N+1) for O(N) time, or keep Heap memory bounded to O(K)?',
        insight: 'For Top-K largest, keep a min-heap of size K so the weakest winner sits on top for O(log K) eviction.',
      };

    case 'graph-traversal':
      return {
        title: isTopicDifficultyOnly(rawInput)
          ? `${difficulty} ${/tree/i.test(rawInput) ? 'Trees' : 'Graphs'} Thinking Drill`
          : 'Graph / Tree Traversal & Dependencies',
        inputs: 'Vertices/nodes (V or root) and edges/prerequisites (E)',
        outputs: 'Traversal order, shortest distance, cycle check, or subtree aggregate',
        tinyInput: 'edges = [[0,1], [0,2], [1,3], [2,3]] (4 nodes)',
        goal: 'Trace which node becomes ready next without revisiting cycles.',
        manualTraceHint: [
          'Draw the nodes and directed arrows on paper.',
          'Write each node’s indegree (or visited state) beside it.',
          'Process ready nodes in FIFO order (BFS/Kahn) or recurse to leaves first (Tree DFS).',
        ],
        bruteForce: 'Repeatedly scan all edges or run DFS from every node without caching visited states — O(V × (V+E)).',
        repeatedWork: 'Re-exploring shared subgraphs and already-validated vertices multiplies work exponentially.',
        dryRunNormal: {
          input: '4-node DAG / balanced 5-node tree',
          checkpoints: [
            'Confirm visited/indegree is updated when ENQUEUING (not only on pop) to stop duplicates.',
            'Check base case for null node (trees) or empty edge list.',
            'Verify output handles disconnected components via an outer loop over all nodes.',
          ],
        },
        dryRunTricky: {
          label: 'Cycle or disconnected component',
          input: 'edges = [[0,1], [1,0]], detached node 2',
          checkpoints: [
            'Verify cycle detection terminates (order.length < numNodes or 3-color visiting state).',
            'Verify single isolated node is still processed properly.',
          ],
        },
        spacePrompt: 'Check whether an adjacency list O(V+E) beats an adjacency matrix O(V^2) for sparse graphs.',
        insight: 'Mark nodes visited on enqueue for BFS, and loop over every vertex to catch disconnected components.',
      };

    case 'two-pointers':
      return {
        title: isTopicDifficultyOnly(rawInput) ? `${difficulty} Two Pointers Drill` : 'Sorted / In-Place Two Pointers',
        inputs: 'Sorted array, string, or linked list',
        outputs: 'Pair indices, reversed structure, or filtered length in-place',
        tinyInput: 'nums = [1, 2, 4, 6, 9], target = 8',
        goal: 'Find the pair summing to 8 using two ends moving inward.',
        manualTraceHint: [
          'Place L=0 (1) and R=4 (9): sum = 10 > 8 → decrement R.',
          'Now L=0 (1) and R=3 (6): sum = 7 < 8 → increment L.',
          'Now L=1 (2) and R=3 (6): sum = 8 → hit!',
        ],
        bruteForce: 'Test every pair (i, j) with nested loops — O(N^2).',
        repeatedWork: 'When sorted, checking a sum too large wastes checking every larger partner for R.',
        dryRunNormal: {
          input: 'nums = [2, 3, 4, 7], target = 6',
          checkpoints: [
            'Verify loop condition is L < R (strictly less when two distinct elements required).',
            'Confirm every branch strictly advances L or retreats R so loop cannot hang.',
            'Verify pointer dereference stays in bounds.',
          ],
        },
        dryRunTricky: {
          label: 'Duplicates & 1-element input',
          input: 'nums = [2, 2, 2, 2], target = 4',
          checkpoints: [
            'Confirm duplicate-skip logic avoids emitting duplicate triplets/pairs.',
            'Verify 0- or 1-element inputs exit immediately with default answer.',
          ],
        },
        spacePrompt: 'Two Pointers already runs in O(1) auxiliary space — avoid cloning or slicing subarrays.',
        insight: 'Each pointer movement must permanently eliminate a row or column of impossible pairs.',
      };

    case 'dynamic-programming':
      return {
        title: isTopicDifficultyOnly(rawInput) ? `${difficulty} Dynamic Programming Drill` : 'Overlapping Choices (DP)',
        inputs: 'Sequence, weights, or grid representing sequential decisions',
        outputs: 'Optimal min/max score or total number of valid ways',
        tinyInput: 'values = [2, 7, 9, 3, 1]',
        goal: 'Pick non-adjacent values to maximize total sum.',
        manualTraceHint: [
          'At each index i, you only have 2 choices: take i (add to best at i-2) or skip i (keep best at i-1).',
          'Best prefixes: [2, 7, 11, 11, 12].',
          'Notice you only ever looked back 2 steps!',
        ],
        bruteForce: 'Recursive pick/skip branching tree over all positions — O(2^N).',
        repeatedWork: 'Both branches independently solve subproblem index i+2, i+3, ... thousands of times.',
        dryRunNormal: {
          input: 'values = [1, 2, 3, 1] (expected: 4)',
          checkpoints: [
            'Write the plain-English meaning of dp[i] BEFORE coding.',
            'Verify base cases dp[0] and dp[1] match manual trace.',
            'Verify loop direction matches dependency order (smaller subproblems first).',
          ],
        },
        dryRunTricky: {
          label: 'Empty / 1-element / all equal',
          input: 'values = [5] (expected: 5), [] (expected: 0)',
          checkpoints: [
            'Check negative values don’t get masked by initializing dp with 0 instead of -Infinity.',
            'Check 1-element and empty guards before indexing dp[1].',
          ],
        },
        spacePrompt: 'If dp[i] depends only on dp[i-1] and dp[i-2], compress O(N) array into two rolling variables (O(1) space).',
        insight: 'Define dp[i] in one sentence; the recurrence writes itself from the last choice made at index i.',
      };

    case 'backtracking-recursion':
      return {
        title: isTopicDifficultyOnly(rawInput) ? `${difficulty} Backtracking Drill` : 'Enumerate Valid Combinations',
        inputs: 'Small set of candidates (N <= 20) + validity/target rule',
        outputs: 'All valid subsets, combinations, or permutations',
        tinyInput: 'nums = [1, 2, 3], target = 3',
        goal: 'Build all subsets summing to 3 without duplicates.',
        manualTraceHint: [
          'Start with empty path []. Branch into include 1 vs skip 1.',
          'When path sum hits 3, snapshot a COPY of path into results.',
          'Undo the last push before trying the next sibling branch.',
        ],
        bruteForce: 'Generate all 2^N bitmasks/permutations blindly and filter validity only at the end.',
        repeatedWork: 'Exploring branches whose partial sum already exceeds target wastes entire subtrees.',
        dryRunNormal: {
          input: 'nums = [2, 3, 5], target = 5',
          checkpoints: [
            'Confirm result push copies the array ([...path]), never stores a mutated reference.',
            'Verify every push has a matching pop on backtrack.',
            'Verify startIndex advances properly so permutations aren’t double-counted as combinations.',
          ],
        },
        dryRunTricky: {
          label: 'Duplicate candidates / no solution',
          input: 'nums = [1, 1, 2], target = 3',
          checkpoints: [
            'Sort and skip `i > start && nums[i] === nums[i-1]` to suppress duplicate branches.',
            'Verify target = 0 returns [[]] or [] per problem spec.',
          ],
        },
        spacePrompt: 'Track path in-place with push/pop (O(N) call stack) instead of allocating new arrays at every branch.',
        insight: 'Every backtracking call follows Choose → Explore → Unchoose, pruning dead branches immediately.',
      };

    default:
      return {
        title: isTopicDifficultyOnly(rawInput)
          ? `${difficulty} Lookup / Binary Search Drill`
          : 'Fast Lookup or Binary Search',
        inputs: 'Array or search range of size N + target/predicate',
        outputs: 'Matching index, pair, minimum feasible value, or boolean',
        tinyInput: 'nums = [2, 7, 11, 15], target = 9',
        goal: 'Find the answer without repeatedly scanning prior elements.',
        manualTraceHint: [
          'As you inspect each value x, ask: "What exact partner or midpoint check answers the question right now?"',
          'For lookup: compute need = target - x and check seen memory.',
          'For sorted/range: inspect mid = lo + Math.floor((hi - lo) / 2) and discard half the range.',
        ],
        bruteForce: 'Check every element or pair linearly from start to end — O(N) for huge ranges or O(N^2) for pairs.',
        repeatedWork: 'You re-scan elements or candidate values whose feasibility you could rule out in O(1) or O(log N).',
        dryRunNormal: {
          input: 'nums = [1, 3, 5, 7, 9], target = 7',
          checkpoints: [
            'If HashMap: check complement BEFORE inserting current element (stops self-pairing).',
            'If Binary Search: use safe mid = lo + floor((hi - lo) / 2) to prevent integer overflow.',
            'Verify termination when target is missing.',
          ],
        },
        dryRunTricky: {
          label: 'Duplicates / boundary target',
          input: 'nums = [3, 3], target = 6 (or target < min / > max)',
          checkpoints: [
            'Check lo <= hi vs lo < hi matches whether hi is inclusive or exclusive.',
            'Confirm self-index cannot pair with itself.',
          ],
        },
        spacePrompt: 'If input is already sorted, Binary Search / Two Pointers needs O(1) space instead of O(N) HashMap.',
        insight: 'Look up before storing in a HashMap; halve the monotonic search space with safe midpoint in Binary Search.',
      };
  }
}

function buildEdgeCases(clues: DetectedClue[], rawInput: string): EdgeCaseItem[] {
  const hasNeg = /\bnegative\b/i.test(rawInput);
  const hasDup = /\bduplicate|repeat\b/i.test(rawInput);
  const items: EdgeCaseItem[] = [
    {
      id: 'empty',
      label: 'Empty input (N = 0)',
      whyItBreaks: 'Accessing nums[0] or dp[0] crashes with undefined/IndexError.',
      critical: true,
    },
    {
      id: 'single',
      label: 'Single element (N = 1)',
      whyItBreaks: 'Pair loops (L < R) or dp[1] initializers may skip or crash.',
      critical: true,
    },
    {
      id: 'duplicates',
      label: 'All duplicates / repeated values',
      whyItBreaks: 'Breaks strict inequality (< vs <=), HashSet sizing, or duplicate-skip loops.',
      critical: hasDup || clues.some((c) => c.id === 'duplicates'),
    },
    {
      id: 'negatives',
      label: 'Negative numbers / zero',
      whyItBreaks: 'Breaks Sliding Window monotonicity, 0-initialized max trackers, and Dijkstra.',
      critical: hasNeg || clues.some((c) => c.id === 'negatives'),
    },
  ];
  return items;
}

/**
 * Runs the 6-pass GenericIntelligenceEngine over the learner's problem description
 * or topic+difficulty query and extracts a complete, structured 7-step thinking guide.
 */
export function analyzeProblemForSevenSteps(
  rawInput: string,
  engine?: GenericIntelligenceEngine<GlobalSearchAction> | null
): SevenStepAnalysis {
  const cleaned = rawInput.trim() || STARTER_PROBLEMS[0].prompt;
  const parsedDetails = parseCompleteProblemText(cleaned);
  // Augment negative/sorted/duplicate awareness from parsed constraints (e.g. "-1000 <= nums[i]")
  const augmentedInput = [
    cleaned,
    parsedDetails.hasNegativeBounds ? 'negative values' : '',
    parsedDetails.hasDuplicatesHint ? 'duplicates' : '',
    parsedDetails.hasSortedHint ? 'sorted' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const difficulty = detectDifficulty(cleaned);
  const isTopicDrill = isTopicDifficultyOnly(cleaned);

  const detectedClues: DetectedClue[] = CLUE_RULES.filter((r) => r.regex.test(augmentedInput)).map((r) => ({
    id: r.id,
    label: r.label,
    implication: r.implication,
  }));

  const { tierId, boundText } = detectConstraintTier(augmentedInput, difficulty);
  const tierSpec =
    CONSTRAINT_COMPLEXITY_TABLE.find((t) => t.id === tierId) ?? CONSTRAINT_COMPLEXITY_TABLE[2];

  const { patternId, altNote } = detectExpectedPattern(augmentedInput, tierId);
  const patternSpec =
    BOTTLENECK_PATTERN_RULES.find((r) => r.id === patternId) ?? BOTTLENECK_PATTERN_RULES[0];
  const scaffold = buildPatternSpecificScaffolding(patternId, augmentedInput, difficulty);
  const edgeCases = buildEdgeCases(detectedClues, augmentedInput);

  const eliminatedApproaches: string[] =
    tierId === 'n1e8'
      ? ['O(N) linear scan', 'O(N log N) sort', 'O(N^2) nested loops']
      : tierId === 'n1e5'
        ? ['O(N^2) nested loops (~10^10 ops)', 'O(2^N) brute recursion']
        : tierId === 'n1000'
          ? ['O(2^N) branching', 'O(N^3) triple loops (~10^9 ops)']
          : ['Greedy assumptions without proof'];

  const enrichedQuery = [
    cleaned,
    patternSpec.patternName,
    detectedClues.map((c) => c.label).join(' '),
  ]
    .join(' ')
    .trim();

  let engineRecommendations: EngineMatchedResource[] = [];
  let reliabilityLabel = 'Standby';
  let latencyMs = 0;
  let activePasses = 6;
  let topPassSummary = 'Deterministic 6-pass stack ready';

  if (engine) {
    const queryResult = engine.query(enrichedQuery, { limit: 10 });
    reliabilityLabel = queryResult.synthesis.reliabilityLabel;
    latencyMs = Math.round(queryResult.totalDurationMs);
    activePasses = queryResult.traces.filter((t) => t.enabled).length;
    topPassSummary = queryResult.traces
      .filter((t) => t.enabled)
      .map((t) => t.title.split(' ')[0])
      .join(' → ');

    engineRecommendations = queryResult.results
      .slice(0, 6)
      .map((r: RankedKnowledgeResult<GlobalSearchAction>) => {
        const id = r.node.id;
        const relationLabel = id.startsWith('game-')
          ? 'Playable Mission'
          : id.startsWith('curriculum:')
            ? 'Curriculum Topic'
            : id.startsWith('algo:')
              ? 'Algorithm Guide'
              : id.startsWith('code:')
                ? 'Code Tier'
                : id.startsWith('pattern28:')
                  ? 'Pattern Card'
                  : r.breakdown.hopDistance === 1
                    ? 'Direct Graph Link'
                    : 'Related Resource';
        return {
          id,
          title: r.node.title,
          subtitle: r.node.subtitle || r.node.sourceLabel,
          domain: r.node.domain,
          relationLabel,
          confidencePct: Math.round(r.breakdown.confidencePct),
          hopDistance: r.breakdown.hopDistance,
          action: r.node.action,
        };
      });
  }

  const decodeLens = buildDecodeLens(patternId, augmentedInput, detectedClues);
  const firstExample = parsedDetails.examples[0];
  const finalTitle = parsedDetails.extractedTitle ?? scaffold.title;
  const finalInputs = firstExample ? firstExample.input : scaffold.inputs;
  const finalOutputs = firstExample
    ? `${parsedDetails.expectedReturnType} (e.g., ${firstExample.output})`
    : scaffold.outputs;
  const finalTinyInput = firstExample ? firstExample.input : scaffold.tinyInput;
  const finalDryNormal = firstExample
    ? {
        input: `${firstExample.input} → expected: ${firstExample.output}`,
        checkpoints: scaffold.dryRunNormal.checkpoints,
      }
    : scaffold.dryRunNormal;

  const guidedPrompts = buildGuidedLogicPack({
    patternId,
    tierId,
    difficulty,
    clues: detectedClues,
    parsed: parsedDetails,
    rawInput: augmentedInput,
    whatIfTwists: decodeLens.whatIfTwists,
  });

  return {
    rawInput: cleaned,
    problemTitle: finalTitle,
    isTopicDifficultyPrompt: isTopicDrill,
    difficulty,
    inputOutputSummary: {
      inputs: finalInputs,
      outputs: finalOutputs,
    },
    detectedClues,
    edgeCases,
    detectedBoundText: boundText,
    expectedTierId: tierId,
    constraintRationale: `${boundText} → target ${tierSpec.targetTime}. ${tierSpec.opsNote}`,
    eliminatedApproaches,
    tinyExample: {
      input: finalTinyInput,
      goal: firstExample?.explanation || scaffold.goal,
      manualTraceHint: scaffold.manualTraceHint,
    },
    bruteForceSummary: scaffold.bruteForce,
    repeatedWorkDescription: scaffold.repeatedWork,
    expectedPatternId: patternId,
    alternativePatternNote: altNote,
    dryRunNormal: finalDryNormal,
    dryRunTricky: scaffold.dryRunTricky,
    spaceReviewPrompt: scaffold.spacePrompt,
    referenceInsight: scaffold.insight,
    decodeLens,
    parsedDetails,
    guidedPrompts,
    engineRecommendations,
    engineMeta: {
      reliabilityLabel,
      latencyMs,
      queryUsed: enrichedQuery.slice(0, 120),
      activePasses,
      topPassSummary,
    },
  };
}

export function evaluateDissectionStep(
  analysis: SevenStepAnalysis,
  checkedEdgeIds: string[],
  learnerClueNote: string
): StepEvaluationResult {
  const criticalEdges = analysis.edgeCases.filter((e) => e.critical);
  const missingCritical = criticalEdges.filter((e) => !checkedEdgeIds.includes(e.id));

  if (missingCritical.length === 0 && learnerClueNote.trim().length >= 8) {
    return {
      passed: true,
      headline: 'Solid problem dissection',
      feedback: `You flagged all ${criticalEdges.length} critical edge case(s) and noted the problem structure before touching code.`,
    };
  }

  const missingNames = missingCritical.map((e) => e.label).join(', ');
  const needNote = learnerClueNote.trim().length < 8;
  const mistake = [
    missingCritical.length > 0 ? `Skipped edge case(s): ${missingNames}` : '',
    needNote ? 'Did not write down the input/output or hidden clue yet' : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const correctionText =
    missingCritical.length > 0
      ? `Before jumping ahead, account for ${missingNames}. ${missingCritical[0].whyItBreaks}`
      : 'Write one short line naming the expected return type and the strongest hidden clue keyword.';

  return {
    passed: false,
    headline: 'Technique correction — tighten Step 1',
    feedback: correctionText,
    correction: {
      stepNumber: 1,
      stepTitle: 'Dissect the Problem',
      mistake,
      correction: correctionText,
      techniqueRule: 'Always list return format, keyword clues, and empty/1-element/duplicate/negative edge cases first.',
    },
  };
}

export function evaluateConstraintStep(
  analysis: SevenStepAnalysis,
  pickedTierId: ConstraintTierId
): StepEvaluationResult {
  const expected =
    CONSTRAINT_COMPLEXITY_TABLE.find((t) => t.id === analysis.expectedTierId) ??
    CONSTRAINT_COMPLEXITY_TABLE[2];
  const picked = CONSTRAINT_COMPLEXITY_TABLE.find((t) => t.id === pickedTierId);

  if (pickedTierId === analysis.expectedTierId) {
    return {
      passed: true,
      headline: `Exact ceiling locked: ${expected.targetTime}`,
      feedback: `${expected.opsNote} Likely patterns: ${expected.likelyPatterns}.`,
    };
  }

  const mistake = `Picked ${picked?.inputLabel ?? pickedTierId} (${picked?.targetTime ?? 'wrong tier'}) for ${analysis.detectedBoundText}`;
  const correctionText = `With ${analysis.detectedBoundText}, aim for ${expected.targetTime} (${expected.likelyPatterns}). ${expected.opsNote}`;

  return {
    passed: false,
    headline: `Correction — target ${expected.targetTime}`,
    feedback: correctionText,
    correction: {
      stepNumber: 2,
      stepTitle: 'Predict Time Complexity',
      mistake,
      correction: correctionText,
      techniqueRule: `Map ${expected.inputLabel} directly to ${expected.targetTime} before designing code.`,
    },
  };
}

export function evaluatePatternStep(
  analysis: SevenStepAnalysis,
  pickedPatternId: BottleneckPatternId
): StepEvaluationResult {
  const expected =
    BOTTLENECK_PATTERN_RULES.find((r) => r.id === analysis.expectedPatternId) ??
    BOTTLENECK_PATTERN_RULES[0];
  const picked = BOTTLENECK_PATTERN_RULES.find((r) => r.id === pickedPatternId);

  if (pickedPatternId === analysis.expectedPatternId) {
    return {
      passed: true,
      headline: `Matched: ${expected.patternName}`,
      feedback: `${expected.coreDataStructure} · ${expected.caveat}${
        analysis.alternativePatternNote ? ` ${analysis.alternativePatternNote}` : ''
      }`,
    };
  }

  const mistake = `Picked "${picked?.patternName ?? pickedPatternId}" instead of "${expected.patternName}"`;
  const correctionText = `Look at the bottleneck: "${expected.bottleneckQuestion}" → ${expected.patternName} (${expected.coreDataStructure}). ${
    analysis.alternativePatternNote ?? expected.caveat
  }`;

  return {
    passed: false,
    headline: `Correction — match the bottleneck to ${expected.patternName}`,
    feedback: correctionText,
    correction: {
      stepNumber: 5,
      stepTitle: 'Match Bottleneck to Pattern',
      mistake,
      correction: correctionText,
      techniqueRule: `When "${expected.bottleneckQuestion.toLowerCase()}" → reach for ${expected.patternName}.`,
    },
  };
}

export function buildTechniqueRecord(
  analysis: SevenStepAnalysis,
  corrections: StepCorrection[],
  userInsight: string,
  spaceCheckDone: boolean,
  triggerPhrase?: string
): SavedTechniqueRecord {
  const tier =
    CONSTRAINT_COMPLEXITY_TABLE.find((t) => t.id === analysis.expectedTierId) ??
    CONSTRAINT_COMPLEXITY_TABLE[2];
  const pattern =
    BOTTLENECK_PATTERN_RULES.find((r) => r.id === analysis.expectedPatternId) ??
    BOTTLENECK_PATTERN_RULES[0];

  const finalInsight = userInsight.trim() || analysis.referenceInsight;
  const finalTrigger = (triggerPhrase ?? '').trim() || analysis.decodeLens.triggerPhrase;

  return {
    id: `tech-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    problemTitle: analysis.problemTitle,
    difficulty: analysis.difficulty,
    constraintTierLabel: `${tier.inputLabel} → ${tier.targetTime}`,
    patternName: pattern.patternName,
    triggerPhrase: finalTrigger,
    unlockSentence: finalInsight,
    oneKeyInsight: finalInsight,
    spaceCheckDone,
    correctionsLearned: Array.from(new Set(corrections.map((c) => c.techniqueRule))),
  };
}
