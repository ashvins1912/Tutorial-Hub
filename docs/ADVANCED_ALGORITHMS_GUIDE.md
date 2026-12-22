# Advanced problems and advanced algorithms: a step-by-step method

This guide has two parts. Part 1 is a method for building the logic of a hard problem one step at a time. Part 2 covers fourteen advanced algorithms, each with the reasoning that leads to it and code that is tested against a brute-force reference.

Every Python block tagged `# algo: <name>` is extracted and run by `scripts/verify-advanced-guide.py`. The script compares each block with brute force on seeded random inputs, so the code here is checked, not just written.

---

## Part 1: The method for hard problems

The basic loop (restate, brute force, find the repeated work, pick a pattern) still applies. Hard problems need more steps, because the hard part is usually not the code but noticing *which* structure the problem is asking you to maintain.

### Step 1. Name the operation

Write one sentence that says what the problem asks, and classify it:

| Kind | Example wording |
|---|---|
| Query over a range | "sum of the elements between l and r" |
| Update then query | "change a value, then ask for a total" |
| Optimize a path or cost | "shortest", "minimum cost", "fewest steps" |
| Count structures | "how many ways", "number of components" |
| Decide feasibility | "is it possible", "does a cycle exist" |

The kind tells you the family of answers before you know the algorithm.

### Step 2. Read the constraints as a complexity target

| n | Affordable time |
|---|---|
| up to about 20 | 2^n or n! (exhaustive, bitmask) |
| up to about 500 | n^3 |
| up to about 5,000 | n^2 |
| up to about 2 × 10^5 | n log n |
| up to about 10^7 | n, or a tight linear pass |

If the brute force is O(n^2) and n is 2 × 10^5, the target is O(n log n) or O(n). The constraint rules out approaches before you think about them.

### Step 3. Write the brute force and its cost

Write the simplest correct version. Even if it is slow, it is the reference. Every later step is checked against it.

### Step 4. Ask what the brute force repeats

Look for one of three kinds of waste:

- **Repeated search:** the same scan happens for each element. Fix with a map, a sorted array, or a heap.
- **Repeated range work:** each query re-adds a range. Fix with prefix sums or a tree over ranges.
- **Repeated path work:** each source re-explores the graph. Fix with a priority queue or a topological order.

### Step 5. Find the invariant the fast structure must keep

Write one sentence that is always true for your data structure between steps. Examples:

- "The stack holds indexes whose values are non-increasing (for next-greater) or strictly increasing (for histogram boundaries), and every popped index already has its answer."
- "Every node in the heap is no larger than its children."
- "Each node's stored total equals the sum of its children's totals" (a segment tree).

If you cannot write the invariant, you do not yet have the algorithm. You have a guess. The invariant is also what you prove when you argue correctness.

### Step 6. Match the signal to a technique

Use the recognition table below. Many problems have more than one matching signal. Pick the one that makes the invariant in Step 5 easy to keep.

### Step 7. Write the template first, then fill it

Write the loop skeleton, the state, and the return value before the details. For example, a monotonic stack is always: loop over the values, pop while the top breaks the invariant, record the answer for what you popped, then push.

### Step 8. Walk through a small example by hand

Trace the algorithm on a case of about five elements, writing the state after each step. Most logic errors show up here, before any testing.

### Step 9. List the edge cases before you test

Check these every time: empty input, one element, all equal values, all increasing, all decreasing, duplicates, a window or range larger than the input, negative values, and the maximum possible value (overflow).

### Step 10. Test against the brute force on random inputs

Generate hundreds of small random cases, compare the fast version with the brute force, and keep the failing case that comes out smallest. A brute force that is correct on small inputs is the best oracle you have.

### Recognition table

| Signal in the problem | Technique | Section |
|---|---|---|
| "next greater / smaller element", "largest rectangle", "span" | Monotonic stack | A |
| "maximum (or minimum) of each window of size k" | Sliding-window deque | B |
| "connected components", "join groups", "minimum spanning tree" | Union-find, Kruskal | C |
| "shortest path", non-negative weights | Dijkstra with a heap | D |
| "order of tasks with prerequisites", "is there a cycle" (directed) | Topological sort | E |
| "shortest path" with negative weights, or "negative cycle" | Bellman-Ford | F |
| "range sum / min with point updates" | Segment tree | G |
| "prefix sums with point updates" (simpler than G) | Fenwick tree | H |
| "longest palindrome", "every palindrome in O(n)" | Manacher | I |
| "find every occurrence of a pattern" | KMP | J |
| "prefix search over many words" | Trie | K |
| "visit every item once with a cost", n ≤ 20 | Bitmask DP | L |
| "lowest common ancestor", "k-th ancestor" | Binary lifting | M |
| "range minimum query on a static array" | Sparse table | N |

---

## Part 2: The algorithms

Each section gives when to use the algorithm, the logic that leads to it, the code, and the usual mistakes.

### A. Monotonic stack

**When:** for each position, you need the nearest element to the left or right that is bigger or smaller.

**Logic build:**
1. The brute force checks every later element for each position. That repeats work.
2. Keep a stack of positions that still need an answer. Their values form a monotonic sequence.
3. When a new value arrives, every stack entry it beats has found its answer. Pop those, record the answer, and push the new value.
4. Each position is pushed once and popped once, so the whole pass is O(n).

```python
# algo: monotonic-stack
def next_greater(nums):
    """For each i, the index of the next element strictly greater than nums[i], or -1."""
    result = [-1] * len(nums)
    stack = []  # indexes still waiting for their next greater element
    for i, value in enumerate(nums):
        while stack and nums[stack[-1]] < value:
            result[stack.pop()] = i
        stack.append(i)
    return result

def largest_rectangle(heights):
    """Area of the largest rectangle that fits under a histogram."""
    stack = []  # indexes of increasing heights
    best = 0
    n = len(heights)
    for i in range(n + 1):
        h = heights[i] if i < n else 0  # a sentinel 0 empties the stack at the end
        while stack and heights[stack[-1]] >= h:
            top = stack.pop()
            left = stack[-1] + 1 if stack else 0  # the bar just after the previous smaller one
            best = max(best, heights[top] * (i - left))
        stack.append(i)
    return best
```

**Pitfalls:** requires non-negative bar heights (`heights[i] >= 0`) so sentinel `0` flushes every bar. Decide whether equal values pop (`<` vs `<=`), because that changes "strictly" versus "non-strictly" greater. Width is `i - left`, not `i - top`.

**Complexity:** O(n) time, O(n) space.

### B. Sliding-window maximum with a deque

**When:** you need the maximum (or minimum) of every window of size k.

**Logic build:**
1. A plain max over each window is O(nk).
2. Keep a deque of indexes whose values decrease from front to back. The front is always the current maximum.
3. A new value removes every back entry that is not larger, because it will leave the window later than they do and is at least as big.
4. Remove the front when it falls out of the window.

```python
# algo: sliding-window-max
from collections import deque

def max_window(nums, k):
    """Maximum of each window nums[i : i + k], in order (requires k >= 1)."""
    dq = deque()  # indexes; their values decrease from front to back
    out = []
    for i, value in enumerate(nums):
        while dq and nums[dq[-1]] <= value:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:  # the front has left the window
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
```

**Pitfalls:** requires `k >= 1` (if `k <= 0`, `i >= k - 1` triggers on every element). Store indexes, not values, so you can tell when the front leaves the window. The window check uses `dq[0] <= i - k`.

**Complexity:** O(n) time, O(k) space.

### C. Union-find (disjoint sets) and Kruskal's algorithm

**When:** you join groups, count connected components, or build a minimum spanning tree.

**Logic build:**
1. Store each set as a tree. `find(x)` returns the root of x's set.
2. Joining two sets means attaching one root under the other.
3. Two tricks keep trees shallow: union by rank (attach the shorter tree under the taller one) and path halving (point nodes to their grandparent while searching).
4. Kruskal's algorithm sorts edges by weight and adds an edge when it joins two different sets. Edges inside one set would form a cycle, so they are skipped.

```python
# algo: union-find-kruskal
def kruskal(n, edges):
    """Total weight of a minimum spanning tree of n nodes, or -1 if they are not all connected.
    edges: (u, v, weight) tuples for an undirected graph."""
    if n <= 1:
        return 0
    parent = list(range(n))
    rank = [0] * n

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]  # path halving
            x = parent[x]
        return x

    total = 0
    used = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru == rv:
            continue  # the edge would close a cycle
        if rank[ru] < rank[rv]:
            ru, rv = rv, ru
        parent[rv] = ru
        if rank[ru] == rank[rv]:
            rank[ru] += 1
        total += w
        used += 1
    return total if used == n - 1 else -1
```

**Pitfalls:** check connectivity by counting merged edges (`used == n - 1`), not by the first root. Self-loops and multi-edges are handled by the `ru == rv` check.

**Complexity:** O(E log E) for the sort, plus near-constant time per union-find operation.

### D. Dijkstra's shortest path

**When:** shortest paths from one source with non-negative edge weights.

**Logic build:**
1. The brute force relaxes every edge many times.
2. Always finalize the unvisited node with the smallest known distance. With non-negative weights, no later path can make it shorter.
3. A heap gives that node quickly. When a shorter distance is found, push it. Skip heap entries that are already out of date.

```python
# algo: dijkstra
import heapq

def dijkstra(n, edges, src):
    """Shortest distances from src (0 <= src < n) over directed edges (u, v, w) with integer w >= 0.
    Unreachable nodes get -1."""
    graph = [[] for _ in range(n)]
    for u, v, w in edges:
        graph[u].append((v, w))
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue  # a stale entry; a shorter distance was already found
        for v, w in graph[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(heap, (dist[v], v))
    return [int(d) if d != INF else -1 for d in dist]
```

**Pitfalls:** Dijkstra is wrong with negative weights. Use Bellman-Ford (F). Compare `d > dist[u]` to skip stale entries; without it the same node is processed many times.

**Complexity:** O((V + E) log V).

### E. Topological sort (Kahn's algorithm)

**When:** tasks have prerequisites, or you need to know whether a directed graph has a cycle.

**Logic build:**
1. A node can go first only when no unfinished node points to it. Its in-degree is zero.
2. Repeatedly take a zero-in-degree node, output it, and remove its outgoing edges, which may free more nodes.
3. If some nodes never reach zero in-degree, they are on a cycle or behind one.

```python
# algo: topological-sort
from collections import deque

def topo_order(n, edges):
    """A topological order of nodes 0..n-1 for directed edges (u, v), or None if there is a cycle."""
    graph = [[] for _ in range(n)]
    indegree = [0] * n
    for u, v in edges:
        graph[u].append(v)
        indegree[v] += 1
    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        u = queue.popleft()
        order.append(u)
        for v in graph[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                queue.append(v)
    return order if len(order) == n else None
```

**Pitfalls:** a self-loop is a cycle. Count every edge, including duplicates, in the in-degree.

**Complexity:** O(V + E).

### F. Bellman-Ford (negative weights and negative cycles)

**When:** shortest paths where edges can be negative, or you must detect a negative cycle.

**Logic build:**
1. A shortest path uses at most n − 1 edges. So n − 1 rounds of relaxing every edge are enough, if there is no negative cycle.
2. After those rounds, if any edge can still be relaxed, a negative cycle is reachable from the source.

```python
# algo: bellman-ford
def bellman_ford(n, edges, src):
    """Shortest distances from src with edges (u, v, w), where w can be negative.
    Returns (distances, negative_cycle_reachable). Unreachable distances are None.
    The distances are only meaningful when negative_cycle_reachable is False."""
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break
    negative = any(dist[u] != INF and dist[u] + w < dist[v] for u, v, w in edges)
    return [None if d == INF else d for d in dist], negative
```

**Pitfalls:** test `dist[u] != INF` before adding, or INF + w can produce false results with negative w. Treat the distances as invalid when a negative cycle is reachable.

**Complexity:** O(V · E).

### G. Segment tree (range query, point update)

**When:** you need a range sum, minimum, or similar combined value, and values change between queries.

**Logic build:**
1. A range query over a plain array is O(n). Recomputing prefix sums after each update is also O(n).
2. Store combined values over tree nodes that each cover a block of positions. A query combines O(log n) blocks, and an update changes O(log n) blocks.
3. The bottom-up version stores leaves at positions n..2n−1 and parents at i = children 2i and 2i+1.

```python
# algo: segment-tree
class SegmentTree:
    """Range sum with point assignment. Bottom-up: leaves at [n, 2n)."""

    def __init__(self, values):
        self.n = len(values)
        self.t = [0] * (2 * self.n)
        self.t[self.n:] = values
        for i in range(self.n - 1, 0, -1):
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]

    def update(self, i, value):
        i += self.n
        self.t[i] = value
        i //= 2
        while i >= 1:
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
            i //= 2

    def query(self, l, r):
        """Sum of values[l..r), with r exclusive."""
        res = 0
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res += self.t[l]
                l += 1
            if r & 1:
                r -= 1
                res += self.t[r]
            l //= 2
            r //= 2
        return res
```

**Pitfalls:** the query range is half-open. To change the operation to min or max, change the combine step in both `update` and `query`, and the identity value.

**Complexity:** O(log n) per query and per update, O(n) to build.

### H. Fenwick tree (binary indexed tree)

**When:** prefix sums with point additions. It is shorter than a segment tree when the operation is a sum.

**Logic build:**
1. Each cell stores the sum of a block whose length is the lowest set bit of its index.
2. Prefix sums combine O(log n) blocks by removing the lowest set bit each step. Point updates move up the same way.

```python
# algo: fenwick-tree
class Fenwick:
    """Prefix sums with point addition. Positions are 0-based in the API."""

    def __init__(self, n):
        self.n = n
        self.t = [0] * (n + 1)

    def add(self, i, delta):
        i += 1
        while i <= self.n:
            self.t[i] += delta
            i += i & -i

    def prefix(self, count):
        """Sum of the first `count` values."""
        s = 0
        while count > 0:
            s += self.t[count]
            count -= count & -count
        return s
```

**Pitfalls:** the internal index is 1-based. `prefix(count)` takes a count, not an index, so `prefix(r + 1) - prefix(l)` gives the sum over [l, r].

**Complexity:** O(log n) per operation.

### I. Manacher's algorithm (longest palindrome in O(n))

**When:** the longest palindromic substring, or every palindrome radius.

**Logic build:**
1. The brute force expands from each centre, which is O(n^2) in the worst case.
2. Insert separators (`#`) so odd and even palindromes have centres of the same type.
3. Keep the palindrome that reaches furthest to the right. A mirror image of a centre inside it already has a known radius, so the expansion can start from that radius instead of zero.

```python
# algo: manacher
def longest_palindrome(s):
    """Length of the longest palindromic substring of s."""
    t = "#" + "#".join(s) + "#"
    n = len(t)
    radius = [0] * n  # palindrome radius around each position of t
    center = right = 0
    for i in range(n):
        if i < right:
            radius[i] = min(right - i, radius[2 * center - i])  # reuse the mirror image
        while i - radius[i] - 1 >= 0 and i + radius[i] + 1 < n and t[i - radius[i] - 1] == t[i + radius[i] + 1]:
            radius[i] += 1
        if i + radius[i] > right:
            center, right = i, i + radius[i]
    return max(radius)
```

**Pitfalls:** the radius in `t` equals the palindrome length in `s`, which is why `max(radius)` is the answer. For an empty string, `max` still works because `t` is `"##"`.

**Complexity:** O(n).

### J. KMP (Knuth-Morris-Pratt) string search

**When:** you need every occurrence of a pattern, in O(n + m) time.

**Logic build:**
1. The brute force restarts the pattern at every text position.
2. The prefix function records, for each pattern position, the longest proper prefix that is also a suffix. After a mismatch, that length is where matching can resume without going back in the text.

```python
# algo: kmp
def kmp_find_all(text, pattern):
    """Start index of every occurrence of pattern in text, overlaps included."""
    m = len(pattern)
    if m == 0:
        return list(range(len(text) + 1))
    fail = [0] * m  # longest proper prefix of pattern[: i + 1] that is also its suffix
    k = 0
    for i in range(1, m):
        while k and pattern[i] != pattern[k]:
            k = fail[k - 1]
        if pattern[i] == pattern[k]:
            k += 1
        fail[i] = k
    out = []
    k = 0
    for i, ch in enumerate(text):
        while k and ch != pattern[k]:
            k = fail[k - 1]
        if ch == pattern[k]:
            k += 1
        if k == m:
            out.append(i - m + 1)
            k = fail[k - 1]
    return out
```

**Pitfalls:** after a full match, set `k = fail[k - 1]`, not 0, so overlapping matches are found.

**Complexity:** O(n + m).

### K. Trie (prefix tree)

**When:** many words, and you need prefix searches or whole-word lookups.

**Logic build:**
1. A set answers whole-word lookup but cannot answer "is there any word starting with this prefix" quickly.
2. Store each word as a path of characters from the root. A prefix exists exactly when its path exists.
3. Mark the end of each word, because a path can be a prefix of another word without being a word itself.

```python
# algo: trie
END = object()  # marks the end of a word; cannot collide with characters

class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node[END] = True

    def _walk(self, text):
        node = self.root
        for ch in text:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and END in node

    def starts_with(self, prefix):
        node = self._walk(prefix)
        return node is not None and len(node) > 0  # an empty root means no words at all
```

**Pitfalls:** the empty prefix matches only when at least one word exists, which `len(node) > 0` handles. A plain dictionary of children with an `"$"` key breaks when a word contains `$`; the sentinel object avoids that.

**Complexity:** O(L) per operation, where L is the length of the word.

### L. Bitmask DP (small exhaustive search)

**When:** you must visit every item exactly once, and n is about 20 or less. The classic case is the travelling salesman problem.

**Logic build:**
1. Trying all orders is n!. Most orders share the same prefixes, and only the set of visited items and the last item matter for the future cost.
2. Store `dp[mask][j]`: the cheapest way to visit the items in `mask`, starting at 0 and ending at j. A bit in the mask means the item is visited.
3. Extend each state by one unvisited item. Masks only grow, so processing masks in increasing order is safe.

```python
# algo: bitmask-dp
def min_cycle_tour(dist):
    """Shortest tour that starts at city 0, visits every city once, and returns to 0 (requires n >= 1).
    dist[i][j] is the cost of the directed edge i -> j; returns inf if no cycle exists. O(2^n * n^2) time."""
    n = len(dist)
    if n == 1:
        return 0
    INF = float("inf")
    full = 1 << n
    dp = [[INF] * n for _ in range(full)]  # dp[mask][j]: visited set mask, ending at j
    dp[1][0] = 0
    for mask in range(full):
        if not mask & 1:
            continue  # every tour starts at city 0
        for j in range(n):
            if dp[mask][j] == INF or not (mask >> j) & 1:
                continue
            for k in range(n):
                if (mask >> k) & 1:
                    continue
                nxt = mask | (1 << k)
                cost = dp[mask][j] + dist[j][k]
                if cost < dp[nxt][k]:
                    dp[nxt][k] = cost
    return min(dp[full - 1][j] + dist[j][0] for j in range(n))
```

**Pitfalls:** always start from 0 so the mask needs bit 0 set. Use `INF` for unreached states so they are not extended.

**Complexity:** O(2^n · n^2) time, O(2^n · n) space.

### M. Binary lifting (lowest common ancestor)

**When:** lowest common ancestor queries on a tree, or k-th ancestor queries.

**Logic build:**
1. Walking up one parent at a time is O(depth) per query.
2. Precompute `up[k][v]`, the 2^k-th ancestor of v. Any ancestor distance then takes O(log n) jumps, by reading the bits of the distance.
3. For the LCA, lift the deeper node to equal depth. Then lift both together while their ancestors differ. The answer is the parent of where they stop.

```python
# algo: binary-lifting-lca
def build_lca(parent):
    """parent[root] == root. Returns lca(u, v). The tree is given as a parent array."""
    n = len(parent)
    levels = max(1, n.bit_length())  # 2^levels > n, so every depth is covered
    up = [list(parent)]
    for _ in range(1, levels):
        prev = up[-1]
        up.append([prev[prev[v]] for v in range(n)])
    depth = [-1] * n
    for v in range(n):
        if depth[v] != -1:
            continue
        path = []
        x = v
        while depth[x] == -1:
            if parent[x] == x:
                depth[x] = 0
                break
            path.append(x)
            x = parent[x]
        d = depth[x]
        for node in reversed(path):
            d += 1
            depth[node] = d

    def lca(u, v):
        if depth[u] < depth[v]:
            u, v = v, u
        diff = depth[u] - depth[v]
        for k in range(levels):
            if (diff >> k) & 1:
                u = up[k][u]
        if u == v:
            return u
        for k in reversed(range(levels)):
            if up[k][u] != up[k][v]:
                u, v = up[k][u], up[k][v]
        return parent[u]

    return lca
```

**Pitfalls:** lift to equal depth first, then jump both nodes together. The root must be its own parent.

**Complexity:** O(n log n) preprocessing, O(log n) per query.

### N. Sparse table (static range minimum)

**When:** range minimum or maximum on an array that never changes, with many queries.

**Logic build:**
1. Precompute the minimum of every block of length 2^k, for each start position.
2. Any range of length L is covered by two overlapping blocks of length 2^k, where 2^k ≤ L is the largest such power. Overlap is fine for min, because min is idempotent.

```python
# algo: sparse-table
def build_sparse(values):
    """Returns range_min(l, r): the minimum of values[l..r] inclusive, for l <= r."""
    n = len(values)
    table = [list(values)]  # table[k][i] = min of values[i : i + 2^k]
    j = 1
    while (1 << j) <= n:
        prev = table[-1]
        half = 1 << (j - 1)
        table.append([min(prev[i], prev[i + half]) for i in range(n - (1 << j) + 1)])
        j += 1

    def range_min(l, r):
        k = (r - l + 1).bit_length() - 1  # largest power of two that fits in the range
        return min(table[k][l], table[k][r - (1 << k) + 1])

    return range_min
```

**Pitfalls:** this works for min and max only, because overlapping blocks would double-count a sum. Use a segment tree (G) for sums with updates.

**Complexity:** O(n log n) preprocessing, O(1) per query.

---

## How this guide is tested

`python3 scripts/verify-advanced-guide.py` extracts every `# algo:` block and compares it with a brute-force reference on seeded random inputs (400 cases per algorithm unless noted). A block fails if it raises an exception or disagrees with the reference on any case.

## Not covered yet

- Java versions of these algorithms. The verified-content pipeline (`content/verified/`) covers Java for problems with a single pure function. Stateful structures (sections G, H, K) and graph inputs need a different harness first.
- Suffix arrays, suffix automata, heavy-light decomposition, Mo's algorithm, network flow, and string hashing with rolling windows. These are good next additions.
- The remaining inventory problems not yet covered in `content/verified/` (245 problem directories currently exist on disk out of 293 in the master inventory; run `npm run audit:verified` to execute all implementations). This guide teaches the techniques; it does not replace the per-problem work in `content/verified/`.
