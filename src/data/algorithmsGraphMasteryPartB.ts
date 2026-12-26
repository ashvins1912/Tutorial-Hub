import type { AlgorithmDefinition } from './algorithmsCatalog';
import type { AlgorithmPracticeSpec } from './algorithmsPracticeExtras';
import type { AlgorithmTutorGuide } from './algorithmTutorGuides';
import type { AlgorithmUpgradeAndArchitectSpec } from './algorithmUpgradeLadders';

export const GRAPH_MASTERY_B_ALGORITHMS: AlgorithmDefinition[] = [
  // 8. Domain 7: Minimum-Cost Maximum-Flow (MCMF)
  {
    id: 'min-cost-max-flow',
    name: 'Min-Cost Max-Flow (MCMF)',
    shortName: 'MCMF Flow',
    category: 'Advanced Graph Algorithms',
    visualType: 'dijkstra-graph',
    tagline: 'Push the maximum possible flow from source to sink at the minimum total edge cost via residual shortest paths.',
    timeComplexity: 'O(F · E) SPFA (or O(F · E log V) w/ potentials)',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Greedy flow ignores cost · Brute force exponential → Successive Shortest Augmenting Path guarantees min cost at every unit',
    coreIdea:
      'To maximize flow while minimizing total shipping cost, repeatedly find the lowest-cost augmenting path in the residual network (where reverse edges have negated cost -c). Send bottleneck capacity along it and add pushed * dist[sink] to totalCost. Related Domain 7 topics: Push-Relabel (Goldberg-Tarjan) O(V²√E) for dense max-flow, Lower-Bound Circulation (demand balance via super-source/sink), and Project Selection (Max-Flow Min-Cut closure).',
    mentalModelSteps: [
      'For every directed edge (u, v, cap, cost), insert reverse residual edge (v, u, 0, -cost).',
      'Run SPFA (or Dijkstra with Johnson potentials) from s to t on edges with cap > 0.',
      'Walk parent pointers from t to s to find bottleneck flow f.',
      'Subtract f on forward edges, add f on reverse edges, accumulate flow += f and cost += f * dist[t].',
    ],
    loopInvariant: 'Every residual network after augmenting along a shortest-cost path remains free of negative-cost cycles.',
    whenToUse: [
      'Minimum-cost assignment, ride/courier dispatch, airline scheduling, bandwidth billing',
      'Bipartite weighted matching when capacities > 1',
    ],
    whenItFails: 'Initial graphs with negative-cost cycles (eliminate cycles before augmenting) or huge capacities (use capacity scaling or polynomial cost-scaling).',
    linkedTopics: ['Union-Find & Shortest Path', 'Graphs & Topo Sort'],
    linkedProblemSlugs: ['network-delay-time'],
    templates: {
      python: `from collections import deque

def min_cost_max_flow(n: int, edges: list[tuple[int, int, int, int]], s: int, t: int):
    # edges: (u, v, cap, cost)
    g = [[] for _ in range(n)]
    def add_edge(u, v, cap, cost):
        g[u].append([v, cap, cost, len(g[v])])
        g[v].append([u, 0, -cost, len(g[u]) - 1])
    for u, v, cap, cost in edges:
        add_edge(u, v, cap, cost)
    INF = 10**18
    flow = cost = 0
    while True:
        dist = [INF] * n
        in_q = [False] * n
        pv = [-1] * n
        pe = [-1] * n
        dist[s] = 0
        q = deque([s])
        in_q[s] = True
        while q:
            u = q.popleft()
            in_q[u] = False
            for i, (v, cap, c, _) in enumerate(g[u]):
                if cap > 0 and dist[u] + c < dist[v]:
                    dist[v] = dist[u] + c
                    pv[v], pe[v] = u, i
                    if not in_q[v]:
                        q.append(v)
                        in_q[v] = True
        if dist[t] == INF:
            break
        push = INF
        cur = t
        while cur != s:
            u, idx = pv[cur], pe[cur]
            push = min(push, g[u][idx][1])
            cur = u
        cur = t
        while cur != s:
            u, idx = pv[cur], pe[cur]
            rev = g[u][idx][3]
            g[u][idx][1] -= push
            g[cur][rev][1] += push
            cur = u
        flow += push
        cost += push * dist[t]
    return flow, cost`,
      js: `function minCostMaxFlow(n, edges, s, t) {
  const g = Array.from({ length: n }, () => []);
  const add = (u, v, cap, cost) => {
    g[u].push({ to: v, cap, cost, rev: g[v].length });
    g[v].push({ to: u, cap: 0, cost: -cost, rev: g[u].length - 1 });
  };
  for (const [u, v, cap, cost] of edges) add(u, v, cap, cost);
  let flow = 0, totalCost = 0;
  while (true) {
    const dist = new Array(n).fill(Infinity), inQ = new Uint8Array(n);
    const pv = new Int32Array(n).fill(-1), pe = new Int32Array(n).fill(-1);
    dist[s] = 0; const q = [s]; let h = 0; inQ[s] = 1;
    while (h < q.length) {
      const u = q[h++]; inQ[u] = 0;
      for (let i = 0; i < g[u].length; i++) {
        const e = g[u][i];
        if (e.cap > 0 && dist[u] + e.cost < dist[e.to]) {
          dist[e.to] = dist[u] + e.cost; pv[e.to] = u; pe[e.to] = i;
          if (!inQ[e.to]) { q.push(e.to); inQ[e.to] = 1; }
        }
      }
    }
    if (dist[t] === Infinity) break;
    let push = Infinity;
    for (let c = t; c !== s; c = pv[c]) push = Math.min(push, g[pv[c]][pe[c]].cap);
    for (let c = t; c !== s; c = pv[c]) {
      const u = pv[c], e = g[u][pe[c]];
      e.cap -= push; g[c][e.rev].cap += push;
    }
    flow += push; totalCost += push * dist[t];
  }
  return { flow, cost: totalCost };
}`,
      java: `class MinCostMaxFlow {
    static class Edge {
        final int to, rev, cost;
        int cap;
        Edge(int to, int rev, int cap, int cost) {
            this.to = to; this.rev = rev; this.cap = cap; this.cost = cost;
        }
    }

    private final int n;
    private final List<List<Edge>> g = new ArrayList<>();

    MinCostMaxFlow(int n) {
        this.n = n;
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    }

    void addEdge(int u, int v, int cap, int cost) {
        Edge fwd = new Edge(v, g.get(v).size(), cap, cost);
        Edge rev = new Edge(u, g.get(u).size(), 0, -cost);
        g.get(u).add(fwd);
        g.get(v).add(rev);
    }

    int[] solve(int s, int t) {
        final int INF = 1_000_000_000;
        int flow = 0, totalCost = 0;
        int[] dist = new int[n], pv = new int[n], pe = new int[n];
        boolean[] inQ = new boolean[n];
        while (true) {
            Arrays.fill(dist, INF);
            Arrays.fill(pv, -1);
            Arrays.fill(inQ, false);
            dist[s] = 0;
            Deque<Integer> q = new ArrayDeque<>();
            q.offer(s);
            inQ[s] = true;
            while (!q.isEmpty()) {
                int u = q.poll();
                inQ[u] = false;
                List<Edge> list = g.get(u);
                for (int i = 0; i < list.size(); i++) {
                    Edge e = list.get(i);
                    if (e.cap > 0 && dist[u] + e.cost < dist[e.to]) {
                        dist[e.to] = dist[u] + e.cost;
                        pv[e.to] = u;
                        pe[e.to] = i;
                        if (!inQ[e.to]) { q.offer(e.to); inQ[e.to] = true; }
                    }
                }
            }
            if (dist[t] >= INF) break;
            int push = INF;
            for (int c = t; c != s; c = pv[c]) push = Math.min(push, g.get(pv[c]).get(pe[c]).cap);
            for (int c = t; c != s; c = pv[c]) {
                Edge e = g.get(pv[c]).get(pe[c]);
                e.cap -= push;
                g.get(c).get(e.rev).cap += push;
            }
            flow += push;
            totalCost += push * dist[t];
        }
        return new int[]{flow, totalCost};
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'First Cheapest Path: 0→1→3 (cost 3, cap 2)',
        explanation: 'SPFA chooses 0→1→3 (total cost 1+2=3) over 0→2→3 (cost 4+1=5).',
        invariantCheck: 'Residual reverse edges carry negated cost -c.',
        variables: [{ name: 'flow', value: '2' }, { name: 'cost', value: '6' }],
        activeNodes: ['0', '1', '3'],
        graphSpec: {
          caption: 'MCMF Residual Augmentation',
          nodes: [{ id: '0', x: 70, y: 110 }, { id: '1', x: 200, y: 55 }, { id: '2', x: 200, y: 165 }, { id: '3', x: 340, y: 110 }],
          edges: [{ u: '0', v: '1', label: 'c=2,$1' }, { u: '1', v: '3', label: 'c=2,$2' }, { u: '0', v: '2', label: 'c=2,$4' }, { u: '2', v: '3', label: 'c=2,$1' }],
        },
      },
      {
        step: 2,
        title: 'Second Path: 0→2→3 (cost 5, cap 2)',
        explanation: 'Top branch saturated; next cheapest augmenting path sends 2 more units at cost 5 each.',
        invariantCheck: 'No negative-cost cycles exist in the residual graph.',
        variables: [{ name: 'flow', value: '4' }, { name: 'cost', value: '16' }],
        activeNodes: ['0', '2', '3'],
      },
      {
        step: 3,
        title: 'Terminate: Max Flow = 4, Min Total Cost = 16',
        explanation: 'No remaining s→t residual path exists.',
        invariantCheck: 'Provably optimal min cost among all max flows.',
        variables: [{ name: 'maxFlow', value: '4' }, { name: 'minCost', value: '16' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 9. Domain 7: Stoer-Wagner Global Min-Cut (No Fixed Source/Sink)
  {
    id: 'stoer-wagner-min-cut',
    name: 'Stoer-Wagner Global Min-Cut',
    shortName: 'Stoer-Wagner',
    category: 'Advanced Graph Algorithms',
    visualType: 'dijkstra-graph',
    tagline: 'Find the minimum-weight cut separating an undirected graph into two non-empty parts without fixing source or sink.',
    timeComplexity: 'O(V³) matrix (O(V·E + V² log V) w/ heap)',
    spaceComplexity: 'O(V²)',
    complexityLeap: 'Run s-t Max-Flow for every pair (V-1 runs) → Single V-phase contraction sweep finds exact Global Min-Cut',
    coreIdea:
      'Stoer-Wagner repeatedly runs a Minimum Cut Phase (Maximum Adjacency Search): start with A = {0}, greedily add the vertex outside A with the largest total edge weight to A until only two vertices (s, t) remain. The sum of weights incident to t is a valid global cut-of-the-phase! Contract (merge) s and t into one super-node and repeat until 1 vertex remains. The minimum cut-of-the-phase across all V-1 phases is the exact Global Min-Cut (and Gomory-Hu Trees generalize this to all-pairs min-cuts).',
    mentalModelSteps: [
      'Maintain contracted adjacency weight matrix w[i][j] and active vertex set.',
      'In each phase, greedily grow set A by picking the node with highest total connection weight into A.',
      'Record cutOfPhase = weight(lastNode t into A); update best = min(best, cutOfPhase).',
      'Merge t into second-to-last node s (summing incident edge weights) and mark t removed.',
    ],
    loopInvariant: 'Either the global min-cut separates the last two nodes (s, t) — captured by cutOfPhase — or it keeps them together (preserved by contracting s and t).',
    whenToUse: [
      'Clustering / graph partitioning / reliability analysis ("fewest edges to disconnect the network")',
      'Global min-cut on weighted undirected graphs with no pre-specified s or t',
    ],
    whenItFails: 'Directed graphs (use all-pairs s-t max-flow instead) or negative edge weights.',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['critical-connections-in-a-network'],
    templates: {
      python: `def stoer_wagner_min_cut(n: int, edges: list[tuple[int, int, int]]) -> int:
    w = [[0] * n for _ in range(n)]
    for u, v, c in edges:
        w[u][v] += c
        w[v][u] += c
    alive = [True] * n
    best = 10**18
    for phase in range(n - 1):
        added = [False] * n
        weight = [0] * n
        prev = last = -1
        rem = n - phase
        for _ in range(rem):
            sel = -1
            for i in range(n):
                if alive[i] and not added[i] and (sel == -1 or weight[i] > weight[sel]):
                    sel = i
            added[sel] = True
            prev, last = last, sel
            for j in range(n):
                if alive[j] and not added[j]:
                    weight[j] += w[sel][j]
        best = min(best, weight[last])
        for j in range(n):
            if j != prev:
                w[prev][j] += w[last][j]
                w[j][prev] = w[prev][j]
        alive[last] = False
    return best`,
      js: `function stoerWagnerMinCut(n, edges) {
  const w = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v, c] of edges) { w[u][v] += c; w[v][u] += c; }
  const alive = new Uint8Array(n).fill(1);
  let best = Infinity;
  for (let phase = 0; phase < n - 1; phase++) {
    const added = new Uint8Array(n), weight = new Array(n).fill(0);
    let prev = -1, last = -1;
    for (let step = 0; step < n - phase; step++) {
      let sel = -1;
      for (let i = 0; i < n; i++) if (alive[i] && !added[i] && (sel === -1 || weight[i] > weight[sel])) sel = i;
      added[sel] = 1; prev = last; last = sel;
      for (let j = 0; j < n; j++) if (alive[j] && !added[j]) weight[j] += w[sel][j];
    }
    if (weight[last] < best) best = weight[last];
    for (let j = 0; j < n; j++) if (j !== prev) { w[prev][j] += w[last][j]; w[j][prev] = w[prev][j]; }
    alive[last] = 0;
  }
  return best;
}`,
      java: `class StoerWagner {
    static int globalMinCut(int n, int[][] edges) {
        int[][] w = new int[n][n];
        for (int[] e : edges) { w[e[0]][e[1]] += e[2]; w[e[1]][e[0]] += e[2]; }
        boolean[] alive = new boolean[n];
        Arrays.fill(alive, true);
        int best = Integer.MAX_VALUE;
        for (int phase = 0; phase < n - 1; phase++) {
            boolean[] added = new boolean[n];
            int[] weight = new int[n];
            int prev = -1, last = -1;
            for (int step = 0; step < n - phase; step++) {
                int sel = -1;
                for (int i = 0; i < n; i++) {
                    if (alive[i] && !added[i] && (sel == -1 || weight[i] > weight[sel])) sel = i;
                }
                added[sel] = true;
                prev = last;
                last = sel;
                for (int j = 0; j < n; j++) {
                    if (alive[j] && !added[j]) weight[j] += w[sel][j];
                }
            }
            best = Math.min(best, weight[last]);
            for (int j = 0; j < n; j++) {
                if (j != prev) {
                    w[prev][j] += w[last][j];
                    w[j][prev] = w[prev][j];
                }
            }
            alive[last] = false;
        }
        return best;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Two Tight Triangles Joined by One Thin Bridge (w = 1)',
        explanation: 'Edges: triangle {0,1,2} (w=5), triangle {3,4,5} (w=5), bridge (2,3,1).',
        invariantCheck: 'Global min-cut does not need a fixed source or sink.',
        variables: [{ name: 'phase', value: '1' }, { name: 'bestCut', value: '∞' }],
        activeNodes: ['2', '3'],
        graphSpec: {
          caption: 'Stoer-Wagner Global Min-Cut (Bridge = 1)',
          nodes: [{ id: '0', x: 60, y: 60 }, { id: '1', x: 60, y: 165 }, { id: '2', x: 150, y: 112 }, { id: '3', x: 255, y: 112 }, { id: '4', x: 345, y: 60 }, { id: '5', x: 345, y: 165 }],
          edges: [{ u: '0', v: '1', label: '5' }, { u: '1', v: '2', label: '5' }, { u: '0', v: '2', label: '5' }, { u: '2', v: '3', label: '1' }, { u: '3', v: '4', label: '5' }, { u: '4', v: '5', label: '5' }, { u: '3', v: '5', label: '5' }],
        },
      },
      {
        step: 2,
        title: 'Maximum Adjacency Search Finishes on Weakest Link',
        explanation: 'Phase merges internal triangle pairs first; when the two super-nodes remain, cutOfPhase = 1.',
        invariantCheck: 'Every phase tests one valid partition separating s and t.',
        variables: [{ name: 'cutOfPhase', value: '1' }, { name: 'bestCut', value: '1' }],
        activeNodes: ['2', '3'],
      },
      {
        step: 3,
        title: 'Exact Global Min-Cut Confirmed = 1',
        explanation: 'All V - 1 phases finished; minimum across all phases is provably global optimum.',
        invariantCheck: 'Global cut optimality invariant holds.',
        variables: [{ name: 'globalMinCut', value: '1' }],
        activeNodes: ['0', '1', '2', '3', '4', '5'],
      },
    ],
  },

  // 10. Domain 8: Edmonds' Blossom Algorithm (General Graph Matching)
  {
    id: 'edmonds-blossom-matching',
    name: 'Edmonds’ Blossom (General Graph Matching)',
    shortName: 'Blossom Match',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Find maximum matching in ANY undirected graph (even with odd cycles!) by contracting odd cycles called blossoms.',
    timeComplexity: 'O(V² · E) (Gabow/MV: O(√V · E))',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Kuhn/Hopcroft-Karp fail on odd cycles → Blossom contraction handles arbitrary general graphs',
    coreIdea:
      'Bipartite matching (Kuhn’s / Hopcroft-Karp) relies on graphs having no odd cycles. In a general graph, an odd cycle (a "blossom") traps alternating BFS trees. Edmonds’ Blossom algorithm finds the cycle’s base vertex (LCA in the BFS tree), contracts the odd cycle into a single super-vertex using a base[] array, continues BFS to discover an augmenting path, and expands blossoms automatically when flipping matched edges. Related Domain 8 theorems: König’s (MVC = Max Matching in bipartite), Hall’s Marriage, Min Path Cover, and Independent Set/Clique.',
    mentalModelSteps: [
      'Start BFS from each unmatched vertex r with alternating state: even (0 = outer) and odd (1 = inner).',
      'If exploring from even u hits another even vertex v in the same tree, an odd cycle (blossom) is found!',
      'Find base = LCA(u, v) and mark the entire cycle’s base[] = base, turning odd cycle nodes even & pushing them to BFS queue.',
      'If an unmatched vertex v is reached, augment (flip matched edges) along the alternating path back to r.',
    ],
    loopInvariant: 'Every contracted blossom acts identically to a single even vertex with respect to external augmenting paths.',
    whenToUse: [
      'Maximum pairing in non-bipartite graphs (tournament pairings, chemistry Kekulé bonds, teammate pairing)',
      'General graph Chinese Postman Problem (pair odd-degree vertices at minimum cost)',
    ],
    whenItFails: 'Do not use when the graph is known bipartite (Hopcroft-Karp is much simpler and O(E √V)).',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['is-graph-bipartite'],
    templates: {
      python: `from collections import deque

def edmonds_blossom_matching(n: int, edges: list[tuple[int, int]]) -> int:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    match = [-1] * n
    p = [-1] * n
    base = list(range(n))

    def lca(a: int, b: int) -> int:
        used = [False] * n
        while True:
            a = base[a]
            used[a] = True
            if match[a] == -1:
                break
            a = p[match[a]]
        while True:
            b = base[b]
            if used[b]:
                return b
            b = p[match[b]]

    def mark_path(v: int, b: int, children: int, blossom: list[bool]):
        while base[v] != b:
            blossom[base[v]] = blossom[base[match[v]]] = True
            p[v] = children
            children = match[v]
            v = p[match[v]]

    def find_path(root: int) -> int:
        used = [False] * n
        for i in range(n):
            p[i] = -1
            base[i] = i
        used[root] = True
        q = deque([root])
        while q:
            v = q.popleft()
            for to in adj[v]:
                if base[v] == base[to] or match[v] == to:
                    continue
                if to == root or (match[to] != -1 and p[match[to]] != -1):
                    curbase = lca(v, to)
                    blossom = [False] * n
                    mark_path(v, curbase, to, blossom)
                    mark_path(to, curbase, v, blossom)
                    for i in range(n):
                        if blossom[base[i]]:
                            base[i] = curbase
                            if not used[i]:
                                used[i] = True
                                q.append(i)
                elif p[to] == -1:
                    p[to] = v
                    if match[to] == -1:
                        return to
                    to = match[to]
                    used[to] = True
                    q.append(to)
        return -1

    for i in range(n):
        if match[i] == -1:
            v = find_path(i)
            while v != -1:
                pv = p[v]
                ppv = match[pv]
                match[v] = pv
                match[pv] = v
                v = ppv
    return sum(1 for x in match if x != -1) // 2`,
      js: `function maxGeneralMatching(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const match = new Int32Array(n).fill(-1), p = new Int32Array(n).fill(-1), base = new Int32Array(n);
  const lca = (a, b) => {
    const used = new Uint8Array(n);
    while (true) { a = base[a]; used[a] = 1; if (match[a] === -1) break; a = p[match[a]]; }
    while (true) { b = base[b]; if (used[b]) return b; b = p[match[b]]; }
  };
  const markPath = (v, b, ch, bl) => {
    while (base[v] !== b) { bl[base[v]] = bl[base[match[v]]] = 1; p[v] = ch; ch = match[v]; v = p[match[v]]; }
  };
  const findPath = (root) => {
    const used = new Uint8Array(n);
    for (let i = 0; i < n; i++) { p[i] = -1; base[i] = i; }
    used[root] = 1; const q = [root]; let h = 0;
    while (h < q.length) {
      const v = q[h++];
      for (const to of adj[v]) {
        if (base[v] === base[to] || match[v] === to) continue;
        if (to === root || (match[to] !== -1 && p[match[to]] !== -1)) {
          const cb = lca(v, to), bl = new Uint8Array(n);
          markPath(v, cb, to, bl); markPath(to, cb, v, bl);
          for (let i = 0; i < n; i++) if (bl[base[i]]) { base[i] = cb; if (!used[i]) { used[i] = 1; q.push(i); } }
        } else if (p[to] === -1) {
          p[to] = v; if (match[to] === -1) return to;
          const nxt = match[to]; used[nxt] = 1; q.push(nxt);
        }
      }
    }
    return -1;
  };
  for (let i = 0; i < n; i++) if (match[i] === -1) {
    let v = findPath(i);
    while (v !== -1) { const pv = p[v], ppv = match[pv]; match[v] = pv; match[pv] = v; v = ppv; }
  }
  let cnt = 0; for (let i = 0; i < n; i++) if (match[i] !== -1) cnt++;
  return cnt / 2;
}`,
      java: `class EdmondsBlossom {
    private List<List<Integer>> adj;
    private int[] match, p, base;
    private int n;

    int maxMatching(int n, int[][] edges) {
        this.n = n;
        this.adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        this.match = new int[n]; Arrays.fill(match, -1);
        this.p = new int[n];
        this.base = new int[n];
        for (int i = 0; i < n; i++) {
            if (match[i] == -1) {
                int v = findPath(i);
                while (v != -1) {
                    int pv = p[v], ppv = match[pv];
                    match[v] = pv; match[pv] = v; v = ppv;
                }
            }
        }
        int matched = 0;
        for (int m : match) if (m != -1) matched++;
        return matched / 2;
    }

    private int lca(int a, int b) {
        boolean[] used = new boolean[n];
        while (true) { a = base[a]; used[a] = true; if (match[a] == -1) break; a = p[match[a]]; }
        while (true) { b = base[b]; if (used[b]) return b; b = p[match[b]]; }
    }

    private void markPath(int v, int b, int child, boolean[] blossom) {
        while (base[v] != b) {
            blossom[base[v]] = blossom[base[match[v]]] = true;
            p[v] = child; child = match[v]; v = p[match[v]];
        }
    }

    private int findPath(int root) {
        boolean[] used = new boolean[n];
        Arrays.fill(p, -1);
        for (int i = 0; i < n; i++) base[i] = i;
        used[root] = true;
        Deque<Integer> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int v = q.poll();
            for (int to : adj.get(v)) {
                if (base[v] == base[to] || match[v] == to) continue;
                if (to == root || (match[to] != -1 && p[match[to]] != -1)) {
                    int cb = lca(v, to);
                    boolean[] blossom = new boolean[n];
                    markPath(v, cb, to, blossom);
                    markPath(to, cb, v, blossom);
                    for (int i = 0; i < n; i++) {
                        if (blossom[base[i]]) {
                            base[i] = cb;
                            if (!used[i]) { used[i] = true; q.offer(i); }
                        }
                    }
                } else if (p[to] == -1) {
                    p[to] = v;
                    if (match[to] == -1) return to;
                    int nxt = match[to];
                    used[nxt] = true;
                    q.offer(nxt);
                }
            }
        }
        return -1;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Odd Cycle (Pentagon 0-1-2-3-4) Plus Tail 3-5',
        explanation: 'A bipartite 2-colorer fails on the 5-cycle. Blossom finds the augmenting path across the cycle.',
        invariantCheck: 'Odd cycle contracts into one even super-node.',
        variables: [{ name: 'oddCycle', value: '1-2-3-4-0' }, { name: 'tail', value: '3-5' }],
        activeNodes: ['0', '1', '2', '3', '4'],
        graphSpec: {
          caption: 'Blossom Odd Cycle Contraction',
          nodes: [{ id: '0', x: 75, y: 112 }, { id: '1', x: 140, y: 50 }, { id: '2', x: 230, y: 55 }, { id: '3', x: 245, y: 145 }, { id: '4', x: 145, y: 170 }, { id: '5', x: 340, y: 145 }],
          edges: [{ u: '0', v: '1' }, { u: '1', v: '2' }, { u: '2', v: '3' }, { u: '3', v: '4' }, { u: '4', v: '0' }, { u: '3', v: '5' }],
        },
      },
      {
        step: 2,
        title: 'Contract Blossom -> Augmenting Path Discovered to Node 5',
        explanation: 'Setting base[cycle] = root exposes edge (3, 5) as an outer augmenting link.',
        invariantCheck: 'Contracted vertices remain even inside BFS queue.',
        variables: [{ name: 'matchedPairs', value: '2 -> 3' }],
        activeNodes: ['3', '5'],
      },
      {
        step: 3,
        title: 'Perfect Matching of Size 3 Found: (0,1), (2,4)? -> (0,4),(1,2),(3,5)',
        explanation: 'All 6 vertices paired cleanly — maximum possible matching size = 3.',
        invariantCheck: 'Zero unmatched augmenting paths remain.',
        variables: [{ name: 'maxMatching', value: '3' }],
        activeNodes: ['0', '1', '2', '3', '4', '5'],
      },
    ],
  },

  // 11. Domain 9: Brent's Cycle Detection & De Bruijn Sequences
  {
    id: 'brent-cycle-de-bruijn',
    name: 'Brent’s Cycle Finding & De Bruijn Sequences',
    shortName: 'Brent / De Bruijn',
    category: 'Advanced Graph Algorithms',
    visualType: 'fast-slow',
    tagline: 'Detect cycles on functional graphs with ~36% fewer evaluations than Floyd, and generate shortest universal De Bruijn strings.',
    timeComplexity: 'Brent: O(μ + λ) · De Bruijn: O(k^n)',
    spaceComplexity: 'Brent: O(1) · De Bruijn: O(k^n)',
    complexityLeap: 'Floyd moves 3 pointers per step → Brent keeps tortoise fixed per power-of-2 window (exact cycle length λ directly!)',
    coreIdea:
      'On functional graphs (out-degree = 1 everywhere), Brent’s algorithm outperforms Floyd’s Tortoise & Hare by advancing only the hare across power-of-2 limits (1, 2, 4, 8, ...), teleporting the tortoise to the hare whenever limit is reached — finding the exact cycle length λ directly in ~36% fewer function evaluations. In the same Domain 9 family, De Bruijn Sequences B(k, n) are shortest cyclic strings containing every length-n word over k symbols once, built as an Eulerian circuit on the k^(n-1)-vertex graph.',
    mentalModelSteps: [
      'Set power = lam = 1, tortoise = start, hare = f(start).',
      'While tortoise != hare: if power == lam, teleport tortoise = hare, double power, reset lam = 0.',
      'Advance hare = f(hare) and increment lam -> stops with exact cycle length lam!',
      'To find entry index mu: advance hare lam steps from start, then walk tortoise & hare at speed 1 until equal.',
    ],
    loopInvariant: 'Once tortoise is teleported inside the cycle and power >= lam, hare completes the full loop and meets tortoise on the exact cycle length lam.',
    whenToUse: [
      'Pollard’s Rho integer factorization & PRNG period measurement (fewer expensive f() evaluations)',
      'Password/lock cracking & hardware LFSR test sequences (De Bruijn Eulerian circuits)',
    ],
    whenItFails: 'Do not use when graph vertices have out-degree > 1 (non-functional graphs).',
    linkedTopics: ['Linked Lists', 'Graphs & Topo Sort'],
    linkedProblemSlugs: ['linked-list-cycle-ii', 'cracking-the-safe'],
    templates: {
      python: `def brent_cycle(next_arr: list[int], start: int = 0) -> tuple[int, int]:
    power = lam = 1
    tortoise = start
    hare = next_arr[start]
    while tortoise != hare:
        if power == lam:
            tortoise = hare
            power *= 2
            lam = 0
        hare = next_arr[hare]
        lam += 1
    mu = 0
    tortoise = hare = start
    for _ in range(lam):
        hare = next_arr[hare]
    while tortoise != hare:
        tortoise = next_arr[tortoise]
        hare = next_arr[hare]
        mu += 1
    return mu, lam

def de_bruijn_binary(n: int) -> str:
    # Generates cyclic B(2, n) of length 2^n via Lyndon / FKM algorithm
    a = [0] * (2 * n)
    seq = []
    def db(t: int, p: int):
        if t > n:
            if n % p == 0:
                seq.extend(a[1:p + 1])
        else:
            a[t] = a[t - p]
            db(t + 1, p)
            for j in range(a[t - p] + 1, 2):
                a[t] = j
                db(t + 1, t)
    db(1, 1)
    return ''.join(map(str, seq))`,
      js: `function brentCycleFind(nextArr, start = 0) {
  let power = 1, lam = 1, tortoise = start, hare = nextArr[start];
  while (tortoise !== hare) {
    if (power === lam) { tortoise = hare; power *= 2; lam = 0; }
    hare = nextArr[hare]; lam++;
  }
  let mu = 0; tortoise = hare = start;
  for (let i = 0; i < lam; i++) hare = nextArr[hare];
  while (tortoise !== hare) { tortoise = nextArr[tortoise]; hare = nextArr[hare]; mu++; }
  return [mu, lam];
}`,
      java: `class BrentCycleAndDeBruijn {
    static int[] brentCycle(int[] next, int start) {
        int power = 1, lam = 1, tortoise = start, hare = next[start];
        while (tortoise != hare) {
            if (power == lam) {
                tortoise = hare;
                power *= 2;
                lam = 0;
            }
            hare = next[hare];
            lam++;
        }
        int mu = 0;
        tortoise = hare = start;
        for (int i = 0; i < lam; i++) hare = next[hare];
        while (tortoise != hare) {
            tortoise = next[tortoise];
            hare = next[hare];
            mu++;
        }
        return new int[]{mu, lam};
    }

    static String deBruijnBinary(int n) {
        int[] a = new int[2 * n];
        StringBuilder out = new StringBuilder();
        db(1, 1, n, a, out);
        return out.toString();
    }

    private static void db(int t, int p, int n, int[] a, StringBuilder out) {
        if (t > n) {
            if (n % p == 0) {
                for (int i = 1; i <= p; i++) out.append(a[i]);
            }
        } else {
            a[t] = a[t - p];
            db(t + 1, p, n, a, out);
            for (int j = a[t - p] + 1; j < 2; j++) {
                a[t] = j;
                db(t + 1, t, n, a, out);
            }
        }
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Functional Graph: 0→1→2→3→4→2 (μ=2, λ=3)',
        explanation: 'Tortoise stays at 0 while hare advances inside power-of-2 search windows.',
        invariantCheck: 'Only 1 transition evaluation per loop iteration.',
        variables: [{ name: 'tortoise', value: '0' }, { name: 'hare', value: '1' }, { name: 'power/lam', value: '1 / 1' }],
        array: [1, 2, 3, 4, 2],
        pointers: [{ label: 'T', index: 0, tone: 'sky' }, { label: 'H', index: 1, tone: 'amber' }],
      },
      {
        step: 2,
        title: 'Teleport Tortoise to 2 (Window = 4)',
        explanation: 'Hare circles 2→3→4→2 and collides with tortoise after lam = 3 exact steps!',
        invariantCheck: 'lam directly equals exact cycle length.',
        variables: [{ name: 'tortoise', value: '2' }, { name: 'hare', value: '2' }, { name: 'lam', value: '3' }],
        array: [1, 2, 3, 4, 2],
        pointers: [{ label: 'T,H', index: 2, tone: 'emerald' }],
      },
      {
        step: 3,
        title: 'Reset Both to 0 With Offset λ = 3 -> Meet at μ = 2',
        explanation: 'Walking in lockstep finds exact cycle entry index mu = 2.',
        invariantCheck: 'mu = 2, lam = 3 verified in O(1) extra space.',
        variables: [{ name: 'mu', value: '2' }, { name: 'lam', value: '3' }],
        array: [1, 2, 3, 4, 2],
        matchedIndices: [2, 3, 4],
      },
    ],
  },

  // 12. Domain 10: DSU on Tree (Small-to-Large Merging / Sack) & Tree Isomorphism
  {
    id: 'dsu-on-tree-sack',
    name: 'DSU on Tree (Small-to-Large Merging)',
    shortName: 'DSU on Tree',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-traversal',
    tagline: 'Answer subtree frequency queries for EVERY node in O(N log N) by keeping the heavy child’s map and merging light children.',
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    complexityLeap: 'Naive subtree recompute O(N²) → Always merge smaller map into larger (each node moves <= log2 N times!)',
    coreIdea:
      'To compute distinct colors (or mode/frequency) in EVERY subtree of a rooted tree, simply return a HashMap from DFS — except swap maps so you ALWAYS iterate the smaller map and insert its entries into the larger map! Because a node’s subtree size at least doubles every time it gets copied, each vertex moves at most floor(log2 N) times total -> O(N log N). Related Domain 10 techniques: AHU Tree Isomorphism (canonical bottom-up tuple IDs), Tree Knapsack, and Independent Set DP on Trees.',
    mentalModelSteps: [
      'Recurse on each child v of u to obtain childMap (color -> count).',
      'If childMap.size() > myMap.size(), swap references in O(1) so myMap always holds the heavy child!',
      'Merge every (color, cnt) from the smaller map into myMap.',
      'Add node u’s own color, then record ans[u] = myMap.size().',
    ],
    loopInvariant: 'Every time a vertex’s contribution is copied into another map, the destination subtree size is at least 2x larger.',
    whenToUse: [
      'Offline subtree distinct-color, mode, frequency, or value-count queries across all N nodes',
      'Merging disjoint sets/maps bottom-up on trees without building a segment tree',
    ],
    whenItFails: 'Online point-color updates between queries (switch to Euler Tour + Fenwick/Segment Tree or HLD).',
    linkedTopics: ['Trees DFS/BFS', 'Arrays & Prefix Sum'],
    linkedProblemSlugs: ['distinct-colors-cses'],
    templates: {
      python: `def subtree_distinct_colors(n: int, edges: list[tuple[int, int]], colors: list[int]) -> list[int]:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    ans = [0] * n
    def dfs(u: int, p: int) -> set[int]:
        cur = {colors[u]}
        for v in adj[u]:
            if v == p:
                continue
            sub = dfs(v, u)
            if len(sub) > len(cur):
                cur, sub = sub, cur  # O(1) swap guarantees small-to-large!
            cur.update(sub)
        ans[u] = len(cur)
        return cur
    dfs(0, -1)
    return ans`,
      js: `function subtreeDistinctColors(n, edges, colors) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const ans = new Array(n).fill(0);
  const dfs = (u, p) => {
    let cur = new Set([colors[u]]);
    for (const v of adj[u]) {
      if (v === p) continue;
      let sub = dfs(v, u);
      if (sub.size > cur.size) { const tmp = cur; cur = sub; sub = tmp; }
      for (const c of sub) cur.add(c);
    }
    ans[u] = cur.size;
    return cur;
  };
  dfs(0, -1);
  return ans;
}`,
      java: `class DSUOnTree {
    static int[] subtreeDistinctColors(int n, int[][] edges, int[] colors) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        int[] ans = new int[n];
        dfs(0, -1, adj, colors, ans);
        return ans;
    }

    private static Set<Integer> dfs(int u, int p, List<List<Integer>> adj, int[] colors, int[] ans) {
        Set<Integer> cur = new HashSet<>();
        cur.add(colors[u]);
        for (int v : adj.get(u)) {
            if (v == p) continue;
            Set<Integer> sub = dfs(v, u, adj, colors, ans);
            if (sub.size() > cur.size()) {
                Set<Integer> tmp = cur; cur = sub; sub = tmp;
            }
            cur.addAll(sub);
        }
        ans[u] = cur.size();
        return cur;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Leaves Return Singleton Color Sets',
        explanation: 'Leaf sets {R}, {G}, {R} each have size 1 in O(1).',
        invariantCheck: 'ans[leaf] = 1 for every leaf.',
        variables: [{ name: 'colors', value: '[R, G, R, B, G]' }],
        activeNodes: ['2', '3', '4'],
        graphSpec: {
          caption: 'Small-to-Large Subtree Merging',
          nodes: [{ id: '0', x: 200, y: 40 }, { id: '1', x: 120, y: 115 }, { id: '2', x: 280, y: 115 }, { id: '3', x: 80, y: 185 }, { id: '4', x: 165, y: 185 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '1', v: '3' }, { u: '1', v: '4' }],
        },
      },
      {
        step: 2,
        title: 'Node 1 Merges Small Child Sets -> {G, B}',
        explanation: 'ans[1] = 2 (colors G and B). Node 0 adopts node 1’s larger set in O(1)!',
        invariantCheck: 'Swap ensures smaller set always iterates into larger.',
        variables: [{ name: 'set[1]', value: '{G, B}' }, { name: 'ans[1]', value: '2' }],
        activeNodes: ['1', '3', '4'],
      },
      {
        step: 3,
        title: 'Root 0 Adds Light Node 2 ({R}) -> {R, G, B}',
        explanation: 'Every vertex moved <= log2 N times -> total O(N log N).',
        invariantCheck: 'ans = [3, 2, 1, 1, 1].',
        variables: [{ name: 'ans', value: '[3, 2, 1, 1, 1]' }],
        activeNodes: ['0', '1', '2'],
      },
    ],
  },

  // 13. Domain 11: Graph Coloring (Welsh-Powell) & Planarity Notes
  {
    id: 'graph-coloring-welsh-powell',
    name: 'Graph Coloring (Welsh-Powell Heuristic)',
    shortName: 'Graph Coloring',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Assign non-adjacent colors to vertices ordered by descending degree — core heuristic for scheduling and register allocation.',
    timeComplexity: 'O(V log V + V + E)',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Exact chromatic number χ(G) is NP-hard → Welsh-Powell gives fast <= Δ+1 (often χ(G)) coloring',
    coreIdea:
      'Welsh-Powell sorts vertices in descending order of degree (constraining the hardest nodes first) and greedily paints each vertex the smallest color not used by its neighbors. Any graph is guaranteed <= Δ + 1 colorable, planar graphs are 4-colorable (Four Color Theorem; non-planar iff containing a K5 or K3,3 minor by Kuratowski/Wagner), and Brooks’ theorem tightens non-complete/non-odd-cycle graphs to <= Δ.',
    mentalModelSteps: [
      'Compute degree of every vertex and sort vertices highest-degree first.',
      'For each vertex u in sorted order, mark colors already used by u’s colored neighbors.',
      'Assign u the lowest non-negative integer color not blocked.',
    ],
    loopInvariant: 'No two adjacent vertices ever share the same assigned color.',
    whenToUse: [
      'Compiler register allocation (interference graphs)',
      'Exam/meeting conflict-free timetabling & radio frequency assignment',
    ],
    whenItFails: 'Heuristic is not always exact minimum χ(G); for small N exact coloring requires backtracking or DSATUR.',
    linkedTopics: ['Graphs & Topo Sort', 'Backtracking & Tries'],
    linkedProblemSlugs: ['flower-planting-with-no-adjacent', 'is-graph-bipartite'],
    templates: {
      python: `def welsh_powell_coloring(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    order = sorted(range(n), key=lambda u: (-len(adj[u]), u))
    color = [-1] * n
    for u in order:
        blocked = {color[v] for v in adj[u] if color[v] != -1}
        c = 0
        while c in blocked:
            c += 1
        color[u] = c
    return color`,
      js: `function welshPowellColoring(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => adj[b].length - adj[a].length || a - b);
  const color = new Array(n).fill(-1);
  for (const u of order) {
    const used = new Set();
    for (const v of adj[u]) if (color[v] !== -1) used.add(color[v]);
    let c = 0; while (used.has(c)) c++;
    color[u] = c;
  }
  return color;
}`,
      java: `class WelshPowellColoring {
    static int[] colorGraph(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> {
            int cmp = Integer.compare(adj.get(b).size(), adj.get(a).size());
            return cmp != 0 ? cmp : Integer.compare(a, b);
        });
        int[] color = new int[n];
        Arrays.fill(color, -1);
        for (int u : order) {
            Set<Integer> blocked = new HashSet<>();
            for (int v : adj.get(u)) if (color[v] != -1) blocked.add(color[v]);
            int c = 0;
            while (blocked.contains(c)) c++;
            color[u] = c;
        }
        return color;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Sort Vertices by Descending Degree',
        explanation: 'In a K3 triangle plus tail (3 connected to 2), node 2 has highest degree (3).',
        invariantCheck: 'Most-constrained vertex colored first.',
        variables: [{ name: 'order', value: '[2, 0, 1, 3]' }],
        activeNodes: ['2'],
        nodeBadges: { '2': 'deg=3', '0': 'deg=2', '1': 'deg=2', '3': 'deg=1' },
        graphSpec: {
          caption: 'Welsh-Powell Greedy Coloring',
          nodes: [{ id: '0', x: 90, y: 60 }, { id: '1', x: 90, y: 165 }, { id: '2', x: 220, y: 112 }, { id: '3', x: 340, y: 112 }],
          edges: [{ u: '0', v: '1' }, { u: '1', v: '2' }, { u: '0', v: '2' }, { u: '2', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Paint 2 -> C0, 0 -> C1, 1 -> C2',
        explanation: 'Triangle neighbors force 3 distinct colors {0, 1, 2}.',
        invariantCheck: 'No adjacent vertices share a color.',
        variables: [{ name: 'colors', value: '{2:0, 0:1, 1:2}' }],
        activeNodes: ['0', '1', '2'],
        nodeBadges: { '2': 'C0', '0': 'C1', '1': 'C2', '3': '?' },
      },
      {
        step: 3,
        title: 'Tail Node 3 Reuses C1 (Valid 3-Coloring)',
        explanation: 'Neighbor 2 uses C0, so 3 takes C1 — total chromatic count = 3 <= Δ+1.',
        invariantCheck: 'Exact optimal 3-coloring achieved.',
        variables: [{ name: 'colors', value: '[1, 2, 0, 1]' }, { name: 'chromatic', value: '3' }],
        activeNodes: ['3'],
        nodeBadges: { '2': 'C0', '0': 'C1', '1': 'C2', '3': 'C1' },
      },
    ],
  },

  // 14. Domain 11: PageRank, Brandes' Centrality & Community Detection
  {
    id: 'pagerank-brandes-community',
    name: 'PageRank, Centrality & Community Detection',
    shortName: 'PageRank / Comm',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Rank node authority via damped power iteration and pair with Brandes’ betweenness centrality and community clustering.',
    timeComplexity: 'PageRank: O(iter · (V + E)) · Brandes: O(V · E)',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Degree count ignores link quality → PageRank weights votes by voter authority + damping handles traps/sinks',
    coreIdea:
      'PageRank models a random surfer who follows an outgoing link with probability d (usually 0.85) or teleports uniformly with probability (1 - d) / N — evenly redistributing dangling (out-degree 0) node mass so total probability stays 1.0. Complementary Domain 11 analytics: Brandes’ Algorithm computes exact Betweenness Centrality in O(V·E) unweighted (O(V·E + V² log V) weighted), while Louvain modularity, Label Propagation, Girvan-Newman edge removal, and Spectral Clustering (Graph Laplacian eigenvectors) uncover communities.',
    mentalModelSteps: [
      'Initialize rank[u] = 1 / N for every vertex.',
      'Each iteration, base = (1 - d) / N + d * danglingMass / N.',
      'For every edge u -> v, add d * rank[u] / outDeg[u] into nextRank[v].',
      'Repeat until max(|nextRank[u] - rank[u]|) < eps (or fixed iterations).',
    ],
    loopInvariant: 'Sum of all vertex ranks strictly equals 1.0 at the end of every iteration (probability conservation).',
    whenToUse: [
      'Web/citation ranking, recommendation graphs, influence & fraud-ring scoring',
      'Finding network hubs (eigenvector/closeness), bridges (Brandes), and communities (Louvain/Label Propagation)',
    ],
    whenItFails: 'Without damping or dangling-node redistribution, spider traps and dead-end pages drain rank mass to 0.',
    linkedTopics: ['Graphs & Topo Sort', 'Arrays & Prefix Sum'],
    linkedProblemSlugs: ['find-the-town-judge'],
    templates: {
      python: `def pagerank(n: int, edges: list[tuple[int, int]], d: float = 0.85, iters: int = 30) -> list[float]:
    out = [[] for _ in range(n)]
    for u, v in edges:
        out[u].append(v)
    rank = [1.0 / n] * n
    for _ in range(iters):
        dangling = sum(rank[u] for u in range(n) if not out[u])
        base = (1.0 - d) / n + d * dangling / n
        nxt = [base] * n
        for u in range(n):
            if out[u]:
                share = d * rank[u] / len(out[u])
                for v in out[u]:
                    nxt[v] += share
        rank = nxt
    return [round(r, 4) for r in rank]`,
      js: `function pagerankScores(n, edges, d = 0.85, iters = 30) {
  const out = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) out[u].push(v);
  let rank = new Array(n).fill(1 / n);
  for (let it = 0; it < iters; it++) {
    let dangling = 0;
    for (let u = 0; u < n; u++) if (!out[u].length) dangling += rank[u];
    const base = (1 - d) / n + (d * dangling) / n;
    const nxt = new Array(n).fill(base);
    for (let u = 0; u < n; u++) {
      if (!out[u].length) continue;
      const share = (d * rank[u]) / out[u].length;
      for (const v of out[u]) nxt[v] += share;
    }
    rank = nxt;
  }
  return rank.map((r) => Math.round(r * 1000) / 1000);
}`,
      java: `class PageRank {
    static double[] compute(int n, int[][] edges, double damping, int iterations) {
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < n; i++) out.add(new ArrayList<>());
        for (int[] e : edges) out.get(e[0]).add(e[1]);
        double[] rank = new double[n];
        Arrays.fill(rank, 1.0 / n);
        for (int it = 0; it < iterations; it++) {
            double dangling = 0.0;
            for (int u = 0; u < n; u++) if (out.get(u).isEmpty()) dangling += rank[u];
            double base = (1.0 - damping) / n + damping * dangling / n;
            double[] next = new double[n];
            Arrays.fill(next, base);
            for (int u = 0; u < n; u++) {
                int deg = out.get(u).size();
                if (deg == 0) continue;
                double share = damping * rank[u] / deg;
                for (int v : out.get(u)) next[v] += share;
            }
            rank = next;
        }
        return rank;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Uniform Initial Rank = 0.25 Each (N = 4)',
        explanation: 'Every vertex starts with equal authority 1/N; node 2 receives votes from 0, 1, and 3.',
        invariantCheck: 'sum(rank) = 1.000.',
        variables: [{ name: 'd', value: '0.85' }, { name: 'sum', value: '1.000' }],
        activeNodes: ['0', '1', '2', '3'],
        nodeBadges: { '0': '0.25', '1': '0.25', '2': '0.25', '3': '0.25' },
        graphSpec: {
          caption: 'PageRank Power Iteration (Hub Node 2)',
          nodes: [{ id: '0', x: 75, y: 60 }, { id: '1', x: 75, y: 165 }, { id: '2', x: 245, y: 112 }, { id: '3', x: 350, y: 112 }],
          edges: [{ u: '0', v: '2' }, { u: '1', v: '2' }, { u: '2', v: '3' }, { u: '3', v: '2' }],
        },
      },
      {
        step: 2,
        title: 'Iterate Damped Flow (0.85 Follow + 0.15 Teleport)',
        explanation: 'Hub 2 collects mass from 0, 1, and 3 and pushes authority to 3.',
        invariantCheck: 'sum(rank) remains strictly 1.000.',
        variables: [{ name: 'iter', value: '5' }, { name: 'top', value: 'node 2' }],
        activeNodes: ['2', '3'],
      },
      {
        step: 3,
        title: 'Converged Stationary Distribution',
        explanation: 'Nodes 2 and 3 dominate authority while peripheral nodes 0 and 1 retain teleport floor.',
        invariantCheck: 'Fixed point r = d·M·r + (1-d)/N reached.',
        variables: [{ name: 'status', value: 'converged' }, { name: 'sum', value: '1.000' }],
        activeNodes: ['2'],
      },
    ],
  },
];

export const GRAPH_MASTERY_B_PRACTICE: Record<string, AlgorithmPracticeSpec> = {
  'min-cost-max-flow': {
    algorithmId: 'min-cost-max-flow',
    functionName: 'minCostMaxFlow',
    title: 'Minimum-Cost Maximum-Flow',
    prompt: 'Given directed edges [u, v, cap, cost], return { flow, cost } for the maximum flow from s to t at minimum total cost.',
    structuredSteps: [
      { step: '1. Residual Edges', detail: 'Pair each edge with a 0-cap, -cost reverse edge.' },
      { step: '2. Shortest-Cost Path', detail: 'Run SPFA on residual edges with cap > 0.' },
      { step: '3. Augment Bottleneck', detail: 'Push min cap along path and sum push * dist[t].' },
    ],
    starterCode: `function minCostMaxFlow(n, edges, s, t) {\n  // TODO: Successive shortest augmenting path\n  return { flow: 0, cost: 0 };\n}`,
    solutionCode: `function minCostMaxFlow(n, edges, s, t) {\n  const g = Array.from({ length: n }, () => []);\n  for (const [u, v, cap, cost] of edges) { g[u].push({ to: v, cap, cost, rev: g[v].length }); g[v].push({ to: u, cap: 0, cost: -cost, rev: g[u].length - 1 }); }\n  let flow = 0, totalCost = 0;\n  while (true) {\n    const dist = new Array(n).fill(Infinity), inQ = new Uint8Array(n), pv = new Int32Array(n).fill(-1), pe = new Int32Array(n).fill(-1);\n    dist[s] = 0; const q = [s]; let h = 0; inQ[s] = 1;\n    while (h < q.length) { const u = q[h++]; inQ[u] = 0; for (let i = 0; i < g[u].length; i++) { const e = g[u][i]; if (e.cap > 0 && dist[u] + e.cost < dist[e.to]) { dist[e.to] = dist[u] + e.cost; pv[e.to] = u; pe[e.to] = i; if (!inQ[e.to]) { q.push(e.to); inQ[e.to] = 1; } } } }\n    if (dist[t] === Infinity) break;\n    let push = Infinity; for (let c = t; c !== s; c = pv[c]) push = Math.min(push, g[pv[c]][pe[c]].cap);\n    for (let c = t; c !== s; c = pv[c]) { const e = g[pv[c]][pe[c]]; e.cap -= push; g[c][e.rev].cap += push; }\n    flow += push; totalCost += push * dist[t];\n  }\n  return { flow, cost: totalCost };\n}`,
    testCases: [
      { label: 'Two parallel paths', args: [4, [[0, 1, 2, 1], [1, 3, 2, 2], [0, 2, 2, 4], [2, 3, 2, 1]], 0, 3], expected: { flow: 4, cost: 16 } },
    ],
    platformDrills: [{ platform: 'CSES', number: '2121', title: 'Parcel Delivery (MCMF)', difficulty: 'Hard', focus: 'Successive shortest augmenting paths' }],
  },
  'stoer-wagner-min-cut': {
    algorithmId: 'stoer-wagner-min-cut',
    functionName: 'stoerWagnerMinCut',
    title: 'Stoer-Wagner Global Min-Cut',
    prompt: 'Return the minimum total edge weight needed to split a weighted undirected graph into two non-empty components.',
    structuredSteps: [
      { step: '1. Max Adjacency Search', detail: 'Greedily add most tightly connected node.' },
      { step: '2. Record Cut-of-Phase', detail: 'Update best with total incident weight of last added node.' },
      { step: '3. Contract Last Two', detail: 'Merge last into prev and repeat V-1 phases.' },
    ],
    starterCode: `function stoerWagnerMinCut(n, edges) {\n  // TODO: Global min-cut without fixed s/t\n  return 0;\n}`,
    solutionCode: `function stoerWagnerMinCut(n, edges) {\n  const w = Array.from({ length: n }, () => new Array(n).fill(0));\n  for (const [u, v, c] of edges) { w[u][v] += c; w[v][u] += c; }\n  const alive = new Uint8Array(n).fill(1); let best = Infinity;\n  for (let ph = 0; ph < n - 1; ph++) {\n    const add = new Uint8Array(n), wt = new Array(n).fill(0); let pr = -1, la = -1;\n    for (let s = 0; s < n - ph; s++) { let sel = -1; for (let i = 0; i < n; i++) if (alive[i] && !add[i] && (sel === -1 || wt[i] > wt[sel])) sel = i; add[sel] = 1; pr = la; la = sel; for (let j = 0; j < n; j++) if (alive[j] && !add[j]) wt[j] += w[sel][j]; }\n    if (wt[la] < best) best = wt[la];\n    for (let j = 0; j < n; j++) if (j !== pr) { w[pr][j] += w[la][j]; w[j][pr] = w[pr][j]; } alive[la] = 0;\n  }\n  return best;\n}`,
    testCases: [
      { label: 'Two triangles joined by bridge w=1', args: [6, [[0, 1, 5], [1, 2, 5], [0, 2, 5], [2, 3, 1], [3, 4, 5], [4, 5, 5], [3, 5, 5]]], expected: 1 },
    ],
    platformDrills: [{ platform: 'CSES', number: 'SW', title: 'Global Min-Cut', difficulty: 'Hard', focus: 'Maximum adjacency contraction phases' }],
  },
  'edmonds-blossom-matching': {
    algorithmId: 'edmonds-blossom-matching',
    functionName: 'maxGeneralMatching',
    title: 'General Graph Maximum Matching (Blossom)',
    prompt: 'Return the maximum matching cardinality in an arbitrary undirected graph (may contain odd cycles).',
    structuredSteps: [
      { step: '1. Alternating BFS', detail: 'Grow BFS trees from unmatched roots.' },
      { step: '2. Contract Odd Cycles', detail: 'Collapse blossoms via base[] and re-queue inner nodes.' },
      { step: '3. Augment Matching', detail: 'Flip matched/unmatched edges along augmenting path.' },
    ],
    starterCode: `function maxGeneralMatching(n, edges) {\n  // TODO: Edmonds Blossom algorithm\n  return 0;\n}`,
    solutionCode: `function maxGeneralMatching(n, edges) {\n  const adj = Array.from({ length: n }, () => []); for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const match = new Int32Array(n).fill(-1), p = new Int32Array(n).fill(-1), base = new Int32Array(n);\n  const lca = (a, b) => { const u = new Uint8Array(n); while (true) { a = base[a]; u[a] = 1; if (match[a] === -1) break; a = p[match[a]]; } while (true) { b = base[b]; if (u[b]) return b; b = p[match[b]]; } };\n  const mark = (v, b, ch, bl) => { while (base[v] !== b) { bl[base[v]] = bl[base[match[v]]] = 1; p[v] = ch; ch = match[v]; v = p[match[v]]; } };\n  const find = (r) => { const u = new Uint8Array(n); for (let i = 0; i < n; i++) { p[i] = -1; base[i] = i; } u[r] = 1; const q = [r]; let h = 0; while (h < q.length) { const v = q[h++]; for (const to of adj[v]) { if (base[v] === base[to] || match[v] === to) continue; if (to === r || (match[to] !== -1 && p[match[to]] !== -1)) { const cb = lca(v, to), bl = new Uint8Array(n); mark(v, cb, to, bl); mark(to, cb, v, bl); for (let i = 0; i < n; i++) if (bl[base[i]]) { base[i] = cb; if (!u[i]) { u[i] = 1; q.push(i); } } } else if (p[to] === -1) { p[to] = v; if (match[to] === -1) return to; const nx = match[to]; u[nx] = 1; q.push(nx); } } } return -1; };\n  for (let i = 0; i < n; i++) if (match[i] === -1) { let v = find(i); while (v !== -1) { const pv = p[v], ppv = match[pv]; match[v] = pv; match[pv] = v; v = ppv; } }\n  let c = 0; for (const m of match) if (m !== -1) c++; return c / 2;\n}`,
    testCases: [
      { label: 'Pentagon + tail achieves perfect matching 3', args: [6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5]]], expected: 3 },
      { label: 'Triangle K3 max matching is 1', args: [3, [[0, 1], [1, 2], [0, 2]]], expected: 1 },
    ],
    platformDrills: [{ platform: 'CSES', number: 'Blossom', title: 'General Graph Maximum Matching', difficulty: 'Hard', focus: 'Odd-cycle blossom contraction' }],
  },
  'brent-cycle-de-bruijn': {
    algorithmId: 'brent-cycle-de-bruijn',
    functionName: 'brentCycleFind',
    title: 'Brent’s Functional Graph Cycle Detection',
    prompt: 'Given functional graph transition array nextArr and start index, return [mu, lambda] (entry index and exact cycle length).',
    structuredSteps: [
      { step: '1. Power-of-2 Windows', detail: 'Keep tortoise fixed while advancing hare up to power.' },
      { step: '2. Exact Cycle Length', detail: 'Stop when tortoise === hare; lam is exact loop length.' },
      { step: '3. Entry Index', detail: 'Advance hare lam steps from start, walk both at speed 1.' },
    ],
    starterCode: `function brentCycleFind(nextArr, start = 0) {\n  // TODO: return [mu, lambda]\n  return [0, 0];\n}`,
    solutionCode: `function brentCycleFind(nextArr, start = 0) {\n  let pw = 1, lam = 1, t = start, h = nextArr[start];\n  while (t !== h) { if (pw === lam) { t = h; pw *= 2; lam = 0; } h = nextArr[h]; lam++; }\n  let mu = 0; t = h = start; for (let i = 0; i < lam; i++) h = nextArr[h];\n  while (t !== h) { t = nextArr[t]; h = nextArr[h]; mu++; }\n  return [mu, lam];\n}`,
    testCases: [
      { label: 'Tail length 2, cycle length 3', args: [[1, 2, 3, 4, 2], 0], expected: [2, 3] },
    ],
    platformDrills: [{ platform: 'LeetCode', number: '142', title: 'Linked List Cycle II', difficulty: 'Medium', focus: 'Brent O(1) space cycle finding' }],
  },
  'dsu-on-tree-sack': {
    algorithmId: 'dsu-on-tree-sack',
    functionName: 'subtreeDistinctColors',
    title: 'Subtree Distinct Colors (Small-to-Large)',
    prompt: 'Given an undirected tree rooted at 0 and node colors[], return an array where ans[u] is the count of distinct colors in u’s subtree.',
    structuredSteps: [
      { step: '1. Recurse Children', detail: 'Compute distinct color sets bottom-up.' },
      { step: '2. Swap Larger First', detail: 'Always iterate smaller set into larger set.' },
      { step: '3. Record Size', detail: 'Store cur.size into ans[u].' },
    ],
    starterCode: `function subtreeDistinctColors(n, edges, colors) {\n  // TODO: Small-to-large DSU on tree\n  return [];\n}`,
    solutionCode: `function subtreeDistinctColors(n, edges, colors) {\n  const adj = Array.from({ length: n }, () => []); for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const ans = new Array(n).fill(0);\n  const dfs = (u, p) => { let cur = new Set([colors[u]]); for (const v of adj[u]) { if (v === p) continue; let sub = dfs(v, u); if (sub.size > cur.size) { const t = cur; cur = sub; sub = t; } for (const c of sub) cur.add(c); } ans[u] = cur.size; return cur; };\n  dfs(0, -1); return ans;\n}`,
    testCases: [
      { label: '5-node colored tree', args: [5, [[0, 1], [0, 2], [1, 3], [1, 4]], [1, 2, 1, 3, 2]], expected: [3, 2, 1, 1, 1] },
    ],
    platformDrills: [{ platform: 'CSES', number: '1139', title: 'Distinct Colors', difficulty: 'Hard', focus: 'O(N log N) small-to-large tree merging' }],
  },
  'graph-coloring-welsh-powell': {
    algorithmId: 'graph-coloring-welsh-powell',
    functionName: 'welshPowellColoring',
    title: 'Welsh-Powell Greedy Graph Coloring',
    prompt: 'Return a valid non-negative integer coloring array for an undirected graph by coloring vertices in descending degree order.',
    structuredSteps: [
      { step: '1. Sort by Degree', detail: 'Sort nodes descending by degree, ties by id.' },
      { step: '2. Mark Blocked Colors', detail: 'Check already-colored neighbors.' },
      { step: '3. Assign Lowest Free', detail: 'Pick smallest unused color integer >= 0.' },
    ],
    starterCode: `function welshPowellColoring(n, edges) {\n  // TODO: Welsh-Powell vertex coloring\n  return [];\n}`,
    solutionCode: `function welshPowellColoring(n, edges) {\n  const adj = Array.from({ length: n }, () => []); for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => adj[b].length - adj[a].length || a - b);\n  const col = new Array(n).fill(-1);\n  for (const u of ord) { const used = new Set(); for (const v of adj[u]) if (col[v] !== -1) used.add(col[v]); let c = 0; while (used.has(c)) c++; col[u] = c; }\n  return col;\n}`,
    testCases: [
      { label: 'Triangle + tail', args: [4, [[0, 1], [1, 2], [0, 2], [2, 3]]], expected: [1, 2, 0, 1] },
    ],
    platformDrills: [{ platform: 'LeetCode', number: '1042', title: 'Flower Planting With No Adjacent', difficulty: 'Medium', focus: 'Greedy graph coloring' }],
  },
  'pagerank-brandes-community': {
    algorithmId: 'pagerank-brandes-community',
    functionName: 'pagerankScores',
    title: 'PageRank Power Iteration',
    prompt: 'Run damped PageRank (default d=0.85, 30 iterations) handling dangling nodes and return scores rounded to 3 decimals.',
    structuredSteps: [
      { step: '1. Init Uniform 1/N', detail: 'Set rank[u] = 1/n.' },
      { step: '2. Redistribute Dangling Mass', detail: 'Spread dead-end node mass evenly plus teleport.' },
      { step: '3. Push Link Share', detail: 'Add d * rank[u] / outDeg[u] to each neighbor v.' },
    ],
    starterCode: `function pagerankScores(n, edges, d = 0.85, iters = 30) {\n  // TODO: Damped PageRank power iteration\n  return [];\n}`,
    solutionCode: `function pagerankScores(n, edges, d = 0.85, iters = 30) {\n  const out = Array.from({ length: n }, () => []); for (const [u, v] of edges) out[u].push(v);\n  let r = new Array(n).fill(1 / n);\n  for (let it = 0; it < iters; it++) {\n    let dang = 0; for (let u = 0; u < n; u++) if (!out[u].length) dang += r[u];\n    const nxt = new Array(n).fill((1 - d) / n + (d * dang) / n);\n    for (let u = 0; u < n; u++) if (out[u].length) { const sh = (d * r[u]) / out[u].length; for (const v of out[u]) nxt[v] += sh; }\n    r = nxt;\n  }\n  return r.map((x) => Math.round(x * 1000) / 1000);\n}`,
    testCases: [
      { label: 'Symmetric 2-cycle keeps equal rank 0.5', args: [2, [[0, 1], [1, 0]], 0.85, 30], expected: [0.5, 0.5] },
    ],
    platformDrills: [{ platform: 'CSES', number: 'PR', title: 'PageRank & Brandes Centrality', difficulty: 'Medium', focus: 'Power iteration & dangling-node conservation' }],
  },
};

export const GRAPH_MASTERY_B_TUTOR_GUIDES: Record<string, AlgorithmTutorGuide> = {
  'min-cost-max-flow': {
    algorithmId: 'min-cost-max-flow',
    simpleAnalogy: 'Sending packages through the cheapest highway lanes first, allowing a later shipment to pay a refund to cancel and reroute an earlier truck if that makes the whole fleet cheaper.',
    interviewScript30s: '"MCMF pairs max-flow residual networks with negative-cost reverse edges. Each augmentation runs shortest-cost path (SPFA or Dijkstra with Johnson potentials) so we stay min-cost at every flow level up to maximum flow."',
    chooseWhen: 'Weighted assignment, multi-unit routing with both capacity and per-unit cost.',
    avoidWhen: 'No costs exist (use Dinic’s for faster pure max flow).',
    followUpTwists: [{ question: 'How do you switch MCMF from SPFA to Dijkstra safely?', invariantShift: 'Maintain Johnson node potentials h[v] += dist[v] so every residual edge weight c + h[u] - h[v] stays >= 0.', complexityImpact: 'Improves to O(F · E log V).' }],
  },
  'stoer-wagner-min-cut': {
    algorithmId: 'stoer-wagner-min-cut',
    simpleAnalogy: 'Gradually gluing the most tightly linked buddies together into teams until only two teams remain — checking the weakest glue line every round so the thinnest split is never missed.',
    interviewScript30s: '"Instead of running s-t max-flow V-1 times, Stoer-Wagner performs Maximum Adjacency Search in each phase, tests the cut isolating the last vertex t, then contracts s and t together. After V-1 phases the minimum recorded cut is globally optimal."',
    chooseWhen: 'Undirected weighted graph global min-cut without fixed source or sink.',
    avoidWhen: 'Graph is directed or edge weights can be negative.',
    followUpTwists: [{ question: 'What is a Gomory-Hu Tree?', invariantShift: 'A weighted tree on the same V vertices where the min edge on path (u, v) equals the exact s-t min-cut in G.', complexityImpact: 'Answers all-pairs min-cut queries in O(V-1) max-flow builds.' }],
  },
  'edmonds-blossom-matching': {
    algorithmId: 'edmonds-blossom-matching',
    simpleAnalogy: 'When a round-robin dance circle with an odd number of people stalls the pairing search, temporarily treat the whole circle as one dancer, find a free partner outside, then re-pair inside the circle.',
    interviewScript30s: '"Odd cycles break bipartite alternating-path searches. Edmonds’ Blossom algorithm detects odd cycles between two even BFS vertices, contracts the cycle to its LCA base, continues searching, and flips matched edges cleanly back through the cycle."',
    chooseWhen: 'Maximum matching in arbitrary non-bipartite undirected graphs.',
    avoidWhen: 'Graph is bipartite (use Hopcroft-Karp for simpler O(E √V) matching).',
    followUpTwists: [{ question: 'How do König’s and Hall’s theorems relate to bipartite matching?', invariantShift: 'In bipartite graphs, max matching size equals minimum vertex cover (König); a full left-matching exists iff |N(S)| >= |S| for all subsets S (Hall).', complexityImpact: 'Exact duality breaks on odd cycles.' }],
  },
  'brent-cycle-de-bruijn': {
    algorithmId: 'brent-cycle-de-bruijn',
    simpleAnalogy: 'Leaving a bookmark at the start of each doubling lap so the runner only needs to sprint forward and compare, instead of jogging two runners at once every step.',
    interviewScript30s: '"Brent’s algorithm replaces Floyd’s synchronized 1x/2x stepping with power-of-2 teleportation windows, finding exact cycle length λ directly in ~36% fewer function calls while keeping O(1) memory."',
    chooseWhen: 'Cycle detection on functional graphs (out-degree = 1) or Pollard’s Rho factorization.',
    avoidWhen: 'Nodes have multiple outgoing edges (use DFS color states).',
    followUpTwists: [{ question: 'How do you generate a De Bruijn sequence B(k, n)?', invariantShift: 'Find an Eulerian circuit on the graph of all k^(n-1) strings of length n-1 (or use the FKM Lyndon algorithm).', complexityImpact: 'Optimal O(k^n) time and length.' }],
  },
  'dsu-on-tree-sack': {
    algorithmId: 'dsu-on-tree-sack',
    simpleAnalogy: 'Combining two stamp albums by always copying the thinner album into the thicker one — a single stamp never gets re-filed more than log2(N) times.',
    interviewScript30s: '"Small-to-large merging answers subtree aggregation queries in O(N log N) with 10 lines of code. Swapping references so the smaller child map always pours into the larger guarantees every node is copied at most log2 N times."',
    chooseWhen: 'Offline subtree distinct/mode/frequency aggregations on trees.',
    avoidWhen: 'Queries interleave with online edge cuts/updates.',
    followUpTwists: [{ question: 'How do you test Tree Isomorphism in O(N log N)?', invariantShift: 'AHU canonical encoding: assign each node a sorted tuple ID of its children’s IDs bottom-up (rooted at tree centroid(s)).', complexityImpact: 'O(N log N) time; O(N) with radix sort.' }],
  },
  'graph-coloring-welsh-powell': {
    algorithmId: 'graph-coloring-welsh-powell',
    simpleAnalogy: 'Scheduling the busiest professor’s exams first so the hardest conflicts are locked in before filling easy single-class slots.',
    interviewScript30s: '"Exact chromatic number is NP-hard. Welsh-Powell sorts vertices by descending degree and assigns the lowest unused neighbor color, yielding fast <= Δ+1 colorings widely used in register allocation and timetabling."',
    chooseWhen: 'Practical scheduling, conflict graphs, register allocation.',
    avoidWhen: 'Guaranteed minimum chromatic number is strictly required (use backtracking/DSATUR).',
    followUpTwists: [{ question: 'How do Kuratowski and the Four Color Theorem relate?', invariantShift: 'A graph is planar iff it has no K5 or K3,3 subdivision/minor (Kuratowski/Wagner), and every planar graph is 4-colorable.', complexityImpact: 'Planarity testing runs in O(V).' }],
  },
  'pagerank-brandes-community': {
    algorithmId: 'pagerank-brandes-community',
    simpleAnalogy: 'An endorsement from a trusted expert counts more than ten endorsements from strangers — plus an occasional random jump keeps authority from getting trapped in a dead end.',
    interviewScript30s: '"PageRank computes the stationary distribution of a damped random walk with dangling-node redistribution, preserving sum(rank)=1.0. For network structure, Brandes computes exact betweenness centrality in O(V·E), while Louvain/Label Propagation cluster dense communities."',
    chooseWhen: 'Link authority ranking, fraud rings, centrality, or social/citation clustering.',
    avoidWhen: 'Unweighted shortest paths suffice (use BFS).',
    followUpTwists: [{ question: 'Why is dangling-node redistribution required in PageRank?', invariantShift: 'Nodes with out-degree 0 leak probability mass every step; redistributing their mass evenly preserves total sum = 1.', complexityImpact: 'Same O(iter · (V + E)) time.' }],
  },
};

export const GRAPH_MASTERY_B_METADATA: Record<string, AlgorithmUpgradeAndArchitectSpec> = {
  'min-cost-max-flow': {
    algorithmId: 'min-cost-max-flow',
    brute: { label: 'Pure Max Flow', approach: 'Edmonds-Karp/Dinic ignoring cost.', time: 'O(V·E²)', space: 'O(V + E)', bottleneckOrWin: 'Sends flow over expensive routes.' },
    better: { label: 'MCMF w/ SPFA', approach: 'Successive shortest augmenting paths.', time: 'O(F·E)', space: 'O(V + E)', bottleneckOrWin: 'Exact min cost, clean code.' },
    optimal: { label: 'MCMF w/ Potentials', approach: 'Johnson reweighting + Dijkstra.', time: 'O(F·E log V)', space: 'O(V + E)', bottleneckOrWin: 'Guaranteed non-negative Dijkstra steps.' },
    codeLevelDfd: 'add fwd/rev edges (+cost/-cost) -> SPFA shortest path -> push bottleneck -> update flow & cost.',
    realWorldUseCases: ['Ride-sharing / courier dispatch', 'Airline crew & freight cost optimization'],
    challengesFaced: ['Forgetting reverse edges must carry negated cost (-cost) blocks rerouting.'],
  },
  'stoer-wagner-min-cut': {
    algorithmId: 'stoer-wagner-min-cut',
    brute: { label: 'All-Pairs s-t Max-Flow', approach: 'Run Dinic for V-1 pairs.', time: 'O(V³·E)', space: 'O(V + E)', bottleneckOrWin: 'Redundant repeated flow passes.' },
    better: { label: 'Stoer-Wagner (Matrix)', approach: 'V-1 maximum-adjacency contraction phases.', time: 'O(V³)', space: 'O(V²)', bottleneckOrWin: 'Compact 25-line exact global min-cut.' },
    optimal: { label: 'Stoer-Wagner (Fib Heap)', approach: 'Heap-driven max-adjacency phases.', time: 'O(V·E + V² log V)', space: 'O(V + E)', bottleneckOrWin: 'Faster on sparse undirected graphs.' },
    codeLevelDfd: 'for V-1 phases -> grow A by max edge weight -> record cutOfPhase=weight[last] -> merge last into prev.',
    realWorldUseCases: ['Network fault tolerance', 'Graph clustering & image segmentation'],
    challengesFaced: ['Undirected edges must add capacity symmetrically in both matrix entries.'],
  },
  'edmonds-blossom-matching': {
    algorithmId: 'edmonds-blossom-matching',
    brute: { label: 'Bitmask DP', approach: 'Enumerate vertex pairings.', time: 'O(2^N · N)', space: 'O(2^N)', bottleneckOrWin: 'Dies past N = 20.' },
    better: { label: 'Kuhn / Hopcroft-Karp', approach: 'Bipartite augmenting paths.', time: 'O(E √V)', space: 'O(V + E)', bottleneckOrWin: 'Fails completely on odd cycles.' },
    optimal: { label: 'Edmonds’ Blossom', approach: 'Contract odd cycles to LCA base during BFS.', time: 'O(V²·E)', space: 'O(V + E)', bottleneckOrWin: 'Exact max matching on ANY graph.' },
    codeLevelDfd: 'unmatched root BFS -> hit same-tree even node -> LCA + contract blossom -> reach unmatched -> augment along p[].',
    realWorldUseCases: ['Non-bipartite team/tournament pairing', 'Chinese Postman odd-degree pairing'],
    challengesFaced: ['Updating base[i] for every node inside nested blossoms requires checking blossom[base[i]].'],
  },
  'brent-cycle-de-bruijn': {
    algorithmId: 'brent-cycle-de-bruijn',
    brute: { label: 'HashSet Visited', approach: 'Record every visited state.', time: 'O(μ + λ)', space: 'O(μ + λ)', bottleneckOrWin: 'Linear RAM usage.' },
    better: { label: 'Floyd Tortoise & Hare', approach: 'Advance 1x and 2x pointers.', time: 'O(μ + λ)', space: 'O(1)', bottleneckOrWin: '~3x evaluations per step.' },
    optimal: { label: 'Brent’s Algorithm', approach: 'Power-of-2 tortoise teleport windows.', time: 'O(μ + λ)', space: 'O(1)', bottleneckOrWin: '~36% fewer evaluations; exact λ directly.' },
    codeLevelDfd: 'advance hare in doubling power windows -> match gives λ -> offset hare by λ -> meet at μ.',
    realWorldUseCases: ['Pollard’s Rho integer factorization', 'De Bruijn universal sequences / LFSR testing'],
    challengesFaced: ['Remember to reset lam = 0 when doubling power and teleporting tortoise.'],
  },
  'dsu-on-tree-sack': {
    algorithmId: 'dsu-on-tree-sack',
    brute: { label: 'Fresh DFS per Subtree', approach: 'Re-traverse subtree of every node.', time: 'O(N²)', space: 'O(N)', bottleneckOrWin: 'TLE on skewed trees.' },
    better: { label: 'Euler Tour + Mo’s', approach: 'Flatten subtrees and run offline √N.', time: 'O(N √N)', space: 'O(N)', bottleneckOrWin: 'Extra flattening + sorting boilerplate.' },
    optimal: { label: 'DSU on Tree (Sack)', approach: 'Always merge smaller child set into larger.', time: 'O(N log N)', space: 'O(N)', bottleneckOrWin: 'Minimal code, provable log N amortized merges.' },
    codeLevelDfd: 'dfs(u) -> merge children swapping larger into cur -> record cur.size -> return cur.',
    realWorldUseCases: ['Subtree distinct/frequency analytics', 'Org-chart & DOM category rollups'],
    challengesFaced: ['Copying large map into small map degrades straight back to O(N²).'],
  },
  'graph-coloring-welsh-powell': {
    algorithmId: 'graph-coloring-welsh-powell',
    brute: { label: 'Backtracking m-Color', approach: 'Try all m^N assignments.', time: 'O(m^N)', space: 'O(N)', bottleneckOrWin: 'Exponential worst case.' },
    better: { label: 'Natural-Order Greedy', approach: 'Color nodes in arbitrary ID order.', time: 'O(V + E)', space: 'O(V + E)', bottleneckOrWin: 'Can waste extra colors.' },
    optimal: { label: 'Welsh-Powell', approach: 'Order vertices by descending degree first.', time: 'O(V log V + E)', space: 'O(V + E)', bottleneckOrWin: 'Tight practical scheduling colorings.' },
    codeLevelDfd: 'sort nodes by deg desc -> scan colored neighbors -> pick lowest free color c.',
    realWorldUseCases: ['LLVM/GCC register allocation', 'Exam/room conflict-free scheduling'],
    challengesFaced: ['Forgetting to ignore uncolored (-1) neighbors when checking blocked colors.'],
  },
  'pagerank-brandes-community': {
    algorithmId: 'pagerank-brandes-community',
    brute: { label: 'In-Degree Count', approach: 'Rank by raw incoming edge count.', time: 'O(V + E)', space: 'O(V)', bottleneckOrWin: 'Easily gamed by low-value spam links.' },
    better: { label: 'Undamped Walk', approach: 'Power iteration without teleport/dangling fix.', time: 'O(iter·(V+E))', space: 'O(V + E)', bottleneckOrWin: 'Drains authority into dead ends.' },
    optimal: { label: 'Damped PageRank', approach: 'd=0.85 + uniform teleport + dangling mass redistribution.', time: 'O(iter·(V+E))', space: 'O(V + E)', bottleneckOrWin: 'Unique stable probability distribution.' },
    codeLevelDfd: 'init 1/n -> sum dangling mass -> base=(1-d)/n+d*dangling/n -> push share along outgoing edges.',
    realWorldUseCases: ['Search & citation ranking', 'Fraud ring / influencer centrality + Louvain clustering'],
    challengesFaced: ['Forgetting dangling-node mass breaks probability sum conservation.'],
  },
};
