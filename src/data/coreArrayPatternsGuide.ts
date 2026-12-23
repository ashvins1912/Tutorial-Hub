export interface PatternClueRow {
  clue: string;
  pattern: string;
  time: string;
  topicId: string;
}

export interface BoyerMooreDryRunStep {
  x: number;
  candidate: number;
  count: number;
}

export interface CoreArrayPatternEntry {
  id: string;
  title: string;
  group: 'boyer-moore' | 'core-array';
  summary: string;
  time: string;
  space: string;
  preconditions?: string;
  note?: string;
  topicId: string;
  code: string;
}

export interface CoreArrayPracticeProblem {
  leetcodeId: number;
  title: string;
  clue: string;
  patternId: string;
  topicId: string;
}

export const CORE_ARRAY_CLUE_TABLE: readonly PatternClueRow[] = [
  {
    clue: '“Appears more than n/2 (or n/3) times”, O(1) space',
    pattern: 'Boyer-Moore voting',
    time: 'O(n)',
    topicId: 'arrays-prefix',
  },
  {
    clue: 'Sorted array, find a pair or triplet',
    pattern: 'Two pointers',
    time: 'O(n), triplet O(n²)',
    topicId: 'two-pointers',
  },
  {
    clue: '“Subarray of size k”',
    pattern: 'Fixed sliding window',
    time: 'O(n)',
    topicId: 'sliding-window',
  },
  {
    clue: 'Longest or shortest subarray meeting a condition, all values positive',
    pattern: 'Variable sliding window',
    time: 'O(n)',
    topicId: 'sliding-window',
  },
  {
    clue: 'Count subarrays with sum k, negatives allowed',
    pattern: 'Prefix sum + HashMap',
    time: 'O(n)',
    topicId: 'arrays-prefix',
  },
  {
    clue: 'Maximum subarray sum',
    pattern: 'Kadane',
    time: 'O(n)',
    topicId: 'arrays-prefix',
  },
  {
    clue: 'Sorted data, or “minimum value that works”',
    pattern: 'Binary search',
    time: 'O(log n) per search',
    topicId: 'binary-search',
  },
  {
    clue: 'Only 2 or 3 distinct values, in place',
    pattern: 'Dutch national flag',
    time: 'O(n)',
    topicId: 'two-pointers',
  },
  {
    clue: 'Values in range 1..n, find missing or duplicate',
    pattern: 'Cyclic sort',
    time: 'O(n)',
    topicId: 'arrays-prefix',
  },
  {
    clue: 'Next greater or smaller element',
    pattern: 'Monotonic stack',
    time: 'O(n)',
    topicId: 'stacks-queues',
  },
  {
    clue: 'Overlapping intervals, meetings',
    pattern: 'Sort + merge',
    time: 'O(n log n)',
    topicId: 'greedy-intervals',
  },
];

export const CONSTRAINT_RULES: readonly string[] = [
  'n ≤ 1,000: O(n²) is usually fine.',
  'n around 100,000: aim for O(n) or O(n log n).',
  'Very large answer range, and “if x works, x+1 works too”: binary search on the answer.',
];

export const BOYER_MOORE_DRY_RUN_INPUT: readonly number[] = [2, 2, 1, 1, 1, 2, 2];

export const BOYER_MOORE_DRY_RUN_STEPS: readonly BoyerMooreDryRunStep[] = [
  { x: 2, candidate: 2, count: 1 },
  { x: 2, candidate: 2, count: 2 },
  { x: 1, candidate: 2, count: 1 },
  { x: 1, candidate: 2, count: 0 },
  { x: 1, candidate: 1, count: 1 },
  { x: 2, candidate: 1, count: 0 },
  { x: 2, candidate: 2, count: 1 },
];

export const BOYER_MOORE_PATTERNS: readonly CoreArrayPatternEntry[] = [
  {
    id: 'boyer-moore-majority',
    title: 'Boyer-Moore majority vote (> n/2)',
    group: 'boyer-moore',
    summary:
      'Finds the element that appears more than n/2 times by pairing each occurrence of the candidate against a different element and cancelling both. A true majority cannot be fully cancelled.',
    time: 'O(n)',
    space: 'O(1)',
    preconditions: 'Second verification pass is required whenever a majority is not guaranteed to exist.',
    note: 'If -1 can be a real value in your array, return an OptionalInt instead. Use it when the threshold is a fraction of n and extra memory is not allowed. Don’t use it to find the most frequent element when nothing passes the threshold; use a HashMap.',
    topicId: 'arrays-prefix',
    code: `static int majority(int[] a) {
    int cand = 0, count = 0;
    for (int x : a) {
        if (count == 0) cand = x;
        count += (x == cand) ? 1 : -1;
    }
    // Verify: needed if a majority is not guaranteed
    int freq = 0;
    for (int x : a) if (x == cand) freq++;
    return freq > a.length / 2 ? cand : -1; // -1 = none
}`,
  },
  {
    id: 'boyer-moore-majority-3',
    title: 'More than n/3 times (two candidates)',
    group: 'boyer-moore',
    summary:
      'At most two elements can appear strictly more than n/3 times, so maintain two candidates and two counters.',
    time: 'O(n)',
    space: 'O(1)',
    preconditions: 'Always verify both surviving candidates in a second pass. Checking distinct avoids double-counting when one slot never received a value.',
    topicId: 'arrays-prefix',
    code: `static List<Integer> majority3(int[] a) {
    int c1 = 0, c2 = 0, n1 = 0, n2 = 0;
    for (int x : a) {
        if (n1 > 0 && x == c1) n1++;
        else if (n2 > 0 && x == c2) n2++;
        else if (n1 == 0) { c1 = x; n1 = 1; }
        else if (n2 == 0) { c2 = x; n2 = 1; }
        else { n1--; n2--; }
    }
    n1 = 0; n2 = 0;
    boolean distinct = c1 != c2;
    for (int x : a) {
        if (x == c1) n1++;
        else if (distinct && x == c2) n2++;
    }
    List<Integer> res = new ArrayList<>();
    if (n1 > a.length / 3) res.add(c1);
    if (n2 > a.length / 3) res.add(c2);
    return res;
}`,
  },
  {
    id: 'boyer-moore-string-search',
    title: 'Not the same: Boyer-Moore string search',
    group: 'boyer-moore',
    summary:
      'Finds a pattern inside a text by comparing from the pattern’s right end and skipping ahead on a mismatch. This version uses only the bad-character rule; the full algorithm adds a good-suffix rule.',
    time: 'O(n·m) worst case (sublinear average)',
    space: 'O(Σ) (65,536 UTF-16 BMP chars)',
    preconditions: 'Handles Java char (BMP U+0000..U+FFFF); supplementary Unicode code points require a HashMap<Integer, Integer> or code-point table. Empty pattern returns 0.',
    topicId: 'strings',
    code: `static int search(String text, String pat) {
    int[] last = new int[65536];
    Arrays.fill(last, -1);
    for (int i = 0; i < pat.length(); i++) last[pat.charAt(i)] = i;
    int s = 0;
    while (s <= text.length() - pat.length()) {
        int j = pat.length() - 1;
        while (j >= 0 && pat.charAt(j) == text.charAt(s + j)) j--;
        if (j < 0) return s;
        s += Math.max(1, j - last[text.charAt(s + j)]);
    }
    return -1;
}`,
  },
];

export const CORE_ARRAY_PATTERNS: readonly CoreArrayPatternEntry[] = [
  {
    id: 'two-pointers-pair',
    title: 'Two pointers',
    group: 'core-array',
    summary:
      'In a sorted array, a sum that is too small means move left up; too big means move right down. Widening to long prevents 32-bit int overflow on the addition.',
    time: 'O(n)',
    space: 'O(1)',
    preconditions: 'Input array must be sorted in non-decreasing order.',
    topicId: 'two-pointers',
    code: `static int[] pair(int[] a, int target) {
    int l = 0, r = a.length - 1;
    while (l < r) {
        long s = (long) a[l] + a[r];
        if (s == target) return new int[]{l, r};
        if (s < target) l++; else r--;
    }
    return new int[0];
}`,
  },
  {
    id: 'fixed-sliding-window',
    title: 'Fixed sliding window',
    group: 'core-array',
    summary:
      'Add the element entering the window and subtract the one leaving.',
    time: 'O(n)',
    space: 'O(1)',
    preconditions: 'Assumes 1 <= k <= a.length. Use long for sum/best if totals may overflow int.',
    topicId: 'sliding-window',
    code: `static int maxSumK(int[] a, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];
        best = Math.max(best, sum);
    }
    return best;
}`,
  },
  {
    id: 'variable-sliding-window',
    title: 'Variable sliding window',
    group: 'core-array',
    summary:
      'Grow on the right, shrink from the left while the condition holds. Finds the shortest subarray with sum >= target.',
    time: 'O(n) amortized',
    space: 'O(1)',
    preconditions: 'Requires positive values and target > 0 (negatives break monotonicity of shrinking).',
    topicId: 'sliding-window',
    code: `static int minLen(int[] a, int target) {
    int l = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int r = 0; r < a.length; r++) {
        sum += a[r];
        while (sum >= target) {
            best = Math.min(best, r - l + 1);
            sum -= a[l++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}`,
  },
  {
    id: 'prefix-sum-hashmap',
    title: 'Prefix sum + HashMap',
    group: 'core-array',
    summary:
      'A subarray sums to k whenever an earlier prefix sum equals current - k. Works with negative numbers and zeros.',
    time: 'O(n) expected',
    space: 'O(n)',
    preconditions: 'Seed seen.put(0, 1) so subarrays starting at index 0 are counted.',
    topicId: 'arrays-prefix',
    code: `static int subarraySum(int[] a, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);
    int sum = 0, count = 0;
    for (int x : a) {
        sum += x;
        count += seen.getOrDefault(sum - k, 0);
        seen.merge(sum, 1, Integer::sum);
    }
    return count;
}`,
  },
  {
    id: 'kadane-max-subarray',
    title: 'Kadane',
    group: 'core-array',
    summary:
      'At each element, either extend the previous subarray or start fresh. Handles all-negative arrays because cur and best start at a[0].',
    time: 'O(n)',
    space: 'O(1)',
    preconditions: 'Assumes a non-empty array.',
    topicId: 'arrays-prefix',
    code: `static int kadane(int[] a) {
    int cur = a[0], best = a[0];
    for (int i = 1; i < a.length; i++) {
        cur = Math.max(a[i], cur + a[i]);
        best = Math.max(best, cur);
    }
    return best;
}`,
  },
  {
    id: 'binary-search-lower-bound',
    title: 'Binary search (lower bound)',
    group: 'core-array',
    summary:
      'Returns the first index with a[i] >= target, or a.length if none exists, using half-open interval [lo, hi).',
    time: 'O(log n)',
    space: 'O(1)',
    preconditions: 'Input array must be sorted in non-decreasing order.',
    topicId: 'binary-search',
    code: `static int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
  },
  {
    id: 'dutch-national-flag',
    title: 'Dutch national flag',
    group: 'core-array',
    summary:
      'Sorts 0s, 1s, and 2s in one pass using three pointers. Invariant: [0..lo-1] are 0, [lo..mid-1] are 1, [mid..hi] are unknown, [hi+1..n-1] are 2.',
    time: 'O(n)',
    space: 'O(1)',
    preconditions: 'Values must belong to {0, 1, 2}. Do not increment mid after swapping with hi because the incoming element is unexamined.',
    topicId: 'two-pointers',
    code: `static void sortColors(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a, lo++, mid++);
        else if (a[mid] == 2) swap(a, mid, hi--);
        else mid++;
    }
}
static void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
  },
  {
    id: 'cyclic-sort-first-missing',
    title: 'Cyclic sort',
    group: 'core-array',
    summary:
      'Places each value v in [1..n] at index v - 1. The first index where a[i] != i + 1 is the smallest missing positive integer.',
    time: 'O(n)',
    space: 'O(1) auxiliary (mutates input)',
    preconditions: 'Uses swap from Dutch national flag. The guard a[v - 1] != v prevents infinite loops on duplicates.',
    topicId: 'arrays-prefix',
    code: `static int firstMissing(int[] a) {
    int i = 0, n = a.length;
    while (i < n) {
        int v = a[i];
        if (v > 0 && v <= n && a[v - 1] != v) swap(a, i, v - 1);
        else i++;
    }
    for (i = 0; i < n; i++)
        if (a[i] != i + 1) return i + 1;
    return n + 1;
}`,
  },
  {
    id: 'monotonic-stack-next-greater',
    title: 'Monotonic stack',
    group: 'core-array',
    summary:
      'Maintains a stack of indexes still waiting for a strictly greater element to their right.',
    time: 'O(n) amortized',
    space: 'O(n)',
    preconditions: 'Use <= instead of < if equal values should count as satisfying the condition.',
    topicId: 'stacks-queues',
    code: `static int[] nextGreater(int[] a) {
    int[] res = new int[a.length];
    Arrays.fill(res, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && a[st.peek()] < a[i])
            res[st.pop()] = a[i];
        st.push(i);
    }
    return res;
}`,
  },
  {
    id: 'merge-intervals',
    title: 'Merge intervals',
    group: 'core-array',
    summary:
      'Sorts intervals by start coordinate using overflow-safe Integer.compare, then extends the last merged interval whenever the next one overlaps. Clones inner arrays to avoid mutating caller state.',
    time: 'O(n log n)',
    space: 'O(n) output + O(n) TimSort auxiliary',
    preconditions: 'Assumes each interval is a 2-element [start, end] pair with start <= end.',
    topicId: 'greedy-intervals',
    code: `static int[][] merge(int[][] v) {
    Arrays.sort(v, (x, y) -> Integer.compare(x[0], y[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] c : v) {
        if (out.isEmpty() || out.get(out.size() - 1)[1] < c[0])
            out.add(c.clone());
        else
            out.get(out.size() - 1)[1] =
                Math.max(out.get(out.size() - 1)[1], c[1]);
    }
    return out.toArray(new int[0][]);
}`,
  },
];

export const CORE_ARRAY_PRACTICE_PROBLEMS: readonly CoreArrayPracticeProblem[] = [
  { leetcodeId: 169, title: 'Majority Element', clue: 'voting', patternId: 'boyer-moore-majority', topicId: 'arrays-prefix' },
  { leetcodeId: 229, title: 'Majority Element II', clue: 'voting, two candidates', patternId: 'boyer-moore-majority-3', topicId: 'arrays-prefix' },
  { leetcodeId: 167, title: 'Two Sum II', clue: 'two pointers', patternId: 'two-pointers-pair', topicId: 'two-pointers' },
  { leetcodeId: 643, title: 'Maximum Average Subarray I', clue: 'fixed window', patternId: 'fixed-sliding-window', topicId: 'sliding-window' },
  { leetcodeId: 209, title: 'Minimum Size Subarray Sum', clue: 'variable window', patternId: 'variable-sliding-window', topicId: 'sliding-window' },
  { leetcodeId: 560, title: 'Subarray Sum Equals K', clue: 'prefix sum', patternId: 'prefix-sum-hashmap', topicId: 'arrays-prefix' },
  { leetcodeId: 53, title: 'Maximum Subarray', clue: 'Kadane', patternId: 'kadane-max-subarray', topicId: 'arrays-prefix' },
  { leetcodeId: 875, title: 'Koko Eating Bananas', clue: 'binary search on answer', patternId: 'binary-search-lower-bound', topicId: 'binary-search' },
  { leetcodeId: 75, title: 'Sort Colors', clue: 'Dutch flag', patternId: 'dutch-national-flag', topicId: 'two-pointers' },
  { leetcodeId: 41, title: 'First Missing Positive', clue: 'cyclic sort', patternId: 'cyclic-sort-first-missing', topicId: 'arrays-prefix' },
  { leetcodeId: 496, title: 'Next Greater Element I', clue: 'monotonic stack', patternId: 'monotonic-stack-next-greater', topicId: 'stacks-queues' },
  { leetcodeId: 56, title: 'Merge Intervals', clue: 'sort + merge', patternId: 'merge-intervals', topicId: 'greedy-intervals' },
];
