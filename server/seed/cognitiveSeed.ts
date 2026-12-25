import { TopicQuiz, UserBrainProfile } from '../../src/types/dsa';

export const SEED_TOPIC_QUIZZES: TopicQuiz[] = [
  {
    topicId: 'sliding-window',
    topicTitle: 'Sliding Window & Subarray Invariants',
    tier: 'Practitioner',
    questions: [
      {
        id: 'sw-q1',
        scenarioText:
          'You receive an array of positive integers representing daily network latency and must find the shortest contiguous interval whose total latency is >= Target.',
        constraintHint: 'N <= 10^5, all values strictly positive (>= 1)',
        questionPrompt: 'Why can a dynamic Sliding Window safely shrink from the left without missing an optimal subarray?',
        options: [
          {
            id: 'sw-q1-a',
            text: 'All values are positive, so shrinking Left strictly decreases the window sum monotonically',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! Monotonicity guarantees that once [L..R] >= Target, any longer window ending after R with the same L can never be shorter, so L can advance permanently.',
          },
          {
            id: 'sw-q1-b',
            text: 'Sorting the array first preserves contiguous subarray indices',
            isCorrect: false,
            cognitiveFeedback:
              'Sorting scrambles element positions and destroys the definition of a contiguous subarray.',
          },
          {
            id: 'sw-q1-c',
            text: 'A Min-Heap automatically tracks contiguous indices in O(1)',
            isCorrect: false,
            cognitiveFeedback:
              'Heaps order by value, not by contiguous index range, and incur O(log N) per push/pop.',
          },
          {
            id: 'sw-q1-d',
            text: 'Prefix sums eliminate the need to track the left boundary',
            isCorrect: false,
            cognitiveFeedback:
              'Prefix sums help when negative numbers exist (with binary search or HashMap), whereas positive-only monotonicity allows an O(N) O(1)-space window.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(1)' },
      },
      {
        id: 'sw-q2',
        scenarioText:
          'Now the same problem allows NEGATIVE integers inside the array (e.g., [-5, 8, -2, 6]).',
        constraintHint: 'N <= 10^5, values in [-10^4, 10^4]',
        questionPrompt: 'What breaks the standard Left-shrinking Sliding Window when negative numbers are introduced?',
        options: [
          {
            id: 'sw-q2-a',
            text: 'Adding a future negative number could drop the sum, or removing a negative from Left could increase the sum — breaking monotonicity',
            isCorrect: true,
            cognitiveFeedback:
              'Spot on! Without monotonic sum growth, shrinking Left early might skip a valid shorter window further right. You need Prefix Sum + Monotonic Deque instead.',
          },
          {
            id: 'sw-q2-b',
            text: 'HashMaps cannot store negative integer keys',
            isCorrect: false,
            cognitiveFeedback:
              'HashMaps handle negative keys with zero issue; the breakdown is purely in window sum monotonicity.',
          },
          {
            id: 'sw-q2-c',
            text: 'Negative numbers make O(N) loops take O(N²)',
            isCorrect: false,
            cognitiveFeedback:
              'The loop structure itself is unchanged, only the correctness invariant of shrinking Left fails.',
          },
          {
            id: 'sw-q2-d',
            text: 'Two pointers must start from the middle instead of index 0',
            isCorrect: false,
            cognitiveFeedback:
              'Starting from the middle does not restore monotonicity when positive and negative values interleave.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(N)' },
      },
    ],
  },
  {
    topicId: 'monotonic-stack',
    topicTitle: 'Monotonic Stack & Next Greater Element',
    tier: 'Practitioner',
    questions: [
      {
        id: 'ms-q1',
        scenarioText:
          'Given an array of daily temperatures, for each day find how many days you must wait until a warmer temperature occurs.',
        constraintHint: 'N <= 10^5',
        questionPrompt: 'Which data structure resolves all waiting previous colder days in O(1) amortized time per element?',
        options: [
          {
            id: 'ms-q1-a',
            text: 'A Monotonic Decreasing Stack storing unresolved indices',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! While today’s temperature exceeds stack.peek(), we pop that older day and record (i - poppedIndex). Every index is pushed once and popped at most once -> O(N).',
          },
          {
            id: 'ms-q1-b',
            text: 'A FIFO Queue checking only the front element',
            isCorrect: false,
            cognitiveFeedback:
              'A FIFO queue inspects the oldest day first, which might be warmer than intermediate days that should be resolved first.',
          },
          {
            id: 'ms-q1-c',
            text: 'Binary Search on the remaining unsorted suffix',
            isCorrect: false,
            cognitiveFeedback:
              'Temperature suffixes are unsorted, so Binary Search cannot locate the first warmer day.',
          },
          {
            id: 'ms-q1-d',
            text: 'A nested forward scan stopping at the first warmer day',
            isCorrect: false,
            cognitiveFeedback:
              'On strictly decreasing temperatures [90, 89, 88, ...], a forward scan degrades to O(N²) = 10^10 operations (TLE).',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(N)' },
      },
    ],
  },
  {
    topicId: 'binary-search-answer',
    topicTitle: 'Binary Search on Answer Space',
    tier: 'Practitioner',
    questions: [
      {
        id: 'bs-q1',
        scenarioText:
          'You have N piles of bananas and H hours before guards return. You want the MINIMUM integer eating speed K (bananas/hour) to finish all piles within H hours.',
        constraintHint: 'N <= 10^4, pile[i] <= 10^9, H <= 10^9',
        questionPrompt: 'Why does Binary Search work on speed K even though the piles array itself is unsorted?',
        options: [
          {
            id: 'bs-q1-a',
            text: 'The feasibility predicate canFinish(K) is monotonic: if speed K works, every speed > K also works',
            isCorrect: true,
            cognitiveFeedback:
              'Exact insight! You are binary-searching the monotonic answer space [1..maxPile], not the unsorted input array. Total cost is O(N log(maxPile)).',
          },
          {
            id: 'bs-q1-b',
            text: 'Because greedy always picks the median pile size as K',
            isCorrect: false,
            cognitiveFeedback:
              'The median pile size ignores H and total banana count; feasibility depends on sum(ceil(pile / K)) <= H.',
          },
          {
            id: 'bs-q1-c',
            text: 'Sorting the piles allows O(1) eating speed calculation',
            isCorrect: false,
            cognitiveFeedback:
              'Sorting piles does not tell you the minimum speed K without testing candidate speeds or running binary search.',
          },
          {
            id: 'bs-q1-d',
            text: 'Dynamic programming is required across H hours',
            isCorrect: false,
            cognitiveFeedback:
              'H can be up to 10^9, making any O(H) DP table impossible in time and memory.',
          },
        ],
        optimalComplexity: { time: 'O(N log M)', space: 'O(1)' },
      },
    ],
  },
  {
    topicId: 'graph-topo-sort',
    topicTitle: 'Graph Cycle Detection & Topological Sort',
    tier: 'Strategist',
    questions: [
      {
        id: 'gt-q1',
        scenarioText:
          'A software build system has N modules and directed prerequisite edges [u -> v]. You must return a valid compile order or detect a circular dependency.',
        constraintHint: 'V <= 10^4, E <= 5 x 10^4',
        questionPrompt: 'How does Kahn’s BFS algorithm detect a circular dependency without running separate DFS checks from every node?',
        options: [
          {
            id: 'gt-q1-a',
            text: 'If the count of processed zero-in-degree nodes is < V when the queue empties, a cycle exists',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! Any node trapped in a cycle never drops to in-degree 0, so it never enters the queue. Checking processedCount == V detects cycles in O(V + E).',
          },
          {
            id: 'gt-q1-b',
            text: 'Union-Find detects directed cycles by merging endpoints',
            isCorrect: false,
            cognitiveFeedback:
              'Standard Union-Find treats edges as undirected; a diamond DAG (A->B, A->C, B->D, C->D) has no cycle yet looks cyclic to undirected Union-Find.',
          },
          {
            id: 'gt-q1-c',
            text: 'Dijkstra shortest path flags negative edge weights as cycles',
            isCorrect: false,
            cognitiveFeedback:
              'Build dependencies are unweighted; Dijkstra is for non-negative weighted shortest paths.',
          },
          {
            id: 'gt-q1-d',
            text: 'Sorting nodes by out-degree guarantees topological order',
            isCorrect: false,
            cognitiveFeedback:
              'Global out-degree order ignores local dependency edges; only peeling zero-in-degree sources preserves prerequisite order.',
          },
        ],
        optimalComplexity: { time: 'O(V + E)', space: 'O(V + E)' },
      },
    ],
  },
  {
    topicId: 'dp-1d',
    topicTitle: '1D Dynamic Programming & Greedy Traps',
    tier: 'Pro',
    questions: [
      {
        id: 'dp-q1',
        scenarioText:
          'Given coin denominations [1, 3, 4] and target amount = 6, find the MINIMUM number of coins needed to make 6.',
        constraintHint: 'Coins <= 12, Amount <= 10^4',
        questionPrompt: 'Why does Greedy (always taking the largest coin <= remaining amount) fail on this input?',
        options: [
          {
            id: 'dp-q1-a',
            text: 'Greedy picks 4 + 1 + 1 (3 coins), whereas optimal is 3 + 3 (2 coins) — local largest choice blocks the global minimum',
            isCorrect: true,
            cognitiveFeedback:
              'Spot on! Non-canonical coin systems lack the greedy-choice property. Bottom-up DP evaluates dp[a] = min(dp[a], 1 + dp[a - coin]) across all coins.',
          },
          {
            id: 'dp-q1-b',
            text: 'Greedy cannot sort the coins array in O(N log N)',
            isCorrect: false,
            cognitiveFeedback:
              'Sorting 12 coins is trivial; the failure is mathematical, not sorting cost.',
          },
          {
            id: 'dp-q1-c',
            text: 'Two Pointers would solve it in O(1) space instead',
            isCorrect: false,
            cognitiveFeedback:
              'Two pointers only pick 2 elements, whereas Coin Change allows reusing an unlimited number of coins.',
          },
          {
            id: 'dp-q1-d',
            text: 'Pure recursion without caching already runs in O(Amount)',
            isCorrect: false,
            cognitiveFeedback:
              'Pure recursion branches up to K times per step, exploring exponential O(K^Amount) overlapping subtrees.',
          },
        ],
        optimalComplexity: { time: 'O(Amount * Coins)', space: 'O(Amount)' },
      },
    ],
  },
  {
    topicId: 'arrays-hashing',
    topicTitle: 'Arrays, Prefix Sums & Hash Maps',
    tier: 'Practitioner',
    questions: [
      {
        id: 'ah-q1',
        scenarioText:
          'You are given an unsorted integer array (with negative numbers and zeros) and asked to count subarrays summing to k in O(N) expected time.',
        constraintHint: 'N <= 2 × 10^4, values in [-1000, 1000]',
        questionPrompt: 'Why must you seed the prefix frequency map with {0: 1} and query (sum - k) BEFORE inserting sum?',
        options: [
          {
            id: 'ah-q1-a',
            text: '{0: 1} counts subarrays starting at index 0, and querying first stops k = 0 from matching the current prefix with itself',
            isCorrect: true,
            cognitiveFeedback:
              'Exact! Every valid subarray [l, r] requires l < r + 1. Seeding empty prefix 0 handles l = 0, and querying before updating blocks empty self-matches.',
          },
          {
            id: 'ah-q1-b',
            text: 'Hash maps throw errors if queried before having at least one entry',
            isCorrect: false,
            cognitiveFeedback:
              'Hash maps return undefined/default safely when empty; {0: 1} is purely for mathematical correctness.',
          },
          {
            id: 'ah-q1-c',
            text: 'It keeps auxiliary space at O(1) instead of O(N)',
            isCorrect: false,
            cognitiveFeedback:
              'The frequency map can still store up to O(N) distinct prefix sums.',
          },
          {
            id: 'ah-q1-d',
            text: 'It automatically sorts the prefix sums',
            isCorrect: false,
            cognitiveFeedback:
              'Hash maps are unordered; ordering is not needed for equality lookups.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(N)' },
      },
    ],
  },
  {
    topicId: 'two-pointers',
    topicTitle: 'Two Pointers & Converging Bounds',
    tier: 'Practitioner',
    questions: [
      {
        id: 'tp-q1',
        scenarioText:
          'You have a sorted array of integers and want two indices whose sum equals target using O(1) extra space.',
        constraintHint: 'Sorted ascending, N <= 10^5',
        questionPrompt: 'When nums[l] + nums[r] is smaller than target, why is it safe to increment l?',
        options: [
          {
            id: 'tp-q1-a',
            text: 'nums[r] is the largest remaining partner, so pairing nums[l] with any smaller index is even smaller than target',
            isCorrect: true,
            cognitiveFeedback:
              'Spot on! Incrementing l discards an entire row of provably too-small pairs in O(1).',
          },
          {
            id: 'tp-q1-b',
            text: 'Because negative numbers are forbidden in sorted arrays',
            isCorrect: false,
            cognitiveFeedback:
              'Two pointers works seamlessly with negative numbers as long as the array is sorted.',
          },
          {
            id: 'tp-q1-c',
            text: 'Because moving r would cause an out-of-bounds error',
            isCorrect: false,
            cognitiveFeedback:
              'Moving r left makes the sum even smaller, away from target.',
          },
          {
            id: 'tp-q1-d',
            text: 'To keep the loop invariant identical to binary search',
            isCorrect: false,
            cognitiveFeedback:
              'Two pointers narrows by 1 per step in O(N), not by half.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(1)' },
      },
    ],
  },
  {
    topicId: 'linked-lists',
    topicTitle: 'Linked Lists, Cycles & Sentinels',
    tier: 'Practitioner',
    questions: [
      {
        id: 'll-q1',
        scenarioText:
          'You are reversing a singly linked list iteratively in O(1) extra space using prev, curr, and next pointers.',
        constraintHint: 'List length 0 to 10^5',
        questionPrompt: 'Which pointer update order prevents losing the rest of the list?',
        options: [
          {
            id: 'll-q1-a',
            text: 'Save next = curr.next BEFORE setting curr.next = prev, then advance prev = curr and curr = next',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! Overwriting curr.next first cuts off the untouched suffix permanently.',
          },
          {
            id: 'll-q1-b',
            text: 'Set curr.next = prev first, then read curr.next to advance',
            isCorrect: false,
            cognitiveFeedback:
              'Reading curr.next afterward jumps back to prev instead of forward to the remaining list.',
          },
          {
            id: 'll-q1-c',
            text: 'Swap prev.next and curr.next directly without a temp variable',
            isCorrect: false,
            cognitiveFeedback:
              'When prev starts as null, dereferencing prev.next throws a NullPointerException.',
          },
          {
            id: 'll-q1-d',
            text: 'Return the original head pointer at the end',
            isCorrect: false,
            cognitiveFeedback:
              'After reversal, the old head is the new tail; return prev instead.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(1)' },
      },
    ],
  },
  {
    topicId: 'binary-search',
    topicTitle: 'Binary Search & Rotated Halves',
    tier: 'Practitioner',
    questions: [
      {
        id: 'bsx-q1',
        scenarioText:
          'You search a rotated sorted array with distinct integers for a target in O(log N) time.',
        constraintHint: 'Distinct values, N <= 10^5',
        questionPrompt: 'What invariant holds at every midpoint inside a rotated sorted array with distinct elements?',
        options: [
          {
            id: 'bsx-q1-a',
            text: 'At least one of the two halves [lo..mid] or [mid..hi] is strictly sorted and lets you test whether target lies inside it',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! Duplicates can make boundary comparisons ambiguous, which degrades worst-case time to O(N).',
          },
          {
            id: 'bsx-q1-b',
            text: 'Both halves are always independently sorted in descending order',
            isCorrect: false,
            cognitiveFeedback:
              'Only one side is guaranteed to avoid the rotation pivot when values are distinct.',
          },
          {
            id: 'bsx-q1-c',
            text: 'Target must always be greater than nums[mid]',
            isCorrect: false,
            cognitiveFeedback:
              'Target can lie in either half depending on the sorted range bounds.',
          },
          {
            id: 'bsx-q1-d',
            text: 'Unsorted arrays work identically if mid uses overflow-safe math',
            isCorrect: false,
            cognitiveFeedback:
              'Overflow-safe mid only fixes integer arithmetic; binary search still requires order/monotonicity.',
          },
        ],
        optimalComplexity: { time: 'O(log N)', space: 'O(1)' },
      },
    ],
  },
  {
    topicId: 'graphs-dfs-bfs',
    topicTitle: 'Graphs: BFS, DFS & Grid Traversal',
    tier: 'Practitioner',
    questions: [
      {
        id: 'g-q1',
        scenarioText:
          'You count connected land islands in an R × C grid using BFS.',
        constraintHint: '1 <= R, C <= 300',
        questionPrompt: 'When should you mark a land cell visited to avoid blowing up the queue?',
        options: [
          {
            id: 'g-q1-a',
            text: 'Immediately when enqueueing the cell, so multiple neighbors do not push the same cell repeatedly',
            isCorrect: true,
            cognitiveFeedback:
              'Exact! Marking only upon pop lets the same cell enter the queue up to 4 times per wave.',
          },
          {
            id: 'g-q1-b',
            text: 'Only after BFS finishes traversing the entire grid',
            isCorrect: false,
            cognitiveFeedback:
              'That causes infinite cycling back and forth between adjacent land cells.',
          },
          {
            id: 'g-q1-c',
            text: 'Never — BFS automatically ignores duplicates',
            isCorrect: false,
            cognitiveFeedback:
              'Standard queues do not deduplicate entries; you must track visited state explicitly.',
          },
          {
            id: 'g-q1-d',
            text: 'Only for diagonal cells',
            isCorrect: false,
            cognitiveFeedback:
              '4-directional grids connect up/down/left/right neighbors and still need visited checks.',
          },
        ],
        optimalComplexity: { time: 'O(R · C)', space: 'O(min(R, C)) queue / O(R · C) visited' },
      },
    ],
  },
  {
    topicId: 'trees-dfs-bfs',
    topicTitle: 'Binary Trees: Level-Order & DFS',
    tier: 'Practitioner',
    questions: [
      {
        id: 'tr-q1',
        scenarioText:
          'You want to return a binary tree grouped level by level from top to bottom using BFS.',
        constraintHint: '0 <= N <= 2000 nodes',
        questionPrompt: 'How do you keep nodes from depth d separate from their children at depth d + 1?',
        options: [
          {
            id: 'tr-q1-a',
            text: 'Snapshot levelSize = queue.length before each inner loop and pop exactly levelSize nodes',
            isCorrect: true,
            cognitiveFeedback:
              'Spot on! Freezing levelSize marks the exact boundary between depth d and depth d + 1.',
          },
          {
            id: 'tr-q1-b',
            text: 'Use a stack instead of a queue',
            isCorrect: false,
            cognitiveFeedback:
              'A stack produces DFS ordering rather than level-by-level BFS.',
          },
          {
            id: 'tr-q1-c',
            text: 'Check queue.length dynamically as the loop termination condition',
            isCorrect: false,
            cognitiveFeedback:
              'Children pushed during the loop grow queue.length, merging multiple levels together.',
          },
          {
            id: 'tr-q1-d',
            text: 'Sort node values after traversal',
            isCorrect: false,
            cognitiveFeedback:
              'Sorting destroys level and left-to-right tree structure.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(N)' },
      },
    ],
  },
  {
    topicId: 'heaps-intervals',
    topicTitle: 'Heaps, Top-K & Interval Merging',
    tier: 'Practitioner',
    questions: [
      {
        id: 'hi-q1',
        scenarioText:
          'You need the Kth largest element in an unsorted stream of N numbers using minimal extra space.',
        constraintHint: '1 <= K <= N <= 10^5',
        questionPrompt: 'Which heap orientation keeps memory at O(K) and runs in O(N log K)?',
        options: [
          {
            id: 'hi-q1-a',
            text: 'A MIN-heap of size K — the smallest of the K survivors sits at the root ready to be evicted',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! Using a max-heap would store all N items instead of only the K largest.',
          },
          {
            id: 'hi-q1-b',
            text: 'A MAX-heap capped at size K',
            isCorrect: false,
            cognitiveFeedback:
              'Evicting the root of a max-heap accidentally throws away your largest element!',
          },
          {
            id: 'hi-q1-c',
            text: 'A FIFO queue of size K',
            isCorrect: false,
            cognitiveFeedback:
              'FIFO evicts by arrival time, not value.',
          },
          {
            id: 'hi-q1-d',
            text: 'A HashSet of size K',
            isCorrect: false,
            cognitiveFeedback:
              'HashSets are unordered and drop duplicate values.',
          },
        ],
        optimalComplexity: { time: 'O(N log K)', space: 'O(K)' },
      },
    ],
  },
  {
    topicId: 'dynamic-programming',
    topicTitle: 'Dynamic Programming Fundamentals',
    tier: 'Practitioner',
    questions: [
      {
        id: 'dpf-q1',
        scenarioText:
          'In Climbing Stairs or House Robber, state dp[i] depends only on dp[i - 1] and dp[i - 2].',
        constraintHint: 'N <= 10^5',
        questionPrompt: 'How can you reduce auxiliary space from O(N) to O(1) without losing correctness?',
        options: [
          {
            id: 'dpf-q1-a',
            text: 'Keep only two rolling variables (prev2, prev1) because earlier states dp[0..i-3] are never read again',
            isCorrect: true,
            cognitiveFeedback:
              'Correct! Space compression works whenever the transition only reads a fixed window of prior states.',
          },
          {
            id: 'dpf-q1-b',
            text: 'Switch to uncached recursion',
            isCorrect: false,
            cognitiveFeedback:
              'Uncached recursion blows up time to O(2^N) and still uses O(N) call-stack space.',
          },
          {
            id: 'dpf-q1-c',
            text: 'Replace the DP array with a HashMap',
            isCorrect: false,
            cognitiveFeedback:
              'A HashMap storing every index still consumes O(N) space plus hashing overhead.',
          },
          {
            id: 'dpf-q1-d',
            text: 'Skip the base cases dp[0] and dp[1]',
            isCorrect: false,
            cognitiveFeedback:
              'Without base cases, the rolling recurrence produces incorrect values.',
          },
        ],
        optimalComplexity: { time: 'O(N)', space: 'O(1)' },
      },
    ],
  },
];

export const INITIAL_BRAIN_PROFILE: UserBrainProfile = {
  userId: 'learner-default',
  currentTier: 'Noob',
  cognitiveMetrics: {
    signalRecognitionScore: 0,
    bottleneckDiagnosisScore: 0,
    logicAssemblyAccuracy: 0,
    paperDryRunStreak: 0,
  },
  passedTopicQuizzes: [],
  completedProblemIds: [],
  spacedRepetitionQueue: [],
};
