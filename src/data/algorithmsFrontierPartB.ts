import type { AlgorithmDefinition } from './algorithmsCatalog';
import type { AlgorithmPracticeSpec } from './algorithmsPracticeExtras';

export const FRONTIER_PART_B_ALGORITHMS: AlgorithmDefinition[] = [
  // 8. Sparse Table (Static O(1) RMQ)
  {
    id: 'sparse-table-rmq',
    name: 'Sparse Table (Static O(1) Range Minimum Query)',
    shortName: 'Sparse Table',
    category: 'Range Queries & Advanced Trees',
    visualType: 'array-cells-bit',
    tagline: 'Answer any static range min / max / GCD query in guaranteed O(1) time after O(N log N) preprocessing.',
    timeComplexity: 'O(N log N) build · O(1) query',
    spaceComplexity: 'O(N log N)',
    complexityLeap: 'O(N) scan or O(log N) SegTree → O(1) overlapping power-of-2 table lookup',
    coreIdea:
      'Idempotent operations satisfy min(A, A) = A — overlapping intervals do not corrupt the result! Precompute st[k][i] = min over length 2^k starting at i. To answer [l, r], set k = floor(log₂(r - l + 1)) and return min(st[k][l], st[k][r - 2^k + 1]) in literally two memory reads.',
    mentalModelSteps: [
      'Precompute integer log table lg[i] = lg[i >> 1] + 1 in O(N).',
      'Seed row 0: st[0][i] = arr[i].',
      'Build row k from row k-1: st[k][i] = op(st[k-1][i], st[k-1][i + (1 << (k-1))]).',
      'Query [l, r] in O(1): k = lg[r - l + 1], combine left block [l .. l+2^k-1] and right block [r-2^k+1 .. r].',
    ],
    loopInvariant: 'The two length-2^k blocks cover every element in [l, r] and never extend outside [l, r].',
    whenToUse: [
      'Static arrays with 10^5–10^6 RMQ (min/max/GCD/bitwise AND/OR) queries',
      'Euler Tour + Sparse Table → O(1) Lowest Common Ancestor (LCA)',
      'Longest Common Prefix (LCP) range queries over Suffix Arrays',
    ],
    whenItFails: 'Do NOT use O(1) overlap query for non-idempotent ops like SUM (overlap double-counts) or arrays with online point updates (use Fenwick / Segment Tree).',
    linkedTopics: ['Arrays & Prefix Sum'],
    linkedProblemSlugs: ['sliding-window-maximum'],
    templates: {
      python: `class SparseTableRMQ:
    def __init__(self, arr):
        n = len(arr)
        self.lg = [0] * (n + 1)
        for i in range(2, n + 1): self.lg[i] = self.lg[i // 2] + 1
        K = self.lg[n] + 1
        self.st = [list(arr)] + [[0] * n for _ in range(K - 1)]
        for k in range(1, K):
            half = 1 << (k - 1)
            for i in range(n - (1 << k) + 1):
                self.st[k][i] = min(self.st[k - 1][i], self.st[k - 1][i + half])
    def query(self, l, r):
        k = self.lg[r - l + 1]
        return min(self.st[k][l], self.st[k][r - (1 << k) + 1])`,
      js: `function sparseTableRMQ(arr, queries) {
  const n = arr.length;
  const lg = new Int32Array(n + 1);
  for (let i = 2; i <= n; i++) lg[i] = lg[i >> 1] + 1;
  const K = lg[n] + 1;
  const st = Array.from({ length: K }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) st[0][i] = arr[i];
  for (let k = 1; k < K; k++) {
    const half = 1 << (k - 1);
    const limit = n - (1 << k);
    for (let i = 0; i <= limit; i++) {
      st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + half]);
    }
  }
  return queries.map(([l, r]) => {
    const k = lg[r - l + 1];
    return Math.min(st[k][l], st[k][r - (1 << k) + 1]);
  });
}`,
      java: `class SparseTable {
    private final int[][] st;
    private final int[] log;

    SparseTable(int[] nums) {
        int n = nums.length;
        log = new int[n + 1];
        for (int i = 2; i <= n; i++) log[i] = log[i / 2] + 1;
        int kMax = log[n] + 1;
        st = new int[kMax][n];
        System.arraycopy(nums, 0, st[0], 0, n);
        for (int k = 1; k < kMax; k++) {
            int span = 1 << (k - 1);
            for (int i = 0; i + (1 << k) <= n; i++) {
                st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + span]);
            }
        }
    }

    int queryMin(int l, int r) {
        int k = log[r - l + 1];
        return Math.min(st[k][l], st[k][r - (1 << k) + 1]);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Precompute power-of-2 block minimums (k = 0, 1, 2)',
        explanation: 'Every cell st[k][i] summarizes a contiguous slice of length 2^k.',
        invariantCheck: 'Row 0 = raw array; row k combines two halves from row k-1.',
        variables: [{ name: 'arr', value: '[7, 2, 3, 0, 5, 10]' }, { name: 'levels', value: 'K = 3' }],
        matrix: {
          subtitle: 'Sparse Table Rows (2^k window lengths)',
          rowLabels: ['k=0 (1)', 'k=1 (2)', 'k=2 (4)'],
          colLabels: ['i=0', 'i=1', 'i=2', 'i=3', 'i=4', 'i=5'],
          cells: [
            [7, 2, 3, 0, 5, 10],
            [2, 2, 0, 0, 5, '—'],
            [0, 0, 0, '—', '—', '—'],
          ],
          matchedCells: [[2, 1]],
        },
      },
      {
        step: 2,
        title: 'Query [1, 5] in O(1): overlap [1..4] and [2..5]!',
        explanation: 'len = 5 → k = floor(log₂5) = 2 (block len 4). min(st[2][1], st[2][2]) = min(0, 0) = 0 in 2 reads!',
        invariantCheck: 'Overlap on [2..4] is completely safe because min is idempotent.',
        variables: [{ name: 'query', value: '[1, 5]' }, { name: 'answer', value: '0 (O(1))' }],
        array: [7, 2, 3, 0, 5, 10],
        windowRange: [1, 5],
        matchedIndices: [3],
      },
      {
        step: 3,
        title: 'Contrast Idempotent (min/max/gcd) vs Non-Idempotent (sum)',
        explanation: 'min(x, x) = x, so overlapping blocks give the exact minimum in O(1). For range SUM (where overlap double-counts), use Prefix Sums (static) or Fenwick/Segment Tree (mutable).',
        invariantCheck: 'Sparse Table requires static immutable array + idempotent operation.',
        variables: [{ name: 'build', value: 'O(N log N)' }, { name: 'query', value: 'O(1)' }],
        array: [7, 2, 3, 0, 5, 10],
        matchedIndices: [3],
      },
    ],
  },

  // 9. Euler Tour Technique (Subtree Flattening)
  {
    id: 'euler-tour-flattening',
    name: 'Euler Tour Technique (Subtree-to-Array Flattening)',
    shortName: 'Euler Tour',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-structure',
    tagline: 'Flatten any rooted tree into an array so every subtree becomes a single contiguous range [tin[u], tout[u]].',
    timeComplexity: 'O(N) flatten · O(log N) subtree query',
    spaceComplexity: 'O(N)',
    complexityLeap: 'O(N) per subtree DFS → O(log N) flat Fenwick/Segment Tree range query',
    coreIdea:
      'Run a single DFS recording entry time tin[u] when entering u and exit time tout[u] when leaving u. Because DFS finishes all descendants of u before exiting, EVERY node in u’s subtree occupies the exact contiguous slice [tin[u], tout[u]] in the flattened array!',
    mentalModelSteps: [
      'Initialize timer = 0 and arrays tin[n], tout[n], flat[n].',
      'On entering u: tin[u] = timer; flat[timer] = value[u]; timer++.',
      'Recurse on every child v ≠ parent.',
      'On exiting u: tout[u] = timer - 1. Subtree(u) is now strictly flat[tin[u] .. tout[u]]!',
    ],
    loopInvariant: 'v is in the subtree of u if and only if tin[u] ≤ tin[v] ≤ tout[u].',
    whenToUse: [
      'Dynamic subtree sum/min/update queries (CSES 1137 Subtree Queries)',
      'Ancestor check in O(1): isAncestor(u, v) = (tin[u] <= tin[v] && tout[v] <= tout[u])',
      'Root-to-node path sums via +val at tin[u] and -val at tout[u]+1 (CSES 1138)',
    ],
    whenItFails: 'For arbitrary node-to-node path updates with non-invertible ops (like path max), upgrade to Heavy-Light Decomposition (HLD).',
    linkedTopics: ['Trees DFS/BFS'],
    linkedProblemSlugs: ['lowest-common-ancestor'],
    templates: {
      python: `def euler_tour_subtree_sums(n, edges, vals, root=0):
    adj = [[] for _ in range(n)]
    for u, v in edges: adj[u].append(v); adj[v].append(u)
    tin, tout, flat = [0]*n, [0]*n, [0]*n
    t = 0
    def dfs(u, p):
        nonlocal t
        tin[u] = t; flat[t] = vals[u]; t += 1
        for v in adj[u]:
            if v != p: dfs(v, u)
        tout[u] = t - 1
    dfs(root, -1)
    pref = [0]*(n+1)
    for i in range(n): pref[i+1] = pref[i] + flat[i]
    return [pref[tout[u]+1] - pref[tin[u]] for u in range(n)]`,
      js: `function eulerTourSubtreeSums(n, edges, vals) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const tin = new Int32Array(n), tout = new Int32Array(n), flat = new Float64Array(n);
  let timer = 0;
  const dfs = (u, p) => {
    tin[u] = timer; flat[timer++] = vals[u];
    for (const v of adj[u]) if (v !== p) dfs(v, u);
    tout[u] = timer - 1;
  };
  dfs(0, -1);
  const pref = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + flat[i];
  return Array.from({ length: n }, (_, u) => pref[tout[u] + 1] - pref[tin[u]]);
}`,
      java: `class EulerTourFlattening {
    int[] tin, tout, flat;
    private int timer = 0;

    void flatten(int n, List<List<Integer>> adj, int root) {
        tin = new int[n];
        tout = new int[n];
        flat = new int[n];
        timer = 0;
        dfs(root, -1, adj);
    }

    private void dfs(int u, int p, List<List<Integer>> adj) {
        tin[u] = timer;
        flat[timer++] = u;
        for (int v : adj.get(u)) {
            if (v != p) dfs(v, u, adj);
        }
        tout[u] = timer - 1;
    }

    boolean isAncestor(int u, int v) {
        return tin[u] <= tin[v] && tout[v] <= tout[u];
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Flatten rooted tree via DFS entry/exit timestamps',
        explanation: 'Every node u gets contiguous window [tin[u], tout[u]] covering itself and all descendants.',
        invariantCheck: 'IsAncestor(u, v) ⟺ tin[u] ≤ tin[v] ≤ tout[u].',
        variables: [{ name: 'flat order', value: '[0, 1, 3, 4, 2]' }, { name: 'subtree(1)', value: '[1..3]' }],
        array: [10, 5, 2, 4, 7],
        windowRange: [1, 3],
        matchedIndices: [1, 2, 3],
      },
      {
        step: 2,
        title: 'Query Entire Subtree(1) as Contiguous Slice [1..3]',
        explanation: 'With Fenwick or Segment Tree over flat[], subtree sum(1) becomes sum(1..3) = 5 + 2 + 4 = 11 in O(log N) instead of DFSing the subtree in O(N).',
        invariantCheck: 'Every descendant of node u sits strictly inside [tin[u], tout[u]].',
        variables: [{ name: 'range', value: '[1..3]' }, { name: 'subtree sum', value: '11' }],
        array: [10, 5, 2, 4, 7],
        windowRange: [1, 3],
        matchedIndices: [1, 2, 3],
      },
      {
        step: 3,
        title: 'Point-Update Node 3 (+6) and Re-Query in O(log N)',
        explanation: 'Updating node 3 updates only flat[tin[3]] = flat[2] from 2 → 8. Ancestor subtree queries immediately see the updated total 5 + 8 + 4 = 17.',
        invariantCheck: 'One-to-one mapping between tree nodes and flat array indices.',
        variables: [{ name: 'updated idx', value: 'tin[3]=2' }, { name: 'new sum', value: '17' }],
        array: [10, 5, 8, 4, 7],
        pointers: [{ label: 'tin[3]', index: 2, tone: 'emerald' }],
        matchedIndices: [2],
      },
    ],
  },

  // 10. Treap (Randomized BST + Implicit Split/Merge)
  {
    id: 'treap-randomized-bst',
    name: 'Treap (Randomized BST & Split/Merge)',
    shortName: 'Treap',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-structure',
    tagline: 'Combine BST order by key with Heap order by random priority for O(log N) expected split, merge, and sequence edits.',
    timeComplexity: 'O(log N) expected',
    spaceComplexity: 'O(N)',
    complexityLeap: 'Complex AVL/RB rotations → 2 tiny functions: split() and merge() (~25 lines total)',
    coreIdea:
      'Every node holds a key (or implicit subtree size), a random priority, and child pointers. By uniqueness of Cartesian trees, maintaining BST order on keys and Max-Heap order on random priorities yields exact O(log N) expected height. Split cuts a tree at k; Merge stitches two ordered trees back together!',
    mentalModelSteps: [
      'Assign each new node a uniformly random priority `pri = Math.random()`.',
      'split(t, k): if t.key ≤ k, split right subtree; else split left subtree — returns [left, right].',
      'merge(a, b): assume max(a) < min(b); node with higher priority becomes root, recurse on its inner child.',
      'Insert, delete, range reverse (lazy flag!), and rope cut-and-paste are ALL just 2–3 split/merge calls!',
    ],
    loopInvariant: 'Key(left) < Key(node) < Key(right) AND Priority(node) ≥ Priority(children).',
    whenToUse: [
      'Dynamic sequence cut/paste/reverse (Implicit Treap / Rope data structure)',
      'Order-statistic set (k-th element & rank) when coding speed matters',
      'Mergeable ordered sets (faster & simpler to implement than Splay/RB-Tree)',
    ],
    whenItFails: 'Strict real-time worst-case latency guarantees (random priorities are O(log N) expected, not deterministic worst-case like AVL/RB).',
    linkedTopics: ['Trees DFS/BFS'],
    linkedProblemSlugs: ['kth-smallest-element-in-a-bst'],
    templates: {
      python: `import random
class Node:
    def __init__(self, key):
        self.key, self.pri = key, random.random()
        self.l = self.r = None; self.sz = 1
def sz(t): return t.sz if t else 0
def pull(t):
    if t: t.sz = 1 + sz(t.l) + sz(t.r)
    return t
def split(t, k):
    if not t: return None, None
    if t.key <= k:
        a, b = split(t.r, k); t.r = a; return pull(t), b
    a, b = split(t.l, k); t.l = b; return a, pull(t)
def merge(a, b):
    if not a or not b: return a or b
    if a.pri > b.pri: a.r = merge(a.r, b); return pull(a)
    b.l = merge(a, b.l); return pull(b)`,
      js: `function treapKthSmallest(values, k) {
  let seed = 1337;
  const rand = () => (seed = (seed * 16807) % 2147483647);
  const sz = (t) => (t ? t.sz : 0);
  const pull = (t) => { if (t) t.sz = 1 + sz(t.l) + sz(t.r); return t; };
  const split = (t, key) => {
    if (!t) return [null, null];
    if (t.key <= key) {
      const [a, b] = split(t.r, key); t.r = a; return [pull(t), b];
    }
    const [a, b] = split(t.l, key); t.l = b; return [a, pull(t)];
  };
  const merge = (a, b) => {
    if (!a || !b) return a || b;
    if (a.pri > b.pri) { a.r = merge(a.r, b); return pull(a); }
    b.l = merge(a, b.l); return pull(b);
  };
  let root = null;
  for (const x of values) {
    const [l, r] = split(root, x);
    root = merge(merge(l, { key: x, pri: rand(), l: null, r: null, sz: 1 }), r);
  }
  let cur = root, rem = k;
  while (cur) {
    const leftSz = sz(cur.l);
    if (rem === leftSz + 1) return cur.key;
    if (rem <= leftSz) cur = cur.l;
    else { rem -= leftSz + 1; cur = cur.r; }
  }
  return -1;
}`,
      java: `class Treap {
    static class Node {
        int key, priority, size = 1;
        Node left, right;
        Node(int key, int priority) { this.key = key; this.priority = priority; }
    }

    private static final Random RNG = new Random();
    Node root;

    private static int sz(Node n) { return n == null ? 0 : n.size; }
    private static void pull(Node n) { if (n != null) n.size = 1 + sz(n.left) + sz(n.right); }

    static Node[] split(Node t, int key) {
        if (t == null) return new Node[]{null, null};
        if (t.key <= key) {
            Node[] res = split(t.right, key);
            t.right = res[0];
            pull(t);
            return new Node[]{t, res[1]};
        } else {
            Node[] res = split(t.left, key);
            t.left = res[1];
            pull(t);
            return new Node[]{res[0], t};
        }
    }

    static Node merge(Node a, Node b) {
        if (a == null) return b;
        if (b == null) return a;
        if (a.priority > b.priority) {
            a.right = merge(a.right, b);
            pull(a);
            return a;
        } else {
            b.left = merge(a, b.left);
            pull(b);
            return b;
        }
    }

    void insert(int key) {
        Node[] p = split(root, key);
        root = merge(merge(p[0], new Node(key, RNG.nextInt())), p[1]);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Split tree at key k = 5 into L (≤ 5) and R (> 5)',
        explanation: 'Every node in L stays strictly ≤ 5; every node in R stays strictly > 5 — in O(log N) expected!',
        invariantCheck: 'BST key order & Heap priority order preserved in both halves.',
        variables: [{ name: 'split key', value: '5' }, { name: 'ops', value: 'O(log N) avg' }],
        array: [1, 3, 5, 7, 9],
        pointers: [{ label: 'k', index: 2, tone: 'sky' }],
        matchedIndices: [0, 1, 2],
      },
      {
        step: 2,
        title: 'Insert Key 6 as a Single Node with Random Heap Priority',
        explanation: 'Create node (key=6, prio=rand()) and simply join: root = merge(merge(L, newNode), R). No complex AVL/Red-Black rotation cases needed!',
        invariantCheck: 'merge(a, b) requires every key in a ≤ every key in b.',
        variables: [{ name: 'L', value: '[1, 3, 5]' }, { name: 'new', value: '6' }, { name: 'R', value: '[7, 9]' }],
        array: [1, 3, 5, 6, 7, 9],
        pointers: [{ label: 'new', index: 3, tone: 'emerald' }],
        matchedIndices: [3],
      },
      {
        step: 3,
        title: 'Higher Priority Becomes Root → Expected Height O(log N)',
        explanation: 'Random priorities behave identically to inserting keys in a random permutation, preventing adversarial sorted inputs from skewing the tree to O(N).',
        invariantCheck: 'In-order traversal always stays sorted [1, 3, 5, 6, 7, 9].',
        variables: [{ name: 'height', value: 'O(log N) exp.' }, { name: 'sorted', value: 'YES' }],
        array: [1, 3, 5, 6, 7, 9],
        matchedIndices: [0, 1, 2, 3, 4, 5],
      },
    ],
  },

  // 11. Miller-Rabin Primality & Chinese Remainder Theorem
  {
    id: 'miller-rabin-crt',
    name: 'Miller-Rabin Primality & Chinese Remainder Theorem',
    shortName: 'Miller-Rabin & CRT',
    category: 'Number Theory & Geometry',
    visualType: 'number-sieve',
    tagline: 'Test 64-bit primality deterministically in O(k log³ N) and recombine modular congruences via CRT.',
    timeComplexity: 'O(k · log³ N)',
    spaceComplexity: 'O(1)',
    complexityLeap: 'O(√N) trial division (impossible at 10¹⁸) → O(k log³ N) witness test with BigInt modPow',
    coreIdea:
      'Write n - 1 = d · 2^s with d odd. For each witness base a, compute x = a^d mod n. By Fermat + square-root-of-unity rules, if n is prime then x === 1, OR repeated squaring hits n - 1 within s - 1 steps. Twelve fixed bases [2,3,5,7,11,13,17,19,23,29,31,37] are 100% deterministic for ALL 64-bit integers!',
    mentalModelSteps: [
      'Factor out powers of 2 from n - 1 so n - 1 = d · 2^s (d odd).',
      'Use BigInt binary exponentiation to compute x = a^d mod n safely without 53-bit float overflow.',
      'If x === 1 or x === n - 1, witness passes; else square x up to s - 1 times looking for n - 1.',
      'Use CRT with Extended GCD to solve x ≡ rᵢ (mod mᵢ) for pairwise coprime moduli mᵢ.',
    ],
    loopInvariant: 'A composite n fails a random witness check with probability ≥ 3/4 per round; fixed bases cover all uint64.',
    whenToUse: [
      'RSA key generation, hashing prime selection, and competitive math at N ≤ 10¹⁸',
      'Reconstructing large answers modulo M = ∏ pᵢ via CRT (Lucas + CRT)',
      'Fast primality checks without precomputing an O(N) Sieve',
    ],
    whenItFails: 'For generating ALL primes up to 10^7 at once, Sieve of Eratosthenes is vastly faster than calling Miller-Rabin N times.',
    linkedTopics: ['Arrays & Prefix Sum'],
    linkedProblemSlugs: ['count-primes', 'modular-remainder-crt'],
    templates: {
      python: `def is_prime_miller_rabin(n: int) -> bool:
    if n < 2: return False
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        if n % p == 0: return n == p
    d, s = n - 1, 0
    while d % 2 == 0: d //= 2; s += 1
    for a in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        x = pow(a, d, n)
        if x == 1 or x == n - 1: continue
        for _ in range(s - 1):
            x = (x * x) % n
            if x == n - 1: break
        else: return False
    return True`,
      js: `function isPrimeMillerRabin(n) {
  let num = BigInt(n);
  if (num < 2n) return false;
  const bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const p of bases) if (num % p === 0n) return num === p;
  let d = num - 1n, s = 0;
  while ((d & 1n) === 0n) { d >>= 1n; s++; }
  const modPow = (b, e, m) => {
    let res = 1n; b %= m;
    while (e > 0n) { if (e & 1n) res = (res * b) % m; b = (b * b) % m; e >>= 1n; }
    return res;
  };
  for (const a of bases) {
    let x = modPow(a, d, num);
    if (x === 1n || x === num - 1n) continue;
    let witness = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % num;
      if (x === num - 1n) { witness = false; break; }
    }
    if (witness) return false;
  }
  return true;
}`,
      java: `class MillerRabinCRT {
    static boolean isPrime(long n) {
        if (n < 2) return false;
        long[] small = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37};
        for (long p : small) {
            if (n == p) return true;
            if (n % p == 0) return false;
        }
        long d = n - 1;
        int s = 0;
        while ((d & 1) == 0) { d >>= 1; s++; }
        java.math.BigInteger mod = java.math.BigInteger.valueOf(n);
        java.math.BigInteger exp = java.math.BigInteger.valueOf(d);
        java.math.BigInteger nMinus1 = java.math.BigInteger.valueOf(n - 1);
        for (long a : small) {
            if (a >= n) break;
            java.math.BigInteger x = java.math.BigInteger.valueOf(a).modPow(exp, mod);
            if (x.equals(java.math.BigInteger.ONE) || x.equals(nMinus1)) continue;
            boolean composite = true;
            for (int r = 1; r < s; r++) {
                x = x.multiply(x).mod(mod);
                if (x.equals(nMinus1)) { composite = false; break; }
            }
            if (composite) return false;
        }
        return true;
    }

    static long crt(long[] rem, long[] mod) {
        long x = rem[0], m = mod[0];
        for (int i = 1; i < rem.length; i++) {
            long inv = java.math.BigInteger.valueOf(m).modInverse(java.math.BigInteger.valueOf(mod[i])).longValue();
            long t = Math.floorMod(rem[i] - x, mod[i]);
            long k = Math.floorMod(java.math.BigInteger.valueOf(t).multiply(java.math.BigInteger.valueOf(inv)).mod(java.math.BigInteger.valueOf(mod[i])).longValue(), mod[i]);
            x += m * k;
            m *= mod[i];
        }
        return Math.floorMod(x, m);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Test n = 561 (Carmichael composite fooled by Fermat!)',
        explanation: '560 = 35 · 2⁴. Witness a = 2 gives 2^35 mod 561 = 263; squaring hits 166, then 67, then 1 (non-trivial sqrt of 1!) → COMPOSITE!',
        invariantCheck: 'Only ±1 mod p can square to 1 when p is prime.',
        variables: [{ name: 'n', value: '561' }, { name: 'verdict', value: 'COMPOSITE (caught!)' }],
        array: [263, 166, 67, 1],
        highlightIndices: [3],
      },
      {
        step: 2,
        title: 'Deterministic Base Sets Guarantee Zero Error for 64-Bit Ints',
        explanation: 'Testing just the 12 small prime bases {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37} is proven deterministic (zero false primes) for all unsigned 64-bit integers.',
        invariantCheck: 'Use 128-bit or modular multiplication to prevent (a * b) % n overflow.',
        variables: [{ name: 'bases', value: '12 primes' }, { name: 'range', value: 'all 64-bit ints' }],
        array: [2, 3, 5, 7, 11, 13],
        matchedIndices: [0, 1, 2, 3, 4, 5],
      },
      {
        step: 3,
        title: 'Combine Coprime Congruences with CRT (x ≡ 2 mod 3, x ≡ 3 mod 5)',
        explanation: 'Using the Extended Euclidean Algorithm for modular inverses, CRT uniquely reconstructs x = 8 (mod 15) because gcd(3, 5) = 1.',
        invariantCheck: '8 % 3 == 2 and 8 % 5 == 3; unique modulo 3 × 5 = 15.',
        variables: [{ name: 'x mod 3', value: '2' }, { name: 'x mod 5', value: '3' }, { name: 'CRT x', value: '8 (mod 15)' }],
        array: [2, 3, 8, 15],
        matchedIndices: [2],
      },
    ],
  },

  // 12. FFT / NTT (Polynomial Multiplication)
  {
    id: 'fft-ntt-convolution',
    name: 'FFT / NTT (Fast Polynomial Multiplication)',
    shortName: 'FFT / NTT',
    category: 'Number Theory & Geometry',
    visualType: 'number-sieve',
    tagline: 'Multiply degree-N polynomials (and compute convolutions / wildcard string matches) in O(N log N) instead of O(N²).',
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    complexityLeap: 'O(N²) coefficient convolution → O(N log N) roots-of-unity Cooley-Tukey FFT',
    coreIdea:
      'Representing polynomials in coefficient form takes O(N²) to multiply, but point-value form takes O(N) pointwise multiply! Evaluate both polynomials at N complex roots of unity ω^k via iterative bit-reversal butterflies in O(N log N), multiply pairwise, then invert the transform to recover exact coefficients.',
    mentalModelSteps: [
      'Pad both polynomials to the next power of 2 ≥ len(A) + len(B) - 1.',
      'Bit-reverse permute coefficients so iterative butterfly stages run in-place.',
      'Merge sub-transforms of size len = 2, 4, ..., N using twiddle factor w = exp(±2πi / len).',
      'Multiply pointwise in frequency domain, run inverse FFT, divide by N, and round to integers (or use mod 998244353 NTT for zero rounding error).',
    ],
    loopInvariant: 'After stage len, every block of size len holds the exact DFT evaluated at the len-th roots of unity.',
    whenToUse: [
      'Polynomial multiplication & BigInteger multiplication at N = 10^5+',
      'Sum-set convolutions (count pairs i + j = s across two huge arrays)',
      'Wildcard pattern matching (`?` matches any char) & audio/signal DSP',
    ],
    whenItFails: 'For N < 64, naive O(N²) loop wins due to lower constants. For exact huge integer mods (no float precision drift), use NTT mod 998244353.',
    linkedTopics: ['Arrays & Prefix Sum'],
    linkedProblemSlugs: ['multiply-strings', 'polynomial-convolution'],
    templates: {
      python: `import cmath
def multiply_polys_fft(a, b):
    n = 1
    while n < len(a) + len(b) - 1: n <<= 1
    fa = [complex(x) for x in a] + [0] * (n - len(a))
    fb = [complex(x) for x in b] + [0] * (n - len(b))
    def fft(arr, inv):
        j = 0
        for i in range(1, n):
            bit = n >> 1
            while j & bit: j ^= bit; bit >>= 1
            j ^= bit
            if i < j: arr[i], arr[j] = arr[j], arr[i]
        ln = 2
        while ln <= n:
            ang = 2 * cmath.pi / ln * (-1 if inv else 1)
            wlen = cmath.rect(1, ang)
            for i in range(0, n, ln):
                w = 1 + 0j
                for k in range(ln // 2):
                    u, v = arr[i + k], arr[i + k + ln // 2] * w
                    arr[i + k], arr[i + k + ln // 2] = u + v, u - v
                    w *= wlen
            ln <<= 1
        if inv:
            for i in range(n): arr[i] /= n
    fft(fa, False); fft(fb, False)
    for i in range(n): fa[i] *= fb[i]
    fft(fa, True)
    return [round(fa[i].real) for i in range(len(a) + len(b) - 1)]`,
      js: `function multiplyPolynomialsFFT(a, b) {
  const outLen = a.length + b.length - 1;
  let n = 1; while (n < outLen) n <<= 1;
  const reA = new Float64Array(n), imA = new Float64Array(n);
  const reB = new Float64Array(n), imB = new Float64Array(n);
  for (let i = 0; i < a.length; i++) reA[i] = a[i];
  for (let i = 0; i < b.length; i++) reB[i] = b[i];
  const fft = (re, im, inv) => {
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (2 * Math.PI / len) * (inv ? -1 : 1);
      const wlenR = Math.cos(ang), wlenI = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let wr = 1, wi = 0;
        for (let k = 0; k < len / 2; k++) {
          const j1 = i + k, j2 = j1 + len / 2;
          const vr = re[j2] * wr - im[j2] * wi, vi = re[j2] * wi + im[j2] * wr;
          re[j2] = re[j1] - vr; im[j2] = im[j1] - vi;
          re[j1] += vr; im[j1] += vi;
          const nwr = wr * wlenR - wi * wlenI;
          wi = wr * wlenI + wi * wlenR; wr = nwr;
        }
      }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  };
  fft(reA, imA, false); fft(reB, imB, false);
  for (let i = 0; i < n; i++) {
    const nr = reA[i] * reB[i] - imA[i] * imB[i];
    imA[i] = reA[i] * imB[i] + imA[i] * reB[i]; reA[i] = nr;
  }
  fft(reA, imA, true);
  return Array.from({ length: outLen }, (_, i) => Math.round(reA[i]));
}`,
      java: `class FFTConvolution {
    static void fft(double[] re, double[] im, boolean invert) {
        int n = re.length;
        for (int i = 1, j = 0; i < n; i++) {
            int bit = n >> 1;
            for (; (j & bit) != 0; bit >>= 1) j ^= bit;
            j ^= bit;
            if (i < j) {
                double tr = re[i]; re[i] = re[j]; re[j] = tr;
                double ti = im[i]; im[i] = im[j]; im[j] = ti;
            }
        }
        for (int len = 2; len <= n; len <<= 1) {
            double ang = 2.0 * Math.PI / len * (invert ? -1 : 1);
            double wlenR = Math.cos(ang), wlenI = Math.sin(ang);
            for (int i = 0; i < n; i += len) {
                double wr = 1.0, wi = 0.0;
                for (int j = 0; j < len / 2; j++) {
                    int u = i + j, v = u + len / 2;
                    double vr = re[v] * wr - im[v] * wi;
                    double vi = re[v] * wi + im[v] * wr;
                    re[v] = re[u] - vr; im[v] = im[u] - vi;
                    re[u] += vr; im[u] += vi;
                    double nwr = wr * wlenR - wi * wlenI;
                    wi = wr * wlenI + wi * wlenR;
                    wr = nwr;
                }
            }
        }
        if (invert) {
            for (int i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
        }
    }

    static long[] multiply(long[] a, long[] b) {
        int n = 1;
        while (n < a.length + b.length) n <<= 1;
        double[] faR = new double[n], faI = new double[n], fbR = new double[n], fbI = new double[n];
        for (int i = 0; i < a.length; i++) faR[i] = a[i];
        for (int i = 0; i < b.length; i++) fbR[i] = b[i];
        fft(faR, faI, false); fft(fbR, fbI, false);
        for (int i = 0; i < n; i++) {
            double r = faR[i] * fbR[i] - faI[i] * fbI[i];
            double im = faR[i] * fbI[i] + faI[i] * fbR[i];
            faR[i] = r; faI[i] = im;
        }
        fft(faR, faI, true);
        long[] res = new long[a.length + b.length - 1];
        for (int i = 0; i < res.length; i++) res[i] = Math.round(faR[i]);
        return res;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Multiply (1 + 2x) · (3 + 4x) → Pointwise FFT → [3, 10, 8]',
        explanation: 'Cooley-Tukey butterfly turns O(N²) cross-terms into O(N) pointwise multiply in frequency space!',
        invariantCheck: '3 + 10x + 8x² recovered exactly after inverse FFT.',
        variables: [{ name: 'A(x)', value: '[1, 2]' }, { name: 'B(x)', value: '[3, 4]' }, { name: 'C(x)', value: '[3, 10, 8]' }],
        array: [3, 10, 8],
        matchedIndices: [0, 1, 2],
      },
      {
        step: 2,
        title: 'Zero-Pad Both Inputs to Next Power of 2 (N = 4)',
        explanation: 'Result degree is deg(A)+deg(B)=2 (3 coefficients), so pad [1,2,0,0] and [3,4,0,0] to N=4. Without padding, circular wrap-around corrupts high-degree terms.',
        invariantCheck: 'Choose N ≥ len(A) + len(B) - 1 so linear and circular convolution match.',
        variables: [{ name: 'N', value: '4 (2²)' }, { name: 'A_pad', value: '[1, 2, 0, 0]' }],
        array: [1, 2, 0, 0],
        secondaryArray: [3, 4, 0, 0],
      },
      {
        step: 3,
        title: 'Inverse FFT & Round (or NTT mod 998244353 for Exact Integers)',
        explanation: 'Apply inverse butterfly transform and divide by N. For exact integer answers with zero floating-point drift, substitute primitive root 3 modulo prime 998244353 (NTT).',
        invariantCheck: '3 + 10x + 8x² verified: 1·3=3, 1·4+2·3=10, 2·4=8.',
        variables: [{ name: 'FFT err', value: 'round() float' }, { name: 'NTT', value: 'exact mod P' }],
        array: [3, 10, 8, 0],
        matchedIndices: [0, 1, 2],
      },
    ],
  },

  // 13. Closest Pair of Points (Divide & Conquer Geometry)
  {
    id: 'closest-pair-geometry',
    name: 'Closest Pair of Points (Divide & Conquer)',
    shortName: 'Closest Pair',
    category: 'Number Theory & Geometry',
    visualType: 'geometry-hull',
    tagline: 'Find the minimum Euclidean distance among N 2D points in O(N log N) using the 7-neighbor vertical strip proof.',
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    complexityLeap: 'O(N²) all-pairs distance → O(N log N) divide-and-conquer + bounded strip check',
    coreIdea:
      'Sort points by x and split in half around vertical line x = midX. Recursively find best distance d = min(dLeft, dRight). Only points within |x - midX| < d can form a closer pair! Sort that narrow strip by y — by the classic packing lemma, each point needs to check AT MOST 7 following points before Δy ≥ d.',
    mentalModelSteps: [
      'Sort points once by x coordinate; maintain y-sorted order during merge.',
      'Recurse on left half [l, mid) and right half [mid, r) to get d = min(dL, dR).',
      'Collect all points inside vertical strip |p.x - midX| < d sorted by y.',
      'For each strip[i], compare only against strip[j] while (strip[j].y - strip[i].y) < d (provably ≤ 7 checks!).',
    ],
    loopInvariant: 'No pair strictly inside the left or right half has distance < d; the strip checks every cross-boundary candidate.',
    whenToUse: [
      '2D air-traffic collision detection, clustering, and map proximity queries',
      'Classic computational geometry interview proof (why at most 7 strip neighbors!)',
    ],
    whenItFails: 'In very high dimensions (D > 20), D&C strip bounds degrade; use randomized grid hashing or LSH approximate nearest neighbors.',
    linkedTopics: ['Two Pointers', 'Modified Binary Search'],
    linkedProblemSlugs: ['k-closest-points-to-origin'],
    templates: {
      python: `import math
def closest_pair_dist(pts):
    pts = sorted(pts)
    def dist(p, q): return math.hypot(p[0] - q[0], p[1] - q[1])
    def rec(arr):
        n = len(arr)
        if n <= 3:
            best = float('inf')
            for i in range(n):
                for j in range(i + 1, n):
                    best = min(best, dist(arr[i], arr[j]))
            return best, sorted(arr, key=lambda p: p[1])
        mid = n // 2; midx = arr[mid][0]
        dl, yl = rec(arr[:mid]); dr, yr = rec(arr[mid:])
        d = min(dl, dr)
        merged = sorted(yl + yr, key=lambda p: p[1])
        strip = [p for p in merged if abs(p[0] - midx) < d]
        for i in range(len(strip)):
            for j in range(i + 1, len(strip)):
                if strip[j][1] - strip[i][1] >= d: break
                d = min(d, dist(strip[i], strip[j]))
        return d, merged
    return rec(pts)[0]`,
      js: `function closestPairDistSq(points) {
  const pts = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const dSq = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  const rec = (l, r) => {
    const n = r - l;
    if (n <= 3) {
      let best = Infinity;
      for (let i = l; i < r; i++)
        for (let j = i + 1; j < r; j++)
          best = Math.min(best, dSq(pts[i], pts[j]));
      return best;
    }
    const mid = (l + r) >> 1;
    const midX = pts[mid][0];
    let best = Math.min(rec(l, mid), rec(mid, r));
    const strip = [];
    for (let i = l; i < r; i++) {
      const dx = pts[i][0] - midX;
      if (dx * dx < best) strip.push(pts[i]);
    }
    strip.sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < strip.length; i++) {
      for (let j = i + 1; j < strip.length; j++) {
        const dy = strip[j][1] - strip[i][1];
        if (dy * dy >= best) break;
        best = Math.min(best, dSq(strip[i], strip[j]));
      }
    }
    return best;
  };
  return rec(0, pts.length);
}`,
      java: `class ClosestPair {
    static double closestDist(double[][] pts) {
        double[][] sorted = Arrays.copyOf(pts, pts.length);
        Arrays.sort(sorted, Comparator.comparingDouble(p -> p[0]));
        return solve(sorted, 0, sorted.length - 1);
    }

    private static double dist(double[] a, double[] b) {
        return Math.hypot(a[0] - b[0], a[1] - b[1]);
    }

    private static double solve(double[][] pts, int l, int r) {
        if (r - l <= 3) {
            double best = Double.POSITIVE_INFINITY;
            for (int i = l; i <= r; i++) {
                for (int j = i + 1; j <= r; j++) {
                    best = Math.min(best, dist(pts[i], pts[j]));
                }
            }
            return best;
        }
        int mid = (l + r) >>> 1;
        double midX = pts[mid][0];
        double d = Math.min(solve(pts, l, mid), solve(pts, mid + 1, r));
        List<double[]> strip = new ArrayList<>();
        for (int i = l; i <= r; i++) {
            if (Math.abs(pts[i][0] - midX) < d) strip.add(pts[i]);
        }
        strip.sort(Comparator.comparingDouble(p -> p[1]));
        for (int i = 0; i < strip.size(); i++) {
            for (int j = i + 1; j < strip.size() && (strip.get(j)[1] - strip.get(i)[1]) < d; j++) {
                d = Math.min(d, dist(strip.get(i), strip.get(j)));
            }
        }
        return d;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Split plane at x = midX and check narrow d-strip',
        explanation: 'In a d × 2d rectangle where same-side points are ≥ d apart, packing lemma caps cross-checks at 7!',
        invariantCheck: 'Every closer pair straddles midX and lies inside |x - midX| < d.',
        variables: [{ name: 'strip width', value: '2d' }, { name: 'neighbors/pt', value: '≤ 7' }],
        geometrySpec: {
          mode: 'hull',
          caption: 'Only points near the divider compete',
          points: [
            { x: 1, y: 2, label: 'P1' },
            { x: 3, y: 4, label: 'P2', highlight: true },
            { x: 4, y: 3, label: 'P3', highlight: true },
            { x: 7, y: 6, label: 'P4' },
          ],
        },
      },
      {
        step: 2,
        title: 'Solve Left Half (dL) and Right Half (dR) → Set d = min(dL, dR)',
        explanation: 'Recursively compute closest distance on each side of midX. Any pair strictly closer than d MUST have one point on the left and one on the right within distance d of midX.',
        invariantCheck: 'Pairs with |x1 - x2| ≥ d cannot possibly beat current best d.',
        variables: [{ name: 'd', value: 'min(dL, dR)' }, { name: 'strip', value: '|x - midX| < d' }],
        geometrySpec: {
          mode: 'hull',
          caption: 'Best distance d from left/right halves defines the narrow vertical strip',
          points: [
            { x: 1, y: 2, label: 'P1' },
            { x: 3, y: 4, label: 'P2', highlight: true },
            { x: 4, y: 3, label: 'P3', highlight: true },
            { x: 7, y: 6, label: 'P4' },
          ],
        },
      },
      {
        step: 3,
        title: 'Scan Y-Sorted Strip Comparing At Most 7 Next Neighbors',
        explanation: 'Compare P2(3,4) and P3(4,3): dist = √2 ≈ 1.414! Stop the inner y-loop as soon as (strip[j].y - strip[i].y) ≥ d, keeping merge work strictly O(N) per level → O(N log N) total.',
        invariantCheck: 'Inner loop runs ≤ 7 times per point by geometric packing.',
        variables: [{ name: 'closest', value: '(P2, P3)' }, { name: 'dist', value: '√2 ≈ 1.414' }],
        geometrySpec: {
          mode: 'hull',
          caption: 'Cross-boundary winner found: P2(3,4) ↔ P3(4,3)',
          points: [
            { x: 3, y: 4, label: 'P2', highlight: true },
            { x: 4, y: 3, label: 'P3', highlight: true },
          ],
        },
      },
    ],
  },

  // 14. Boyer-Moore Majority Vote & Fisher-Yates Shuffle
  {
    id: 'boyer-moore-fisher-yates',
    name: 'Boyer-Moore Majority Vote & Fisher-Yates Shuffle',
    shortName: 'Boyer-Moore & FY',
    category: 'Randomized & Heuristic Algorithms',
    visualType: 'stream-partition',
    tagline: 'Two iconic O(N) time, O(1) space techniques: streaming majority cancellation and provably unbiased in-place shuffling.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    complexityLeap: 'O(N) HashMap vote count / biased naive sort shuffle → O(1) space exact / uniform permutation',
    coreIdea:
      'Boyer-Moore pairs off distinct elements to cancel them out: if a strict majority (> N/2) exists, it MUST survive the cancellation sweep! Fisher-Yates swaps index i with a uniform random j ∈ [0, i] from right to left so every one of the N! permutations occurs with exact probability 1/N!.',
    mentalModelSteps: [
      'Boyer-Moore: keep (candidate, count = 0). If count === 0 adopt x; else count += (x === candidate ? 1 : -1).',
      'Always add a second pass to verify candidate appears > N/2 times if majority is NOT guaranteed.',
      'Extend to > N/3 (LC 229) by keeping TWO candidates and decrementing both counts only on a third distinct value!',
      'Fisher-Yates: for i = n - 1 down to 1, pick j = floor(rand() * (i + 1)) and swap(a[i], a[j]).',
    ],
    loopInvariant: 'After Fisher-Yates step i, subarray a[i..n-1] holds a uniformly chosen suffix of length n - i.',
    whenToUse: [
      'Majority Element (LC 169) and Majority Element II (> N/3, LC 229) in O(1) RAM',
      'Unbiased deck shuffling, A/B sampling, and randomized Quicksort pivot selection',
      'Streaming consensus / heavy-hitter exact detection (Misra-Gries generalization)',
    ],
    whenItFails: 'Never shuffle with `arr.sort(() => Math.random() - 0.5)` — it is heavily biased! Always use Fisher-Yates. Boyer-Moore without a verification pass returns garbage when no >N/2 majority exists.',
    linkedTopics: ['Arrays & Prefix Sum'],
    linkedProblemSlugs: ['majority-element'],
    templates: {
      python: `import random
def boyer_moore_majority(nums):
    cand, count = None, 0
    for x in nums:
        if count == 0: cand = x
        count += 1 if x == cand else -1
    return cand if nums.count(cand) > len(nums) // 2 else None

def fisher_yates_shuffle(arr):
    for i in range(len(arr) - 1, 0, -1):
        j = random.randint(0, i)
        arr[i], arr[j] = arr[j], arr[i]
    return arr`,
      js: `function boyerMooreMajority(nums) {
  let cand = null, count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += x === cand ? 1 : -1;
  }
  let freq = 0;
  for (const x of nums) if (x === cand) freq++;
  return freq > nums.length / 2 ? cand : null;
}

function fisherYatesShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}`,
      java: `class BoyerMooreFisherYates {
    static int majorityElement(int[] nums) {
        int cand = 0, count = 0;
        for (int x : nums) {
            if (count == 0) cand = x;
            count += (x == cand) ? 1 : -1;
        }
        int freq = 0;
        for (int x : nums) if (x == cand) freq++;
        return freq > nums.length / 2 ? cand : -1;
    }

    static void shuffle(int[] nums, Random rng) {
        for (int i = nums.length - 1; i > 0; i--) {
            int j = rng.nextInt(i + 1);
            int tmp = nums[i];
            nums[i] = nums[j];
            nums[j] = tmp;
        }
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Pair-cancel distinct values in [2, 2, 1, 1, 1, 2, 2]',
        explanation: 'Every time a non-candidate appears, it cancels one vote of the candidate — a true >N/2 majority cannot be cancelled out!',
        invariantCheck: 'Cancelled pairs contain at most 1 copy of the true majority.',
        variables: [{ name: 'candidate', value: '2' }, { name: 'final freq', value: '4 / 7 (> 3.5)' }],
        array: [2, 2, 1, 1, 1, 2, 2],
        matchedIndices: [0, 1, 5, 6],
      },
      {
        step: 2,
        title: 'Pass 2 Verifies Survivor Frequency (Required If Not Guaranteed!)',
        explanation: 'On [1, 2, 3], candidate 3 survives pass 1 with count = 1 even though NO majority exists. Always recount cand in pass 2 and return OptionalInt.empty() (not -1 if -1 is valid input!) when freq ≤ n/2.',
        invariantCheck: 'freq(2) = 4 > 7/2 (3) confirms 2 is a genuine majority.',
        variables: [{ name: 'freq(2)', value: '4' }, { name: 'threshold', value: '> 3' }, { name: 'valid', value: 'TRUE' }],
        array: [2, 2, 1, 1, 1, 2, 2],
        matchedIndices: [0, 1, 5, 6],
      },
      {
        step: 3,
        title: 'Fisher-Yates Uniform Shuffle: Swap i With Random j ∈ [0..i]',
        explanation: 'Walking i from n-1 down to 1 and swapping a[i] with uniform random j ∈ [0, i] gives every one of the n! permutations exact equal probability 1/n! in O(n) time and O(1) space.',
        invariantCheck: 'Never pick j ∈ [0, n-1] across the whole loop — that biases probabilities (n^n not divisible by n!).',
        variables: [{ name: 'space', value: 'O(1) in-place' }, { name: 'bias', value: 'ZERO (exact 1/n!)' }],
        array: [2, 1, 2, 2, 1, 2, 1],
        windowRange: [0, 6],
      },
    ],
  },
];

export const FRONTIER_PART_B_PRACTICE: Record<string, AlgorithmPracticeSpec> = {
  'sparse-table-rmq': {
    algorithmId: 'sparse-table-rmq',
    functionName: 'sparseTableRMQ',
    title: 'Static O(1) Range Minimum Queries (Sparse Table)',
    prompt: 'Build a Sparse Table over arr and return the minimum element in each inclusive range [l, r] in queries in O(1) per query.',
    structuredSteps: [
      { step: '1. Log Table', detail: 'Precompute floor(log2(i)) in O(N).' },
      { step: '2. Power-of-2 Table', detail: 'Fill st[k][i] = min(st[k-1][i], st[k-1][i + 2^(k-1)]).' },
      { step: '3. Overlapping Query', detail: 'Return min(st[k][l], st[k][r - 2^k + 1]).' },
    ],
    starterCode: `function sparseTableRMQ(arr, queries) {
  // TODO: Build Sparse Table and answer each [l, r] in O(1)
  return [];
}`,
    solutionCode: `function sparseTableRMQ(arr, queries) {
  const n = arr.length, lg = new Int32Array(n + 1);
  for (let i = 2; i <= n; i++) lg[i] = lg[i >> 1] + 1;
  const K = lg[n] + 1;
  const st = Array.from({ length: K }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) st[0][i] = arr[i];
  for (let k = 1; k < K; k++) {
    const half = 1 << (k - 1), lim = n - (1 << k);
    for (let i = 0; i <= lim; i++) st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + half]);
  }
  return queries.map(([l, r]) => {
    const k = lg[r - l + 1];
    return Math.min(st[k][l], st[k][r - (1 << k) + 1]);
  });
}`,
    testCases: [
      { label: 'Mixed ranges', args: [[7, 2, 3, 0, 5, 10, 3, 12, 18], [[0, 4], [4, 7], [7, 8]]], expected: [0, 3, 12] },
      { label: 'Single element query', args: [[9, 4, 6], [[1, 1], [0, 2]]], expected: [4, 4] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 1647', title: 'Static Range Minimum Queries', difficulty: 'Easy', focus: 'Exact O(1) Sparse Table query benchmark' },
    ],
  },
  'euler-tour-flattening': {
    algorithmId: 'euler-tour-flattening',
    functionName: 'eulerTourSubtreeSums',
    title: 'Euler Tour Subtree Sums',
    prompt: 'Given a tree rooted at 0 with n nodes, undirected edges, and node values vals[], return an array where ans[u] is the sum of all node values in u’s subtree using Euler Tour flattening.',
    structuredSteps: [
      { step: '1. DFS Timestamps', detail: 'Record tin[u], flat[timer] = vals[u], and tout[u].' },
      { step: '2. Prefix Sums on flat[]', detail: 'Compute prefix sums over flattened tour.' },
      { step: '3. Answer Subtrees', detail: 'ans[u] = pref[tout[u] + 1] - pref[tin[u]].' },
    ],
    starterCode: `function eulerTourSubtreeSums(n, edges, vals) {
  // TODO: Euler Tour flatten + prefix sums
  return [];
}`,
    solutionCode: `function eulerTourSubtreeSums(n, edges, vals) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const tin = new Int32Array(n), tout = new Int32Array(n), flat = new Float64Array(n);
  let timer = 0;
  const dfs = (u, p) => {
    tin[u] = timer; flat[timer++] = vals[u];
    for (const v of adj[u]) if (v !== p) dfs(v, u);
    tout[u] = timer - 1;
  };
  dfs(0, -1);
  const pref = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + flat[i];
  return Array.from({ length: n }, (_, u) => pref[tout[u] + 1] - pref[tin[u]]);
}`,
    testCases: [
      { label: '5-node tree', args: [5, [[0, 1], [0, 2], [1, 3], [1, 4]], [10, 5, 2, 4, 7]], expected: [28, 16, 2, 4, 7] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 1137', title: 'Subtree Queries', difficulty: 'Medium', focus: 'Euler Tour + Fenwick Tree point updates' },
    ],
  },
  'treap-randomized-bst': {
    algorithmId: 'treap-randomized-bst',
    functionName: 'treapKthSmallest',
    title: 'Treap Order-Statistic K-th Smallest',
    prompt: 'Insert all elements of values into a Treap using split/merge and return the 1-indexed k-th smallest value.',
    structuredSteps: [
      { step: '1. Split & Merge', detail: 'Maintain BST key order and random priority max-heap order.' },
      { step: '2. Track Subtree Sizes', detail: 'Update sz = 1 + sz(l) + sz(r) in pull().' },
      { step: '3. Select K-th', detail: 'Walk left/right comparing k against sz(cur.l).' },
    ],
    starterCode: `function treapKthSmallest(values, k) {
  // TODO: Split/merge Treap with subtree sizes
  return -1;
}`,
    solutionCode: `function treapKthSmallest(values, k) {
  let seed = 1337;
  const rand = () => (seed = (seed * 16807) % 2147483647);
  const sz = (t) => (t ? t.sz : 0);
  const pull = (t) => { if (t) t.sz = 1 + sz(t.l) + sz(t.r); return t; };
  const split = (t, key) => {
    if (!t) return [null, null];
    if (t.key <= key) { const [a, b] = split(t.r, key); t.r = a; return [pull(t), b]; }
    const [a, b] = split(t.l, key); t.l = b; return [a, pull(t)];
  };
  const merge = (a, b) => {
    if (!a || !b) return a || b;
    if (a.pri > b.pri) { a.r = merge(a.r, b); return pull(a); }
    b.l = merge(a, b.l); return pull(b);
  };
  let root = null;
  for (const x of values) {
    const [l, r] = split(root, x);
    root = merge(merge(l, { key: x, pri: rand(), l: null, r: null, sz: 1 }), r);
  }
  let cur = root, rem = k;
  while (cur) {
    const ls = sz(cur.l);
    if (rem === ls + 1) return cur.key;
    if (rem <= ls) cur = cur.l; else { rem -= ls + 1; cur = cur.r; }
  }
  return -1;
}`,
    testCases: [
      { label: '3rd smallest unsorted', args: [[9, 2, 7, 4, 1], 3], expected: 4 },
      { label: '1st smallest', args: [[10, 5, 30], 1], expected: 5 },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 2072', title: 'Cut and Paste', difficulty: 'Hard', focus: 'Implicit Treap range split/merge' },
    ],
  },
  'miller-rabin-crt': {
    algorithmId: 'miller-rabin-crt',
    functionName: 'isPrimeMillerRabin',
    title: 'Deterministic 64-bit Miller-Rabin Primality Test',
    prompt: 'Return true if integer (or numeric string) n is prime using Miller-Rabin with BigInt modular exponentiation and fixed 64-bit bases.',
    structuredSteps: [
      { step: '1. Factor n - 1', detail: 'Write n - 1 = d * 2^s with d odd.' },
      { step: '2. BigInt ModPow', detail: 'Compute x = a^d mod n safely.' },
      { step: '3. Repeated Squaring', detail: 'Detect non-trivial square roots of 1 (catches Carmichael composites!).' },
    ],
    starterCode: `function isPrimeMillerRabin(n) {
  // TODO: BigInt Miller-Rabin witness test
  return false;
}`,
    solutionCode: `function isPrimeMillerRabin(n) {
  const num = BigInt(n);
  if (num < 2n) return false;
  const bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const p of bases) if (num % p === 0n) return num === p;
  let d = num - 1n, s = 0;
  while ((d & 1n) === 0n) { d >>= 1n; s++; }
  const modPow = (b, e, m) => {
    let res = 1n; b %= m;
    while (e > 0n) { if (e & 1n) res = (res * b) % m; b = (b * b) % m; e >>= 1n; }
    return res;
  };
  for (const a of bases) {
    let x = modPow(a, d, num);
    if (x === 1n || x === num - 1n) continue;
    let comp = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % num;
      if (x === num - 1n) { comp = false; break; }
    }
    if (comp) return false;
  }
  return true;
}`,
    testCases: [
      { label: 'Carmichael composite 561', args: [561], expected: false },
      { label: 'Large prime 1000000007', args: [1000000007], expected: true },
      { label: 'Huge 64-bit prime 10^15 + 37', args: ['1000000000000037'], expected: true },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 1712', title: 'Exponentiation II', difficulty: 'Medium', focus: 'Modular exponentiation foundation' },
    ],
  },
  'fft-ntt-convolution': {
    algorithmId: 'fft-ntt-convolution',
    functionName: 'multiplyPolynomialsFFT',
    title: 'Fast Polynomial Multiplication (Cooley-Tukey FFT)',
    prompt: 'Multiply two polynomials represented as coefficient arrays a and b (lowest degree first) in O(N log N) using iterative FFT.',
    structuredSteps: [
      { step: '1. Power-of-2 Padding', detail: 'Pad both arrays to next power of 2 ≥ a.length + b.length - 1.' },
      { step: '2. Bit-Reversal + Butterflies', detail: 'Transform both arrays into point-value form.' },
      { step: '3. Pointwise Multiply & Inverse FFT', detail: 'Invert, divide by n, and round to integer coefficients.' },
    ],
    starterCode: `function multiplyPolynomialsFFT(a, b) {
  // TODO: O(N log N) iterative Cooley-Tukey FFT
  return [];
}`,
    solutionCode: `function multiplyPolynomialsFFT(a, b) {
  const outLen = a.length + b.length - 1;
  let n = 1; while (n < outLen) n <<= 1;
  const reA = new Float64Array(n), imA = new Float64Array(n);
  const reB = new Float64Array(n), imB = new Float64Array(n);
  for (let i = 0; i < a.length; i++) reA[i] = a[i];
  for (let i = 0; i < b.length; i++) reB[i] = b[i];
  const fft = (re, im, inv) => {
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { const tr = re[i]; re[i] = re[j]; re[j] = tr; const ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (2 * Math.PI / len) * (inv ? -1 : 1);
      const wr0 = Math.cos(ang), wi0 = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let wr = 1, wi = 0;
        for (let k = 0; k < len / 2; k++) {
          const j1 = i + k, j2 = j1 + len / 2;
          const vr = re[j2] * wr - im[j2] * wi, vi = re[j2] * wi + im[j2] * wr;
          re[j2] = re[j1] - vr; im[j2] = im[j1] - vi; re[j1] += vr; im[j1] += vi;
          const nwr = wr * wr0 - wi * wi0; wi = wr * wi0 + wi * wr0; wr = nwr;
        }
      }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  };
  fft(reA, imA, false); fft(reB, imB, false);
  for (let i = 0; i < n; i++) {
    const nr = reA[i] * reB[i] - imA[i] * imB[i];
    imA[i] = reA[i] * imB[i] + imA[i] * reB[i]; reA[i] = nr;
  }
  fft(reA, imA, true);
  return Array.from({ length: outLen }, (_, i) => Math.round(reA[i]));
}`,
    testCases: [
      { label: '(1 + 2x) * (3 + 4x)', args: [[1, 2], [3, 4]], expected: [3, 10, 8] },
      { label: '(1 + x)^2', args: [[1, 1], [1, 1]], expected: [1, 2, 1] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 2111', title: 'Apples and Bananas', difficulty: 'Hard', focus: 'Frequency-array FFT sum convolution' },
    ],
  },
  'closest-pair-geometry': {
    algorithmId: 'closest-pair-geometry',
    functionName: 'closestPairDistSq',
    title: 'Closest Pair of 2D Points (Squared Distance)',
    prompt: 'Return the minimum squared Euclidean distance between any two distinct points [x, y] using O(N log N) divide-and-conquer.',
    structuredSteps: [
      { step: '1. Sort by X', detail: 'Divide sorted points at midX.' },
      { step: '2. Solve Halves', detail: 'Get best squared distance from left & right.' },
      { step: '3. Vertical Strip Check', detail: 'Filter |dx|^2 < best, sort by y, break when dy^2 >= best.' },
    ],
    starterCode: `function closestPairDistSq(points) {
  // TODO: Divide & conquer closest pair
  return 0;
}`,
    solutionCode: `function closestPairDistSq(points) {
  const pts = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const dSq = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  const rec = (l, r) => {
    if (r - l <= 3) {
      let best = Infinity;
      for (let i = l; i < r; i++) for (let j = i + 1; j < r; j++) best = Math.min(best, dSq(pts[i], pts[j]));
      return best;
    }
    const mid = (l + r) >> 1, midX = pts[mid][0];
    let best = Math.min(rec(l, mid), rec(mid, r));
    const strip = [];
    for (let i = l; i < r; i++) { const dx = pts[i][0] - midX; if (dx * dx < best) strip.push(pts[i]); }
    strip.sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < strip.length; i++)
      for (let j = i + 1; j < strip.length; j++) {
        const dy = strip[j][1] - strip[i][1]; if (dy * dy >= best) break;
        best = Math.min(best, dSq(strip[i], strip[j]));
      }
    return best;
  };
  return rec(0, pts.length);
}`,
    testCases: [
      { label: 'Classic 6-point plane', args: [[[2, 3], [12, 30], [40, 50], [5, 1], [12, 10], [3, 4]]], expected: 2 },
      { label: 'Cross-boundary closest pair', args: [[[0, 0], [3, 0], [1, 1], [1, 2]]], expected: 1 },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 2194', title: 'Minimum Euclidean Distance', difficulty: 'Hard', focus: 'Exact squared distance D&C / sweep line' },
    ],
  },
  'boyer-moore-fisher-yates': {
    algorithmId: 'boyer-moore-fisher-yates',
    functionName: 'boyerMooreMajority',
    title: 'Boyer-Moore Majority Vote (with Verification Pass)',
    prompt: 'Return the element appearing strictly more than nums.length / 2 times in O(N) time and O(1) space, or null if no such majority exists.',
    structuredSteps: [
      { step: '1. Cancellation Pass', detail: 'Track (cand, count); swap cand when count reaches 0.' },
      { step: '2. Verify Pass', detail: 'Count exact frequency of cand and return null unless freq > n / 2.' },
    ],
    starterCode: `function boyerMooreMajority(nums) {
  // TODO: O(N) time, O(1) space Boyer-Moore vote + verification pass
  return null;
}`,
    solutionCode: `function boyerMooreMajority(nums) {
  let cand = null, count = 0;
  for (const x of nums) {
    if (count === 0) cand = x;
    count += x === cand ? 1 : -1;
  }
  let freq = 0;
  for (const x of nums) if (x === cand) freq++;
  return freq > nums.length / 2 ? cand : null;
}`,
    testCases: [
      { label: 'Majority exists', args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
      { label: 'No majority returns null', args: [[1, 2, 3, 1, 2]], expected: null },
      { label: 'Single element', args: [[42]], expected: 42 },
    ],
    platformDrills: [
      { platform: 'LeetCode', number: 'LC 169', title: 'Majority Element', difficulty: 'Easy', focus: 'Exact O(1)-space vote cancellation' },
      { platform: 'LeetCode', number: 'LC 229', title: 'Majority Element II', difficulty: 'Medium', focus: '2-candidate > N/3 extension' },
    ],
  },
};
