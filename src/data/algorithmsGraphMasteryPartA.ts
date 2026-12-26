import type { AlgorithmDefinition } from './algorithmsCatalog';
import type { AlgorithmPracticeSpec } from './algorithmsPracticeExtras';
import type { AlgorithmTutorGuide } from './algorithmTutorGuides';
import type { AlgorithmUpgradeAndArchitectSpec } from './algorithmUpgradeLadders';

export const GRAPH_MASTERY_A_ALGORITHMS: AlgorithmDefinition[] = [
  // 1. Domain 1: Graph Fundamentals & CSR (Compressed Sparse Row)
  {
    id: 'csr-graph-representation',
    name: 'CSR Graph Representation & Taxonomy',
    shortName: 'CSR Graph',
    category: 'Tree & Graph Traversal',
    visualType: 'graph-topo',
    tagline: 'Pack sparse adjacency lists into two flat cache-friendly arrays (row_ptr + col_idx) for high-performance graph scans.',
    timeComplexity: 'O(V + E) build · O(deg(u)) neighbor scan',
    spaceComplexity: 'O(V + E) flat arrays (zero pointer overhead)',
    complexityLeap: 'Adjacency Matrix O(V²) waste → Adjacency List O(V + E) → CSR flat arrays (zero heap fragmentation)',
    coreIdea:
      'Graph fundamentals span types (directed/undirected, weighted/unweighted, DAG, simple vs multigraph, complete K_n, bipartite, planar, hypergraphs) and storage formats (Adjacency Matrix, Adjacency List, Edge List, and Compressed Sparse Row). CSR concatenates every vertex’s outgoing edges into one contiguous col_idx array and records each slice boundary in row_ptr[u..u+1], giving sequential CPU cache locality across millions of edges.',
    mentalModelSteps: [
      'Count out-degree of each vertex u into row_ptr[u + 1].',
      'Compute prefix sums over row_ptr so row_ptr[u] marks the start index of u’s neighbors.',
      'Scatter each edge (u, v, w) into col_idx[cursor[u]] and weights[cursor[u]], incrementing cursor[u].',
      'Iterate neighbors of u with a tight flat loop: for i in row_ptr[u] .. row_ptr[u+1] - 1.',
    ],
    loopInvariant: 'After prefix sums, row_ptr[u + 1] - row_ptr[u] equals deg+(u) for every vertex 0 <= u < V.',
    whenToUse: [
      'Large static sparse graphs (road networks, web graphs, GPU/HPC BFS and PageRank)',
      'Choosing between Matrix (dense / O(1) edge check), List (dynamic sparse), Edge List (Kruskal / Bellman-Ford), and CSR (static high-throughput)',
    ],
    whenItFails: 'Poor fit for frequent dynamic edge insertions or deletions (shifting flat arrays costs O(V + E)); use Adjacency List or dynamic hash sets instead.',
    linkedTopics: ['Graphs & Topo Sort', 'Arrays & Prefix Sum'],
    linkedProblemSlugs: ['clone-graph', 'number-of-islands'],
    templates: {
      python: `def build_csr(n: int, edges: list[tuple[int, int, int]]):
    deg = [0] * n
    for u, _, _ in edges:
        deg[u] += 1
    row_ptr = [0] * (n + 1)
    for u in range(n):
        row_ptr[u + 1] = row_ptr[u] + deg[u]
    col_idx = [0] * len(edges)
    weights = [0] * len(edges)
    cursor = row_ptr[:-1]
    for u, v, w in edges:
        pos = cursor[u]
        col_idx[pos] = v
        weights[pos] = w
        cursor[u] += 1
    return row_ptr, col_idx, weights

def neighbors_of(u: int, row_ptr, col_idx, weights):
    return [(col_idx[i], weights[i]) for i in range(row_ptr[u], row_ptr[u + 1])]`,
      js: `function buildCSR(n, edges) {
  const rowPtr = new Int32Array(n + 1);
  for (const [u] of edges) rowPtr[u + 1]++;
  for (let u = 0; u < n; u++) rowPtr[u + 1] += rowPtr[u];
  const colIdx = new Int32Array(edges.length);
  const weights = new Int32Array(edges.length);
  const cursor = rowPtr.slice(0, n);
  for (const [u, v, w] of edges) {
    const pos = cursor[u]++;
    colIdx[pos] = v;
    weights[pos] = w ?? 1;
  }
  return { rowPtr: Array.from(rowPtr), colIdx: Array.from(colIdx), weights: Array.from(weights) };
}`,
      java: `class CSRGraph {
    final int n;
    final int[] rowPtr, colIdx, weights;

    CSRGraph(int n, int[][] edges) {
        this.n = n;
        this.rowPtr = new int[n + 1];
        for (int[] e : edges) rowPtr[e[0] + 1]++;
        for (int u = 0; u < n; u++) rowPtr[u + 1] += rowPtr[u];
        this.colIdx = new int[edges.length];
        this.weights = new int[edges.length];
        int[] cursor = Arrays.copyOf(rowPtr, n);
        for (int[] e : edges) {
            int pos = cursor[e[0]]++;
            colIdx[pos] = e[1];
            weights[pos] = e.length > 2 ? e[2] : 1;
        }
    }

    int outDegree(int u) {
        return rowPtr[u + 1] - rowPtr[u];
    }

    int[] neighbors(int u) {
        return Arrays.copyOfRange(colIdx, rowPtr[u], rowPtr[u + 1]);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Count Out-Degrees Across Directed Edges',
        explanation: 'Edges: (0→1), (0→2), (1→2), (2→3). Out-degrees are [2, 1, 1, 0].',
        invariantCheck: 'Sum of out-degrees equals E = 4.',
        variables: [{ name: 'deg', value: '[2, 1, 1, 0]' }, { name: 'E', value: '4' }],
        activeNodes: ['0', '1', '2'],
        nodeBadges: { '0': 'd=2', '1': 'd=1', '2': 'd=1', '3': 'd=0' },
        array: [0, 2, 1, 1, 0],
        graphSpec: {
          caption: 'Sparse Graph (V=4, E=4) -> CSR',
          nodes: [{ id: '0', x: 70, y: 110 }, { id: '1', x: 195, y: 55 }, { id: '2', x: 195, y: 165 }, { id: '3', x: 335, y: 165 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '1', v: '2' }, { u: '2', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Prefix Sum Builds Slice Boundaries (row_ptr)',
        explanation: 'row_ptr = [0, 2, 3, 4, 4] reserves slice [row_ptr[u] .. row_ptr[u+1]) for each vertex u.',
        invariantCheck: 'row_ptr is monotonically non-decreasing with row_ptr[V] = E.',
        variables: [{ name: 'row_ptr', value: '[0, 2, 3, 4, 4]' }],
        activeNodes: ['0'],
        array: [0, 2, 3, 4, 4],
        matchedIndices: [0, 1],
      },
      {
        step: 3,
        title: 'Pack Neighbors Into Contiguous col_idx',
        explanation: 'col_idx = [1, 2, 2, 3]. Scanning node 0 reads col_idx[0..2) = [1, 2] in one cache line.',
        invariantCheck: 'Every outgoing edge appears exactly once inside its owner slice.',
        variables: [{ name: 'col_idx', value: '[1, 2, 2, 3]' }, { name: 'slice(0)', value: '[1, 2]' }],
        activeNodes: ['0', '1', '2'],
        array: [1, 2, 2, 3],
        matchedIndices: [0, 1],
      },
    ],
  },

  // 2. Domain 2: IDDFS & IDA* (Iterative Deepening / Heuristic Search)
  {
    id: 'iddfs-ida-star',
    name: 'IDDFS & IDA* (Memory-Optimal Search)',
    shortName: 'IDDFS / IDA*',
    category: 'Tree & Graph Traversal',
    visualType: 'dfs-stack',
    tagline: 'Combine BFS shortest-path guarantees with DFS O(d) memory by deepening depth/f-cost limits iteratively.',
    timeComplexity: 'O(b^d) (constant overhead factor ≈ b/(b-1))',
    spaceComplexity: 'O(d) call stack (vs BFS/A* O(b^d) RAM)',
    complexityLeap: 'BFS/A* O(b^d) memory exhaustion → IDDFS/IDA* O(d) linear stack with optimal shallowest/cheapest path',
    coreIdea:
      'BFS and A* find optimal paths but explode memory storing the entire frontier. IDDFS runs depth-limited DFS for limit = 0, 1, 2, ... so the shallowest goal is guaranteed first using only O(d) RAM. IDA* applies the exact same idea with an admissible heuristic bound f(n) = g(n) + h(n) <= threshold, jumping threshold to the smallest pruned f-value on each iteration. (On uniform 2D grids, Jump Point Search further prunes symmetric straight/diagonal paths.)',
    mentalModelSteps: [
      'Initialize bound = h(start) (or depth = 0 for uninformed IDDFS).',
      'Run DFS expanding only states with f(n) = g(n) + h(n) <= bound.',
      'Track the minimum f-value that exceeded bound during this pass.',
      'If goal is found return optimal cost; else raise bound to minExceeded and repeat.',
    ],
    loopInvariant: 'No solution exists with total cost strictly less than the current threshold bound.',
    whenToUse: [
      'Massive state spaces (15-puzzle, Rubik’s cube, game trees) where A*/BFS runs out of RAM',
      'Finding shallowest goal when branching factor b >= 2 makes re-visiting upper levels cheap',
    ],
    whenItFails: 'Graphs with tiny cycles and no ancestor check, or huge numbers of distinct fractional edge weights (IDA* raises threshold too slowly).',
    linkedTopics: ['Graphs & Topo Sort', 'Backtracking & Tries'],
    linkedProblemSlugs: ['word-ladder', 'shortest-path-in-binary-matrix'],
    templates: {
      python: `def iddfs(adj: list[list[int]], start: int, goal: int, max_depth: int) -> list[int]:
    def dls(u: int, depth: int, path: list[int], on_path: set[int]):
        if u == goal:
            return path[:]
        if depth == 0:
            return None
        for v in adj[u]:
            if v not in on_path:
                on_path.add(v)
                path.append(v)
                res = dls(v, depth - 1, path, on_path)
                if res is not None:
                    return res
                path.pop()
                on_path.remove(v)
        return None

    for limit in range(max_depth + 1):
        found = dls(start, limit, [start], {start})
        if found is not None:
            return found
    return []`,
      js: `function iddfsPath(n, edges, start, goal, maxDepth) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const onPath = new Set([start]);
  const path = [start];
  const dls = (u, rem) => {
    if (u === goal) return path.slice();
    if (rem === 0) return null;
    for (const v of adj[u]) {
      if (onPath.has(v)) continue;
      onPath.add(v); path.push(v);
      const hit = dls(v, rem - 1);
      if (hit) return hit;
      path.pop(); onPath.delete(v);
    }
    return null;
  };
  for (let limit = 0; limit <= maxDepth; limit++) {
    const res = dls(start, limit);
    if (res) return res;
  }
  return [];
}`,
      java: `class IDDFS {
    static List<Integer> findPath(List<List<Integer>> adj, int start, int goal, int maxDepth) {
        Set<Integer> onPath = new HashSet<>();
        List<Integer> path = new ArrayList<>();
        onPath.add(start);
        path.add(start);
        for (int limit = 0; limit <= maxDepth; limit++) {
            List<Integer> found = dls(adj, start, goal, limit, path, onPath);
            if (found != null) return found;
        }
        return List.of();
    }

    private static List<Integer> dls(List<List<Integer>> adj, int u, int goal, int rem,
                                     List<Integer> path, Set<Integer> onPath) {
        if (u == goal) return new ArrayList<>(path);
        if (rem == 0) return null;
        for (int v : adj.get(u)) {
            if (!onPath.add(v)) continue;
            path.add(v);
            List<Integer> hit = dls(adj, v, goal, rem - 1, path, onPath);
            if (hit != null) return hit;
            path.remove(path.size() - 1);
            onPath.remove(v);
        }
        return null;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Iteration limit = 0: Only Start Checked',
        explanation: 'Start node 0 is not goal 4. Return immediately with O(1) stack.',
        invariantCheck: 'No path of length <= 0 reaches goal 4.',
        variables: [{ name: 'limit', value: '0' }, { name: 'stack', value: '[0]' }],
        activeNodes: ['0'],
        stackItems: [{ label: '0', active: true }],
        graphSpec: {
          caption: 'IDDFS Depth Limit = 0',
          nodes: [{ id: '0', x: 75, y: 110 }, { id: '1', x: 185, y: 60 }, { id: '2', x: 185, y: 160 }, { id: '3', x: 300, y: 60 }, { id: '4', x: 300, y: 160 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '1', v: '3' }, { u: '2', v: '4' }],
        },
      },
      {
        step: 2,
        title: 'Iteration limit = 1: Frontier Depth 1 Explored',
        explanation: 'Explores 0→1 and 0→2, backtracks, never stores both branches simultaneously.',
        invariantCheck: 'Peak stack size is 2 (linear in depth).',
        variables: [{ name: 'limit', value: '1' }, { name: 'visited', value: '0, 1, 2' }],
        activeNodes: ['1', '2'],
        stackItems: [{ label: '0' }, { label: '2', active: true }],
      },
      {
        step: 3,
        title: 'Iteration limit = 2: Optimal Goal 4 Found',
        explanation: 'DFS hits 0→2→4 at depth 2 — guaranteed shortest hop count just like BFS.',
        invariantCheck: 'Goal discovered on minimal limit = 2.',
        variables: [{ name: 'limit', value: '2' }, { name: 'path', value: '[0, 2, 4]' }],
        activeNodes: ['0', '2', '4'],
        stackItems: [{ label: '0' }, { label: '2' }, { label: '4', active: true }],
      },
    ],
  },

  // 3. Domain 3: SPFA, Dial's Algorithm & DAG Shortest Path
  {
    id: 'spfa-dial-dag-shortest',
    name: 'SPFA, Dial’s Buckets & DAG Shortest Path',
    shortName: 'SPFA / Dial / DAG',
    category: 'Advanced Graph Algorithms',
    visualType: 'dijkstra-graph',
    tagline: 'Specialized SSSP accelerators: O(V+E) on DAGs, O(V·C+E) Dial buckets for tiny weights, and queue-driven SPFA.',
    timeComplexity: 'DAG: O(V+E) · Dial: O(V·C+E) · SPFA: O(V·E) worst',
    spaceComplexity: 'O(V + E) (Dial adds O(V·C) or circular C+1 buckets)',
    complexityLeap: 'Generic Bellman-Ford O(V·E) → SPFA (relax only active nodes) / Dial (zero heap log V) / DAG O(V+E)',
    coreIdea:
      'Three targeted shortest-path optimizations: (1) On a DAG, relaxing vertices in topological order handles negative weights in strict O(V + E) without cycles; (2) Dial’s Algorithm replaces Dijkstra’s heap with circular buckets 0..C when non-negative integer edge weights are <= C; (3) SPFA improves Bellman-Ford in practice by queuing only vertices whose distance strictly decreased (still O(V·E) worst case, so avoid on adversarial inputs).',
    mentalModelSteps: [
      'If graph is acyclic (DAG): run Kahn’s topo sort and relax each edge once -> O(V + E).',
      'If weights are non-negative integers <= small C: push vertices into Dial buckets[dist % (C + 1)].',
      'If negative weights exist without guaranteed acyclicity: run SPFA and track relaxCount[v] >= V for negative cycles.',
    ],
    loopInvariant: 'Every vertex still needing to propagate a shorter distance is currently marked in the SPFA queue (or unprocessed topo/bucket slot).',
    whenToUse: [
      'Task scheduling / critical path / DAG shortest paths (handles negative edges cleanly in O(V+E))',
      'Bounded small integer weights 0..C where heap log V overhead matters (Dial’s Algorithm)',
      'Average-case sparse graphs with negative edges + cycle detection (SPFA)',
    ],
    whenItFails: 'SPFA degrades to O(V·E) on grid/chain-star anti-SPFA graphs; use Dijkstra for non-negative general weights and Bellman-Ford for strict worst-case guarantees.',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['network-delay-time', 'cheapest-flights-within-k-stops'],
    templates: {
      python: `from collections import deque

def spfa(n: int, edges: list[tuple[int, int, int]], src: int):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
    INF = 10**18
    dist = [INF] * n
    dist[src] = 0
    in_q = [False] * n
    cnt = [0] * n
    q = deque([src])
    in_q[src] = True
    while q:
        u = q.popleft()
        in_q[u] = False
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if not in_q[v]:
                    q.append(v)
                    in_q[v] = True
                    cnt[v] += 1
                    if cnt[v] >= n:
                        return None  # Negative cycle reachable from src
    return dist`,
      js: `function spfaShortestPaths(n, edges, src) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  const inQ = new Uint8Array(n);
  const cnt = new Int32Array(n);
  dist[src] = 0;
  const q = [src];
  let head = 0;
  inQ[src] = 1;
  while (head < q.length) {
    const u = q[head++];
    inQ[u] = 0;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        if (!inQ[v]) {
          q.push(v);
          inQ[v] = 1;
          if (++cnt[v] >= n) return null; // Negative cycle
        }
      }
    }
  }
  return dist;
}`,
      java: `class SPFAShortestPath {
    static final long INF = Long.MAX_VALUE / 4;

    static long[] spfa(int n, int[][] edges, int src) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(new int[]{e[1], e[2]});
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        boolean[] inQ = new boolean[n];
        int[] count = new int[n];
        Deque<Integer> q = new ArrayDeque<>();
        q.offer(src);
        inQ[src] = true;
        while (!q.isEmpty()) {
            int u = q.poll();
            inQ[u] = false;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    if (!inQ[v]) {
                        q.offer(v);
                        inQ[v] = true;
                        if (++count[v] >= n) return null; // Negative cycle
                    }
                }
            }
        }
        return dist;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Seed Queue with Source 0 (dist = 0)',
        explanation: 'Only vertex 0 enters the SPFA queue instead of relaxing every edge blindly.',
        invariantCheck: 'All active improvements live inside the queue.',
        variables: [{ name: 'queue', value: '[0]' }, { name: 'dist', value: '[0, ∞, ∞, ∞]' }],
        activeNodes: ['0'],
        nodeBadges: { '0': '0', '1': '∞', '2': '∞', '3': '∞' },
        graphSpec: {
          caption: 'SPFA Relaxation Queue (with negative edge 1->2)',
          nodes: [{ id: '0', x: 70, y: 110 }, { id: '1', x: 200, y: 55 }, { id: '2', x: 200, y: 165 }, { id: '3', x: 340, y: 110 }],
          edges: [{ u: '0', v: '1', label: '4' }, { u: '0', v: '2', label: '5' }, { u: '1', v: '2', label: '-2' }, { u: '2', v: '3', label: '1' }],
        },
      },
      {
        step: 2,
        title: 'Pop 0 -> Relax 1 (4) and 2 (5)',
        explanation: 'Edges (0,1,4) and (0,2,5) both improve; push 1 and 2 onto queue.',
        invariantCheck: 'inQueue prevents duplicate enqueues.',
        variables: [{ name: 'queue', value: '[1, 2]' }, { name: 'dist', value: '[0, 4, 5, ∞]' }],
        activeNodes: ['1', '2'],
        nodeBadges: { '0': '0', '1': '4', '2': '5', '3': '∞' },
      },
      {
        step: 3,
        title: 'Negative Edge 1->2 Improves 2 (5 -> 2) & 3 (3)',
        explanation: 'Vertex 2 relaxes to 2 via 0→1→2 and re-enters the queue, immediately updating 3 to 3.',
        invariantCheck: 'Every relaxation count stays < V (no negative cycle).',
        variables: [{ name: 'dist', value: '[0, 4, 2, 3]' }, { name: 'negCycle', value: 'false' }],
        activeNodes: ['2', '3'],
        nodeBadges: { '0': '0', '1': '4', '2': '2', '3': '3' },
      },
    ],
  },

  // 4. Domain 3: Yen's K-Shortest Loopless Paths
  {
    id: 'yens-k-shortest-paths',
    name: 'Yen’s Algorithm (K-Shortest Loopless Paths)',
    shortName: 'Yen’s K-SP',
    category: 'Advanced Graph Algorithms',
    visualType: 'dijkstra-graph',
    tagline: 'Find the top K distinct simple (loopless) shortest paths by branching spur paths off previously accepted routes.',
    timeComplexity: 'O(K · V · (E + V log V))',
    spaceComplexity: 'O(K · V + E)',
    complexityLeap: 'Naive all-simple-paths DFS O(V!) → Yen’s systematic spur-node deviation search',
    coreIdea:
      'To find the K-th shortest loopless path after accepting P_0..P_{k-1}, pick each vertex i (the spur node) along P_{k-1}. Keep rootPath = P_{k-1}[0..i], temporarily ban edges leaving i that already match any prior accepted path sharing rootPath, ban vertices in rootPath[0..i-1] to guarantee simplicity, and run Dijkstra from i to target. Store candidate rootPath + spurPath in a min-heap.',
    mentalModelSteps: [
      'Find P_0 using standard Dijkstra from source to target.',
      'For each accepted path P_{k-1} and each spur index i along it:',
      'Block outgoing edges sharing the identical prefix AND block earlier root vertices to stay loopless.',
      'Run Dijkstra(spurNode, target), concatenate root + spur, push unique candidates to heap, pop minimum as P_k.',
    ],
    loopInvariant: 'Every candidate in the min-heap is a simple s→t path distinct from all accepted paths A[0..k-1].',
    whenToUse: [
      'Google Maps / transit routing showing 3 alternate simple routes',
      'Redundant network failover routing where loops are forbidden',
    ],
    whenItFails: 'Graphs with negative edge weights (replace inner Dijkstra with Bellman-Ford/SPFA) or if cycles are allowed (use Eppstein’s faster O(E + V log V + K) algorithm).',
    linkedTopics: ['Union-Find & Shortest Path', 'Heaps & Intervals'],
    linkedProblemSlugs: ['network-delay-time'],
    templates: {
      python: `import heapq

def yens_k_shortest(n: int, edges: list[tuple[int, int, int]], src: int, dst: int, k: int):
    adj = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))

    def dijkstra(s: int, t: int, banned_nodes: set[int], banned_edges: set[tuple[int, int]]):
        dist = {s: 0}
        prev = {}
        pq = [(0, s)]
        while pq:
            d, u = heapq.heappop(pq)
            if d != dist.get(u):
                continue
            if u == t:
                path = []
                cur = t
                while cur in prev or cur == s:
                    path.append(cur)
                    if cur == s:
                        break
                    cur = prev[cur]
                return d, path[::-1]
            for v, w in adj[u]:
                if v in banned_nodes or (u, v) in banned_edges:
                    continue
                nd = d + w
                if nd < dist.get(v, 10**18):
                    dist[v] = nd
                    prev[v] = u
                    heapq.heappush(pq, (nd, v))
        return None

    first = dijkstra(src, dst, set(), set())
    if not first:
        return []
    accepted = [first]
    seen = {tuple(first[1])}
    cands = []
    for _ in range(1, k):
        last_path = accepted[-1][1]
        for i in range(len(last_path) - 1):
            spur = last_path[i]
            root = last_path[:i + 1]
            banned_edges = set()
            for _, p in accepted:
                if len(p) > i and p[:i + 1] == root:
                    banned_edges.add((p[i], p[i + 1]))
            banned_nodes = set(root[:-1])
            spur_res = dijkstra(spur, dst, banned_nodes, banned_edges)
            if spur_res:
                total = root[:-1] + spur_res[1]
                key = tuple(total)
                if key not in seen:
                    seen.add(key)
                    root_cost = 0
                    for j in range(i):
                        for v, w in adj[root[j]]:
                            if v == root[j + 1]:
                                root_cost += w
                                break
                    heapq.heappush(cands, (root_cost + spur_res[0], total))
        if not cands:
            break
        accepted.append(heapq.heappop(cands))
    return accepted`,
      js: `function yensKShortestCosts(n, edges, src, dst, k) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dijkstra = (s, t, bNodes, bEdges) => {
    const dist = new Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1);
    const vis = new Uint8Array(n); dist[s] = 0;
    for (let it = 0; it < n; it++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] === Infinity || u === t) break;
      vis[u] = 1;
      for (const [v, w] of adj[u]) {
        if (bNodes.has(v) || bEdges.has(u + ',' + v)) continue;
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      }
    }
    if (dist[t] === Infinity) return null;
    const path = []; for (let c = t; c !== -1; c = prev[c]) path.push(c);
    return { cost: dist[t], path: path.reverse() };
  };
  const edgeCost = (u, v) => adj[u].find(([x]) => x === v)[1];
  const first = dijkstra(src, dst, new Set(), new Set());
  if (!first) return [];
  const accepted = [first], seen = new Set([first.path.join(',')]), cands = [];
  for (let idx = 1; idx < k; idx++) {
    const last = accepted[accepted.length - 1].path;
    for (let i = 0; i < last.length - 1; i++) {
      const root = last.slice(0, i + 1), bEdges = new Set(), bNodes = new Set(root.slice(0, -1));
      for (const { path } of accepted) {
        if (path.length > i && root.every((x, r) => path[r] === x)) bEdges.add(path[i] + ',' + path[i + 1]);
      }
      const spur = dijkstra(last[i], dst, bNodes, bEdges);
      if (spur) {
        const full = root.slice(0, -1).concat(spur.path), key = full.join(',');
        if (!seen.has(key)) {
          seen.add(key);
          let rc = 0; for (let j = 0; j < i; j++) rc += edgeCost(root[j], root[j + 1]);
          cands.push({ cost: rc + spur.cost, path: full });
        }
      }
    }
    if (!cands.length) break;
    cands.sort((a, b) => a.cost - b.cost);
    accepted.push(cands.shift());
  }
  return accepted.map((x) => x.cost);
}`,
      java: `class YensKShortest {
    static List<Integer> kShortestCosts(int n, int[][] edges, int src, int dst, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(new int[]{e[1], e[2]});
        int[] first = dijkstra(n, adj, src, dst, Set.of(), Set.of());
        if (first == null) return List.of();
        List<List<Integer>> paths = new ArrayList<>();
        List<Integer> costs = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        List<Integer> p0 = decode(first);
        paths.add(p0); costs.add(first[0]); seen.add(p0.toString());
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        List<List<Integer>> candPaths = new ArrayList<>();
        for (int it = 1; it < k; it++) {
            List<Integer> last = paths.get(paths.size() - 1);
            for (int i = 0; i < last.size() - 1; i++) {
                List<Integer> root = last.subList(0, i + 1);
                Set<Long> bEdges = new HashSet<>();
                for (List<Integer> ap : paths) {
                    if (ap.size() > i && ap.subList(0, i + 1).equals(root)) {
                        bEdges.add(((long) ap.get(i) << 32) | (ap.get(i + 1) & 0xffffffffL));
                    }
                }
                Set<Integer> bNodes = new HashSet<>(root.subList(0, i));
                int[] sp = dijkstra(n, adj, last.get(i), dst, bNodes, bEdges);
                if (sp != null) {
                    List<Integer> full = new ArrayList<>(root.subList(0, i));
                    full.addAll(decode(sp));
                    if (seen.add(full.toString())) {
                        int rc = 0;
                        for (int j = 0; j < i; j++) {
                            int u = root.get(j), v = root.get(j + 1);
                            for (int[] e : adj.get(u)) if (e[0] == v) { rc += e[1]; break; }
                        }
                        pq.offer(new int[]{rc + sp[0], candPaths.size()});
                        candPaths.add(full);
                    }
                }
            }
            if (pq.isEmpty()) break;
            int[] best = pq.poll();
            costs.add(best[0]);
            paths.add(candPaths.get(best[1]));
        }
        return costs;
    }

    private static List<Integer> decode(int[] packed) {
        List<Integer> p = new ArrayList<>();
        for (int i = 1; i < packed.length; i++) p.add(packed[i]);
        return p;
    }

    private static int[] dijkstra(int n, List<List<int[]>> adj, int s, int t, Set<Integer> bNodes, Set<Long> bEdges) {
        int[] dist = new int[n], prev = new int[n];
        Arrays.fill(dist, 1_000_000_000); Arrays.fill(prev, -1);
        dist[s] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, s});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll(); int d = cur[0], u = cur[1];
            if (d != dist[u]) continue;
            if (u == t) break;
            for (int[] e : adj.get(u)) {
                int v = e[0], w = e[1];
                long key = ((long) u << 32) | (v & 0xffffffffL);
                if (bNodes.contains(v) || bEdges.contains(key)) continue;
                if (d + w < dist[v]) { dist[v] = d + w; prev[v] = u; pq.offer(new int[]{dist[v], v}); }
            }
        }
        if (dist[t] >= 1_000_000_000) return null;
        List<Integer> rev = new ArrayList<>();
        for (int c = t; c != -1; c = prev[c]) rev.add(c);
        Collections.reverse(rev);
        int[] out = new int[rev.size() + 1]; out[0] = dist[t];
        for (int i = 0; i < rev.size(); i++) out[i + 1] = rev.get(i);
        return out;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Accept P0: Optimal Shortest Path 0→1→3 (Cost 4)',
        explanation: 'Standard Dijkstra finds P0 = [0, 1, 3] with cost 4.',
        invariantCheck: 'A[0] is guaranteed globally shortest.',
        variables: [{ name: 'accepted', value: '[[0,1,3]:4]' }],
        activeNodes: ['0', '1', '3'],
        graphSpec: {
          caption: 'Yen’s K-Shortest Loopless Paths',
          nodes: [{ id: '0', x: 70, y: 110 }, { id: '1', x: 200, y: 55 }, { id: '2', x: 200, y: 165 }, { id: '3', x: 340, y: 110 }],
          edges: [{ u: '0', v: '1', label: '2' }, { u: '1', v: '3', label: '2' }, { u: '0', v: '2', label: '3' }, { u: '2', v: '3', label: '2' }, { u: '1', v: '2', label: '1' }],
        },
      },
      {
        step: 2,
        title: 'Branch Spur Paths at Node 0 and Node 1',
        explanation: 'Banning (0,1) produces [0,2,3] (cost 5). Banning (1,3) produces [0,1,2,3] (cost 5).',
        invariantCheck: 'Both spur paths are strictly simple and distinct from P0.',
        variables: [{ name: 'candidates', value: '[0,2,3]:5, [0,1,2,3]:5' }],
        activeNodes: ['0', '2', '3'],
      },
      {
        step: 3,
        title: 'Pop P1 (Cost 5) from Min-Heap',
        explanation: 'Top 2 loopless routes returned cleanly in non-decreasing cost order.',
        invariantCheck: 'Accepted paths contain zero duplicates and zero cycles.',
        variables: [{ name: 'result', value: '[4, 5]' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 5. Domain 4: DSU with Rollbacks & Block-Cut Tree (Biconnected Components)
  {
    id: 'dsu-rollback-block-cut',
    name: 'DSU with Rollbacks & Biconnected Components',
    shortName: 'Rollback DSU',
    category: 'Advanced Graph Algorithms',
    visualType: 'union-find',
    tagline: 'Undo union operations in O(1) via an explicit history stack for offline dynamic connectivity and divide-and-conquer on time.',
    timeComplexity: 'O(log N) find & union · O(1) rollback',
    spaceComplexity: 'O(N + Q) stack history',
    complexityLeap: 'Path-compressed DSU (irreversible) → Union-by-size + undo stack (reversible in O(1))',
    coreIdea:
      'Path compression rewrites many parent pointers, destroying undo history. DSU with Rollbacks keeps union-by-size ONLY (depth <= log2 N), records each merged pair (child, parent, prevSize) onto a history stack, and undoes back to any snapshot in O(1) per merge. Paired with segment-tree-over-time (offline dynamic connectivity) or biconnected components (Block-Cut Tree collapsing edges between articulation points), it handles edge additions and deletions cleanly.',
    mentalModelSteps: [
      'Disable path compression in find(x): walk parent pointers in O(log N).',
      'On union(u, v): always attach smaller tree under larger; push (smaller, larger) onto stack.',
      'Save snapshot = stack.length before exploring a branch or recursive call.',
      'On rollback(snapshot): pop entries, restoring parent[small] = small and size[big] -= size[small].',
    ],
    loopInvariant: 'Tree height is strictly <= floor(log2 N) and history stack mirrors exact sequence of un-rolled-back merges.',
    whenToUse: [
      'Offline dynamic graph connectivity (edges have lifetimes [l, r] inserted into a segment tree over time)',
      'Backtracking/DFS searches that temporarily merge sets and undo them on return',
    ],
    whenItFails: 'Online arbitrary edge cuts with guaranteed amortized bounds (use Dynamic Euler Tour Tree or Link-Cut Tree instead).',
    linkedTopics: ['Union-Find & Shortest Path', 'Graphs & Topo Sort'],
    linkedProblemSlugs: ['redundant-connection', 'number-of-provinces'],
    templates: {
      python: `class RollbackDSU:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.size = [1] * n
        self.components = n
        self.history = []

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            x = self.parent[x]  # No path compression so rollbacks stay O(1)!
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] > self.size[rb]:
            ra, rb = rb, ra
        self.history.append((ra, rb))
        self.parent[ra] = rb
        self.size[rb] += self.size[ra]
        self.components -= 1
        return True

    def snapshot(self) -> int:
        return len(self.history)

    def rollback(self, snap: int) -> None:
        while len(self.history) > snap:
            ra, rb = self.history.pop()
            self.parent[ra] = ra
            self.size[rb] -= self.size[ra]
            self.components += 1`,
      js: `function rollbackDsuOps(n, ops) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Int32Array(n).fill(1);
  const history = [];
  let comps = n;
  const find = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
  const union = (a, b) => {
    let ra = find(a), rb = find(b);
    if (ra === rb) return false;
    if (size[ra] > size[rb]) [ra, rb] = [rb, ra];
    history.push([ra, rb]);
    parent[ra] = rb; size[rb] += size[ra]; comps--;
    return true;
  };
  const out = [];
  const snaps = [];
  for (const op of ops) {
    if (op[0] === 'snap') snaps.push(history.length);
    else if (op[0] === 'union') union(op[1], op[2]);
    else if (op[0] === 'rollback') {
      const target = snaps.pop();
      while (history.length > target) {
        const [ra, rb] = history.pop();
        parent[ra] = ra; size[rb] -= size[ra]; comps++;
      }
    } else if (op[0] === 'count') out.push(comps);
  }
  return out;
}`,
      java: `class RollbackDSU {
    private final int[] parent, size;
    private final Deque<int[]> history = new ArrayDeque<>();
    int components;

    RollbackDSU(int n) {
        this.parent = new int[n];
        this.size = new int[n];
        this.components = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }

    int find(int x) {
        while (parent[x] != x) x = parent[x];
        return x;
    }

    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] > size[rb]) { int t = ra; ra = rb; rb = t; }
        history.push(new int[]{ra, rb});
        parent[ra] = rb;
        size[rb] += size[ra];
        components--;
        return true;
    }

    int snapshot() { return history.size(); }

    void rollback(int snap) {
        while (history.size() > snap) {
            int[] last = history.pop();
            parent[last[0]] = last[0];
            size[last[1]] -= size[last[0]];
            components++;
        }
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Save Snapshot = 0 Before Temporary Edge (1, 2)',
        explanation: 'Initially 4 isolated nodes; union(0, 1) reduces components to 3. Snapshot saves stackLen=1.',
        invariantCheck: 'parent[0] = 1, size[1] = 2, history = [(0,1)].',
        variables: [{ name: 'components', value: '3' }, { name: 'snap', value: '1' }],
        activeNodes: ['0', '1'],
        array: [1, 1, 2, 3],
      },
      {
        step: 2,
        title: 'Merge (1, 2) -> Components = 2',
        explanation: 'Smaller root 2 attaches under root 1 (size 3). history = [(0,1), (2,1)].',
        invariantCheck: 'No path compression keeps parent pointers untouched.',
        variables: [{ name: 'components', value: '2' }, { name: 'history', value: '[(0,1),(2,1)]' }],
        activeNodes: ['0', '1', '2'],
        array: [1, 1, 1, 3],
      },
      {
        step: 3,
        title: 'Rollback to snap = 1 in O(1)',
        explanation: 'Pop (2,1): restore parent[2]=2, size[1]=2, components=3 instantaneously.',
        invariantCheck: 'Exact pre-snapshot state restored bit-for-bit.',
        variables: [{ name: 'components', value: '3' }, { name: 'history', value: '[(0,1)]' }],
        activeNodes: ['2'],
        array: [1, 1, 2, 3],
      },
    ],
  },

  // 6. Domain 5: Dominator Trees & DAG DP (Critical Path / Path Counting / Lex Topo)
  {
    id: 'dominator-tree-dag-dp',
    name: 'Dominator Trees & DAG DP Suite',
    shortName: 'Dominator / DAG',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Compute immediate dominators in control-flow graphs plus lexicographical topo sort, path counting, and critical path DP.',
    timeComplexity: 'DAG DP: O(V + E) · Iterative Dom: O(V·E) (LT: O(E α(V)))',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Reachability re-BFS per removed node O(V·(V+E)) → Dominator Tree gives every bottleneck in one pass',
    coreIdea:
      'In a rooted directed graph (like compiler CFGs or service call graphs), node d dominates u if EVERY path from entry to u passes through d. The immediate dominator idom(u) forms a tree revealing single points of failure. Alongside, DAG ordering unlocks lexicographical Kahn topo sort (min-heap), exact path counting, longest/critical path DP, transitive closure, and DAG LCA.',
    mentalModelSteps: [
      'Initialize dom[entry] = {entry} and dom[u] = all reachable nodes for u != entry.',
      'Repeatedly update dom[u] = {u} ∪ (⋂_{p in preds(u)} dom[p]) in reverse postorder until fixed point.',
      'The strict dominator closest to u is its immediate dominator idom(u) — parent in the Dominator Tree.',
    ],
    loopInvariant: 'Initialized to the full reachable set, each dom[u] shrinks monotonically and always contains every true dominator until converging to the exact dominator set.',
    whenToUse: [
      'Compiler optimizations (SSA construction, loop detection, dead-code elimination)',
      'Production architecture SPOF (Single Point of Failure) analysis on service dependency graphs',
      'Project scheduling critical path & DAG DP counting paths',
    ],
    whenItFails: 'Unreachable nodes from entry are excluded from the dominator tree; for graphs with millions of nodes, use Lengauer-Tarjan O(E α(V)).',
    linkedTopics: ['Graphs & Topo Sort', 'Dynamic Programming'],
    linkedProblemSlugs: ['course-schedule-ii', 'all-paths-from-source-to-target'],
    templates: {
      python: `def compute_dominators(n: int, edges: list[tuple[int, int]], entry: int) -> dict[int, list[int]]:
    preds = [[] for _ in range(n)]
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        preds[v].append(u)
    reach = set()
    stack = [entry]
    while stack:
        u = stack.pop()
        if u in reach:
            continue
        reach.add(u)
        stack.extend(adj[u])
    dom = {u: ({entry} if u == entry else set(reach)) for u in reach}
    changed = True
    while changed:
        changed = False
        for u in sorted(reach):
            if u == entry:
                continue
            valid_preds = [p for p in preds[u] if p in dom]
            new_dom = {u}
            if valid_preds:
                inter = set.intersection(*(dom[p] for p in valid_preds))
                new_dom |= inter
            if new_dom != dom[u]:
                dom[u] = new_dom
                changed = True
    return {u: sorted(s) for u, s in dom.items()}`,
      js: `function computeImmediateDominators(n, edges, entry) {
  const adj = Array.from({ length: n }, () => []);
  const preds = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); preds[v].push(u); }
  const reach = new Set(), stack = [entry];
  while (stack.length) {
    const u = stack.pop();
    if (reach.has(u)) continue;
    reach.add(u); for (const v of adj[u]) stack.push(v);
  }
  const dom = new Map();
  for (const u of reach) dom.set(u, u === entry ? new Set([entry]) : new Set(reach));
  let changed = true;
  while (changed) {
    changed = false;
    for (const u of reach) {
      if (u === entry) continue;
      const vp = preds[u].filter((p) => dom.has(p));
      const next = new Set([u]);
      if (vp.length) {
        for (const cand of dom.get(vp[0])) {
          if (vp.every((p) => dom.get(p).has(cand))) next.add(cand);
        }
      }
      if (next.size !== dom.get(u).size || [...next].some((x) => !dom.get(u).has(x))) {
        dom.set(u, next); changed = true;
      }
    }
  }
  const idom = new Array(n).fill(-1);
  for (const u of reach) {
    if (u === entry) continue;
    const strict = [...dom.get(u)].filter((d) => d !== u);
    idom[u] = strict.reduce((best, d) => (dom.get(d).size > dom.get(best).size ? d : best), strict[0]);
  }
  return idom;
}`,
      java: `class DominatorTree {
    static int[] immediateDominators(int n, int[][] edges, int entry) {
        List<List<Integer>> adj = new ArrayList<>(), preds = new ArrayList<>();
        for (int i = 0; i < n; i++) { adj.add(new ArrayList<>()); preds.add(new ArrayList<>()); }
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); preds.get(e[1]).add(e[0]); }
        boolean[] reach = new boolean[n];
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(entry);
        while (!stack.isEmpty()) {
            int u = stack.pop();
            if (reach[u]) continue;
            reach[u] = true;
            for (int v : adj.get(u)) stack.push(v);
        }
        List<Set<Integer>> dom = new ArrayList<>();
        Set<Integer> allReach = new HashSet<>();
        for (int i = 0; i < n; i++) if (reach[i]) allReach.add(i);
        for (int i = 0; i < n; i++) {
            dom.add(i == entry ? new HashSet<>(Set.of(entry)) : new HashSet<>(allReach));
        }
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int u : allReach) {
                if (u == entry) continue;
                Set<Integer> next = null;
                for (int p : preds.get(u)) {
                    if (!reach[p]) continue;
                    if (next == null) next = new HashSet<>(dom.get(p));
                    else next.retainAll(dom.get(p));
                }
                if (next == null) next = new HashSet<>();
                next.add(u);
                if (!next.equals(dom.get(u))) {
                    dom.set(u, next);
                    changed = true;
                }
            }
        }
        int[] idom = new int[n];
        Arrays.fill(idom, -1);
        for (int u : allReach) {
            if (u == entry) continue;
            int best = -1;
            for (int d : dom.get(u)) {
                if (d == u) continue;
                if (best == -1 || dom.get(d).size() > dom.get(best).size()) best = d;
            }
            idom[u] = best;
        }
        return idom;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Diamond CFG: Entry 0 Splits to 1 and 2, Merges at 3',
        explanation: 'Every path to 3 passes through 0, while 1 and 2 can each be bypassed.',
        invariantCheck: 'dom[0] = {0}.',
        variables: [{ name: 'entry', value: '0' }, { name: 'merge', value: '3' }],
        activeNodes: ['0'],
        graphSpec: {
          caption: 'Dominator Tree on Diamond CFG',
          nodes: [{ id: '0', x: 70, y: 110 }, { id: '1', x: 195, y: 55 }, { id: '2', x: 195, y: 165 }, { id: '3', x: 330, y: 110 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '1', v: '3' }, { u: '2', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Intersect Predecessors of 3: {0,1} ∩ {0,2} = {0}',
        explanation: 'Adding {3} yields dom[3] = {0, 3}. Neither 1 nor 2 dominates 3.',
        invariantCheck: 'Immediate dominator idom(3) = 0.',
        variables: [{ name: 'dom[3]', value: '{0, 3}' }, { name: 'idom[3]', value: '0' }],
        activeNodes: ['0', '3'],
      },
      {
        step: 3,
        title: 'Converged idom Array = [-1, 0, 0, 0]',
        explanation: 'Node 0 is the single point of failure dominating 1, 2, and 3.',
        invariantCheck: 'Every reachable node except entry has a unique parent idom(u).',
        variables: [{ name: 'idom', value: '[-1, 0, 0, 0]' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 7. Domain 6: Borůvka's Parallel MST, Second-Best MST & Directed MST Notes
  {
    id: 'boruvka-second-mst-dmst',
    name: 'Borůvka’s MST & Advanced Spanning Trees',
    shortName: 'Borůvka MST',
    category: 'Advanced Graph Algorithms',
    visualType: 'union-find',
    tagline: 'Merge every component along its cheapest outgoing edge simultaneously in O(log V) rounds — ideal for parallel/distributed MST.',
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Sequential Prim/Kruskal → Borůvka cuts component count at least in HALF every round',
    coreIdea:
      'Borůvka’s algorithm scans all edges in each round, picks the single cheapest outgoing edge per component, and merges them in parallel — guaranteeing at least a 2x reduction in components per round (<= ceil(log2 V) rounds total). The same spanning-tree family covers Second-Best MST (swap each non-MST edge against the max edge on its tree cycle), Minimum Bottleneck ST (identical to any MST), Steiner Trees (NP-hard), and Directed MST / Arborescence (Edmonds’ / Chu-Liu Algorithm).',
    mentalModelSteps: [
      'Start with V single-vertex components in a DSU.',
      'In each round, scan all edges (u, v, w) and record the cheapest crossing edge per component.',
      'Merge all winning cheapest edges (skip already-connected pairs to avoid cycles).',
      'Repeat until 1 component remains (or no crossing edges -> disconnected).',
    ],
    loopInvariant: 'Every round cuts the number of remaining components by at least half (<= log2 V rounds total).',
    whenToUse: [
      'Parallel / MapReduce / GPU MST computation (independent per-component min scan)',
      'Advanced follow-ups: Second-Best MST, Bottleneck Path, or Directed Arborescence (Chu-Liu)',
    ],
    whenItFails: 'Tied edge weights can pick a mutual cycle in parallel unless broken deterministically by edge index or (weight, edgeId).',
    linkedTopics: ['Union-Find & Shortest Path', 'Graphs & Topo Sort'],
    linkedProblemSlugs: ['min-cost-to-connect-all-points'],
    templates: {
      python: `def boruvka_mst(n: int, edges: list[tuple[int, int, int]]) -> int:
    parent = list(range(n))
    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    comps, total = n, 0
    while comps > 1:
        cheapest = [-1] * n
        for idx, (u, v, w) in enumerate(edges):
            ru, rv = find(u), find(v)
            if ru == rv:
                continue
            if cheapest[ru] == -1 or (w, idx) < (edges[cheapest[ru]][2], cheapest[ru]):
                cheapest[ru] = idx
            if cheapest[rv] == -1 or (w, idx) < (edges[cheapest[rv]][2], cheapest[rv]):
                cheapest[rv] = idx
        merged = False
        for idx in cheapest:
            if idx == -1:
                continue
            u, v, w = edges[idx]
            ru, rv = find(u), find(v)
            if ru != rv:
                parent[ru] = rv
                total += w
                comps -= 1
                merged = True
        if not merged:
            return -1
    return total`,
      js: `function boruvkaMstCost(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let comps = n, total = 0;
  while (comps > 1) {
    const best = new Int32Array(n).fill(-1);
    for (let i = 0; i < edges.length; i++) {
      const [u, v, w] = edges[i], ru = find(u), rv = find(v);
      if (ru === rv) continue;
      if (best[ru] === -1 || w < edges[best[ru]][2] || (w === edges[best[ru]][2] && i < best[ru])) best[ru] = i;
      if (best[rv] === -1 || w < edges[best[rv]][2] || (w === edges[best[rv]][2] && i < best[rv])) best[rv] = i;
    }
    let merged = false;
    for (let c = 0; c < n; c++) {
      const i = best[c];
      if (i === -1) continue;
      const [u, v, w] = edges[i], ru = find(u), rv = find(v);
      if (ru !== rv) { parent[ru] = rv; total += w; comps--; merged = true; }
    }
    if (!merged) return -1;
  }
  return total;
}`,
      java: `class BoruvkaMST {
    private static int find(int[] p, int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    }

    static int mstWeight(int n, int[][] edges) {
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        int comps = n, total = 0;
        while (comps > 1) {
            int[] best = new int[n];
            Arrays.fill(best, -1);
            for (int i = 0; i < edges.length; i++) {
                int ru = find(p, edges[i][0]), rv = find(p, edges[i][1]), w = edges[i][2];
                if (ru == rv) continue;
                if (best[ru] == -1 || w < edges[best[ru]][2] || (w == edges[best[ru]][2] && i < best[ru])) best[ru] = i;
                if (best[rv] == -1 || w < edges[best[rv]][2] || (w == edges[best[rv]][2] && i < best[rv])) best[rv] = i;
            }
            boolean merged = false;
            for (int i : best) {
                if (i == -1) continue;
                int ru = find(p, edges[i][0]), rv = find(p, edges[i][1]);
                if (ru != rv) {
                    p[ru] = rv;
                    total += edges[i][2];
                    comps--;
                    merged = true;
                }
            }
            if (!merged) return -1;
        }
        return total;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Round 1: 4 Isolated Components Pick Min Edge Each',
        explanation: '0 picks (0,1,1); 1 picks (0,1,1); 2 picks (2,3,2); 3 picks (2,3,2).',
        invariantCheck: 'Tie-breaking by edge index prevents picking cycles.',
        variables: [{ name: 'round', value: '1' }, { name: 'comps', value: '4' }],
        activeNodes: ['0', '1', '2', '3'],
        graphSpec: {
          caption: 'Borůvka Parallel Edge Selection',
          nodes: [{ id: '0', x: 75, y: 65 }, { id: '1', x: 205, y: 65 }, { id: '2', x: 75, y: 165 }, { id: '3', x: 205, y: 165 }],
          edges: [{ u: '0', v: '1', label: '1' }, { u: '2', v: '3', label: '2' }, { u: '1', v: '3', label: '4' }, { u: '0', v: '2', label: '5' }],
        },
      },
      {
        step: 2,
        title: 'After Round 1: Components Halved (4 -> 2)',
        explanation: 'Components are {0,1} and {2,3}; MST weight so far = 1 + 2 = 3.',
        invariantCheck: 'Each round reduces component count by at least 2x.',
        variables: [{ name: 'comps', value: '2' }, { name: 'cost', value: '3' }],
        activeNodes: ['0', '1'],
      },
      {
        step: 3,
        title: 'Round 2 Merges {0,1} and {2,3} via Edge (1,3,4)',
        explanation: 'Final MST weight = 7 in just 2 rounds (= log2 4).',
        invariantCheck: 'Single spanning component complete.',
        variables: [{ name: 'comps', value: '1' }, { name: 'MST', value: '7' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },
];

export const GRAPH_MASTERY_A_PRACTICE: Record<string, AlgorithmPracticeSpec> = {
  'csr-graph-representation': {
    algorithmId: 'csr-graph-representation',
    functionName: 'buildCSR',
    title: 'Build Compressed Sparse Row (CSR) Arrays',
    prompt: 'Given vertex count n and directed weighted edges [u, v, w], return { rowPtr, colIdx, weights } in CSR format.',
    structuredSteps: [
      { step: '1. Count Out-Degrees', detail: 'Accumulate deg[u] into rowPtr[u + 1].' },
      { step: '2. Prefix Sum', detail: 'Transform rowPtr into slice start offsets.' },
      { step: '3. Scatter Edges', detail: 'Write v and w at cursor[u]++ into flat arrays.' },
    ],
    starterCode: `function buildCSR(n, edges) {\n  // TODO: return { rowPtr, colIdx, weights }\n  return { rowPtr: [], colIdx: [], weights: [] };\n}`,
    solutionCode: `function buildCSR(n, edges) {\n  const rowPtr = new Int32Array(n + 1);\n  for (const [u] of edges) rowPtr[u + 1]++;\n  for (let u = 0; u < n; u++) rowPtr[u + 1] += rowPtr[u];\n  const colIdx = new Int32Array(edges.length);\n  const weights = new Int32Array(edges.length);\n  const cursor = rowPtr.slice(0, n);\n  for (const [u, v, w] of edges) { const p = cursor[u]++; colIdx[p] = v; weights[p] = w ?? 1; }\n  return { rowPtr: Array.from(rowPtr), colIdx: Array.from(colIdx), weights: Array.from(weights) };\n}`,
    testCases: [
      { label: '4-node sparse directed graph', args: [4, [[0, 1, 5], [0, 2, 3], [1, 2, 1], [2, 3, 2]]], expected: { rowPtr: [0, 2, 3, 4, 4], colIdx: [1, 2, 2, 3], weights: [5, 3, 1, 2] } },
    ],
    platformDrills: [{ platform: 'CSES', number: 'CSR', title: 'Cache-Friendly Sparse Graphs', difficulty: 'Medium', focus: 'Flat-array prefix-sum graph packing' }],
  },
  'iddfs-ida-star': {
    algorithmId: 'iddfs-ida-star',
    functionName: 'iddfsPath',
    title: 'IDDFS Shortest-Hop Path Finder',
    prompt: 'Return the shortest-hop path from start to goal on an undirected graph using Iterative Deepening DFS up to maxDepth (empty array if unreachable).',
    structuredSteps: [
      { step: '1. Loop Depth Limit', detail: 'Iterate limit = 0 .. maxDepth.' },
      { step: '2. Depth-Limited DFS', detail: 'Backtrack with onPath set to avoid cycles in O(d) RAM.' },
      { step: '3. Return First Hit', detail: 'First limit reaching goal guarantees minimal hop length.' },
    ],
    starterCode: `function iddfsPath(n, edges, start, goal, maxDepth) {\n  // TODO: Iterative deepening DFS\n  return [];\n}`,
    solutionCode: `function iddfsPath(n, edges, start, goal, maxDepth) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const onPath = new Set([start]), path = [start];\n  const dls = (u, rem) => {\n    if (u === goal) return path.slice();\n    if (rem === 0) return null;\n    for (const v of adj[u]) {\n      if (onPath.has(v)) continue;\n      onPath.add(v); path.push(v);\n      const hit = dls(v, rem - 1); if (hit) return hit;\n      path.pop(); onPath.delete(v);\n    }\n    return null;\n  };\n  for (let limit = 0; limit <= maxDepth; limit++) { const res = dls(start, limit); if (res) return res; }\n  return [];\n}`,
    testCases: [
      { label: 'Shortest path depth 2', args: [5, [[0, 1], [0, 2], [1, 3], [2, 4]], 0, 4, 4], expected: [0, 2, 4] },
      { label: 'Depth bound too small', args: [5, [[0, 1], [1, 2], [2, 3]], 0, 3, 2], expected: [] },
    ],
    platformDrills: [{ platform: 'CSES', number: 'IDA*', title: '15-Puzzle Optimal Solver', difficulty: 'Hard', focus: 'O(d) memory optimal heuristic search' }],
  },
  'spfa-dial-dag-shortest': {
    algorithmId: 'spfa-dial-dag-shortest',
    functionName: 'spfaShortestPaths',
    title: 'SPFA Shortest Paths with Negative Cycle Check',
    prompt: 'Compute shortest distances from src on a directed weighted graph using SPFA. Return null if a negative cycle is reachable from src.',
    structuredSteps: [
      { step: '1. Queue Source', detail: 'Set dist[src]=0 and enqueue src with inQueue flag.' },
      { step: '2. Relax Neighbors', detail: 'Enqueue improved vertices not already queued.' },
      { step: '3. Cycle Check', detail: 'Return null if any vertex enters queue >= n times.' },
    ],
    starterCode: `function spfaShortestPaths(n, edges, src) {\n  // TODO: SPFA with negative cycle detection\n  return [];\n}`,
    solutionCode: `function spfaShortestPaths(n, edges, src) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v, w] of edges) adj[u].push([v, w]);\n  const dist = new Array(n).fill(Infinity), inQ = new Uint8Array(n), cnt = new Int32Array(n);\n  dist[src] = 0; const q = [src]; let h = 0; inQ[src] = 1;\n  while (h < q.length) {\n    const u = q[h++]; inQ[u] = 0;\n    for (const [v, w] of adj[u]) {\n      if (dist[u] + w < dist[v]) {\n        dist[v] = dist[u] + w;\n        if (!inQ[v]) { q.push(v); inQ[v] = 1; if (++cnt[v] >= n) return null; }\n      }\n    }\n  }\n  return dist;\n}`,
    testCases: [
      { label: 'Negative edge without cycle', args: [4, [[0, 1, 4], [0, 2, 5], [1, 2, -2], [2, 3, 1]], 0], expected: [0, 4, 2, 3] },
      { label: 'Reachable negative cycle', args: [3, [[0, 1, 1], [1, 2, -3], [2, 1, 1]], 0], expected: null },
    ],
    platformDrills: [{ platform: 'CSES', number: '1673', title: 'High Score / Cycle Finding', difficulty: 'Medium', focus: 'Queue-based relaxation & cycle detection' }],
  },
  'yens-k-shortest-paths': {
    algorithmId: 'yens-k-shortest-paths',
    functionName: 'yensKShortestCosts',
    title: 'Yen’s K-Shortest Loopless Path Costs',
    prompt: 'Return the costs of the K shortest simple (loopless) directed paths from src to dst in non-decreasing order.',
    structuredSteps: [
      { step: '1. Base Dijkstra', detail: 'Find P0 from src to dst.' },
      { step: '2. Spur Deviations', detail: 'For each prefix root, block matching outgoing edges and earlier root nodes.' },
      { step: '3. Select Next Best', detail: 'Pop cheapest unique candidate path into accepted.' },
    ],
    starterCode: `function yensKShortestCosts(n, edges, src, dst, k) {\n  // TODO: Return top k loopless path costs\n  return [];\n}`,
    solutionCode: `function yensKShortestCosts(n, edges, src, dst, k) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v, w] of edges) adj[u].push([v, w]);\n  const dijkstra = (s, t, bN, bE) => {\n    const dist = new Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), vis = new Uint8Array(n); dist[s] = 0;\n    for (let it = 0; it < n; it++) {\n      let u = -1; for (let i = 0; i < n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;\n      if (u === -1 || dist[u] === Infinity || u === t) break; vis[u] = 1;\n      for (const [v, w] of adj[u]) { if (bN.has(v) || bE.has(u + ',' + v)) continue; if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } }\n    }\n    if (dist[t] === Infinity) return null;\n    const path = []; for (let c = t; c !== -1; c = prev[c]) path.push(c); return { cost: dist[t], path: path.reverse() };\n  };\n  const ec = (u, v) => adj[u].find(([x]) => x === v)[1];\n  const first = dijkstra(src, dst, new Set(), new Set()); if (!first) return [];\n  const acc = [first], seen = new Set([first.path.join(',')]), cands = [];\n  for (let idx = 1; idx < k; idx++) {\n    const last = acc[acc.length - 1].path;\n    for (let i = 0; i < last.length - 1; i++) {\n      const root = last.slice(0, i + 1), bE = new Set(), bN = new Set(root.slice(0, -1));\n      for (const { path } of acc) if (path.length > i && root.every((x, r) => path[r] === x)) bE.add(path[i] + ',' + path[i + 1]);\n      const sp = dijkstra(last[i], dst, bN, bE);\n      if (sp) { const full = root.slice(0, -1).concat(sp.path), key = full.join(','); if (!seen.has(key)) { seen.add(key); let rc = 0; for (let j = 0; j < i; j++) rc += ec(root[j], root[j + 1]); cands.push({ cost: rc + sp.cost, path: full }); } }\n    }\n    if (!cands.length) break; cands.sort((a, b) => a.cost - b.cost); acc.push(cands.shift());\n  }\n  return acc.map((x) => x.cost);\n}`,
    testCases: [
      { label: 'Top 3 simple routes', args: [4, [[0, 1, 2], [1, 3, 2], [0, 2, 3], [2, 3, 2], [1, 2, 1]], 0, 3, 3], expected: [4, 5, 5] },
    ],
    platformDrills: [{ platform: 'CSES', number: '1196', title: 'Flight Routes (K-Shortest)', difficulty: 'Hard', focus: 'Loopless vs general K-shortest paths' }],
  },
  'dsu-rollback-block-cut': {
    algorithmId: 'dsu-rollback-block-cut',
    functionName: 'rollbackDsuOps',
    title: 'Rollback DSU Snapshot & Undo',
    prompt: 'Execute ops (["snap"], ["union", a, b], ["rollback"], ["count"]) on a Rollback DSU and return all component counts.',
    structuredSteps: [
      { step: '1. Union by Size Only', detail: 'Skip path compression to keep history clean.' },
      { step: '2. Push History Pair', detail: 'Record (childRoot, parentRoot) per merge.' },
      { step: '3. Pop to Snapshot', detail: 'Undo merges in O(1) each.' },
    ],
    starterCode: `function rollbackDsuOps(n, ops) {\n  // TODO: Implement reversible union-find\n  return [];\n}`,
    solutionCode: `function rollbackDsuOps(n, ops) {\n  const p = Array.from({ length: n }, (_, i) => i), sz = new Int32Array(n).fill(1), hist = [], snaps = [], out = []; let comps = n;\n  const find = (x) => { while (p[x] !== x) x = p[x]; return x; };\n  for (const op of ops) {\n    if (op[0] === 'snap') snaps.push(hist.length);\n    else if (op[0] === 'union') { let ra = find(op[1]), rb = find(op[2]); if (ra !== rb) { if (sz[ra] > sz[rb]) [ra, rb] = [rb, ra]; hist.push([ra, rb]); p[ra] = rb; sz[rb] += sz[ra]; comps--; } }\n    else if (op[0] === 'rollback') { const t = snaps.pop(); while (hist.length > t) { const [ra, rb] = hist.pop(); p[ra] = ra; sz[rb] -= sz[ra]; comps++; } }\n    else out.push(comps);\n  }\n  return out;\n}`,
    testCases: [
      { label: 'Union, snapshot, merge, rollback, count', args: [4, [['union', 0, 1], ['snap'], ['union', 1, 2], ['count'], ['rollback'], ['count']]], expected: [2, 3] },
    ],
    platformDrills: [{ platform: 'CSES', number: '2133', title: 'Dynamic Connectivity (Offline)', difficulty: 'Hard', focus: 'Segment tree over time + Rollback DSU' }],
  },
  'dominator-tree-dag-dp': {
    algorithmId: 'dominator-tree-dag-dp',
    functionName: 'computeImmediateDominators',
    title: 'Immediate Dominators (Dominator Tree)',
    prompt: 'Compute the immediate dominator idom[u] for every vertex reachable from entry (-1 for entry/unreachable).',
    structuredSteps: [
      { step: '1. Find Reachable Set', detail: 'DFS/BFS from entry.' },
      { step: '2. Iterative Intersection', detail: 'Update dom[u] = {u} ∪ ⋂ dom[pred] until convergence.' },
      { step: '3. Extract Immediate Parent', detail: 'Strict dominator with largest dominator set is idom[u].' },
    ],
    starterCode: `function computeImmediateDominators(n, edges, entry) {\n  // TODO: return idom array\n  return [];\n}`,
    solutionCode: `function computeImmediateDominators(n, edges, entry) {\n  const adj = Array.from({ length: n }, () => []), preds = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) { adj[u].push(v); preds[v].push(u); }\n  const reach = new Set(), st = [entry]; while (st.length) { const u = st.pop(); if (reach.has(u)) continue; reach.add(u); for (const v of adj[u]) st.push(v); }\n  const dom = new Map(); for (const u of reach) dom.set(u, u === entry ? new Set([entry]) : new Set(reach));\n  let ch = true; while (ch) { ch = false; for (const u of reach) { if (u === entry) continue; const vp = preds[u].filter((p) => dom.has(p)); const nx = new Set([u]); if (vp.length) for (const c of dom.get(vp[0])) if (vp.every((p) => dom.get(p).has(c))) nx.add(c); if (nx.size !== dom.get(u).size || [...nx].some((x) => !dom.get(u).has(x))) { dom.set(u, nx); ch = true; } } }\n  const idom = new Array(n).fill(-1); for (const u of reach) { if (u === entry) continue; const str = [...dom.get(u)].filter((d) => d !== u); idom[u] = str.reduce((b, d) => (dom.get(d).size > dom.get(b).size ? d : b), str[0]); }\n  return idom;\n}`,
    testCases: [
      { label: 'Diamond CFG', args: [4, [[0, 1], [0, 2], [1, 3], [2, 3]], 0], expected: [-1, 0, 0, 0] },
      { label: 'Chain with bypass', args: [4, [[0, 1], [1, 2], [2, 3], [1, 3]], 0], expected: [-1, 0, 1, 1] },
    ],
    platformDrills: [{ platform: 'CSES', number: '1703', title: 'Critical Cities (Dominators)', difficulty: 'Hard', focus: 'Single points of failure & compiler CFG analysis' }],
  },
  'boruvka-second-mst-dmst': {
    algorithmId: 'boruvka-second-mst-dmst',
    functionName: 'boruvkaMstCost',
    title: 'Borůvka’s Parallel Minimum Spanning Tree',
    prompt: 'Compute the MST weight of an undirected weighted graph using Borůvka’s component-halving rounds (-1 if disconnected).',
    structuredSteps: [
      { step: '1. Find Cheapest Crossing Edge', detail: 'Scan all edges and store min edge id per component root.' },
      { step: '2. Merge Winning Edges', detail: 'Union endpoints with deterministic tie-breaking.' },
      { step: '3. Repeat <= log2(V) Rounds', detail: 'Stop when 1 component remains or no edge crosses.' },
    ],
    starterCode: `function boruvkaMstCost(n, edges) {\n  // TODO: Boruvka parallel MST\n  return -1;\n}`,
    solutionCode: `function boruvkaMstCost(n, edges) {\n  const p = Array.from({ length: n }, (_, i) => i);\n  const find = (x) => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; };\n  let comps = n, total = 0;\n  while (comps > 1) {\n    const best = new Int32Array(n).fill(-1);\n    for (let i = 0; i < edges.length; i++) { const [u, v, w] = edges[i], ru = find(u), rv = find(v); if (ru === rv) continue; if (best[ru] === -1 || w < edges[best[ru]][2] || (w === edges[best[ru]][2] && i < best[ru])) best[ru] = i; if (best[rv] === -1 || w < edges[best[rv]][2] || (w === edges[best[rv]][2] && i < best[rv])) best[rv] = i; }\n    let merged = false;\n    for (const i of best) { if (i === -1) continue; const [u, v, w] = edges[i], ru = find(u), rv = find(v); if (ru !== rv) { p[ru] = rv; total += w; comps--; merged = true; } }\n    if (!merged) return -1;\n  }\n  return total;\n}`,
    testCases: [
      { label: '4-node square', args: [4, [[0, 1, 1], [2, 3, 2], [1, 3, 4], [0, 2, 5]]], expected: 7 },
      { label: 'Disconnected returns -1', args: [3, [[0, 1, 5]]], expected: -1 },
    ],
    platformDrills: [{ platform: 'CSES', number: '1675', title: 'Road Reparation (MST)', difficulty: 'Medium', focus: 'O(log V)-round component-halving MST' }],
  },
};

export const GRAPH_MASTERY_A_TUTOR_GUIDES: Record<string, AlgorithmTutorGuide> = {
  'csr-graph-representation': {
    algorithmId: 'csr-graph-representation',
    simpleAnalogy: 'Packing every apartment building’s mailbox addresses into one continuous street directory with a quick index sheet showing where each building starts and ends.',
    interviewScript30s: '"When graphs are static and huge, Java/Python adjacency lists scatter objects across heap memory. CSR packs all targets into one contiguous col_idx array with prefix-sum slice offsets in row_ptr, turning neighbor traversal into a sequential cache-friendly array scan."',
    chooseWhen: 'Large static sparse graphs in analytics, HPC, road routing, or GPU traversal kernels.',
    avoidWhen: 'Graphs receiving frequent live edge inserts/deletes (use Adjacency List or hash sets).',
    followUpTwists: [{ question: 'How do you handle a hypergraph or multigraph in CSR?', invariantShift: 'Store parallel edges sequentially inside the slice (multigraph) or use bipartite node-to-hyperedge CSR.', complexityImpact: 'Still O(V + sum(|e|)) space.' }],
  },
  'iddfs-ida-star': {
    algorithmId: 'iddfs-ida-star',
    simpleAnalogy: 'Searching a library floor-by-floor with only one notepad line for the hallway you’re standing in, instead of photographing every aisle you haven’t checked yet.',
    interviewScript30s: '"BFS and A* guarantee optimal paths but blow up RAM holding the frontier. IDDFS/IDA* repeatedly runs DFS with growing depth or f(n)=g(n)+h(n) thresholds, recovering optimality using only O(d) stack space."',
    chooseWhen: 'Huge implicit state graphs (puzzles, game trees) where memory is the bottleneck.',
    avoidWhen: 'Small graphs where BFS/A* fits comfortably in RAM without re-expanding states.',
    followUpTwists: [{ question: 'Why is re-exploring upper levels in IDDFS usually negligible?', invariantShift: 'In trees with branching factor b >= 2, the bottom layer holds most nodes (geometric sum ≈ b/(b-1)).', complexityImpact: 'Constant factor overhead only; asymptotic time stays O(b^d).' }],
  },
  'spfa-dial-dag-shortest': {
    algorithmId: 'spfa-dial-dag-shortest',
    simpleAnalogy: 'Only re-ringing neighbors whose best commute time actually got faster, instead of shouting updates across the entire city every round.',
    interviewScript30s: '"On DAGs, one topological pass gives O(V+E) even with negative edges. For tiny non-negative integer weights <= C, Dial’s circular buckets remove the heap log V. For general negative edges, SPFA queues only improved nodes and catches negative cycles when any node queues >= V times."',
    chooseWhen: 'DAGs, bounded small integer weights, or sparse average-case negative-weight SSSP.',
    avoidWhen: 'Adversarial non-negative graphs (use Dijkstra) or worst-case bounded negative-edge SLAs (use Bellman-Ford).',
    followUpTwists: [{ question: 'Why can SPFA beat Bellman-Ford yet still be O(V·E)?', invariantShift: 'Average graphs converge in a few queue waves, but carefully constructed grids force repeated re-relaxations.', complexityImpact: 'Same O(V·E) worst case as Bellman-Ford.' }],
  },
  'yens-k-shortest-paths': {
    algorithmId: 'yens-k-shortest-paths',
    simpleAnalogy: 'Finding the fastest drive home, then forcing detours off each intersection along that route one by one to collect the best alternate loop-free routes.',
    interviewScript30s: '"Yen’s algorithm keeps a min-heap of loopless candidate paths. Each new accepted path spawns spur paths by pinning a prefix root, banning matching outgoing edges and prior root nodes, and running Dijkstra from the spur node."',
    chooseWhen: 'Maps/transit or failover networks requiring K distinct simple (loopless) routes.',
    avoidWhen: 'Repeats/cycles are allowed (use Eppstein’s faster K-shortest algorithm).',
    followUpTwists: [{ question: 'How do you guarantee Yen’s never emits a loop?', invariantShift: 'Ban all vertices strictly before the spur node when running the spur Dijkstra.', complexityImpact: 'Adds O(V) ban checks per spur; preserves O(K·V·(E + V log V)).' }],
  },
  'dsu-rollback-block-cut': {
    algorithmId: 'dsu-rollback-block-cut',
    simpleAnalogy: 'Writing every team merger in pencil on a ledger stack instead of scribbling over everyone’s manager badge, so you can undo to any date in one step.',
    interviewScript30s: '"Path compression mutates too many pointers to undo cleanly. By keeping only union-by-size, tree height stays <= log2 N and every merge records one reversible stack entry, giving O(log N) union/find with O(1) rollback."',
    chooseWhen: 'Offline dynamic connectivity (segment tree over time) or backtracking DFS with merges.',
    avoidWhen: 'Online arbitrary cuts (switch to Dynamic Euler Tour Tree or Link-Cut Tree).',
    followUpTwists: [{ question: 'What is the time complexity of offline dynamic connectivity using Rollback DSU?', invariantShift: 'Each edge lifetime splits into O(log Q) segment-tree nodes, each merged once and rolled back once.', complexityImpact: 'O((Q + E) log Q log N) total.' }],
  },
  'dominator-tree-dag-dp': {
    algorithmId: 'dominator-tree-dag-dp',
    simpleAnalogy: 'Finding the single highway bridge that every driver leaving home must cross to reach a neighborhood—removing it cuts off access completely.',
    interviewScript30s: '"A node d dominates u if every entry-to-u path passes through d. Iteratively intersecting predecessor dominator sets converges to exact dominators, yielding the idom parent tree used in compilers (SSA) and SPOF analysis."',
    chooseWhen: 'Compiler control-flow analysis, single-point-of-failure auditing, or DAG scheduling.',
    avoidWhen: 'Graph scales to millions of nodes (upgrade to Lengauer-Tarjan O(E α(V))).',
    followUpTwists: [{ question: 'How does Lexicographical Topological Sort differ from standard Kahn’s?', invariantShift: 'Swap the FIFO queue for a min-heap so the smallest available vertex ID always pops next.', complexityImpact: 'Time shifts from O(V + E) to O((V + E) log V).' }],
  },
  'boruvka-second-mst-dmst': {
    algorithmId: 'boruvka-second-mst-dmst',
    simpleAnalogy: 'Every town simultaneously builds a road to its single nearest neighboring town, halving the number of disconnected regions every round.',
    interviewScript30s: '"Borůvka selects each component’s cheapest outgoing edge in parallel per round, halving components every iteration for at most ceil(log2 V) rounds. Tie-breaking by edge ID avoids mutual cycles on equal weights."',
    chooseWhen: 'Parallel/distributed MST or building Intuition for planar O(V) MST and Directed MST (Chu-Liu).',
    avoidWhen: 'Single-threaded dense graphs where Prim’s array scan is simpler and O(V²).',
    followUpTwists: [{ question: 'How do you find the Second-Best MST?', invariantShift: 'Build one MST, then for every non-MST edge (u, v, w) find the maximum edge weight on the MST path u..v and minimize w - maxOnPath.', complexityImpact: 'O(E log V) using binary lifting path-max queries.' }],
  },
};

export const GRAPH_MASTERY_A_METADATA: Record<string, AlgorithmUpgradeAndArchitectSpec> = {
  'csr-graph-representation': {
    algorithmId: 'csr-graph-representation',
    brute: { label: 'Adjacency Matrix', approach: 'V×V 2D array for every pair.', time: 'O(V) scan/node', space: 'O(V²)', bottleneckOrWin: 'Huge memory waste on sparse graphs.' },
    better: { label: 'Adjacency List', approach: 'Array of dynamic lists per vertex.', time: 'O(deg(u))', space: 'O(V + E) + pointers', bottleneckOrWin: 'Pointer chasing misses CPU cache.' },
    optimal: { label: 'CSR Flat Arrays', approach: 'Contiguous col_idx + prefix-sum row_ptr.', time: 'O(deg(u)) seq.', space: 'O(V + E) packed', bottleneckOrWin: 'Peak L1/L2 locality for static graphs.' },
    codeLevelDfd: 'count out-degrees -> prefix sum row_ptr -> copy cursor -> scatter (v, w) -> slice scan [row_ptr[u]..row_ptr[u+1]).',
    realWorldUseCases: ['HPC / GPU graph analytics (cuGraph, GraphBLAS)', 'Road-network contraction hierarchies'],
    challengesFaced: ['Forgetting to allocate row_ptr of length n + 1 causes off-by-one slice bounds.'],
  },
  'iddfs-ida-star': {
    algorithmId: 'iddfs-ida-star',
    brute: { label: 'BFS / A*', approach: 'Store full frontier in queue/heap.', time: 'O(b^d)', space: 'O(b^d)', bottleneckOrWin: 'Runs out of RAM on deep puzzles.' },
    better: { label: 'Plain DFS', approach: 'Deep dive without depth limit.', time: 'Unbounded', space: 'O(d)', bottleneckOrWin: 'Misses shallow optimal goal.' },
    optimal: { label: 'IDDFS / IDA*', approach: 'Iteratively raise depth or f-cost threshold.', time: 'O(b^d)', space: 'O(d)', bottleneckOrWin: 'Optimal path within linear stack memory.' },
    codeLevelDfd: 'limit=0..max -> depth-limited DFS with onPath set -> backtrack -> return first hit.',
    realWorldUseCases: ['Rubik’s cube & 15-puzzle optimal solvers', 'Game-engine move-ordering search'],
    challengesFaced: ['Without an onPath set, undirected graphs bounce back and forth forever.'],
  },
  'spfa-dial-dag-shortest': {
    algorithmId: 'spfa-dial-dag-shortest',
    brute: { label: 'Bellman-Ford', approach: 'Relax all E edges V-1 times.', time: 'O(V·E)', space: 'O(V)', bottleneckOrWin: 'Wastes work on unchanged vertices.' },
    better: { label: 'SPFA', approach: 'Queue only vertices whose dist improved.', time: 'O(V·E) worst', space: 'O(V + E)', bottleneckOrWin: 'Very fast on typical sparse graphs.' },
    optimal: { label: 'DAG / Dial', approach: 'Topo-order (DAG) or C+1 circular buckets (Dial).', time: 'O(V + E) / O(V·C + E)', space: 'O(V + E)', bottleneckOrWin: 'Eliminates heap log V completely.' },
    codeLevelDfd: 'enqueue src -> pop u -> relax (u,v,w) -> enqueue v if improved & not inQ -> flag cycle if cnt[v] >= V.',
    realWorldUseCases: ['Negative-weight arbitrage / cycle checks', 'Small-integer road latency routing (Dial)'],
    challengesFaced: ['Forgetting inQ flag causes exponential queue duplication.'],
  },
  'yens-k-shortest-paths': {
    algorithmId: 'yens-k-shortest-paths',
    brute: { label: 'All-Paths DFS', approach: 'Enumerate every simple path and sort.', time: 'O(V!)', space: 'O(V!)', bottleneckOrWin: 'Explodes past ~15 nodes.' },
    better: { label: 'Priority BFS (with loops)', approach: 'Allow repeated nodes in K-shortest.', time: 'O(K·E log V)', space: 'O(K·V)', bottleneckOrWin: 'Produces useless looping detours.' },
    optimal: { label: 'Yen’s Algorithm', approach: 'Branch spur paths banning root prefixes/edges.', time: 'O(K·V·(E+V log V))', space: 'O(K·V + E)', bottleneckOrWin: 'Exact top-K loopless simple paths.' },
    codeLevelDfd: 'accept P0 -> for each spur node i, ban prefix edges & prior nodes -> Dijkstra -> push unique root+spur -> pop min.',
    realWorldUseCases: ['Alternative transit/navigation routing', 'Failover backup telecom paths'],
    challengesFaced: ['Forgetting to deduplicate identical root+spur candidates pushed from different parents.'],
  },
  'dsu-rollback-block-cut': {
    algorithmId: 'dsu-rollback-block-cut',
    brute: { label: 'Rebuild DSU', approach: 'Re-run union-find from scratch after every delete.', time: 'O(Q·E)', space: 'O(N)', bottleneckOrWin: 'Too slow on large edit logs.' },
    better: { label: 'Path-Compressed DSU', approach: 'Fast link-only merges.', time: 'O(α(N))', space: 'O(N)', bottleneckOrWin: 'Irreversible — cannot roll back.' },
    optimal: { label: 'Rollback DSU', approach: 'Union-by-size + undo stack.', time: 'O(log N) / O(1) undo', space: 'O(N + Q)', bottleneckOrWin: 'Supports offline deletions cleanly.' },
    codeLevelDfd: 'snapshot stack.len -> union smaller under larger & push pair -> rollback pops pairs & restores parent/size.',
    realWorldUseCases: ['Offline dynamic connectivity', 'Bipartite-check backtracking under edge lifetimes'],
    challengesFaced: ['Accidentally adding path compression silently corrupts rollback restores.'],
  },
  'dominator-tree-dag-dp': {
    algorithmId: 'dominator-tree-dag-dp',
    brute: { label: 'Remove-Each-Node BFS', approach: 'Delete node d and re-BFS reachability from entry.', time: 'O(V·(V+E))', space: 'O(V + E)', bottleneckOrWin: 'Slow on large CFGs.' },
    better: { label: 'Iterative Dataflow Dom', approach: 'Fixed-point predecessor set intersection.', time: 'O(V·E) typical', space: 'O(V²)', bottleneckOrWin: 'Simple & exact for moderate graphs.' },
    optimal: { label: 'Lengauer-Tarjan', approach: 'Semidominators + weighted link-eval DSU.', time: 'O(E α(V))', space: 'O(V + E)', bottleneckOrWin: 'Linear-time compiler production standard.' },
    codeLevelDfd: 'find reachable -> init dom[entry]={entry}, others=all -> intersect preds until fixed point -> pick deepest strict dom as idom.',
    realWorldUseCases: ['LLVM/JVM SSA phi-node placement', 'Microservice single-point-of-failure analysis'],
    challengesFaced: ['Unreachable predecessors must be skipped during intersection or dom collapses to empty.'],
  },
  'boruvka-second-mst-dmst': {
    algorithmId: 'boruvka-second-mst-dmst',
    brute: { label: 'Enumerate Spanning Trees', approach: 'Check every subset of V-1 edges.', time: 'Exponential', space: 'O(V + E)', bottleneckOrWin: 'Impractical past tiny graphs.' },
    better: { label: 'Kruskal / Prim', approach: 'Add one minimum edge at a time.', time: 'O(E log V)', space: 'O(V + E)', bottleneckOrWin: 'Inherently sequential.' },
    optimal: { label: 'Borůvka MST', approach: 'Pick min crossing edge per component in parallel.', time: 'O(E log V) / log V rounds', space: 'O(V + E)', bottleneckOrWin: 'Parallel-friendly & optimal on planar graphs.' },
    codeLevelDfd: 'while comps > 1 -> scan edges for min per component -> union winning edges -> check merged.',
    realWorldUseCases: ['Distributed/GPU MST', 'Foundation for Second-Best MST & Chu-Liu Directed MST'],
    challengesFaced: ['Equal-weight edge ties require deterministic (weight, index) ordering.'],
  },
};
