/**
 * Verified compact deep-dives for core interview problems linked from
 * Arrays & Hashing and Prefix Sum chapters: inline constraints, dry-run steps,
 * complexity/space caveats (overflow, mutation, sentinel risks), and visible
 * follow-up twist answers (T1, T2).
 */
export interface LinkedProblemDeepDive {
  id: string;
  leetcode: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topicIds: readonly string[];
  constraints: string;
  complexity: string;
  caveat: string;
  dryRunInput: string;
  dryRunSteps: readonly { step: string; state: string; note: string }[];
  twists: readonly { label: string; prompt: string; answer: string }[];
}

export const CORE_LINKED_PROBLEMS_DEEP_DIVE: readonly LinkedProblemDeepDive[] = [
  {
    id: 'two-sum',
    leetcode: '#1',
    title: 'Two Sum',
    difficulty: 'Easy',
    topicIds: ['arrays-hashing'],
    constraints: '2 <= n <= 10⁴ · -10⁹ <= nums[i], target <= 10⁹ · Exactly one valid pair',
    complexity: 'O(N) expected time · O(N) auxiliary space (HashMap)',
    caveat:
      'Use 64-bit math for (long) target - nums[i] if inputs approach ±10⁹. Query the map BEFORE inserting so half-target values (e.g., 3 when target = 6) never pair with themselves. Avoid returning [-1, -1] as a sentinel when callers might misread indexes; throw or return Optional.',
    dryRunInput: 'nums = [2, 7, 11, 15], target = 9',
    dryRunSteps: [
      { step: 'i=0, x=2', state: 'need=7 · map={}', note: 'Miss → store 2→0' },
      { step: 'i=1, x=7', state: 'need=2 · map={2:0}', note: 'Hit! Return [0, 1]' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'What if the input array is already sorted and O(1) extra space is required?',
        answer: 'Use two pointers (l=0, r=n-1): sum too small → l++, too big → r--. Time O(N), space O(1).',
      },
      {
        label: 'T2',
        prompt: 'What if multiple valid pairs exist and you must return all unique value pairs?',
        answer: 'Sort first (O(N log N)) and run two pointers while skipping duplicate values at l and r after each match.',
      },
    ],
  },
  {
    id: 'subarray-sum-equals-k',
    leetcode: '#560',
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    topicIds: ['arrays-hashing', 'prefix-sum-diff-array'],
    constraints: '1 <= n <= 2 × 10⁴ · -1000 <= nums[i] <= 1000 · -10⁷ <= k <= 10⁷',
    complexity: 'O(N) expected time · O(N) auxiliary space (freq HashMap)',
    caveat:
      'Negatives and zeros break sliding-window shrink monotonicity—do NOT use two pointers here. Seed freq = {0: 1} and always QUERY freq.get(sum - k) BEFORE updating freq[sum] so k = 0 never counts an empty slice. Use long for prefix sums if value bounds exceed 32-bit int.',
    dryRunInput: 'nums = [1, -1, 1, 1], k = 1 (and k = 0)',
    dryRunSteps: [
      { step: 'Start', state: 'p=0 · freq={0:1} · cnt=0', note: 'Empty prefix represents subarrays starting at index 0' },
      { step: 'i=0, x=1', state: 'p=1 · need=0 (+1) · freq={0:1,1:1}', note: 'Matches [1]; cnt=1' },
      { step: 'i=1, x=-1', state: 'p=0 · need=-1 (+0) · freq={0:2,1:1}', note: 'For k=0, need=0 hits seed (+1: [1,-1])' },
      { step: 'i=2, x=1', state: 'p=1 · need=0 (+2) · freq={0:2,1:2}', note: 'Matches [1,-1,1] and [1]; cnt=3 (for k=0, [-1,1] gives 2)' },
      { step: 'i=3, x=1', state: 'p=2 · need=1 (+2) · freq={0:2,1:2,2:1}', note: 'Matches [-1,1,1] and [1]; total k=1 → 5, k=0 → 2' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'Switch from COUNT subarrays to LONGEST subarray with sum == k.',
        answer: 'Change map semantics completely: seed first = {0: -1} and insert index i ONLY if prefix is not already in first (earliest index maximizes length).',
      },
      {
        label: 'T2',
        prompt: 'Count subarrays whose sum is divisible by K (with negative numbers).',
        answer: 'Store normalized remainder rem = ((prefix % K) + K) % K in [0, K-1]. Example: P[i]=-3, K=5 → ((-3 % 5) + 5) % 5 = 2.',
      },
    ],
  },
  {
    id: 'product-of-array-except-self',
    leetcode: '#238',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    topicIds: ['arrays-hashing', 'prefix-sum-diff-array'],
    constraints: '2 <= n <= 10⁵ · -30 <= nums[i] <= 30 · Total product fits in 32-bit int · No division allowed',
    complexity: 'O(N) time · O(1) auxiliary space (excluding output array)',
    caveat:
      'Dividing totalProduct / nums[i] is disallowed and crashes when any element is 0. If input constraints were wider, intermediate products could overflow 32-bit int—widen to long or BigInt. Two passes (left prefix into out[], then right suffix scalar multiplier) handle 0, 1, or 2+ zeros naturally.',
    dryRunInput: 'nums = [1, 2, 3, 4]',
    dryRunSteps: [
      { step: 'Prefix pass', state: 'out = [1, 1, 2, 6]', note: 'out[i] holds product of elements strictly left of i' },
      { step: 'Suffix i=3..0', state: 'right: 1 → 4 → 12 → 24', note: 'Multiply out[i] *= right, then right *= nums[i]' },
      { step: 'Final', state: 'out = [24, 12, 8, 6]', note: 'Check: 2·3·4=24, 1·3·4=12, 1·2·4=8, 1·2·3=6' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'What happens when nums contains one zero vs. two zeros?',
        answer: 'With one zero at index z, only out[z] is the product of all other items and every other slot is 0. With two or more zeros, every slot is 0.',
      },
      {
        label: 'T2',
        prompt: 'What if the output could exceed 32-bit int (modulo 10⁹ + 7)?',
        answer: 'Apply % MOD using 64-bit long intermediates after each multiplication—and prefix/suffix avoids needing modular inverses on zeros.',
      },
    ],
  },
  {
    id: 'first-missing-positive',
    leetcode: '#41',
    title: 'First Missing Positive',
    difficulty: 'Hard',
    topicIds: ['arrays-hashing'],
    constraints: '1 <= n <= 10⁵ · -2³¹ <= nums[i] <= 2³¹ - 1 · Must run in O(N) time and O(1) extra space',
    complexity: 'O(N) time · O(1) auxiliary space (mutates input in place)',
    caveat:
      'MUTATES the input array! If the caller forbids mutation, copy or use an O(N) HashSet instead. Guard `nums[v - 1] != v` before swapping or duplicate values cause an infinite loop. Answer is always strictly in [1, n + 1].',
    dryRunInput: 'nums = [3, 4, -1, 1] (n = 4)',
    dryRunSteps: [
      { step: 'i=0, v=3', state: 'swap idx 0↔2 → [-1, 4, 3, 1]', note: '3 moves to home slot 2; re-check idx 0' },
      { step: 'i=0, v=-1', state: 'skip (out of 1..4) → i=1', note: 'Non-positive values can never occupy a home slot' },
      { step: 'i=1, v=4', state: 'swap idx 1↔3 → [-1, 1, 3, 4]', note: '4 moves to home slot 3; re-check idx 1' },
      { step: 'i=1, v=1', state: 'swap idx 1↔0 → [1, -1, 3, 4]', note: '1 moves to home slot 0; next scan sees idx 1 != 2 → return 2' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'What if the input array is read-only?',
        answer: 'Store positive values in [1..n] inside a HashSet (or boolean[n+1]) and scan 1..n+1 in O(N) time and O(N) extra space.',
      },
      {
        label: 'T2',
        prompt: 'Find ALL missing or duplicate values in [1..n].',
        answer: 'After the same cyclic placement, every index where nums[i] != i + 1 reports missing (i + 1) and duplicate (nums[i]).',
      },
    ],
  },
  {
    id: 'group-anagrams',
    leetcode: '#49',
    title: 'Group Anagrams (Canonical Key Example)',
    difficulty: 'Medium',
    topicIds: ['arrays-hashing'],
    constraints: '1 <= strs.length <= 10⁴ · 0 <= strs[i].length <= 100 · Lowercase ASCII a–z',
    complexity: 'O(N · K) time & space using 26-count key (beats O(N · K log K) sorting)',
    caveat:
      'Delimit counts with `#` (e.g. `1#0#...#10#`) so count `1` followed by `0` never collides with `10`! For full Unicode inputs (accents, emoji), replace the fixed int[26] with a sorted code-point array or Map key.',
    dryRunInput: 'strs = ["eat", "tea", "tan", "ate", "nat", "bat"]',
    dryRunSteps: [
      { step: '"eat", "tea", "ate"', state: 'key = "a:1#e:1#t:1" (26-slot count)', note: 'All three land in the exact same bucket' },
      { step: '"tan", "nat"', state: 'key = "a:1#n:1#t:1"', note: 'Grouped together without sorting characters' },
      { step: '"bat"', state: 'key = "a:1#b:1#t:1"', note: 'Unique bucket → 3 groups total' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'What if strings contain arbitrary Unicode characters?',
        answer: 'Use sorted Unicode code points (Array.from(s).sort().join("")) instead of charCodeAt - 97.',
      },
      {
        label: 'T2',
        prompt: 'What about empty strings ""?',
        answer: 'Every "" produces the all-zero signature and groups cleanly into one bucket.',
      },
    ],
  },
  {
    id: 'longest-consecutive-sequence',
    leetcode: '#128',
    title: 'Longest Consecutive Sequence',
    difficulty: 'Medium',
    topicIds: ['arrays-hashing'],
    constraints: '0 <= n <= 10⁵ · -10⁹ <= nums[i] <= 10⁹ · Unsorted · O(N) time required',
    complexity: 'O(N) expected time · O(N) auxiliary space (HashSet)',
    caveat:
      'CRITICAL guard: only start counting upward when `!set.has(x - 1)` (true start of a streak). Starting from every element degrades to O(N²). Iterate over the deduplicated HashSet, not the raw array, so duplicates never re-trigger the same streak.',
    dryRunInput: 'nums = [100, 4, 200, 1, 3, 2]',
    dryRunSteps: [
      { step: 'Build set', state: '{100, 4, 200, 1, 3, 2}', note: 'Deduplicates input in O(N)' },
      { step: 'x = 4, 3, 2', state: 'x - 1 exists → skip', note: 'Prevents re-walking interior nodes' },
      { step: 'x = 1', state: '0 not in set → walk 1→2→3→4', note: 'Streak length = 4 (best = 4); 100 and 200 have length 1' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'Why is the nested while loop still O(N) total instead of O(N²)?',
        answer: 'Because only sequence starts enter the while loop, every element in the set is visited at most twice overall.',
      },
      {
        label: 'T2',
        prompt: 'What if numbers arrive as a live stream?',
        answer: 'Maintain boundary lengths in a HashMap (or Union-Find) joining left = map[x-1] and right = map[x+1] on each insert.',
      },
    ],
  },
  {
    id: 'boyer-moore-and-kadane-notes',
    leetcode: '#169 / #53',
    title: 'Boyer-Moore Majority & Kadane’s Notes',
    difficulty: 'Easy',
    topicIds: ['arrays-hashing'],
    constraints: 'Boyer-Moore: threshold > n/2 (or > n/3) · Kadane: non-empty array, negatives allowed',
    complexity: 'Both run in O(N) time · O(1) auxiliary space',
    caveat:
      'Boyer-Moore sentinel trap: returning -1 for "no majority" is unsafe when -1 can appear in nums—prefer OptionalInt in Java or null/undefined in JS/TS, and always run the 2nd verification pass unless a majority is guaranteed. Kadane trap: initialize cur = best = nums[0] (NEVER 0) so all-negative inputs like [-5, -2, -8] return -2 instead of 0.',
    dryRunInput: 'Kadane on [-5, -2, -8] · Boyer-Moore on [2, 2, 1, 1, 1, 2, 2]',
    dryRunSteps: [
      { step: 'Kadane i=0', state: 'cur=-5, best=-5', note: 'Starts at nums[0], NOT 0' },
      { step: 'Kadane i=1', state: 'cur=max(-2, -7)=-2, best=-2', note: 'Starts fresh at -2' },
      { step: 'Kadane i=2', state: 'cur=max(-8, -10)=-8, best=-2', note: 'Returns -2' },
    ],
    twists: [
      {
        label: 'T1',
        prompt: 'Find all elements appearing > n/3 times in O(1) space.',
        answer: 'Track 2 candidates and 2 counts; check match against existing candidates BEFORE filling empty slots, then verify both counts.',
      },
      {
        label: 'T2',
        prompt: 'Find maximum subarray sum on a circular array (#918).',
        answer: 'Answer is max(maxKadane, totalSum - minKadane) unless all numbers are negative (then return maxKadane).',
      },
    ],
  },
];

export function getLinkedProblemDeepDivesForTopic(topicId: string): LinkedProblemDeepDive[] {
  return CORE_LINKED_PROBLEMS_DEEP_DIVE.filter((p) => p.topicIds.includes(topicId));
}
