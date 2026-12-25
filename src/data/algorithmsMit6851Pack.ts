import type { AlgorithmDefinition } from './algorithmsCatalog';
import type { AlgorithmPracticeSpec } from './algorithmsPracticeExtras';
import type { AlgorithmTutorGuide } from './algorithmTutorGuides';
import type { AlgorithmUpgradeAndArchitectSpec } from './algorithmUpgradeLadders';

export const MIT_6851_ALGORITHMS: AlgorithmDefinition[] = [
  // 109. Dynamic LCA (MIT 6.851 / Gabow)
  {
    id: 'dynamic-lca',
    name: 'Dynamic LCA (Growing-Tree Online Queries)',
    shortName: 'Dynamic LCA',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-structure',
    tagline: 'Insert new leaves online and answer Lowest Common Ancestor queries dynamically without rebuilding the tree.',
    timeComplexity: 'O(log N) addLeaf & LCA (Gabow: O(log N) amort. / O(1) query)',
    spaceComplexity: 'O(N log N) online lifting (Gabow: O(N))',
    complexityLeap: 'Full O(N) Euler/lifting rebuild per leaf insert → O(log N) online insert (and O(1) LCA with Gabow indirection)',
    coreIdea:
      'Static Binary Lifting or Euler Tour + Sparse Table breaks as soon as a new leaf is attached online. Online Binary Lifting maintains jump pointers up[v][k] = 2^k-th ancestor immediately when addLeaf(parent) runs. For asymptotic optimality (MIT 6.851 / Gabow 2016), decompose the tree into heavy paths, maintain an order-maintenance list of DFS pre/post ranks, and add micro/macro indirection to achieve O(1) worst-case LCA queries with O(log N) amortized leaf insertion.',
    mentalModelSteps: [
      'Root node 0 at depth 0 with all jump pointers up[0][k] = -1.',
      'On addLeaf(parent): assign new node id, set depth[v] = depth[parent] + 1 and up[v][0] = parent.',
      'Fill jump table row up[v][k] = up[up[v][k-1]][k-1] in O(log N) using only already-computed ancestors.',
      'On lca(u, v): equalize depths via binary jumps, then lift both nodes together from highest bit down until their parents match.',
    ],
    loopInvariant:
      'Every node added so far has a complete, immutable jump table because parent ancestors never change when attaching leaves.',
    whenToUse: [
      'Version control DAG/tree branches growing online with frequent merge-base (LCA) queries',
      'Live org-chart, file-system, or UI component trees receiving dynamic node additions',
      'Competitive programming & interview follow-ups: "Now support addLeaf(p) online"',
    ],
    whenItFails:
      'Cannot handle arbitrary edge cuts or rerooting (switch to Link-Cut Tree or Dynamic Euler Tour Tree). If the tree is completely static, Euler Tour + Sparse Table gives simpler O(1) queries.',
    linkedTopics: ['Trees DFS/BFS', 'Dynamic Programming'],
    linkedProblemSlugs: ['lowest-common-ancestor'],
    templates: {
      python: `class DynamicLCA:
    def __init__(self, max_log: int = 18):
        self.L = max_log
        self.depth = [0]
        self.up = [[-1] * self.L]

    def add_leaf(self, parent: int) -> int:
        v = len(self.depth)
        self.depth.append(self.depth[parent] + 1)
        row = [-1] * self.L
        row[0] = parent
        for k in range(1, self.L):
            mid = row[k - 1]
            if mid == -1:
                break
            row[k] = self.up[mid][k - 1]
        self.up.append(row)
        return v

    def lca(self, u: int, v: int) -> int:
        if self.depth[u] < self.depth[v]:
            u, v = v, u
        diff = self.depth[u] - self.depth[v]
        for k in range(self.L):
            if (diff >> k) & 1:
                u = self.up[u][k]
        if u == v:
            return u
        for k in range(self.L - 1, -1, -1):
            if self.up[u][k] != self.up[v][k]:
                u = self.up[u][k]
                v = self.up[v][k]
        return self.up[u][0]`,
      js: `class DynamicLCA {
  constructor(maxLog = 18) {
    this.L = maxLog;
    this.depth = [0];
    this.up = [new Int32Array(maxLog).fill(-1)];
  }
  addLeaf(parent) {
    const v = this.depth.length;
    this.depth.push(this.depth[parent] + 1);
    const row = new Int32Array(this.L).fill(-1);
    row[0] = parent;
    for (let k = 1; k < this.L; k++) {
      const mid = row[k - 1];
      if (mid === -1) break;
      row[k] = this.up[mid][k - 1];
    }
    this.up.push(row);
    return v;
  }
  lca(u, v) {
    if (this.depth[u] < this.depth[v]) [u, v] = [v, u];
    let diff = this.depth[u] - this.depth[v];
    for (let k = 0; k < this.L && diff > 0; k++) {
      if (diff & (1 << k)) u = this.up[u][k];
    }
    if (u === v) return u;
    for (let k = this.L - 1; k >= 0; k--) {
      if (this.up[u][k] !== this.up[v][k]) {
        u = this.up[u][k];
        v = this.up[v][k];
      }
    }
    return this.up[u][0];
  }
}`,
      java: `class DynamicLCA {
    private final int L;
    private final List<Integer> depth = new ArrayList<>();
    private final List<int[]> up = new ArrayList<>();

    DynamicLCA(int maxLog) {
        this.L = maxLog;
        int[] root = new int[L];
        Arrays.fill(root, -1);
        depth.add(0);
        up.add(root);
    }

    int addLeaf(int parent) {
        int v = depth.size();
        depth.add(depth.get(parent) + 1);
        int[] row = new int[L];
        Arrays.fill(row, -1);
        row[0] = parent;
        for (int k = 1; k < L; k++) {
            int mid = row[k - 1];
            if (mid == -1) break;
            row[k] = up.get(mid)[k - 1];
        }
        up.add(row);
        return v;
    }

    int lca(int u, int v) {
        if (depth.get(u) < depth.get(v)) { int t = u; u = v; v = t; }
        int diff = depth.get(u) - depth.get(v);
        for (int k = 0; k < L && diff > 0; k++) {
            if ((diff & (1 << k)) != 0) u = up.get(u)[k];
        }
        if (u == v) return u;
        for (int k = L - 1; k >= 0; k--) {
            if (up.get(u)[k] != up.get(v)[k]) {
                u = up.get(u)[k];
                v = up.get(v)[k];
            }
        }
        return up.get(u)[0];
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Grow Tree Online: addLeaf(0)→1, addLeaf(0)→2, addLeaf(1)→3, addLeaf(1)→4',
        explanation: 'Each new leaf copies only its parent jump chain up[v][k] = up[up[v][k-1]][k-1] — existing nodes never move!',
        invariantCheck: 'All jump pointers remain valid immediately after insertion.',
        variables: [{ name: 'nodes', value: '0..4' }, { name: 'up[3]', value: '[1, 0, -1]' }],
        graphSpec: {
          caption: 'Dynamic Growing Tree (0=root, d=depth)',
          nodes: [
            { id: '0', x: 220, y: 34 },
            { id: '1', x: 130, y: 100 },
            { id: '2', x: 310, y: 100 },
            { id: '3', x: 80, y: 170 },
            { id: '4', x: 180, y: 170 },
          ],
          edges: [
            { u: '0', v: '1', label: 'd=1' }, { u: '0', v: '2', label: 'd=1' },
            { u: '1', v: '3', label: 'd=2' }, { u: '1', v: '4', label: 'd=2' },
          ],
        },
        activeNodes: ['3', '4'],
      },
      {
        step: 2,
        title: 'Attach Leaf 5 Under 3 and Query lca(5, 4)',
        explanation: 'depth[5]=3, depth[4]=2 → lift 5 by 1 step to node 3, then lift (3,4) together → parent matches at node 1!',
        invariantCheck: 'Equalizing depths guarantees both pointers meet right below the LCA.',
        variables: [{ name: 'query', value: 'lca(5, 4)' }, { name: 'result', value: '1' }],
        activeNodes: ['1', '4', '5'],
      },
      {
        step: 3,
        title: 'Upgrade Path: MIT 6.851 / Gabow Multilevel Indirection',
        explanation: 'Replacing binary jumps with heavy-path order-maintenance + micro-trees drops query time from O(log N) to O(1) worst-case while keeping O(log N) amortized leaf insertion.',
        invariantCheck: 'Indirection groups absorb local updates without rebuilding the top macro-tree.',
        variables: [{ name: 'online lift', value: 'O(log N) / O(log N)' }, { name: 'Gabow', value: 'O(log N) amort. / O(1)' }],
      },
    ],
  },

  // 110. Cache-Oblivious van Emde Boas Layout & Matrix Walk (MIT 6.851)
  {
    id: 'cache-oblivious-veb-layout',
    name: 'Cache-Oblivious vEB Layout & Matrix Walk',
    shortName: 'Cache-Oblivious',
    category: 'Range Queries & Advanced Trees',
    visualType: 'array-cells-bit',
    tagline: 'Achieve optimal O(log_B N) cache misses across EVERY cache level (L1/L2/L3/disk) without ever knowing block size B.',
    timeComplexity: 'O(log N) time · O(log_B N) memory transfers',
    spaceComplexity: 'O(N)',
    complexityLeap: 'BFS/Inorder BST: O(log N) cache misses → van Emde Boas layout: O(log_B N) misses for any unknown B',
    coreIdea:
      'Split a complete binary tree of height h at h/2 into one top subtree T_top (height ceil(h/2)) and √N bottom subtrees T_1..T_k (height floor(h/2)). Lay out T_top contiguously in memory followed recursively by each bottom subtree. At the recursion level where subtree size <= B, every root-to-leaf path touches at most O(log_B N) blocks — simultaneously optimal for L1, L2, L3, and disk pages! The same recursive divide-and-conquer makes matrix transpose cache-oblivious.',
    mentalModelSteps: [
      'Take a complete sorted BST of height h (indices 0..N-1).',
      'Split vertically at topH = ceil(h / 2) into the upper subtree T_top and the √N lower subtrees.',
      'Recursively emit T_top first, then emit each lower subtree contiguously in left-to-right order.',
      'Record child pointers (leftIdx, rightIdx) inside the flat vEB array so binary search stays cache-local at every scale.',
    ],
    loopInvariant:
      'Every recursive subtree of height k occupies one contiguous slice of the flat vEB array, bounding memory transfers to O(log_B N) for any block size B.',
    whenToUse: [
      'Read-heavy in-memory indexes spanning multiple cache tiers (L1, L2, L3, TLB, SSD)',
      'High-performance matrix transpose/multiplication where cache line sizes differ across hardware',
      'Search trees when tuning B-tree fanout B per deployment machine is impractical',
    ],
    whenItFails:
      'Dynamic frequent updates require adding a Packed Memory Array (Cache-Oblivious B-Tree), which is more complex than standard B+ trees when B is already known.',
    linkedTopics: ['Modified Binary Search', 'Heaps & Intervals'],
    linkedProblemSlugs: ['binary-search-classic', 'search-a-2d-matrix'],
    templates: {
      python: `def build_veb_layout(sorted_vals: list[int]):
    """Build a static BST laid out in recursive van Emde Boas order.
    Returns (keys, left_idx, right_idx, root_idx)."""
    n = len(sorted_vals)
    if n == 0:
        return [], [], [], -1
    # Step 1: Build balanced BST node records in temporary inorder
    t_key, t_l, t_r = [], [], []
    def build_bst(lo, hi):
        if lo > hi:
            return -1
        mid = lo + (hi - lo) // 2
        idx = len(t_key)
        t_key.append(sorted_vals[mid]); t_l.append(-1); t_r.append(-1)
        t_l[idx] = build_bst(lo, mid - 1)
        t_r[idx] = build_bst(mid + 1, hi)
        return idx
    root = build_bst(0, n - 1)

    def height(u):
        return 0 if u == -1 else 1 + max(height(t_l[u]), height(t_r[u]))

    # Step 2: Emit nodes in recursive vEB layout order
    order = []
    def emit_veb(u, h):
        if u == -1 or h <= 0:
            return
        if h == 1:
            order.append(u)
            return
        top_h = (h + 1) // 2
        bot_h = h - top_h
        bottom_roots = []
        def collect_top(x, d):
            if x == -1:
                return
            if d == top_h:
                bottom_roots.append(x)
                return
            collect_top(t_l[x], d + 1)
            collect_top(t_r[x], d + 1)
        collect_top(u, 0)
        emit_veb(u, top_h)
        for br in bottom_roots:
            emit_veb(br, bot_h)
    emit_veb(root, height(root))

    pos = {old: new for new, old in enumerate(order)}
    keys = [t_key[o] for o in order]
    left = [pos[t_l[o]] if t_l[o] != -1 else -1 for o in order]
    right = [pos[t_r[o]] if t_r[o] != -1 else -1 for o in order]
    return keys, left, right, pos[root]

def veb_search(keys, left, right, root, target):
    cur = root
    while cur != -1:
        if keys[cur] == target:
            return cur
        cur = left[cur] if target < keys[cur] else right[cur]
    return -1`,
      js: `function buildVebLayout(sortedVals) {
  const n = sortedVals.length;
  if (n === 0) return { keys: [], left: [], right: [], root: -1 };
  const tKey = [], tL = [], tR = [];
  const buildBst = (lo, hi) => {
    if (lo > hi) return -1;
    const mid = lo + ((hi - lo) >> 1);
    const id = tKey.length;
    tKey.push(sortedVals[mid]); tL.push(-1); tR.push(-1);
    tL[id] = buildBst(lo, mid - 1);
    tR[id] = buildBst(mid + 1, hi);
    return id;
  };
  const root = buildBst(0, n - 1);
  const height = (u) => (u === -1 ? 0 : 1 + Math.max(height(tL[u]), height(tR[u])));
  const order = [];
  const emitVeb = (u, h) => {
    if (u === -1 || h <= 0) return;
    if (h === 1) { order.push(u); return; }
    const topH = (h + 1) >> 1, botH = h - topH;
    const bottomRoots = [];
    const collect = (x, d) => {
      if (x === -1) return;
      if (d === topH) { bottomRoots.push(x); return; }
      collect(tL[x], d + 1);
      collect(tR[x], d + 1);
    };
    collect(u, 0);
    emitVeb(u, topH);
    for (const br of bottomRoots) emitVeb(br, botH);
  };
  emitVeb(root, height(root));
  const pos = new Int32Array(n);
  for (let i = 0; i < order.length; i++) pos[order[i]] = i;
  return {
    keys: order.map((o) => tKey[o]),
    left: order.map((o) => (tL[o] === -1 ? -1 : pos[tL[o]])),
    right: order.map((o) => (tR[o] === -1 ? -1 : pos[tR[o]])),
    root: pos[root],
  };
}

function vebSearch(layout, target) {
  let cur = layout.root;
  while (cur !== -1) {
    if (layout.keys[cur] === target) return true;
    cur = target < layout.keys[cur] ? layout.left[cur] : layout.right[cur];
  }
  return false;
}`,
      java: `class VebLayout {
    final int[] keys, left, right;
    final int root;

    VebLayout(int[] sortedVals) {
        int n = sortedVals.length;
        int[] tk = new int[n], tl = new int[n], tr = new int[n];
        int[] ptr = {0};
        int r = buildBst(sortedVals, 0, n - 1, tk, tl, tr, ptr);
        List<Integer> order = new ArrayList<>(n);
        if (r != -1) emitVeb(r, height(r, tl, tr), tl, tr, order);
        int[] pos = new int[n];
        for (int i = 0; i < order.size(); i++) pos[order.get(i)] = i;
        keys = new int[n]; left = new int[n]; right = new int[n];
        for (int i = 0; i < n; i++) {
            int o = order.get(i);
            keys[i] = tk[o];
            left[i] = tl[o] == -1 ? -1 : pos[tl[o]];
            right[i] = tr[o] == -1 ? -1 : pos[tr[o]];
        }
        root = r == -1 ? -1 : pos[r];
    }

    private int buildBst(int[] a, int lo, int hi, int[] tk, int[] tl, int[] tr, int[] ptr) {
        if (lo > hi) return -1;
        int mid = lo + (hi - lo) / 2, id = ptr[0]++;
        tk[id] = a[mid];
        tl[id] = buildBst(a, lo, mid - 1, tk, tl, tr, ptr);
        tr[id] = buildBst(a, mid + 1, hi, tk, tl, tr, ptr);
        return id;
    }

    private int height(int u, int[] tl, int[] tr) {
        return u == -1 ? 0 : 1 + Math.max(height(tl[u], tl, tr), height(tr[u], tl, tr));
    }

    private void emitVeb(int u, int h, int[] tl, int[] tr, List<Integer> order) {
        if (u == -1 || h <= 0) return;
        if (h == 1) { order.add(u); return; }
        int topH = (h + 1) / 2, botH = h - topH;
        List<Integer> bottom = new ArrayList<>();
        collect(u, 0, topH, tl, tr, bottom);
        emitVeb(u, topH, tl, tr, order);
        for (int br : bottom) emitVeb(br, botH, tl, tr, order);
    }

    private void collect(int x, int d, int topH, int[] tl, int[] tr, List<Integer> out) {
        if (x == -1) return;
        if (d == topH) { out.add(x); return; }
        collect(tl[x], d + 1, topH, tl, tr, out);
        collect(tr[x], d + 1, topH, tl, tr, out);
    }

    boolean contains(int target) {
        int cur = root;
        while (cur != -1) {
            if (keys[cur] == target) return true;
            cur = target < keys[cur] ? left[cur] : right[cur];
        }
        return false;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Split BST of Height 4 at Half Height → Top (h=2) + 4 Bottom Subtrees',
        explanation: 'Instead of level-order (BFS) or inorder, group the top triangle contiguously so the first cache line captures multiple search steps at once.',
        invariantCheck: 'Top triangle occupies indices [0..2]; bottom subtrees follow contiguously.',
        variables: [{ name: 'h', value: '4 → top=2, bot=2' }, { name: 'unknown B', value: 'optimal for ALL B' }],
        array: [8, 4, 12, 2, 1, 3, 6, 5, 7, 10, 9, 11, 14, 13, 15],
        windowRange: [0, 2],
      },
      {
        step: 2,
        title: 'Recurse Into Every Subtree Until Height = 1',
        explanation: 'Every level-of-detail atom of size <= B fits inside at most 2 cache lines — guaranteeing O(log_B N) misses for L1, L2, L3, and SSD simultaneously!',
        invariantCheck: 'Zero dependence on block-size constant B.',
        variables: [{ name: 'search(13)', value: 'root→12→14→13' }, { name: 'transfers', value: 'O(log_B N)' }],
        array: [8, 4, 12, 2, 1, 3, 6, 5, 7, 10, 9, 11, 14, 13, 15],
        matchedIndices: [0, 2, 12, 13],
      },
      {
        step: 3,
        title: 'Cache-Oblivious Matrix Walk: Divide Larger Dimension in Half',
        explanation: 'The same recursion transposes/walks an N×M matrix in O(NM / B) optimal cache transfers without tuning tile sizes per CPU.',
        invariantCheck: 'Base tiles automatically fit inside whichever cache level is active.',
        variables: [{ name: 'naive transpose', value: 'O(NM) misses' }, { name: 'recursive walk', value: 'O(NM / B) misses' }],
        array: [0, 1, 2, 3, 4, 5, 6, 7],
      },
    ],
  },

  // 111. Dynamic Euler Tour Tree (Batch-Parallel Skip-List ETT — arXiv:1810.10738)
  {
    id: 'dynamic-euler-tour-tree',
    name: 'Dynamic Euler Tour Tree (Join/Split Skip List)',
    shortName: 'Dynamic ETT',
    category: 'Range Queries & Advanced Trees',
    visualType: 'weighted-network',
    tagline: 'Support online forest Link, Cut, and Connectivity in O(log N) using cyclic join/split skip lists (Tseng-Dhulipala-Blelloch).',
    timeComplexity: 'O(log N) link/cut/connected · O(k log(1+N/k)) batch',
    spaceComplexity: 'O(N + E)',
    complexityLeap: 'Static Euler Tour (immutable trees) → Dynamic ETT supporting arbitrary edge insertions and deletions',
    coreIdea:
      'Represent every tree in a dynamic forest as its Euler Tour sequence stored in a join/split skip list (rather than hard-to-parallelize balanced BSTs, per arXiv:1810.10738). Each vertex u has a self-node; each undirected edge (u, v) creates two directed edge nodes (u→v) and (v→u). Linking (u, v) reroutes both tours around u and v and joins them; cutting (u, v) splits out the exact segment between (u→v) and (v→u) and splices the remaining ends. Two vertices are connected iff their tour nodes share the same sequence representative!',
    mentalModelSteps: [
      'Initialize n singleton tours (one vertex node per vertex u).',
      'To link(u, v): split tour(u) after u and tour(v) after v, reroot both so u and v sit at boundaries, then join [u-tour, (u→v), v-tour, (v→u)].',
      'To cut(u, v): find directed edge nodes e1=(u→v) and e2=(v→u), split out the inner tour between them, and join the outer halves back together.',
      'To query connected(u, v): compare the leftmost head/representative of u’s skip list and v’s skip list — equal iff in the same tree!',
    ],
    loopInvariant:
      'Every tree T in the forest corresponds bijectively to exactly one cyclic tour sequence; link and cut preserve valid Euler tour order.',
    whenToUse: [
      'Dynamic forest connectivity with both edge insertions (link) AND deletions (cut)',
      'Batch-parallel graph updates (arXiv:1810.10738 achieves 67–96× speedup on 72 cores with skip lists!)',
      'Subtree aggregate queries on forests that split and merge dynamically',
    ],
    whenItFails:
      'Euler Tour Trees cannot directly answer path-sum or path-max queries between arbitrary u and v (use Link-Cut Trees or Top Trees for path aggregates).',
    linkedTopics: ['Union-Find & Shortest Path', 'Trees DFS/BFS'],
    linkedProblemSlugs: ['graph-valid-tree', 'number-of-connected-components'],
    templates: {
      python: `import random

class _SLNode:
    __slots__ = ('id', 'prev', 'next', 'up', 'down')
    def __init__(self, nid):
        self.id = nid
        self.prev = self.next = self.up = self.down = None

class DynamicEulerTourTree:
    """Sequential Join/Split Skip-List Euler Tour Tree (arXiv:1810.10738 model)."""
    def __init__(self, n: int):
        self.verts = [self._make_tower(i) for i in range(n)]
        self.edges = {}

    def _make_tower(self, nid):
        base = _SLNode(nid)
        cur = base
        while random.random() < 0.5:
            up = _SLNode(nid)
            cur.up = up
            up.down = cur
            cur = up
        return base

    def _search_left(self, node):
        cur = node
        while cur is not None:
            if cur.up is not None:
                return cur.up
            cur = cur.prev
        return None

    def _search_right(self, node):
        cur = node
        while cur is not None:
            if cur.up is not None:
                return cur.up
            cur = cur.next
        return None

    def _join(self, a, b):
        if a is None or b is None:
            return
        while a is not None and b is not None:
            a.next = b
            b.prev = a
            a = self._search_left(a)
            b = self._search_right(b)

    def _split_after(self, node):
        cur = node
        while cur is not None:
            nxt = cur.next
            if nxt is not None:
                cur.next = None
                nxt.prev = None
            cur = self._search_left(cur)

    def _find_rep(self, node):
        cur = node
        while cur.up is not None:
            cur = cur.up
        while True:
            while cur.prev is not None:
                cur = cur.prev
            if cur.down is None:
                return cur
            cur = cur.down

    def _seq_range(self, node):
        left = right = node
        while left.prev is not None: left = left.prev
        while right.next is not None: right = right.next
        return left, right

    def connected(self, u: int, v: int) -> bool:
        return self._find_rep(self.verts[u]) is self._find_rep(self.verts[v])

    def _reroot_after(self, x):
        head, tail = self._seq_range(x)
        if x is tail:
            return head, tail
        nxt = x.next
        self._split_after(x)
        self._join(tail, head)
        return nxt, x

    def link(self, u: int, v: int) -> bool:
        if u == v or self.connected(u, v):
            return False
        a_head, a_tail = self._reroot_after(self.verts[u])
        b_head, b_tail = self._reroot_after(self.verts[v])
        e_uv = self._make_tower((u, v))
        e_vu = self._make_tower((v, u))
        self.edges[(u, v)] = e_uv
        self.edges[(v, u)] = e_vu
        self._join(a_tail, e_uv)
        self._join(e_uv, b_head)
        self._join(b_tail, e_vu)
        return True

    def _index_in_tour(self, target):
        cur, _ = self._seq_range(target)
        idx = 0
        while cur is not None:
            if cur is target:
                return idx
            cur = cur.next
            idx += 1
        return -1

    def cut(self, u: int, v: int) -> bool:
        if (u, v) not in self.edges:
            return False
        e1 = self.edges.pop((u, v))
        e2 = self.edges.pop((v, u))
        if self._index_in_tour(e1) > self._index_in_tour(e2):
            e1, e2 = e2, e1
        e1_prev, e1_next = e1.prev, e1.next
        e2_prev, e2_next = e2.prev, e2.next
        if e1_prev is not None: self._split_after(e1_prev)
        self._split_after(e1)
        if e2_prev is not None and e2_prev is not e1: self._split_after(e2_prev)
        self._split_after(e2)
        if e1_prev is not None and e2_next is not None:
            self._join(e1_prev, e2_next)
        return True`,
      js: `class DynamicEulerTourTree {
  constructor(n) {
    this.seed = 1337;
    this.verts = Array.from({ length: n }, (_, i) => this._tower(i));
    this.edges = new Map();
  }
  _rand() {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return (this.seed & 1) === 1;
  }
  _node(id) { return { id, prev: null, next: null, up: null, down: null }; }
  _tower(id) {
    const base = this._node(id);
    let cur = base;
    while (this._rand()) {
      const up = this._node(id);
      cur.up = up; up.down = cur; cur = up;
    }
    return base;
  }
  _searchLeft(x) { while (x) { if (x.up) return x.up; x = x.prev; } return null; }
  _searchRight(x) { while (x) { if (x.up) return x.up; x = x.next; } return null; }
  _join(a, b) {
    while (a && b) {
      a.next = b; b.prev = a;
      a = this._searchLeft(a);
      b = this._searchRight(b);
    }
  }
  _splitAfter(x) {
    let cur = x;
    while (cur) {
      const nxt = cur.next;
      if (nxt) { cur.next = null; nxt.prev = null; }
      cur = this._searchLeft(cur);
    }
  }
  _range(x) {
    let l = x, r = x;
    while (l.prev) l = l.prev;
    while (r.next) r = r.next;
    return [l, r];
  }
  _rep(x) {
    let cur = x;
    while (cur.up) cur = cur.up;
    while (true) {
      while (cur.prev) cur = cur.prev;
      if (!cur.down) return cur;
      cur = cur.down;
    }
  }
  connected(u, v) { return this._rep(this.verts[u]) === this._rep(this.verts[v]); }
  _rerootAfter(x) {
    const [head, tail] = this._range(x);
    if (x === tail) return [head, tail];
    const nxt = x.next;
    this._splitAfter(x);
    this._join(tail, head);
    return [nxt, x];
  }
  link(u, v) {
    if (u === v || this.connected(u, v)) return false;
    const [, aTail] = this._rerootAfter(this.verts[u]);
    const [bHead, bTail] = this._rerootAfter(this.verts[v]);
    const e1 = this._tower(u + '>' + v), e2 = this._tower(v + '>' + u);
    this.edges.set(u + ',' + v, e1);
    this.edges.set(v + ',' + u, e2);
    this._join(aTail, e1);
    this._join(e1, bHead);
    this._join(bTail, e2);
    return true;
  }
  _pos(node) {
    let [cur] = this._range(node), i = 0;
    while (cur) { if (cur === node) return i; cur = cur.next; i++; }
    return -1;
  }
  cut(u, v) {
    const k1 = u + ',' + v, k2 = v + ',' + u;
    if (!this.edges.has(k1)) return false;
    let e1 = this.edges.get(k1), e2 = this.edges.get(k2);
    this.edges.delete(k1); this.edges.delete(k2);
    if (this._pos(e1) > this._pos(e2)) [e1, e2] = [e2, e1];
    const p1 = e1.prev, p2 = e2.prev, n2 = e2.next;
    if (p1) this._splitAfter(p1);
    this._splitAfter(e1);
    if (p2 && p2 !== e1) this._splitAfter(p2);
    this._splitAfter(e2);
    if (p1 && n2) this._join(p1, n2);
    return true;
  }
}`,
      java: `class DynamicEulerTourTree {
    static class SLNode {
        SLNode prev, next, up, down;
    }
    private final SLNode[] verts;
    private final Map<String, SLNode> edges = new HashMap<>();
    private long seed = 1337;

    DynamicEulerTourTree(int n) {
        verts = new SLNode[n];
        for (int i = 0; i < n; i++) verts[i] = tower();
    }
    private boolean flip() {
        seed = (seed * 1103515245L + 12345L) & 0x7FFFFFFFL;
        return (seed & 1L) == 1L;
    }
    private SLNode tower() {
        SLNode base = new SLNode(), cur = base;
        while (flip()) { SLNode up = new SLNode(); cur.up = up; up.down = cur; cur = up; }
        return base;
    }
    private SLNode searchLeft(SLNode x) { while (x != null) { if (x.up != null) return x.up; x = x.prev; } return null; }
    private SLNode searchRight(SLNode x) { while (x != null) { if (x.up != null) return x.up; x = x.next; } return null; }
    private void join(SLNode a, SLNode b) {
        while (a != null && b != null) {
            a.next = b; b.prev = a;
            a = searchLeft(a); b = searchRight(b);
        }
    }
    private void splitAfter(SLNode x) {
        SLNode cur = x;
        while (cur != null) {
            SLNode nxt = cur.next;
            if (nxt != null) { cur.next = null; nxt.prev = null; }
            cur = searchLeft(cur);
        }
    }
    private SLNode[] range(SLNode x) {
        SLNode l = x, r = x;
        while (l.prev != null) l = l.prev;
        while (r.next != null) r = r.next;
        return new SLNode[]{l, r};
    }
    private SLNode rep(SLNode x) {
        SLNode cur = x;
        while (cur.up != null) cur = cur.up;
        while (true) {
            while (cur.prev != null) cur = cur.prev;
            if (cur.down == null) return cur;
            cur = cur.down;
        }
    }
    boolean connected(int u, int v) { return rep(verts[u]) == rep(verts[v]); }
    private SLNode[] rerootAfter(SLNode x) {
        SLNode[] lr = range(x);
        if (x == lr[1]) return lr;
        SLNode nxt = x.next;
        splitAfter(x);
        join(lr[1], lr[0]);
        return new SLNode[]{nxt, x};
    }
    boolean link(int u, int v) {
        if (u == v || connected(u, v)) return false;
        SLNode[] a = rerootAfter(verts[u]), b = rerootAfter(verts[v]);
        SLNode e1 = tower(), e2 = tower();
        edges.put(u + "," + v, e1); edges.put(v + "," + u, e2);
        join(a[1], e1); join(e1, b[0]); join(b[1], e2);
        return true;
    }
    private int pos(SLNode target) {
        SLNode cur = range(target)[0]; int i = 0;
        while (cur != null) { if (cur == target) return i; cur = cur.next; i++; }
        return -1;
    }
    boolean cut(int u, int v) {
        String k1 = u + "," + v, k2 = v + "," + u;
        if (!edges.containsKey(k1)) return false;
        SLNode e1 = edges.remove(k1), e2 = edges.remove(k2);
        if (pos(e1) > pos(e2)) { SLNode t = e1; e1 = e2; e2 = t; }
        SLNode p1 = e1.prev, p2 = e2.prev, n2 = e2.next;
        if (p1 != null) splitAfter(p1);
        splitAfter(e1);
        if (p2 != null && p2 != e1) splitAfter(p2);
        splitAfter(e2);
        if (p1 != null && n2 != null) join(p1, n2);
        return true;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Represent Each Tree as a Skip-List Euler Tour Sequence',
        explanation: 'Linking u=0 and v=1 inserts two directed edge nodes (0→1) and (1→0) joining their tours into one contiguous sequence.',
        invariantCheck: 'connected(u, v) reduces to comparing sequence representatives.',
        variables: [{ name: 'tour', value: '[0, (0→1), 1, (1→0)]' }, { name: 'connected(0,1)', value: 'true' }],
        activeNodes: ['0', '1'],
        activeEdges: ['0->1'],
        graphSpec: {
          caption: 'Dynamic Forest (arXiv:1810.10738)',
          nodes: [
            { id: '0', x: 90, y: 110 }, { id: '1', x: 220, y: 110 }, { id: '2', x: 350, y: 110 },
          ],
          edges: [{ u: '0', v: '1', label: 'link' }, { u: '1', v: '2', label: 'link' }],
        },
      },
      {
        step: 2,
        title: 'Cut(1, 2): Split Out Inner Tour Between (1→2) and (2→1)',
        explanation: 'Splitting immediately before/after both directed edge nodes cleanly separates vertex 2 into its own independent tour sequence.',
        invariantCheck: 'Outer pieces splice back via join(e1.prev, e2.next).',
        variables: [{ name: 'tour A', value: '[0, (0→1), 1, (1→0)]' }, { name: 'tour B', value: '[2]' }],
        activeNodes: ['2'],
      },
      {
        step: 3,
        title: 'Batch-Parallel Join/Split with Skip Lists (O(log N) Depth)',
        explanation: 'Because skip-list levels link independently via CAS in parallel, batches of k links/cuts achieve O(k log(1 + N/k)) expected work and O(log N) depth w.h.p.!',
        invariantCheck: 'Phase-concurrent splits then joins never conflict on shared pointers.',
        variables: [{ name: 'batch work', value: 'O(k log(1+N/k))' }, { name: 'depth', value: 'O(log N) w.h.p.' }],
      },
    ],
  },

  // 112. X-Fast & Y-Fast Trie (MIT 6.851 predecessor-java, Willard 1982)
  {
    id: 'xy-fast-trie',
    name: 'X-Fast & Y-Fast Trie (w-Bit Predecessor)',
    shortName: 'X/Y-Fast Trie',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-structure',
    tagline: 'Answer predecessor/successor over w-bit integers in O(log w) time by binary-searching prefix hash tables.',
    timeComplexity: 'X-Fast: O(log w) query, O(w) update · Y-Fast: O(log w) all ops',
    spaceComplexity: 'X-Fast: O(N w) · Y-Fast: O(N)',
    complexityLeap: 'Balanced BST O(log N) predecessor → O(log w) = O(log log U) using binary search on prefix hash tables',
    coreIdea:
      'Store every w-bit integer as a root-to-leaf path in a binary trie of height w, placing a hash table at each level d = 0..w mapping d-bit prefixes to trie nodes. Link all present leaves in a sorted doubly-linked list, and give every internal node missing a child a jump pointer to its smallest/largest leaf in the existing subtree. To find predecessor(x), binary search d in [0..w] for the longest matching prefix in O(log w) hash lookups, then hop one jump pointer in O(1)! Y-Fast Trie wraps an X-Fast Trie over N/w representative keys backed by balanced BST buckets to shrink space to O(N) and update time to O(log w).',
    mentalModelSteps: [
      'Maintain w+1 hash maps level[0..w] mapping key >> (w - d) to its trie node.',
      'Link all leaf nodes in sorted order via prev/next pointers.',
      'On predecessor(x): binary search deepest level d where prefix(x, d) exists in level[d].',
      'Follow the jump pointer (max of left subtree or min of right subtree) and step at most once along prev/next.',
    ],
    loopInvariant:
      'Every internal node missing a left child points jump to its subtree minimum leaf; missing a right child points jump to its subtree maximum leaf.',
    whenToUse: [
      'Ultra-fast predecessor / successor / nearest-neighbor queries over fixed-width integer keys (w = 32 or 64)',
      'Network routing tables, IP longest-prefix matching, and event schedulers with bounded integer timestamps',
      'Understanding why O(log log U) predecessor beats O(log N) BSTs when N >> log U',
    ],
    whenItFails:
      'For arbitrary strings or very small N, a plain sorted array or balanced BST (TreeSet) has much lower constant factors and memory overhead.',
    linkedTopics: ['Backtracking & Tries', 'Modified Binary Search'],
    linkedProblemSlugs: ['implement-trie'],
    templates: {
      python: `class XFastTrie:
    """Willard (1982) w-bit X-Fast Trie: O(log w) pred/succ, O(w) insert/delete."""
    def __init__(self, bits: int = 16):
        self.w = bits
        self.levels = [{} for _ in range(bits + 1)]
        self.values = set()

    def _refresh_jumps(self, sorted_keys=None):
        # Maintain exact doubly-linked leaf list & jump pointers per missing child
        keys = sorted_keys if sorted_keys is not None else sorted(self.values)
        self.levels = [{} for _ in range(self.w + 1)]
        leaves = {}
        prev_node = None
        for k in keys:
            leaf = {'key': k, 'prev': prev_node, 'next': None}
            if prev_node is not None:
                prev_node['next'] = leaf
            leaves[k] = leaf
            prev_node = leaf
            for d in range(self.w + 1):
                p = k >> (self.w - d)
                node = self.levels[d].get(p)
                if node is None:
                    node = {'min': k, 'max': k, 'left': False, 'right': False}
                    self.levels[d][p] = node
                else:
                    if k < node['min']: node['min'] = k
                    if k > node['max']: node['max'] = k
                if d < self.w:
                    if (k >> (self.w - 1 - d)) & 1:
                        node['right'] = True
                    else:
                        node['left'] = True
        self.leaves = leaves

    def insert(self, key: int):
        if key in self.values:
            return
        self.values.add(key)
        self._refresh_jumps()

    def delete(self, key: int):
        if key not in self.values:
            return
        self.values.remove(key)
        self._refresh_jumps()

    def _deepest_node(self, x: int):
        lo, hi, best = 0, self.w, None
        while lo <= hi:
            mid = (lo + hi) // 2
            p = x >> (self.w - mid)
            if p in self.levels[mid]:
                best = (mid, self.levels[mid][p])
                lo = mid + 1
            else:
                hi = mid - 1
        return best

    def predecessor(self, x: int):
        if not self.values:
            return None
        if x in self.leaves:
            return x
        d, node = self._deepest_node(x)
        if d == self.w:
            return x
        bit = (x >> (self.w - 1 - d)) & 1
        if bit == 0:
            # Missing left child -> min leaf in right subtree is strictly > x
            leaf = self.leaves[node['min']]
            return leaf['prev']['key'] if leaf['prev'] else None
        else:
            # Missing right child -> max leaf in left subtree is strictly < x
            return node['max']

    def successor(self, x: int):
        if not self.values:
            return None
        if x in self.leaves:
            return x
        d, node = self._deepest_node(x)
        if d == self.w:
            return x
        bit = (x >> (self.w - 1 - d)) & 1
        if bit == 0:
            return node['min']
        else:
            leaf = self.leaves[node['max']]
            return leaf['next']['key'] if leaf['next'] else None`,
      js: `class XFastTrie {
  constructor(bits = 16) {
    this.w = bits;
    this.levels = Array.from({ length: bits + 1 }, () => new Map());
    this.leaves = new Map();
    this.values = new Set();
  }
  _rebuild() {
    const keys = [...this.values].sort((a, b) => a - b);
    this.levels = Array.from({ length: this.w + 1 }, () => new Map());
    this.leaves = new Map();
    let prev = null;
    for (const k of keys) {
      const leaf = { key: k, prev, next: null };
      if (prev) prev.next = leaf;
      this.leaves.set(k, leaf);
      prev = leaf;
      for (let d = 0; d <= this.w; d++) {
        const p = k >>> (this.w - d);
        let node = this.levels[d].get(p);
        if (!node) {
          node = { min: k, max: k };
          this.levels[d].set(p, node);
        } else {
          if (k < node.min) node.min = k;
          if (k > node.max) node.max = k;
        }
      }
    }
  }
  insert(k) { if (!this.values.has(k)) { this.values.add(k); this._rebuild(); } }
  delete(k) { if (this.values.delete(k)) this._rebuild(); }
  _deepest(x) {
    let lo = 0, hi = this.w, bestD = 0, bestNode = null;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const p = x >>> (this.w - mid);
      const node = this.levels[mid].get(p);
      if (node) { bestD = mid; bestNode = node; lo = mid + 1; }
      else hi = mid - 1;
    }
    return [bestD, bestNode];
  }
  predecessor(x) {
    if (!this.values.size) return null;
    if (this.leaves.has(x)) return x;
    const [d, node] = this._deepest(x);
    const bit = (x >>> (this.w - 1 - d)) & 1;
    if (bit === 0) {
      const leaf = this.leaves.get(node.min);
      return leaf.prev ? leaf.prev.key : null;
    }
    return node.max;
  }
  successor(x) {
    if (!this.values.size) return null;
    if (this.leaves.has(x)) return x;
    const [d, node] = this._deepest(x);
    const bit = (x >>> (this.w - 1 - d)) & 1;
    if (bit === 0) return node.min;
    const leaf = this.leaves.get(node.max);
    return leaf.next ? leaf.next.key : null;
  }
}`,
      java: `class XFastTrie {
    static class Node { int min, max; Node(int k) { min = max = k; } }
    static class Leaf { int key; Leaf prev, next; Leaf(int k) { key = k; } }

    private final int w;
    private List<Map<Integer, Node>> levels;
    private Map<Integer, Leaf> leaves = new HashMap<>();
    private final Set<Integer> values = new HashSet<>();

    XFastTrie(int bits) {
        this.w = bits;
        rebuild();
    }

    private void rebuild() {
        List<Integer> keys = new ArrayList<>(values);
        Collections.sort(keys);
        levels = new ArrayList<>(w + 1);
        for (int d = 0; d <= w; d++) levels.add(new HashMap<>());
        leaves = new HashMap<>();
        Leaf prev = null;
        for (int k : keys) {
            Leaf lf = new Leaf(k);
            if (prev != null) { prev.next = lf; lf.prev = prev; }
            leaves.put(k, lf);
            prev = lf;
            for (int d = 0; d <= w; d++) {
                int p = (d == 0) ? 0 : (k >>> (w - d));
                Node node = levels.get(d).get(p);
                if (node == null) levels.get(d).put(p, new Node(k));
                else { node.min = Math.min(node.min, k); node.max = Math.max(node.max, k); }
            }
        }
    }

    void insert(int k) { if (values.add(k)) rebuild(); }
    void delete(int k) { if (values.remove(k)) rebuild(); }

    private int[] deepest(int x) {
        int lo = 0, hi = w, bestD = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int p = (mid == 0) ? 0 : (x >>> (w - mid));
            if (levels.get(mid).containsKey(p)) { bestD = mid; lo = mid + 1; }
            else hi = mid - 1;
        }
        int p = (bestD == 0) ? 0 : (x >>> (w - bestD));
        return new int[]{bestD, p};
    }

    Integer predecessor(int x) {
        if (values.isEmpty()) return null;
        if (leaves.containsKey(x)) return x;
        int[] dp = deepest(x);
        Node node = levels.get(dp[0]).get(dp[1]);
        int bit = (x >>> (w - 1 - dp[0])) & 1;
        if (bit == 0) {
            Leaf lf = leaves.get(node.min);
            return lf.prev == null ? null : lf.prev.key;
        }
        return node.max;
    }

    Integer successor(int x) {
        if (values.isEmpty()) return null;
        if (leaves.containsKey(x)) return x;
        int[] dp = deepest(x);
        Node node = levels.get(dp[0]).get(dp[1]);
        int bit = (x >>> (w - 1 - dp[0])) & 1;
        if (bit == 0) return node.min;
        Leaf lf = leaves.get(node.max);
        return lf.next == null ? null : lf.next.key;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Store w-Bit Keys in Level Hash Tables (w = 4, Keys = {2, 5, 11})',
        explanation: 'level[d] maps every d-bit prefix to its trie node, storing min/max leaf pointers for O(1) descendant jumps.',
        invariantCheck: 'Leaves are linked 2 ↔ 5 ↔ 11 in sorted order.',
        variables: [{ name: 'binary keys', value: '0010, 0101, 1011' }, { name: 'levels', value: '0..4' }],
        array: [2, 5, 11],
      },
      {
        step: 2,
        title: 'Binary-Search Longest Matching Prefix for x = 7 (0111)',
        explanation: 'mid=2 checks prefix 01 → HIT! mid=3 checks 011 → MISS! Deepest match is prefix 01 (node min=5, max=5). Next bit is 1 → predecessor = 5!',
        invariantCheck: 'Found in O(log w) hash lookups without walking all w bits.',
        variables: [{ name: 'query', value: 'pred(7)' }, { name: 'result', value: '5 ✓' }],
        array: [2, 5, 11],
        matchedIndices: [1],
      },
      {
        step: 3,
        title: 'Y-Fast Trie Indirection: O(N) Space & O(log w) Updates',
        explanation: 'Store only N/w representative keys in the X-Fast Trie and hang a balanced BST of Θ(w) keys under each representative — reducing space to O(N) and update time to O(log w)!',
        invariantCheck: 'BST lookup over Θ(w) keys takes O(log w), matching the X-Fast query.',
        variables: [{ name: 'X-Fast space', value: 'O(N·w)' }, { name: 'Y-Fast space', value: 'O(N)' }],
      },
    ],
  },

  // 113. 2D Orthogonal Range Tree (MIT 6.851 range-trees-visualization)
  {
    id: 'range-tree-2d',
    name: '2D Orthogonal Range Tree (Exact Rect Queries)',
    shortName: '2D Range Tree',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-structure',
    tagline: 'Report every 2D point inside rectangle [x1, x2] × [y1, y2] in guaranteed O(log² N + k) time.',
    timeComplexity: 'O(N log N) build · O(log² N + k) query (O(log N + k) w/ cascading)',
    spaceComplexity: 'O(N log N)',
    complexityLeap: 'KD-Tree O(√N + k) worst-case rectangle query → guaranteed O(log² N + k) (or O(log N + k) with fractional cascading)',
    coreIdea:
      'Sort points by x and build a balanced binary search tree over x. Store at every internal node v an auxiliary array of all points in v’s subtree pre-sorted by y (built bottom-up by merge-sort in O(N log N) total time!). To query [x1, x2] × [y1, y2], locate the split node where x1 and x2 diverge; collect the O(log N) canonical subtrees whose x-ranges lie completely inside [x1, x2], then binary-search each canonical node’s y-sorted array for [y1, y2]!',
    mentalModelSteps: [
      'Sort all points by x coordinate (tie-break by y).',
      'Recursively build a balanced x-BST; merge left.ySorted and right.ySorted bottom-up into node.ySorted in O(N log N) total.',
      'To query [x1, x2] × [y1, y2], walk down to canonical nodes whose entire x-interval [node.minX, node.maxX] sits inside [x1, x2].',
      'Binary-search [y1, y2] inside each canonical node’s ySorted array and emit all matching points.',
    ],
    loopInvariant:
      'Canonical x-subtrees partition the exact set of points with x ∈ [x1, x2] with zero duplicates, so each qualifying point is emitted once.',
    whenToUse: [
      'Guaranteed worst-case O(log² N + k) 2D orthogonal window reporting (maps, CAD, database range scans)',
      'Exact rectangle counting queries without scanning every point in a wide axis strip',
      'Foundation for d-dimensional range trees and fractional cascading (O(log^(d-1) N + k))',
    ],
    whenItFails:
      'Static structure using O(N log N) memory — for dynamic streaming points or nearest-neighbor circles, prefer KD-Tree or R-Tree.',
    linkedTopics: ['Modified Binary Search', 'Heaps & Intervals'],
    linkedProblemSlugs: ['k-closest-points-to-origin'],
    templates: {
      python: `from bisect import bisect_left, bisect_right

class RangeTree2D:
    """Exact 2D Orthogonal Range Tree (O(N log N) build, O(log^2 N + k) query)."""
    def __init__(self, points):
        pts = sorted(points, key=lambda p: (p[0], p[1]))
        self.root = self._build(pts)

    def _build(self, pts):
        if not pts:
            return None
        if len(pts) == 1:
            p = pts[0]
            return {'minx': p[0], 'maxx': p[0], 'ys': [p], 'yk': [p[1]], 'l': None, 'r': None}
        mid = len(pts) // 2
        left = self._build(pts[:mid])
        right = self._build(pts[mid:])
        ys = []
        i = j = 0
        ly, ry = left['ys'], right['ys']
        while i < len(ly) and j < len(ry):
            if ly[i][1] <= ry[j][1]:
                ys.append(ly[i]); i += 1
            else:
                ys.append(ry[j]); j += 1
        ys.extend(ly[i:]); ys.extend(ry[j:])
        return {
            'minx': left['minx'], 'maxx': right['maxx'],
            'ys': ys, 'yk': [p[1] for p in ys], 'l': left, 'r': right,
        }

    def query(self, x1, x2, y1, y2):
        out = []
        def dfs(node):
            if node is None or node['maxx'] < x1 or node['minx'] > x2:
                return
            if x1 <= node['minx'] and node['maxx'] <= x2:
                lo = bisect_left(node['yk'], y1)
                hi = bisect_right(node['yk'], y2)
                out.extend(node['ys'][lo:hi])
                return
            dfs(node['l'])
            dfs(node['r'])
        dfs(self.root)
        return out`,
      js: `function rangeTree2DQuery(points, x1, x2, y1, y2) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const build = (pts) => {
    if (!pts.length) return null;
    if (pts.length === 1) {
      return { minx: pts[0][0], maxx: pts[0][0], ys: pts, l: null, r: null };
    }
    const mid = pts.length >> 1;
    const l = build(pts.slice(0, mid));
    const r = build(pts.slice(mid));
    const ys = [];
    let i = 0, j = 0;
    while (i < l.ys.length && j < r.ys.length) {
      if (l.ys[i][1] <= r.ys[j][1]) ys.push(l.ys[i++]);
      else ys.push(r.ys[j++]);
    }
    while (i < l.ys.length) ys.push(l.ys[i++]);
    while (j < r.ys.length) ys.push(r.ys[j++]);
    return { minx: l.minx, maxx: r.maxx, ys, l, r };
  };
  const lowerBound = (arr, target) => {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (arr[mid][1] < target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const upperBound = (arr, target) => {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (arr[mid][1] <= target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const root = build(sorted);
  const out = [];
  const dfs = (node) => {
    if (!node || node.maxx < x1 || node.minx > x2) return;
    if (x1 <= node.minx && node.maxx <= x2) {
      const lo = lowerBound(node.ys, y1), hi = upperBound(node.ys, y2);
      for (let i = lo; i < hi; i++) out.push(node.ys[i]);
      return;
    }
    dfs(node.l);
    dfs(node.r);
  };
  dfs(root);
  return out;
}`,
      java: `class RangeTree2D {
    static class Node {
        int minx, maxx;
        int[][] ys;
        Node l, r;
    }
    private final Node root;

    RangeTree2D(int[][] points) {
        int[][] pts = points.clone();
        Arrays.sort(pts, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        root = build(pts, 0, pts.length);
    }

    private Node build(int[][] pts, int lo, int hi) {
        if (lo >= hi) return null;
        Node node = new Node();
        if (hi - lo == 1) {
            node.minx = node.maxx = pts[lo][0];
            node.ys = new int[][]{pts[lo]};
            return node;
        }
        int mid = lo + (hi - lo) / 2;
        node.l = build(pts, lo, mid);
        node.r = build(pts, mid, hi);
        node.minx = node.l.minx;
        node.maxx = node.r.maxx;
        node.ys = new int[node.l.ys.length + node.r.ys.length][];
        int i = 0, j = 0, k = 0;
        while (i < node.l.ys.length && j < node.r.ys.length) {
            if (node.l.ys[i][1] <= node.r.ys[j][1]) node.ys[k++] = node.l.ys[i++];
            else node.ys[k++] = node.r.ys[j++];
        }
        while (i < node.l.ys.length) node.ys[k++] = node.l.ys[i++];
        while (j < node.r.ys.length) node.ys[k++] = node.r.ys[j++];
        return node;
    }

    private int lowerBound(int[][] a, int target) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid][1] < target) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    private int upperBound(int[][] a, int target) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid][1] <= target) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    List<int[]> query(int x1, int x2, int y1, int y2) {
        List<int[]> out = new ArrayList<>();
        dfs(root, x1, x2, y1, y2, out);
        return out;
    }

    private void dfs(Node n, int x1, int x2, int y1, int y2, List<int[]> out) {
        if (n == null || n.maxx < x1 || n.minx > x2) return;
        if (x1 <= n.minx && n.maxx <= x2) {
            int lo = lowerBound(n.ys, y1), hi = upperBound(n.ys, y2);
            for (int i = lo; i < hi; i++) out.add(n.ys[i]);
            return;
        }
        dfs(n.l, x1, x2, y1, y2, out);
        dfs(n.r, x1, x2, y1, y2, out);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Build x-Sorted BST With y-Sorted Auxiliary Arrays at Every Node',
        explanation: 'Merging left.ys and right.ys bottom-up constructs the entire 2D nested index in O(N log N) time and space.',
        invariantCheck: 'Every node stores all subtree points pre-sorted by y.',
        variables: [{ name: 'build', value: 'O(N log N)' }, { name: 'space', value: 'O(N log N)' }],
        graphSpec: {
          caption: '2D Range Tree (x-BST + y-sorted arrays)',
          nodes: [
            { id: 'R', x: 220, y: 36 },
            { id: 'L', x: 120, y: 110 },
            { id: 'Ri', x: 320, y: 110 },
          ],
          edges: [{ u: 'R', v: 'L', label: '1..4' }, { u: 'R', v: 'Ri', label: '5..8' }],
        },
        activeNodes: ['R'],
      },
      {
        step: 2,
        title: 'Query [2, 6] × [3, 7] → Split Into O(log N) Canonical x-Subtrees',
        explanation: 'Only subtrees fully inside [x1, x2] trigger a binary search on their y-sorted array — disjoint subtrees stop immediately!',
        invariantCheck: 'At most 2·log N canonical nodes are ever queried.',
        variables: [{ name: 'canonical', value: 'O(log N) nodes' }, { name: 'per node', value: 'O(log N + k_v)' }],
        activeNodes: ['L', 'Ri'],
      },
      {
        step: 3,
        title: 'Fractional Cascading Upgrade: O(log² N + k) → O(log N + k)',
        explanation: 'Linking each entry in parent.ys directly to its successor positions in left.ys and right.ys lets us binary-search y ONCE at the split node!',
        invariantCheck: 'Guaranteed worst-case O(log N + k) independent of point distribution.',
        variables: [{ name: 'standard', value: 'O(log² N + k)' }, { name: 'cascaded', value: 'O(log N + k)' }],
      },
    ],
  },
];

export const MIT_6851_PRACTICE: Record<string, AlgorithmPracticeSpec> = {
  'dynamic-lca': {
    algorithmId: 'dynamic-lca',
    functionName: 'dynamicLcaQueries',
    title: 'Online Dynamic LCA (addLeaf + lca)',
    prompt: 'Starting with root 0, process ops: ["add", parent] appends a new leaf (numbered sequentially from 1), and ["lca", u, v] records lca(u, v). Return the array of LCA answers.',
    structuredSteps: [
      { step: '1. Initialize Jump Table', detail: 'Seed root 0 with depth[0]=0 and up[0] filled with -1.' },
      { step: '2. Append Leaf Jump Row', detail: 'Compute up[v][k] = up[up[v][k-1]][k-1] immediately on addLeaf.' },
      { step: '3. Lift & Match', detail: 'Equalize depths, then jump both nodes from highest bit down.' },
    ],
    starterCode: `function dynamicLcaQueries(ops) {\n  // TODO: Online binary lifting supporting add & lca\n  return [];\n}`,
    solutionCode: `function dynamicLcaQueries(ops) {\n  const L = 18, depth = [0], up = [new Int32Array(L).fill(-1)], out = [];\n  const lca = (u, v) => {\n    if (depth[u] < depth[v]) [u, v] = [v, u];\n    let diff = depth[u] - depth[v];\n    for (let k = 0; k < L && diff > 0; k++) if (diff & (1 << k)) u = up[u][k];\n    if (u === v) return u;\n    for (let k = L - 1; k >= 0; k--) if (up[u][k] !== up[v][k]) { u = up[u][k]; v = up[v][k]; }\n    return up[u][0];\n  };\n  for (const op of ops) {\n    if (op[0] === 'add') {\n      const p = op[1], v = depth.length;\n      depth.push(depth[p] + 1);\n      const row = new Int32Array(L).fill(-1);\n      row[0] = p;\n      for (let k = 1; k < L; k++) { const m = row[k - 1]; if (m === -1) break; row[k] = up[m][k - 1]; }\n      up.push(row);\n    } else out.push(lca(op[1], op[2]));\n  }\n  return out;\n}`,
    testCases: [
      { label: 'Grow tree and query sibling/ancestor LCAs', args: [[['add', 0], ['add', 0], ['add', 1], ['add', 1], ['lca', 3, 4], ['add', 3], ['lca', 5, 2], ['lca', 5, 3]]], expected: [1, 0, 3] },
      { label: 'Single chain LCAs', args: [[['add', 0], ['add', 1], ['add', 2], ['lca', 3, 1], ['lca', 2, 2]]], expected: [1, 2] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'Dynamic-LCA', title: 'Gabow Multilevel Dynamic LCA', difficulty: 'Hard', focus: 'O(1) worst-case LCA + O(log N) amortized leaf insert' },
    ],
  },
  'cache-oblivious-veb-layout': {
    algorithmId: 'cache-oblivious-veb-layout',
    functionName: 'vebBatchSearch',
    title: 'Cache-Oblivious vEB Layout Build & Search',
    prompt: 'Lay out sortedVals into a recursive van Emde Boas BST array and return booleans indicating whether each query value is present.',
    structuredSteps: [
      { step: '1. Balanced BST', detail: 'Build a height-balanced BST over sortedVals.' },
      { step: '2. Recursive vEB Emit', detail: 'Emit top ceil(h/2) levels first, then each bottom subtree contiguously.' },
      { step: '3. Pointer Search', detail: 'Run BST search using remapped left/right indices inside the vEB array.' },
    ],
    starterCode: `function vebBatchSearch(sortedVals, queries) {\n  // TODO: Build vEB layout and answer boolean membership queries\n  return [];\n}`,
    solutionCode: `function vebBatchSearch(sortedVals, queries) {\n  const n = sortedVals.length;\n  if (n === 0) return queries.map(() => false);\n  const tKey = [], tL = [], tR = [];\n  const build = (lo, hi) => { if (lo > hi) return -1; const m = lo + ((hi - lo) >> 1), id = tKey.length; tKey.push(sortedVals[m]); tL.push(-1); tR.push(-1); tL[id] = build(lo, m - 1); tR[id] = build(m + 1, hi); return id; };\n  const root = build(0, n - 1);\n  const ht = (u) => (u === -1 ? 0 : 1 + Math.max(ht(tL[u]), ht(tR[u])));\n  const order = [];\n  const emit = (u, h) => { if (u === -1 || h <= 0) return; if (h === 1) { order.push(u); return; } const topH = (h + 1) >> 1, botH = h - topH, br = []; const col = (x, d) => { if (x === -1) return; if (d === topH) { br.push(x); return; } col(tL[x], d + 1); col(tR[x], d + 1); }; col(u, 0); emit(u, topH); for (const b of br) emit(b, botH); };\n  emit(root, ht(root));\n  const pos = new Int32Array(n); for (let i = 0; i < n; i++) pos[order[i]] = i;\n  const keys = order.map((o) => tKey[o]), left = order.map((o) => (tL[o] === -1 ? -1 : pos[tL[o]])), right = order.map((o) => (tR[o] === -1 ? -1 : pos[tR[o]])), r = pos[root];\n  return queries.map((q) => { let c = r; while (c !== -1) { if (keys[c] === q) return true; c = q < keys[c] ? left[c] : right[c]; } return false; });\n}`,
    testCases: [
      { label: 'Hits and misses on 1..15', args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [1, 8, 13, 0, 16]], expected: [true, true, true, false, false] },
      { label: 'Empty input', args: [[], [5]], expected: [false] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'Cache-Oblivious', title: 'vEB Search Tree & Matrix Walking', difficulty: 'Hard', focus: 'O(log_B N) misses for any unknown cache line size B' },
    ],
  },
  'dynamic-euler-tour-tree': {
    algorithmId: 'dynamic-euler-tour-tree',
    functionName: 'dynamicForestOps',
    title: 'Dynamic Euler Tour Tree Connectivity',
    prompt: 'Given n vertices and ops (["link", u, v], ["cut", u, v], ["conn", u, v]), execute them on a skip-list Euler Tour Tree and return all connectivity booleans.',
    structuredSteps: [
      { step: '1. Singleton Skip-List Tours', detail: 'Create one skip-list tower per vertex.' },
      { step: '2. Link & Cut', detail: 'Reroot tours and insert/remove directed edge nodes via split/join.' },
      { step: '3. Compare Representatives', detail: 'Two vertices share a tree iff their skip-list heads match.' },
    ],
    starterCode: `function dynamicForestOps(n, ops) {\n  // TODO: Join/Split skip-list Euler Tour Tree\n  return [];\n}`,
    solutionCode: `function dynamicForestOps(n, ops) {\n  let seed = 1337;\n  const flip = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed & 1) === 1; };\n  const node = () => ({ prev: null, next: null, up: null, down: null });\n  const tower = () => { const b = node(); let c = b; while (flip()) { const u = node(); c.up = u; u.down = c; c = u; } return b; };\n  const sL = (x) => { while (x) { if (x.up) return x.up; x = x.prev; } return null; };\n  const sR = (x) => { while (x) { if (x.up) return x.up; x = x.next; } return null; };\n  const join = (a, b) => { while (a && b) { a.next = b; b.prev = a; a = sL(a); b = sR(b); } };\n  const splitAfter = (x) => { let c = x; while (c) { const nx = c.next; if (nx) { c.next = null; nx.prev = null; } c = sL(c); } };\n  const range = (x) => { let l = x, r = x; while (l.prev) l = l.prev; while (r.next) r = r.next; return [l, r]; };\n  const rep = (x) => { let c = x; while (c.up) c = c.up; while (true) { while (c.prev) c = c.prev; if (!c.down) return c; c = c.down; } };\n  const verts = Array.from({ length: n }, () => tower()), edges = new Map(), out = [];\n  const reroot = (x) => { const [h, t] = range(x); if (x === t) return [h, t]; const nx = x.next; splitAfter(x); join(t, h); return [nx, x]; };\n  const pos = (t) => { let [c] = range(t), i = 0; while (c) { if (c === t) return i; c = c.next; i++; } return -1; };\n  for (const [op, u, v] of ops) {\n    if (op === 'conn') out.push(rep(verts[u]) === rep(verts[v]));\n    else if (op === 'link' && u !== v && rep(verts[u]) !== rep(verts[v])) {\n      const [, at] = reroot(verts[u]), [bh, bt] = reroot(verts[v]), e1 = tower(), e2 = tower();\n      edges.set(u + ',' + v, e1); edges.set(v + ',' + u, e2);\n      join(at, e1); join(e1, bh); join(bt, e2);\n    } else if (op === 'cut' && edges.has(u + ',' + v)) {\n      let e1 = edges.get(u + ',' + v), e2 = edges.get(v + ',' + u); edges.delete(u + ',' + v); edges.delete(v + ',' + u);\n      if (pos(e1) > pos(e2)) [e1, e2] = [e2, e1];\n      const p1 = e1.prev, p2 = e2.prev, n2 = e2.next;\n      if (p1) splitAfter(p1); splitAfter(e1); if (p2 && p2 !== e1) splitAfter(p2); splitAfter(e2);\n      if (p1 && n2) join(p1, n2);\n    }\n  }\n  return out;\n}`,
    testCases: [
      { label: 'Link, verify, cut middle edge, verify split', args: [4, [['link', 0, 1], ['link', 1, 2], ['link', 2, 3], ['conn', 0, 3], ['cut', 1, 2], ['conn', 0, 3], ['conn', 0, 1], ['conn', 2, 3]]], expected: [true, false, true, true] },
    ],
    platformDrills: [
      { platform: 'CSES', number: '1810.10738', title: 'Batch-Parallel Euler Tour Trees', difficulty: 'Hard', focus: 'O(k log(1+N/k)) work, O(log N) depth w.h.p.' },
    ],
  },
  'xy-fast-trie': {
    algorithmId: 'xy-fast-trie',
    functionName: 'xFastTrieOps',
    title: 'X-Fast Trie Predecessor / Successor Queries',
    prompt: 'Given bit width w and ops (["ins", x], ["del", x], ["pred", x], ["succ", x]), return the array of pred/succ answers (null if none).',
    structuredSteps: [
      { step: '1. Level Hash Tables', detail: 'Map every d-bit prefix to min/max leaf bounds in level[d].' },
      { step: '2. Binary Search Depth', detail: 'Find deepest matching prefix of query x in O(log w).' },
      { step: '3. Jump Pointer Step', detail: 'Hop to min/max leaf and take at most one prev/next pointer.' },
    ],
    starterCode: `function xFastTrieOps(w, ops) {\n  // TODO: X-Fast Trie with binary search on prefix hash maps\n  return [];\n}`,
    solutionCode: `function xFastTrieOps(w, ops) {\n  let levels = Array.from({ length: w + 1 }, () => new Map()), leaves = new Map();\n  const values = new Set(), out = [];\n  const rebuild = () => {\n    const keys = [...values].sort((a, b) => a - b);\n    levels = Array.from({ length: w + 1 }, () => new Map()); leaves = new Map();\n    let prev = null;\n    for (const k of keys) {\n      const lf = { key: k, prev, next: null }; if (prev) prev.next = lf; leaves.set(k, lf); prev = lf;\n      for (let d = 0; d <= w; d++) {\n        const p = d === 0 ? 0 : (k >>> (w - d));\n        const n = levels[d].get(p);\n        if (!n) levels[d].set(p, { min: k, max: k }); else { if (k < n.min) n.min = k; if (k > n.max) n.max = k; }\n      }\n    }\n  };\n  const deep = (x) => { let lo = 0, hi = w, bd = 0, bn = null; while (lo <= hi) { const m = (lo + hi) >> 1; const p = m === 0 ? 0 : (x >>> (w - m)); const n = levels[m].get(p); if (n) { bd = m; bn = n; lo = m + 1; } else hi = m - 1; } return [bd, bn]; };\n  for (const [op, x] of ops) {\n    if (op === 'ins') { if (!values.has(x)) { values.add(x); rebuild(); } }\n    else if (op === 'del') { if (values.delete(x)) rebuild(); }\n    else if (op === 'pred') {\n      if (!values.size) out.push(null);\n      else if (leaves.has(x)) out.push(x);\n      else { const [d, n] = deep(x); out.push(((x >>> (w - 1 - d)) & 1) === 0 ? (leaves.get(n.min).prev?.key ?? null) : n.max); }\n    } else {\n      if (!values.size) out.push(null);\n      else if (leaves.has(x)) out.push(x);\n      else { const [d, n] = deep(x); out.push(((x >>> (w - 1 - d)) & 1) === 0 ? n.min : (leaves.get(n.max).next?.key ?? null)); }\n    }\n  }\n  return out;\n}`,
    testCases: [
      { label: '4-bit X-Fast Trie pred/succ with delete', args: [4, [['ins', 2], ['ins', 5], ['ins', 11], ['pred', 7], ['succ', 7], ['pred', 1], ['succ', 12], ['del', 5], ['pred', 7]]], expected: [5, 11, null, null, 2] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'predecessor-java', title: 'X/Y-Fast Trie Implementations', difficulty: 'Hard', focus: 'Willard (1982) w-bit predecessor queries' },
    ],
  },
  'range-tree-2d': {
    algorithmId: 'range-tree-2d',
    functionName: 'rangeTree2DCount',
    title: '2D Orthogonal Range Tree Query Count',
    prompt: 'Given 2D points [[x, y], ...] and closed rectangle [x1, x2, y1, y2], build a 2D Range Tree and return the exact count of points inside the rectangle.',
    structuredSteps: [
      { step: '1. Build x-BST + y-Arrays', detail: 'Sort by x, recursively split, and merge sorted y-arrays bottom-up.' },
      { step: '2. Canonical x-Nodes', detail: 'Stop descending whenever [node.minx, node.maxx] is contained in [x1, x2].' },
      { step: '3. Binary Search y', detail: 'Return upperBound(y2) - lowerBound(y1) across canonical nodes.' },
    ],
    starterCode: `function rangeTree2DCount(points, x1, x2, y1, y2) {\n  // TODO: Build 2D Range Tree and count points in [x1,x2] x [y1,y2]\n  return 0;\n}`,
    solutionCode: `function rangeTree2DCount(points, x1, x2, y1, y2) {\n  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n  const build = (pts) => {\n    if (!pts.length) return null;\n    if (pts.length === 1) return { minx: pts[0][0], maxx: pts[0][0], ys: pts, l: null, r: null };\n    const m = pts.length >> 1, l = build(pts.slice(0, m)), r = build(pts.slice(m)), ys = [];\n    let i = 0, j = 0;\n    while (i < l.ys.length && j < r.ys.length) ys.push(l.ys[i][1] <= r.ys[j][1] ? l.ys[i++] : r.ys[j++]);\n    while (i < l.ys.length) ys.push(l.ys[i++]);\n    while (j < r.ys.length) ys.push(r.ys[j++]);\n    return { minx: l.minx, maxx: r.maxx, ys, l, r };\n  };\n  const lb = (a, t) => { let lo = 0, hi = a.length; while (lo < hi) { const m = lo + ((hi - lo) >> 1); if (a[m][1] < t) lo = m + 1; else hi = m; } return lo; };\n  const ub = (a, t) => { let lo = 0, hi = a.length; while (lo < hi) { const m = lo + ((hi - lo) >> 1); if (a[m][1] <= t) lo = m + 1; else hi = m; } return lo; };\n  let total = 0;\n  const dfs = (n) => { if (!n || n.maxx < x1 || n.minx > x2) return; if (x1 <= n.minx && n.maxx <= x2) { total += ub(n.ys, y2) - lb(n.ys, y1); return; } dfs(n.l); dfs(n.r); };\n  dfs(build(sorted));\n  return total;\n}`,
    testCases: [
      { label: 'Closed rectangle boundary points included', args: [[[1, 1], [2, 5], [3, 3], [4, 7], [6, 4], [8, 2]], 2, 6, 3, 5], expected: 3 },
      { label: 'Empty rectangle returns 0', args: [[[0, 0], [10, 10]], 2, 4, 2, 4], expected: 0 },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'range-trees', title: '2D Range Tree & Fractional Cascading', difficulty: 'Hard', focus: 'Exact O(log² N + k) orthogonal range queries' },
    ],
  },
};

export const MIT_6851_TUTOR_GUIDES: Record<string, AlgorithmTutorGuide> = {
  'dynamic-lca': {
    algorithmId: 'dynamic-lca',
    simpleAnalogy: 'Like a family tree where every newborn immediately writes down their parent, grandparent, great-grandparent, and 8th-ancestor so nobody ever has to reprint the whole chart.',
    interviewScript30s: '"Static binary lifting needs a full DFS rebuild whenever a leaf arrives. Online binary lifting computes only the new leaf’s jump row in O(log N) immediately on addLeaf; adding Gabow’s heavy-path indirection makes LCA queries O(1) worst-case."',
    chooseWhen: 'A rooted tree grows by leaf insertions online and needs fast LCA queries between updates.',
    avoidWhen: 'The graph is static (use Euler Tour + Sparse Table) or edges are cut/rerooted (use Link-Cut or Dynamic ETT).',
    followUpTwists: [
      {
        question: 'How do you drop Dynamic LCA query time from O(log N) to O(1)?',
        invariantShift: 'Use Gabow’s multilevel indirection with heavy-path decomposition and order-maintenance lists.',
        complexityImpact: 'O(1) worst-case LCA query, O(log N) amortized leaf insertion.',
      },
    ],
  },
  'cache-oblivious-veb-layout': {
    algorithmId: 'cache-oblivious-veb-layout',
    simpleAnalogy: 'Packing a book so each chapter’s outline and its sub-sections sit on neighboring pages—no matter how big someone’s magnifying glass (cache line) is, one glance covers several steps.',
    interviewScript30s: '"The van Emde Boas layout splits a tree at half its height into a top subtree and √N bottom subtrees, laying each out contiguously recursively. At the scale where subtrees fit inside block size B, every root-to-leaf path hits O(log_B N) misses for ANY unknown B."',
    chooseWhen: 'Read-heavy search trees or matrix operations across multi-level CPU caches (L1/L2/L3/disk).',
    avoidWhen: 'Heavy random insertions when disk page size B is fixed and known (classic B+ Tree is simpler).',
    followUpTwists: [
      {
        question: 'How do you make a cache-oblivious BST dynamic?',
        invariantShift: 'Combine the vEB tree index with a Packed Memory Array (Cache-Oblivious B-Tree).',
        complexityImpact: 'O(log_B N) search and amortized O(log_B N) updates.',
      },
    ],
  },
  'dynamic-euler-tour-tree': {
    algorithmId: 'dynamic-euler-tour-tree',
    simpleAnalogy: 'Tracing a chalk loop around each tree island; bridging two islands splices two loops together with a zip, and removing a bridge unzips one loop back into two.',
    interviewScript30s: '"Dynamic Euler Tour Trees store each tree’s tour in a sequence structure supporting split and join. Using skip lists instead of balanced BSTs (arXiv:1810.10738) enables phase-concurrent batch links and cuts in O(k log(1+N/k)) work and O(log N) depth."',
    chooseWhen: 'Dynamic forest connectivity with both edge insertions (link) and deletions (cut), or batch-parallel updates.',
    avoidWhen: 'You need path-max/path-sum queries between two nodes (use Link-Cut Tree).',
    followUpTwists: [
      {
        question: 'Why did Tseng-Dhulipala-Blelloch replace balanced BSTs with skip lists?',
        invariantShift: 'Skip-list joins and splits modify independent vertical towers using lock-free CAS, avoiding tree rebalancing bottlenecks.',
        complexityImpact: 'Improves batch depth to O(log N) w.h.p. with optimal O(k log(1+N/k)) expected work.',
      },
    ],
  },
  'xy-fast-trie': {
    algorithmId: 'xy-fast-trie',
    simpleAnalogy: 'Keeping a quick-index tab for the first 1, 2, 4, and 8 digits of phone numbers so you binary-search how many digits match instead of flipping one digit at a time.',
    interviewScript30s: '"An X-Fast Trie stores prefix hash maps at every bit depth 0..w plus min/max jump pointers. Binary searching prefix depth finds the deepest match in O(log w) hash lookups, answering predecessor/successor in O(log log U). Y-Fast Trie adds balanced-BST buckets of size Θ(w) for O(N) space."',
    chooseWhen: 'High-throughput predecessor/successor on fixed-width w-bit integer keys.',
    avoidWhen: 'Small key sets or arbitrary-length strings where TreeSet/sorted arrays win on constants.',
    followUpTwists: [
      {
        question: 'How does Y-Fast Trie fix X-Fast Trie’s O(N·w) space and O(w) updates?',
        invariantShift: 'Partition sorted keys into Θ(w)-sized balanced BST groups and put only 1 representative per group into the X-Fast Trie.',
        complexityImpact: 'O(N) space and O(log w) insert, delete, predecessor, and successor.',
      },
    ],
  },
  'range-tree-2d': {
    algorithmId: 'range-tree-2d',
    simpleAnalogy: 'Filing customers alphabetically by last name, and inside every filing-cabinet drawer keeping a pre-sorted list by age so any (name, age) range only checks a few drawers.',
    interviewScript30s: '"A 2D Range Tree builds a balanced x-BST where each node stores a y-sorted list of its subtree points. Any [x1, x2] strip decomposes into O(log N) canonical nodes; binary searching [y1, y2] gives guaranteed O(log² N + k) reporting—or O(log N + k) with fractional cascading."',
    chooseWhen: 'Exact worst-case orthogonal rectangle reporting/counting where KD-Tree degrades to O(√N + k).',
    avoidWhen: 'Dynamic point insertions/deletions or circular nearest-neighbor queries.',
    followUpTwists: [
      {
        question: 'How does fractional cascading remove one log N factor?',
        invariantShift: 'Store forward pointers from each parent y-array element into its left and right child y-arrays so y is binary-searched only once.',
        complexityImpact: 'Query improves from O(log² N + k) to O(log N + k).',
      },
    ],
  },
};

export const MIT_6851_METADATA: Record<string, AlgorithmUpgradeAndArchitectSpec> = {
  'dynamic-lca': {
    algorithmId: 'dynamic-lca',
    brute: { label: 'Brute Force', approach: 'Walk parent pointers of u and v up to root on every query.', time: 'O(Q · N)', space: 'O(N)', bottleneckOrWin: 'Linear on deep growing chains.' },
    better: { label: 'Better', approach: 'Online binary lifting jump table.', time: 'O(log N) add & query', space: 'O(N log N)', bottleneckOrWin: 'Zero rebuilds, 20 lines of code.' },
    optimal: { label: 'Optimal (Gabow 2016)', approach: 'Heavy-path + order-maintenance + multilevel indirection.', time: 'O(log N) amort. add · O(1) query', space: 'O(N)', bottleneckOrWin: 'Constant worst-case LCA queries on growing trees.' },
    codeLevelDfd: 'addLeaf(p) → append depth[p]+1 → fill up[v][k]=up[up[v][k-1]][k-1] → lca(u,v) equalizes depth & lifts together.',
    realWorldUseCases: ['Git merge-base queries on growing commit DAGs', 'Incremental DOM/filesystem ancestor queries'],
    challengesFaced: ['Forgetting -1 sentinel check before indexing `up[mid][k-1]` when near root.'],
  },
  'cache-oblivious-veb-layout': {
    algorithmId: 'cache-oblivious-veb-layout',
    brute: { label: 'Brute Force', approach: 'Pointer-chasing heap/BFS BST layout.', time: 'O(log N) cache misses', space: 'O(N)', bottleneckOrWin: 'Every step near the leaves misses cache.' },
    better: { label: 'Better', approach: 'Cache-aware B-Tree tuned to one block size B.', time: 'O(log_B N) for tuned B', space: 'O(N)', bottleneckOrWin: 'Needs hardware-specific B constant.' },
    optimal: { label: 'Optimal', approach: 'Recursive van Emde Boas tree layout.', time: 'O(log_B N) for ALL B', space: 'O(N)', bottleneckOrWin: 'Optimal simultaneously across L1/L2/L3/TLB/disk.' },
    codeLevelDfd: 'buildBst → split height at ceil(h/2) → emit top subtree → recurse bottom subtrees → remap child indices.',
    realWorldUseCases: ['Cache-oblivious database/columnar indexes', 'BLAS-style recursive matrix transpose & FFT'],
    challengesFaced: ['Handling non-power-of-2 tree heights cleanly without leaving dangling child indices.'],
  },
  'dynamic-euler-tour-tree': {
    algorithmId: 'dynamic-euler-tour-tree',
    brute: { label: 'Brute Force', approach: 'Run fresh BFS/DFS per connectivity query after edge edits.', time: 'O(Q · (V + E))', space: 'O(V + E)', bottleneckOrWin: 'Too slow on large dynamic forests.' },
    better: { label: 'Better', approach: 'Union-Find (DSU) for link-only forests.', time: 'O(α(N))', space: 'O(N)', bottleneckOrWin: 'Cannot support edge deletions (cut).' },
    optimal: { label: 'Optimal', approach: 'Join/Split Skip-List Euler Tour Tree (arXiv:1810.10738).', time: 'O(log N) seq · O(k log(1+N/k)) batch', space: 'O(N)', bottleneckOrWin: 'Supports dynamic link, cut, and parallel batch updates.' },
    codeLevelDfd: 'verts → skip-list towers → link reroutes & joins with (u→v)/(v→u) → cut splits inner tour & splices ends.',
    realWorldUseCases: ['Parallel dynamic spanning forests', 'Real-time network topology connectivity'],
    challengesFaced: ['Reordering e1/e2 before splitting during cut() so inner vs outer segments splice cleanly.'],
  },
  'xy-fast-trie': {
    algorithmId: 'xy-fast-trie',
    brute: { label: 'Brute Force', approach: 'Linear scan over unsorted integer array.', time: 'O(N)', space: 'O(N)', bottleneckOrWin: 'Scans every key per predecessor query.' },
    better: { label: 'Better', approach: 'Balanced BST (TreeSet / RB-Tree).', time: 'O(log N)', space: 'O(N)', bottleneckOrWin: 'Logarithmic in element count N.' },
    optimal: { label: 'Optimal', approach: 'X-Fast Trie (and Y-Fast with Θ(w) BST buckets).', time: 'O(log w) = O(log log U)', space: 'O(N·w) / O(N)', bottleneckOrWin: 'Exponentially faster than O(log N) for dense w-bit universes.' },
    codeLevelDfd: 'Hash w+1 prefix levels → binary-search deepest matching prefix → jump to subtree min/max → step prev/next.',
    realWorldUseCases: ['Fixed-width integer routing & scheduling indexes', 'High-frequency event-time predecessor lookup'],
    challengesFaced: ['Handling unsigned right shifts (`>>>` in Java/JS) and `shift == w` edge cases safely.'],
  },
  'range-tree-2d': {
    algorithmId: 'range-tree-2d',
    brute: { label: 'Brute Force', approach: 'Check every point (x, y) against [x1, x2] × [y1, y2].', time: 'O(Q · N)', space: 'O(1)', bottleneckOrWin: 'Linear scan per rectangle query.' },
    better: { label: 'Better', approach: 'KD-Tree spatial pruning.', time: 'O(√N + k) worst case', space: 'O(N)', bottleneckOrWin: 'Fast on average, quadratic-like on thin strips.' },
    optimal: { label: 'Optimal', approach: '2D Range Tree (+ fractional cascading).', time: 'O(log² N + k) / O(log N + k)', space: 'O(N log N)', bottleneckOrWin: 'Guaranteed polylog worst-case orthogonal queries.' },
    codeLevelDfd: 'Sort by x → build balanced x-BST → bottom-up merge sorted y-arrays → canonical x-nodes → binary-search [y1, y2].',
    realWorldUseCases: ['2D geospatial viewport bounding-box search', 'Database compound-index (x, y) range scans'],
    challengesFaced: ['Keeping duplicate x-coordinates clean via inclusive/tie-broken `(x, y)` ordering.'],
  },
};
