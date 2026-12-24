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

export interface CodeWalkthroughStep {
  lines: string;
  meaning: string;
}

export interface CoreArrayPatternEntry {
  id: string;
  title: string;
  group: 'boyer-moore' | 'core-array';
  summary: string;
  plainWhy?: string;
  example?: string;
  lineByLine?: readonly CodeWalkthroughStep[];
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
      'Finds an item that appears strictly more than half the time (more than n/2 times). Every time you see a different item, cancel it out with one copy of your current candidate. A true majority always survives.',
    plainWhy:
      'A HashMap solves this easily but uses O(n) extra memory. Canceling mismatched pairs uses only two integers—O(1) extra space.',
    example:
      'Input: [2, 2, 1, 1, 1, 2, 2] (length 7, need > 3 copies). After canceling pairs, candidate = 2 survives. Verification counts 4 twos (> 3), so return 2.',
    lineByLine: [
      { lines: '2', meaning: 'Track the current surviving candidate and its net lead (count).' },
      { lines: '4', meaning: 'When count drops to 0, previous items fully canceled each other—start fresh with x.' },
      { lines: '5', meaning: 'Match adds 1 vote; mismatch cancels 1 vote.' },
      { lines: '8–10', meaning: 'Second pass verifies the survivor truly appears more than n/2 times (required when a majority is not guaranteed).' },
    ],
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
      'At most two values can appear strictly more than n/3 times (three values would need more than 100% of the array). Keep two candidate slots and cancel groups of three distinct items together.',
    plainWhy:
      'Checking matches BEFORE filling empty slots stops the same value from taking both c1 and c2 slots at once.',
    example:
      'Input: [3, 2, 3] (length 3, need > 1 copy). Both 3 and 2 survive pass 1. Pass 2 counts 3 twice (> 1) and 2 once (not > 1), so return [3].',
    lineByLine: [
      { lines: '4–5', meaning: 'If x already matches an active candidate, increase that candidate’s count first.' },
      { lines: '6–7', meaning: 'Otherwise fill whichever candidate slot has dropped to 0.' },
      { lines: '8', meaning: 'If x differs from both active candidates, cancel one vote from all three (decrement n1 and n2).' },
      { lines: '10–15', meaning: 'Reset counts and recount real frequencies. Check distinct so a single repeated candidate is never added twice.' },
    ],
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
      'Same authors, completely different problem: finds a pattern string inside a longer text. It compares from the right end of the pattern so one mismatch can jump several characters forward.',
    plainWhy:
      'When the mismatched character in the text appears earlier (or not at all) in the pattern, sliding past it avoids useless one-step comparisons. Note: this snippet uses only the bad-character rule.',
    example:
      'text = "HERE IS A SIMPLE EXAMPLE", pat = "EXAMPLE". Comparing from right, a mismatch on a letter not in "EXAMPLE" jumps forward by the full pattern length (7).',
    lineByLine: [
      { lines: '2–4', meaning: 'Record the last index where each character appears inside pat (-1 if absent).' },
      { lines: '6–8', meaning: 'Try shift s and match backward from the end of pat until mismatch or full match (j < 0).' },
      { lines: '9', meaning: 'Full match found—return starting index s.' },
      { lines: '10', meaning: 'Shift forward using bad-character distance, clamped to at least 1 so s always moves forward.' },
    ],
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
      'Start one pointer at each end of a sorted array. If the sum is too small, move left up to make it bigger; if too big, move right down to make it smaller.',
    plainWhy:
      'Because the array is sorted, one comparison rules out an entire row or column of pairs at once—cutting O(n²) work down to O(n).',
    example:
      'a = [2, 7, 11, 15], target = 9. 2+15=17 (too big → r--), 2+11=13 (too big → r--), 2+7=9 (match! → return [0, 1]).',
    lineByLine: [
      { lines: '2–3', meaning: 'Place l at smallest element and r at largest; stop when they meet so no element pairs with itself.' },
      { lines: '4', meaning: 'Cast to long before adding so two large ints cannot overflow 32 bits.' },
      { lines: '5–6', meaning: 'Return matching indexes; otherwise shrink the side that moves the sum closer to target.' },
    ],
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
      'Keep a running sum for a window of fixed length k. When sliding one step right, add the new item entering and subtract the old item leaving.',
    plainWhy:
      'Consecutive windows share k − 1 identical elements. Reusing their sum turns O(n·k) repeated loops into one O(n) pass.',
    example:
      'a = [2, 1, 5, 1, 3, 2], k = 3. Window sums: [2,1,5]=8 → 8+1-2=7 → 7+3-1=9 → 9+2-5=6. Best = 9.',
    lineByLine: [
      { lines: '2–4', meaning: 'Sum the very first k items and seed best with that sum.' },
      { lines: '5–7', meaning: 'For each new right index i, add a[i] (entering) and subtract a[i - k] (leaving), then update best.' },
    ],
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
      'Expand the right edge to include more items. As soon as the window sum reaches target, shrink from the left to see if a shorter valid window exists.',
    plainWhy:
      'With positive numbers, adding grows the sum and removing shrinks it predictably. Both pointers only march right, so total work stays linear.',
    example:
      'a = [2, 3, 1, 2, 4, 3], target = 7. Window [2,3,1,2] sums to 8 (len 4) → drop 2 → [3,1,2]=6. Later [4,3]=7 (len 2). Return 2.',
    lineByLine: [
      { lines: '3–4', meaning: 'Advance r one step at a time and add a[r] to the current window sum.' },
      { lines: '5–8', meaning: 'While valid (sum >= target), record shorter length r - l + 1 and drop the leftmost value.' },
      { lines: '10', meaning: 'Return 0 if no window ever reached target.' },
    ],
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
      'Counts subarrays whose sum equals k—even when negative numbers and zeros appear. If an earlier running total equaled (currentSum - k), the slice between them sums to k.',
    plainWhy:
      'Negatives break sliding windows because shrinking can increase the sum. Storing past running totals in a HashMap finds matching slices in expected O(1) time.',
    example:
      'a = [1, 1, 1], k = 2. Start seen={0:1}. Sums: 1 (need -1: 0), 2 (need 0: +1), 3 (need 1: +1). Total count = 2.',
    lineByLine: [
      { lines: '2–3', meaning: 'Seed prefix sum 0 with count 1 so subarrays starting at index 0 are counted.' },
      { lines: '6–7', meaning: 'Update running sum, then add how many earlier prefixes equal sum - k.' },
      { lines: '8', meaning: 'Record current sum AFTER querying so k = 0 never matches the current prefix with itself.' },
    ],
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
      'Finds the contiguous subarray with the largest sum. At each number, decide whether to extend the running streak or throw it away and start fresh here.',
    plainWhy:
      'If the previous streak sum is negative, carrying it forward only hurts the current number. Starting at a[0] handles all-negative arrays cleanly.',
    example:
      'a = [-2, 1, -3, 4, -1, 2, 1]. cur becomes: -2, 1, -2, 4, 3, 5, 6. best finishes at 6 (subarray [4, -1, 2, 1]).',
    lineByLine: [
      { lines: '2', meaning: 'Initialize cur and best to a[0] (never 0, or all-negative inputs would wrongly return 0).' },
      { lines: '4', meaning: 'Either start a new subarray at a[i] or extend the best one ending at i - 1.' },
      { lines: '5', meaning: 'Keep the highest streak seen anywhere so far.' },
    ],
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
      'Finds the FIRST index where a[i] >= target (or a.length if every item is smaller). Uses the clean half-open range [lo, hi) so the loop always ends cleanly with lo == hi.',
    plainWhy:
      'Checking the midpoint throws away half the remaining search space every step—1,000,000 sorted items take at most 20 checks.',
    example:
      'a = [1, 3, 3, 5, 8], target = 3. Range shrinks [0,5) → [0,2) → [1,2) → [1,1). Returns 1 (the FIRST 3).',
    lineByLine: [
      { lines: '2', meaning: 'Set hi = a.length (exclusive) so “not found” naturally returns a.length.' },
      { lines: '4', meaning: 'Overflow-safe midpoint calculation.' },
      { lines: '5–6', meaning: 'If a[mid] is strictly too small, discard mid too (lo = mid + 1); otherwise keep mid as a candidate (hi = mid).' },
    ],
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
      'Sorts an array containing only 0s, 1s, and 2s in a single pass with three pointers separating four zones: 0s, 1s, unknown items, and 2s.',
    plainWhy:
      'Avoids a general O(n log n) sort or a two-pass counting pass by snapping 0s to the front and 2s to the back immediately.',
    example:
      'a = [2, 0, 1]. Swap 2 with 1 → [1, 0, 2] (hi moves left, mid stays!). Read 1 → mid++. Swap 0 with 1 → [0, 1, 2].',
    lineByLine: [
      { lines: '2', meaning: 'Invariant: [0..lo-1]=0, [lo..mid-1]=1, [mid..hi]=unknown, [hi+1..n-1]=2.' },
      { lines: '4', meaning: 'A 0 belongs at the left boundary—swap with lo and advance both lo and mid (incoming value from lo is known to be 1 or self).' },
      { lines: '5', meaning: 'A 2 belongs at the right boundary—swap with hi and shrink hi only, because the swapped-in value has NOT been inspected yet.' },
      { lines: '6', meaning: 'A 1 is already in the middle zone—just advance mid.' },
    ],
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
      'Moves each value v in the range 1..n into its “home” slot at index v - 1. Afterward, the first slot that does not hold i + 1 reveals the smallest missing positive integer.',
    plainWhy:
      'Every swap puts at least one number into its final home, so at most n swaps happen—finding missing positives in O(n) time and O(1) extra memory.',
    example:
      'a = [3, 4, -1, 1] → places 1 at idx 0, 3 at idx 2, 4 at idx 3 → [1, -1, 3, 4]. Index 1 holds -1 instead of 2 → return 2.',
    lineByLine: [
      { lines: '5', meaning: 'Swap only when v is in [1..n] AND its target slot does not already hold v (prevents infinite loops on duplicates).' },
      { lines: '6', meaning: 'Move to the next index only when the current value cannot be placed further.' },
      { lines: '8–10', meaning: 'First mismatch returns i + 1; if 1..n are all present, return n + 1.' },
    ],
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
      'Finds the next strictly larger value to the right of every element. The stack holds indexes of elements still waiting for a bigger number to appear.',
    plainWhy:
      'Each index is pushed once and popped at most once, replacing nested O(n²) right-side scans with one linear pass.',
    example:
      'a = [2, 1, 5, 3]. Push 0 (2), push 1 (1). Read 5 → pops 1 (ans 5) and pops 0 (ans 5), push 2 (5). Read 3 → push 3. Result: [5, 5, -1, -1].',
    lineByLine: [
      { lines: '2–3', meaning: 'Default every answer to -1 for items that never find a larger value to their right.' },
      { lines: '6–7', meaning: 'While current a[i] beats the waiting top index, assign a[i] as its answer and pop it.' },
      { lines: '8', meaning: 'Push index i so it can wait for its own next greater value.' },
    ],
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
      'Sorts ranges by start time, then walks left to right. If the next range starts after the previous one ends, append it; otherwise stretch the previous range’s end.',
    plainWhy:
      'Sorting guarantees any interval that overlaps the current merged block must come immediately next—no need to compare distant intervals.',
    example:
      '[[1,3], [2,6], [8,10]] → [1,3] and [2,6] overlap (3 >= 2) → merge to [1,6]. [8,10] starts after 6 → append. Output: [[1,6], [8,10]].',
    lineByLine: [
      { lines: '2', meaning: 'Sort by start time using Integer.compare (safe against int subtraction overflow).' },
      { lines: '5–6', meaning: 'No overlap (empty list or previous end < next start): clone and add so caller arrays stay untouched.' },
      { lines: '8–9', meaning: 'Overlap exists: extend the previous merged end to the farther endpoint.' },
    ],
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
