# Core Array Patterns & Boyer-Moore Reference (Java)

A concise clue-to-pattern field guide covering Boyer-Moore majority voting (`> n/2` and `> n/3`), the distinct Boyer-Moore string search algorithm, ten core array patterns with Java snippets, and twelve LeetCode practice problems.

> All Java snippets assume `import java.util.*;`.

## Clue-to-pattern quick table

| Clue in the problem | Pattern | Time |
| --- | --- | --- |
| “Appears more than n/2 (or n/3) times”, O(1) space | Boyer-Moore voting | O(n) |
| Sorted array, find a pair or triplet | Two pointers | O(n), triplet O(n²) |
| “Subarray of size k” | Fixed sliding window | O(n) |
| Longest or shortest subarray meeting a condition, all values positive | Variable sliding window | O(n) |
| Count subarrays with sum k, negatives allowed | Prefix sum + HashMap | O(n) |
| Maximum subarray sum | Kadane | O(n) |
| Sorted data, or “minimum value that works” | Binary search | O(log n) per search |
| Only 2 or 3 distinct values, in place | Dutch national flag | O(n) |
| Values in range 1..n, find missing or duplicate | Cyclic sort | O(n) |
| Next greater or smaller element | Monotonic stack | O(n) |
| Overlapping intervals, meetings | Sort + merge | O(n log n) |

**Constraints narrow it further (rough limits):**

- `n ≤ 1,000`: O(n²) is usually fine.
- `n` around `100,000`: aim for O(n) or O(n log n).
- Very large answer range, and “if `x` works, `x+1` works too”: binary search on the answer.

---

## Boyer-Moore majority vote

It finds the element that appears more than `n/2` times in **O(n)** time and **O(1)** space.

**Idea:** pair each occurrence of the candidate against a different element and cancel both. A true majority cannot be fully cancelled.

```java
static int majority(int[] a) {
    int cand = 0, count = 0;
    for (int x : a) {
        if (count == 0) cand = x;
        count += (x == cand) ? 1 : -1;
    }
    // Verify: needed if a majority is not guaranteed
    int freq = 0;
    for (int x : a) if (x == cand) freq++;
    return freq > a.length / 2 ? cand : -1; // -1 = none
}
```

**Dry run on `[2, 2, 1, 1, 1, 2, 2]`:**

| `x` | 2 | 2 | 1 | 1 | 1 | 2 | 2 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `candidate` | 2 | 2 | 2 | 2 | 1 | 1 | 2 |
| `count` | 1 | 2 | 1 | 0 | 1 | 0 | 1 |

The answer is **2**. If `-1` can be a real value in your array, return an `OptionalInt` instead.

Use it when the threshold is a fraction of `n` and extra memory is not allowed. Don’t use it to find the most frequent element when nothing passes the threshold; use a `HashMap`.

### More than `n/3` times

At most two elements can qualify, so keep two candidates.

```java
static List<Integer> majority3(int[] a) {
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
}
```

### Not the same: Boyer-Moore string search

That algorithm finds a pattern inside a text. It compares from the pattern’s right end and skips ahead on a mismatch. This version uses only the **bad-character rule**; the full algorithm adds a **good-suffix rule**. The worst case here is **O(n·m)**.

```java
static int search(String text, String pat) {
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
}
```

> **Note:** `new int[65536]` covers UTF-16 BMP characters (`char` values `0..65535`). For supplementary Unicode code points, use a `HashMap<Integer, Integer>` keyed by code point. An empty pattern returns `0`.

---

## Core array patterns

### Two pointers

In a sorted array, a sum that is too small means move left up; too big means move right down. Casting to `long` avoids 32-bit overflow.

```java
static int[] pair(int[] a, int target) {
    int l = 0, r = a.length - 1;
    while (l < r) {
        long s = (long) a[l] + a[r];
        if (s == target) return new int[]{l, r};
        if (s < target) l++; else r--;
    }
    return new int[0];
}
```

### Fixed sliding window

Add the element entering the window and subtract the one leaving. Assumes `1 <= k <= a.length` (use `long` if sums can overflow `int`).

```java
static int maxSumK(int[] a, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];
        best = Math.max(best, sum);
    }
    return best;
}
```

### Variable sliding window

Grow on the right, shrink from the left while the condition holds. Finds the shortest subarray with `sum >= target` (positive values, `target > 0`).

```java
static int minLen(int[] a, int target) {
    int l = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int r = 0; r < a.length; r++) {
        sum += a[r];
        while (sum >= target) {
            best = Math.min(best, r - l + 1);
            sum -= a[l++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}
```

### Prefix sum + HashMap

A subarray sums to `k` when an earlier prefix equals `current - k`. Handles negative values and zeros.

```java
static int subarraySum(int[] a, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);
    int sum = 0, count = 0;
    for (int x : a) {
        sum += x;
        count += seen.getOrDefault(sum - k, 0);
        seen.merge(sum, 1, Integer::sum);
    }
    return count;
}
```

### Kadane

At each element, either extend the previous subarray or start fresh. Assumes a non-empty array (handles all-negative arrays cleanly).

```java
static int kadane(int[] a) {
    int cur = a[0], best = a[0];
    for (int i = 1; i < a.length; i++) {
        cur = Math.max(a[i], cur + a[i]);
        best = Math.max(best, cur);
    }
    return best;
}
```

### Binary search (lower bound)

Returns the first index with `a[i] >= target`, or `a.length` if there is none.

```java
static int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}
```

### Dutch national flag

Sorts `0`s, `1`s, and `2`s in one pass using three pointers. Invariant: `[0..lo-1]` are `0`, `[lo..mid-1]` are `1`, `[mid..hi]` are unknown, `[hi+1..n-1]` are `2`.

```java
static void sortColors(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a, lo++, mid++);
        else if (a[mid] == 2) swap(a, mid, hi--);
        else mid++;
    }
}
static void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}
```

### Cyclic sort

Put each value `v` at index `v - 1`. The first wrong slot is the missing positive. Uses `swap` from above and mutates the input array (`O(1)` auxiliary space).

```java
static int firstMissing(int[] a) {
    int i = 0, n = a.length;
    while (i < n) {
        int v = a[i];
        if (v > 0 && v <= n && a[v - 1] != v) swap(a, i, v - 1);
        else i++;
    }
    for (i = 0; i < n; i++)
        if (a[i] != i + 1) return i + 1;
    return n + 1;
}
```

### Monotonic stack

The stack holds indexes still waiting for a strictly greater element.

```java
static int[] nextGreater(int[] a) {
    int[] res = new int[a.length];
    Arrays.fill(res, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && a[st.peek()] < a[i])
            res[st.pop()] = a[i];
        st.push(i);
    }
    return res;
}
```

### Merge intervals

Sort by start, then extend the last interval if the next one overlaps (`O(n)` output space plus `O(n)` TimSort auxiliary space for `int[][]`).

```java
static int[][] merge(int[][] v) {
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
}
```

---

## Practice problems

Solve each without looking at the code, and name the clue before you start. All are on LeetCode.

| LC # | Problem | Clue |
| ---: | --- | --- |
| 169 | Majority Element | voting |
| 229 | Majority Element II | voting, two candidates |
| 167 | Two Sum II | two pointers |
| 643 | Maximum Average Subarray I | fixed window |
| 209 | Minimum Size Subarray Sum | variable window |
| 560 | Subarray Sum Equals K | prefix sum |
| 53 | Maximum Subarray | Kadane |
| 875 | Koko Eating Bananas | binary search on answer |
| 75 | Sort Colors | Dutch flag |
| 41 | First Missing Positive | cyclic sort |
| 496 | Next Greater Element I | monotonic stack |
| 56 | Merge Intervals | sort + merge |

---

## Verification

Every Java snippet above is stored canonically in `src/data/coreArrayPatternsGuide.ts`, rendered in **Quick Revision Hub → Senior Playbook**, and compiled and executed against edge cases in `src/features/senior-mastery/coreArrayPatternsGuide.test.ts` (requires `javac` and `java`).
