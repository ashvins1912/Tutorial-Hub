import type { AlgorithmDefinition } from './algorithmsCatalog';
import type { AlgorithmPracticeSpec } from './algorithmsPracticeExtras';
import type { AlgorithmTutorGuide } from './algorithmTutorGuides';
import type { AlgorithmUpgradeAndArchitectSpec } from './algorithmUpgradeLadders';

export const GRAPH_FRONTIER_ALGORITHMS: AlgorithmDefinition[] = [
  // 1. Goldberg-Tarjan Push-Relabel Max-Flow
  {
    id: 'push-relabel-max-flow',
    name: 'Push-Relabel Max-Flow (Goldberg-Tarjan)',
    shortName: 'Push-Relabel',
    category: 'Advanced Graph Algorithms',
    visualType: 'dijkstra-graph',
    tagline: 'Push excess flow downhill along height labels locally instead of searching full global s→t augmenting paths.',
    timeComplexity: 'O(V² · √E) highest-label (O(V³) FIFO)',
    spaceComplexity: 'O(V²)',
    complexityLeap: 'Augmenting-path BFS per unit → Local preflow push & relabel achieves strong dense-graph max-flow',
    coreIdea:
      'Push-Relabel relaxes flow conservation temporarily into a "preflow" where intermediate nodes hold positive excess[u]. Every vertex gets a height label (height[s] = V, others 0). Flow only pushes downhill on residual edges where height[u] == height[v] + 1; when an overflowing vertex has no downhill residual neighbor, relabel raises height[u] to 1 + min(height[v] among residual neighbors). When no intermediate node overflows, the preflow is an exact maximum flow.',
    mentalModelSteps: [
      'Set height[s] = V and saturate every edge leaving s (creating initial excess at s’s neighbors).',
      'Pick any intermediate node u with excess[u] > 0.',
      'Push min(excess[u], cap[u][v]) to any residual neighbor v with height[u] == height[v] + 1.',
      'If no admissible downhill edge exists, relabel height[u] = 1 + min residual neighbor height.',
    ],
    loopInvariant: 'No residual edge (u, v) ever drops height by more than 1: height[u] <= height[v] + 1.',
    whenToUse: ['Dense capacity networks where augmenting-path BFS/DFS re-scans too many edges', 'Parallel/distributed flow solvers (local per-node operations)'],
    whenItFails: 'Do not use on tiny sparse graphs where Dinic’s is simpler and faster in practice.',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['network-delay-time'],
    templates: {
      python: `from collections import deque

def push_relabel_max_flow(n: int, edges: list[tuple[int, int, int]], s: int, t: int) -> int:
    cap = [[0] * n for _ in range(n)]
    for u, v, c in edges:
        cap[u][v] += c
    height = [0] * n
    height[s] = n
    excess = [0] * n
    q = deque()
    in_q = [False] * n

    def push(u: int, v: int):
        d = min(excess[u], cap[u][v])
        if d <= 0:
            return
        cap[u][v] -= d
        cap[v][u] += d
        excess[u] -= d
        excess[v] += d
        if v != s and v != t and not in_q[v]:
            q.append(v)
            in_q[v] = True

    for v in range(n):
        if cap[s][v] > 0:
            excess[s] += cap[s][v]
            push(s, v)

    while q:
        u = q.popleft()
        in_q[u] = False
        while excess[u] > 0:
            pushed = False
            for v in range(n):
                if cap[u][v] > 0 and height[u] == height[v] + 1:
                    push(u, v)
                    pushed = True
                    if excess[u] == 0:
                        break
            if not pushed:
                min_h = min(height[v] for v in range(n) if cap[u][v] > 0)
                height[u] = min_h + 1
    return excess[t]`,
      js: `function pushRelabelMaxFlow(n, edges, s, t) {
  const cap = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v, c] of edges) cap[u][v] += c;
  const height = new Int32Array(n), excess = new Int32Array(n), inQ = new Uint8Array(n);
  height[s] = n;
  const q = [];
  let head = 0;
  const push = (u, v) => {
    const d = Math.min(excess[u], cap[u][v]);
    if (d <= 0) return;
    cap[u][v] -= d; cap[v][u] += d; excess[u] -= d; excess[v] += d;
    if (v !== s && v !== t && !inQ[v]) { q.push(v); inQ[v] = 1; }
  };
  for (let v = 0; v < n; v++) if (cap[s][v] > 0) { excess[s] += cap[s][v]; push(s, v); }
  while (head < q.length) {
    const u = q[head++]; inQ[u] = 0;
    while (excess[u] > 0) {
      let pushed = false;
      for (let v = 0; v < n; v++) {
        if (cap[u][v] > 0 && height[u] === height[v] + 1) {
          push(u, v); pushed = true; if (excess[u] === 0) break;
        }
      }
      if (!pushed) {
        let mh = Infinity;
        for (let v = 0; v < n; v++) if (cap[u][v] > 0 && height[v] < mh) mh = height[v];
        height[u] = mh + 1;
      }
    }
  }
  return excess[t];
}`,
      java: `class PushRelabelMaxFlow {
    static int maxFlow(int n, int[][] edges, int s, int t) {
        int[][] cap = new int[n][n];
        for (int[] e : edges) cap[e[0]][e[1]] += e[2];
        int[] height = new int[n], excess = new int[n];
        boolean[] inQ = new boolean[n];
        height[s] = n;
        Deque<Integer> q = new ArrayDeque<>();
        for (int v = 0; v < n; v++) {
            if (cap[s][v] > 0) {
                int d = cap[s][v];
                cap[s][v] = 0; cap[v][s] += d; excess[v] += d;
                if (v != t && !inQ[v]) { q.offer(v); inQ[v] = true; }
            }
        }
        while (!q.isEmpty()) {
            int u = q.poll();
            inQ[u] = false;
            while (excess[u] > 0) {
                boolean pushed = false;
                for (int v = 0; v < n; v++) {
                    if (cap[u][v] > 0 && height[u] == height[v] + 1) {
                        int d = Math.min(excess[u], cap[u][v]);
                        cap[u][v] -= d; cap[v][u] += d; excess[u] -= d; excess[v] += d;
                        if (v != s && v != t && !inQ[v]) { q.offer(v); inQ[v] = true; }
                        pushed = true;
                        if (excess[u] == 0) break;
                    }
                }
                if (!pushed) {
                    int minH = Integer.MAX_VALUE;
                    for (int v = 0; v < n; v++) if (cap[u][v] > 0) minH = Math.min(minH, height[v]);
                    height[u] = minH + 1;
                }
            }
        }
        return excess[t];
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Saturate Source s=0 With height[0]=4',
        explanation: 'Push full capacity out of source into nodes 1 (3) and 2 (2).',
        invariantCheck: 'height[u] <= height[v] + 1 on all residual edges.',
        variables: [{ name: 'height', value: '[4, 0, 0, 0]' }, { name: 'excess', value: '[0, 3, 2, 0]' }],
        activeNodes: ['0', '1', '2'],
        nodeBadges: { '0': 'h=4', '1': 'e=3', '2': 'e=2', '3': 'h=0' },
        graphSpec: {
          caption: 'Push-Relabel Preflow Initialization',
          nodes: [{ id: '0', x: 70, y: 110 }, { id: '1', x: 200, y: 55 }, { id: '2', x: 200, y: 165 }, { id: '3', x: 340, y: 110 }],
          edges: [{ u: '0', v: '1', label: '3' }, { u: '0', v: '2', label: '2' }, { u: '1', v: '2', label: '1' }, { u: '1', v: '3', label: '2' }, { u: '2', v: '3', label: '3' }],
        },
      },
      {
        step: 2,
        title: 'Relabel Node 1 (h=1) & Push Downhill to 2 and 3',
        explanation: 'Node 1 sends 2 to sink 3 and 1 to node 2; excess clears at node 1.',
        invariantCheck: 'Flow moves strictly downhill (Δh = 1).',
        variables: [{ name: 'height', value: '[4, 1, 1, 0]' }, { name: 'excess', value: '[0, 0, 0, 5]' }],
        activeNodes: ['1', '2', '3'],
      },
      {
        step: 3,
        title: 'Terminate: All Excess Drained (Max Flow = 5)',
        explanation: 'No intermediate node holds excess -> preflow is now an exact max flow.',
        invariantCheck: 'excess[t] = 5.',
        variables: [{ name: 'maxFlow', value: '5' }],
        activeNodes: ['3'],
      },
    ],
  },

  // 2. Gomory-Hu Tree (All-Pairs Undirected Min-Cut Tree)
  {
    id: 'gomory-hu-tree',
    name: 'Gomory-Hu Tree (All-Pairs Min-Cut)',
    shortName: 'Gomory-Hu',
    category: 'Advanced Graph Algorithms',
    visualType: 'union-find',
    tagline: 'Compress all V(V-1)/2 undirected s-t min-cuts into a single weighted tree built with only V-1 max-flow calls.',
    timeComplexity: 'O(V · MaxFlow)',
    spaceComplexity: 'O(V²)',
    complexityLeap: 'All-pairs max-flow O(V²) runs → Gusfield’s Gomory-Hu Tree builds exact cut tree in V-1 runs',
    coreIdea:
      'For any weighted undirected graph, there exists a weighted tree T on the same V vertices such that for EVERY pair (u, v), the minimum edge weight on the path between u and v in T equals the exact s-t min-cut in G! Gusfield’s variant keeps a parent[] array initialized to 0 and runs only V-1 max-flows without ever contracting vertices.',
    mentalModelSteps: [
      'Initialize parent[i] = 0 for all i = 1..V-1.',
      'For each i = 1..V-1, compute s-t min-cut between s = i and t = parent[i].',
      'Record tree edge weight cutWeight[i] = minCutValue.',
      'For every j > i on the s-side of the cut with parent[j] == parent[i], reparent parent[j] = i.',
    ],
    loopInvariant: 'After vertex i is processed, every s-t cut on vertices 0..i matches the minimum edge along the corresponding tree path.',
    whenToUse: ['Repeated all-pairs min-cut queries on undirected weighted networks', 'Network vulnerability & reliability matrix compression'],
    whenItFails: 'Directed graphs do not have a Gomory-Hu cut tree.',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['critical-connections-in-a-network'],
    templates: {
      python: `from collections import deque

def gomory_hu_tree(n: int, edges: list[tuple[int, int, int]]):
    def min_cut(s: int, t: int):
        cap = [[0] * n for _ in range(n)]
        for u, v, c in edges:
            cap[u][v] += c
            cap[v][u] += c
        flow = 0
        while True:
            parent = [-1] * n
            parent[s] = s
            q = deque([s])
            while q and parent[t] == -1:
                u = q.popleft()
                for v in range(n):
                    if parent[v] == -1 and cap[u][v] > 0:
                        parent[v] = u
                        q.append(v)
            if parent[t] == -1:
                break
            push = 10**18
            cur = t
            while cur != s:
                push = min(push, cap[parent[cur]][cur])
                cur = parent[cur]
            cur = t
            while cur != s:
                cap[parent[cur]][cur] -= push
                cap[cur][parent[cur]] += push
                cur = parent[cur]
            flow += push
        s_side = {i for i in range(n) if parent[i] != -1}
        return flow, s_side

    par = [0] * n
    weight = [0] * n
    for i in range(1, n):
        cut, s_side = min_cut(i, par[i])
        weight[i] = cut
        for j in range(i + 1, n):
            if j in s_side and par[j] == par[i]:
                par[j] = i
    return [(i, par[i], weight[i]) for i in range(1, n)]`,
      js: `function gomoryHuEdges(n, edges) {
  const minCut = (s, t) => {
    const cap = Array.from({ length: n }, () => new Array(n).fill(0));
    for (const [u, v, c] of edges) { cap[u][v] += c; cap[v][u] += c; }
    let flow = 0, par;
    while (true) {
      par = new Int32Array(n).fill(-1); par[s] = s;
      const q = [s]; let h = 0;
      while (h < q.length && par[t] === -1) {
        const u = q[h++];
        for (let v = 0; v < n; v++) if (par[v] === -1 && cap[u][v] > 0) { par[v] = u; q.push(v); }
      }
      if (par[t] === -1) break;
      let push = Infinity;
      for (let c = t; c !== s; c = par[c]) push = Math.min(push, cap[par[c]][c]);
      for (let c = t; c !== s; c = par[c]) { cap[par[c]][c] -= push; cap[c][par[c]] += push; }
      flow += push;
    }
    const side = new Set(); for (let i = 0; i < n; i++) if (par[i] !== -1) side.add(i);
    return { flow, side };
  };
  const par = new Int32Array(n), wt = new Int32Array(n);
  for (let i = 1; i < n; i++) {
    const { flow, side } = minCut(i, par[i]);
    wt[i] = flow;
    for (let j = i + 1; j < n; j++) if (side.has(j) && par[j] === par[i]) par[j] = i;
  }
  return Array.from({ length: n - 1 }, (_, k) => [k + 1, par[k + 1], wt[k + 1]]);
}`,
      java: `class GomoryHuTree {
    static int[][] build(int n, int[][] edges) {
        int[] par = new int[n], wt = new int[n];
        for (int i = 1; i < n; i++) {
            int s = i, t = par[i];
            int[][] cap = new int[n][n];
            for (int[] e : edges) { cap[e[0]][e[1]] += e[2]; cap[e[1]][e[0]] += e[2]; }
            int flow = 0;
            int[] p = new int[n];
            while (true) {
                Arrays.fill(p, -1); p[s] = s;
                Deque<Integer> q = new ArrayDeque<>(); q.offer(s);
                while (!q.isEmpty() && p[t] == -1) {
                    int u = q.poll();
                    for (int v = 0; v < n; v++) if (p[v] == -1 && cap[u][v] > 0) { p[v] = u; q.offer(v); }
                }
                if (p[t] == -1) break;
                int push = Integer.MAX_VALUE;
                for (int c = t; c != s; c = p[c]) push = Math.min(push, cap[p[c]][c]);
                for (int c = t; c != s; c = p[c]) { cap[p[c]][c] -= push; cap[c][p[c]] += push; }
                flow += push;
            }
            wt[i] = flow;
            for (int j = i + 1; j < n; j++) if (p[j] != -1 && par[j] == t) par[j] = i;
        }
        int[][] tree = new int[Math.max(0, n - 1)][3];
        for (int i = 1; i < n; i++) tree[i - 1] = new int[]{i, par[i], wt[i]};
        return tree;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Initialize All Nodes Under Root 0',
        explanation: 'Gusfield starts with star parent[] = [0, 0, 0, 0] and runs only V-1 = 3 max-flows.',
        invariantCheck: 'Zero vertex contractions required.',
        variables: [{ name: 'parent', value: '[0, 0, 0, 0]' }],
        activeNodes: ['0'],
        graphSpec: {
          caption: 'Gomory-Hu All-Pairs Cut Tree',
          nodes: [{ id: '0', x: 75, y: 112 }, { id: '1', x: 185, y: 60 }, { id: '2', x: 185, y: 165 }, { id: '3', x: 320, y: 112 }],
          edges: [{ u: '0', v: '1', label: '3' }, { u: '0', v: '2', label: '2' }, { u: '1', v: '2', label: '1' }, { u: '1', v: '3', label: '2' }, { u: '2', v: '3', label: '2' }],
        },
      },
      {
        step: 2,
        title: 'Cut(i, parent[i]) Splits & Reparents s-Side Nodes',
        explanation: 'Each run records exact cut edge weight and reassigns vertices sharing the s-side.',
        invariantCheck: 'Tree preserves exact s-t cut capacity for every pair.',
        variables: [{ name: 'runs', value: 'V - 1 = 3' }],
        activeNodes: ['1', '3'],
      },
      {
        step: 3,
        title: 'Tree Ready: Any (u,v) Min-Cut = Min Edge on Path',
        explanation: 'Query any pair via path-min (LCA) without re-running max-flow.',
        invariantCheck: 'All V(V-1)/2 pairs represented exactly.',
        variables: [{ name: 'edges', value: '3' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 3. Edmonds' / Chu-Liu Directed MST (Minimum Arborescence)
  {
    id: 'edmonds-chu-liu-dmst',
    name: 'Edmonds’ / Chu-Liu Directed MST',
    shortName: 'Directed MST',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Find the minimum-weight directed spanning tree (arborescence) rooted at r by contracting zero-cost cycles.',
    timeComplexity: 'O(V · E) (Gabow/Tarjan: O(E + V log V))',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Kruskal/Prim break on directed edges → Chu-Liu selects min incoming edge & contracts cycles iteratively',
    coreIdea:
      'In a directed weighted graph with root r, pick the minimum incoming edge for every node v != r. If the chosen edges form no cycles, they ARE the optimal arborescence! Otherwise, detect every directed cycle C, contract C into one super-node, and adjust incoming edge weights (u -> v inside C) to w(u, v) - minIn[v] so paying to enter the cycle replaces the cycle edge it displaces. Repeat until acyclic.',
    mentalModelSteps: [
      'For every v != root, pick the cheapest incoming edge (pre[v] -> v) with weight in[v].',
      'If any node has no incoming edge, no spanning arborescence exists (return -1).',
      'Check for directed cycles among pre[] pointers; if none, return sum(in[v]) + total.',
      'Contract each cycle to a new vertex ID, rewrite crossing edge weights to w - in[v], and repeat.',
    ],
    loopInvariant: 'Reweighting w’(u, v) = w(u, v) - in[v] preserves exact relative cost of breaking any cycle at v.',
    whenToUse: ['Directed broadcast/dependency minimum-cost spanning trees', 'NLP dependency parsing (Chu-Liu-Edmonds maximum spanning arborescence)'],
    whenItFails: 'Undirected graphs (use simpler Kruskal/Prim/Borůvka).',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['min-cost-to-connect-all-points'],
    templates: {
      python: `def chu_liu_dmst(n: int, root: int, edges: list[tuple[int, int, int]]) -> int:
    INF = 10**18
    total = 0
    cur_edges = list(edges)
    while True:
        in_cost = [INF] * n
        pre = [-1] * n
        for u, v, w in cur_edges:
            if u != v and w < in_cost[v]:
                in_cost[v] = w
                pre[v] = u
        in_cost[root] = 0
        for i in range(n):
            if i != root and in_cost[i] == INF:
                return -1
        for i in range(n):
            if i != root:
                total += in_cost[i]
        comp = [-1] * n
        vis = [-1] * n
        cid = 0
        for i in range(n):
            v = i
            while vis[v] != i and comp[v] == -1 and v != root:
                vis[v] = i
                v = pre[v]
            if v != root and comp[v] == -1:
                u = pre[v]
                while u != v:
                    comp[u] = cid
                    u = pre[u]
                comp[v] = cid
                cid += 1
        if cid == 0:
            break
        for i in range(n):
            if comp[i] == -1:
                comp[i] = cid
                cid += 1
        next_edges = []
        for u, v, w in cur_edges:
            nu, nv = comp[u], comp[v]
            if nu != nv:
                next_edges.append((nu, nv, w - in_cost[v]))
        root = comp[root]
        n = cid
        cur_edges = next_edges
    return total`,
      js: `function chuLiuDmst(n, root, edges) {
  let total = 0, cur = edges.slice(), V = n, r = root;
  while (true) {
    const inCost = new Array(V).fill(Infinity), pre = new Int32Array(V).fill(-1);
    for (const [u, v, w] of cur) if (u !== v && w < inCost[v]) { inCost[v] = w; pre[v] = u; }
    inCost[r] = 0;
    for (let i = 0; i < V; i++) if (i !== r && inCost[i] === Infinity) return -1;
    for (let i = 0; i < V; i++) if (i !== r) total += inCost[i];
    const comp = new Int32Array(V).fill(-1), vis = new Int32Array(V).fill(-1);
    let cid = 0;
    for (let i = 0; i < V; i++) {
      let v = i;
      while (vis[v] !== i && comp[v] === -1 && v !== r) { vis[v] = i; v = pre[v]; }
      if (v !== r && comp[v] === -1) {
        for (let u = pre[v]; u !== v; u = pre[u]) comp[u] = cid;
        comp[v] = cid++;
      }
    }
    if (cid === 0) break;
    for (let i = 0; i < V; i++) if (comp[i] === -1) comp[i] = cid++;
    const nxt = [];
    for (const [u, v, w] of cur) if (comp[u] !== comp[v]) nxt.push([comp[u], comp[v], w - inCost[v]]);
    r = comp[r]; V = cid; cur = nxt;
  }
  return total;
}`,
      java: `class ChuLiuDMST {
    static int minArborescence(int n, int root, int[][] edges) {
        final int INF = 1_000_000_000;
        int total = 0, vCount = n, r = root;
        List<int[]> cur = new ArrayList<>(Arrays.asList(edges));
        while (true) {
            int[] inCost = new int[vCount], pre = new int[vCount];
            Arrays.fill(inCost, INF); Arrays.fill(pre, -1);
            for (int[] e : cur) {
                if (e[0] != e[1] && e[2] < inCost[e[1]]) { inCost[e[1]] = e[2]; pre[e[1]] = e[0]; }
            }
            inCost[r] = 0;
            for (int i = 0; i < vCount; i++) if (i != r && inCost[i] >= INF) return -1;
            for (int i = 0; i < vCount; i++) if (i != r) total += inCost[i];
            int[] comp = new int[vCount], vis = new int[vCount];
            Arrays.fill(comp, -1); Arrays.fill(vis, -1);
            int cid = 0;
            for (int i = 0; i < vCount; i++) {
                int v = i;
                while (vis[v] != i && comp[v] == -1 && v != r) { vis[v] = i; v = pre[v]; }
                if (v != r && comp[v] == -1) {
                    for (int u = pre[v]; u != v; u = pre[u]) comp[u] = cid;
                    comp[v] = cid++;
                }
            }
            if (cid == 0) break;
            for (int i = 0; i < vCount; i++) if (comp[i] == -1) comp[i] = cid++;
            List<int[]> nxt = new ArrayList<>();
            for (int[] e : cur) {
                int nu = comp[e[0]], nv = comp[e[1]];
                if (nu != nv) nxt.add(new int[]{nu, nv, e[2] - inCost[e[1]]});
            }
            r = comp[r]; vCount = cid; cur = nxt;
        }
        return total;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Pick Cheapest Incoming Edge Per Node (v != 0)',
        explanation: 'Node 1 picks 2->1 (2), node 2 picks 1->2 (2) forming cycle 1↔2; node 3 picks 2->3 (1).',
        invariantCheck: 'Every cycle must be entered once from outside.',
        variables: [{ name: 'cycle', value: '1 ↔ 2' }, { name: 'sum(in)', value: '5' }],
        activeNodes: ['1', '2'],
        graphSpec: {
          caption: 'Chu-Liu Cycle Contraction',
          nodes: [{ id: '0', x: 70, y: 112 }, { id: '1', x: 195, y: 60 }, { id: '2', x: 195, y: 165 }, { id: '3', x: 335, y: 165 }],
          edges: [{ u: '0', v: '1', label: '5' }, { u: '1', v: '2', label: '2' }, { u: '2', v: '1', label: '2' }, { u: '2', v: '3', label: '1' }],
        },
      },
      {
        step: 2,
        title: 'Contract {1,2} -> Rewrite (0->1) Cost = 5 - 2 = 3',
        explanation: 'Entering super-node {1,2} via 0->1 displaces 2->1 (cost 2), adding net +3.',
        invariantCheck: 'w’ = w - in[v] preserves exact optimal cost.',
        variables: [{ name: 'superNode', value: '{1,2}' }, { name: 'delta', value: '+3' }],
        activeNodes: ['0', '1'],
      },
      {
        step: 3,
        title: 'Acyclic! Exact Directed MST Cost = 5 + 3 = 8',
        explanation: 'Optimal edges: (0->1,5), (1->2,2), (2->3,1).',
        invariantCheck: 'Every non-root node reachable from 0 with in-degree 1.',
        variables: [{ name: 'DMST', value: '8' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 4. Lengauer-Tarjan Dominator Tree (Near-Linear O(E α(V)))
  {
    id: 'lengauer-tarjan-dominators',
    name: 'Lengauer-Tarjan Dominator Tree',
    shortName: 'Lengauer-Tarjan',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Compute exact immediate dominators in near-linear O((V+E) log V) / O(E α(V)) time using DFS semidominators and path-min DSU.',
    timeComplexity: 'O((V + E) log V) (or O(E α(V)))',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Iterative set-intersection O(V·E) → Semidominators + link-eval DSU scales to million-node CFGs',
    coreIdea:
      'Lengauer-Tarjan assigns DFS discovery times dfn[u], then processes vertices in reverse DFS order to compute each node’s semidominator sdom[u] (earliest ancestor reaching u via strictly higher-numbered nodes) using a weighted link-eval DSU. Bucketing vertices by sdom[u] yields exact immediate dominators idom[u] in two clean linear passes.',
    mentalModelSteps: [
      'Run DFS from entry assigning 1-based dfn[] and reverse lookup rev[].',
      'Process vertices from last dfn down to 2: compute sdom[u] across incoming preds via DSU find(p).',
      'Bucket u under sdom[u], link u to its DFS parent, and resolve bucketed nodes against path min.',
      'Forward sweep i = 2..cnt: finalize idom[u] = (idom[u] == sdom[u]) ? idom[u] : idom[idom[u]].',
    ],
    loopInvariant: 'Every node in a DSU subtree queried during reverse DFS has dfn > current vertex u.',
    whenToUse: ['Production compilers (LLVM, GCC, HotSpot) and large-scale dependency/call graphs'],
    whenItFails: 'For small teaching graphs (< 100 nodes), simple iterative set intersection is shorter to trace.',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['course-schedule-ii'],
    templates: {
      python: `def lengauer_tarjan_idom(n: int, edges: list[tuple[int, int]], entry: int) -> list[int]:
    g = [[] for _ in range(n)]
    rg = [[] for _ in range(n)]
    for u, v in edges:
        g[u].append(v)
        rg[v].append(u)
    dfn = [0] * n
    rev = [0] * (n + 1)
    par = [0] * n
    cnt = 0
    def dfs(u: int):
        nonlocal cnt
        cnt += 1
        dfn[u] = cnt
        rev[cnt] = u
        for v in g[u]:
            if dfn[v] == 0:
                par[v] = u
                dfs(v)
    dfs(entry)
    sdom = list(range(n))
    idom = [-1] * n
    dsu = list(range(n))
    mn = list(range(n))
    bucket = [[] for _ in range(n)]
    def find(u: int) -> int:
        if dsu[u] == u:
            return u
        r = find(dsu[u])
        if dfn[sdom[mn[dsu[u]]]] < dfn[sdom[mn[u]]]:
            mn[u] = mn[dsu[u]]
        dsu[u] = r
        return r
    for i in range(cnt, 1, -1):
        u = rev[i]
        for p in rg[u]:
            if dfn[p] == 0:
                continue
            find(p)
            if dfn[sdom[mn[p]]] < dfn[sdom[u]]:
                sdom[u] = sdom[mn[p]]
        bucket[sdom[u]].append(u)
        dsu[u] = par[u]
        for v in bucket[par[u]]:
            find(v)
            idom[v] = par[u] if sdom[mn[v]] == sdom[v] else mn[v]
        bucket[par[u]].clear()
    for i in range(2, cnt + 1):
        u = rev[i]
        if idom[u] != sdom[u]:
            idom[u] = idom[idom[u]]
    return idom`,
      js: `function lengauerTarjanIdom(n, edges, entry) {
  const g = Array.from({ length: n }, () => []), rg = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { g[u].push(v); rg[v].push(u); }
  const dfn = new Int32Array(n), rev = new Int32Array(n + 1), par = new Int32Array(n);
  let cnt = 0;
  const dfs = (u) => { dfn[u] = ++cnt; rev[cnt] = u; for (const v of g[u]) if (!dfn[v]) { par[v] = u; dfs(v); } };
  dfs(entry);
  const sdom = Int32Array.from({ length: n }, (_, i) => i);
  const idom = new Int32Array(n).fill(-1);
  const dsu = Int32Array.from({ length: n }, (_, i) => i);
  const mn = Int32Array.from({ length: n }, (_, i) => i);
  const bucket = Array.from({ length: n }, () => []);
  const find = (u) => {
    if (dsu[u] === u) return u;
    const r = find(dsu[u]);
    if (dfn[sdom[mn[dsu[u]]]] < dfn[sdom[mn[u]]]) mn[u] = mn[dsu[u]];
    return (dsu[u] = r);
  };
  for (let i = cnt; i >= 2; i--) {
    const u = rev[i];
    for (const p of rg[u]) if (dfn[p]) { find(p); if (dfn[sdom[mn[p]]] < dfn[sdom[u]]) sdom[u] = sdom[mn[p]]; }
    bucket[sdom[u]].push(u); dsu[u] = par[u];
    for (const v of bucket[par[u]]) { find(v); idom[v] = sdom[mn[v]] === sdom[v] ? par[u] : mn[v]; }
    bucket[par[u]].length = 0;
  }
  for (let i = 2; i <= cnt; i++) { const u = rev[i]; if (idom[u] !== sdom[u]) idom[u] = idom[idom[u]]; }
  return Array.from(idom);
}`,
      java: `class LengauerTarjan {
    private List<List<Integer>> g, rg;
    private int[] dfn, rev, par, sdom, idom, dsu, mn;
    private int cnt = 0;

    int[] immediateDominators(int n, int[][] edges, int entry) {
        cnt = 0;
        g = new ArrayList<>(); rg = new ArrayList<>();
        for (int i = 0; i < n; i++) { g.add(new ArrayList<>()); rg.add(new ArrayList<>()); }
        for (int[] e : edges) { g.get(e[0]).add(e[1]); rg.get(e[1]).add(e[0]); }
        dfn = new int[n]; rev = new int[n + 1]; par = new int[n];
        sdom = new int[n]; idom = new int[n]; dsu = new int[n]; mn = new int[n];
        Arrays.fill(idom, -1);
        for (int i = 0; i < n; i++) { sdom[i] = i; dsu[i] = i; mn[i] = i; }
        dfs(entry);
        List<List<Integer>> bucket = new ArrayList<>();
        for (int i = 0; i < n; i++) bucket.add(new ArrayList<>());
        for (int i = cnt; i >= 2; i--) {
            int u = rev[i];
            for (int p : rg.get(u)) {
                if (dfn[p] == 0) continue;
                find(p);
                if (dfn[sdom[mn[p]]] < dfn[sdom[u]]) sdom[u] = sdom[mn[p]];
            }
            bucket.get(sdom[u]).add(u);
            dsu[u] = par[u];
            for (int v : bucket.get(par[u])) {
                find(v);
                idom[v] = (sdom[mn[v]] == sdom[v]) ? par[u] : mn[v];
            }
            bucket.get(par[u]).clear();
        }
        for (int i = 2; i <= cnt; i++) {
            int u = rev[i];
            if (idom[u] != sdom[u]) idom[u] = idom[idom[u]];
        }
        return idom;
    }

    private void dfs(int u) {
        dfn[u] = ++cnt; rev[cnt] = u;
        for (int v : g.get(u)) if (dfn[v] == 0) { par[v] = u; dfs(v); }
    }

    private int find(int u) {
        if (dsu[u] == u) return u;
        int r = find(dsu[u]);
        if (dfn[sdom[mn[dsu[u]]]] < dfn[sdom[mn[u]]]) mn[u] = mn[dsu[u]];
        return dsu[u] = r;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Assign DFS Numbers From Entry 0',
        explanation: 'DFS numbers establish total order so reverse DFS visits targets before predecessors.',
        invariantCheck: 'dfn[entry] = 1.',
        variables: [{ name: 'dfn', value: '[1, 2, 4, 3]' }],
        activeNodes: ['0', '1', '3', '2'],
        graphSpec: {
          caption: 'Lengauer-Tarjan Semidominators',
          nodes: [{ id: '0', x: 70, y: 112 }, { id: '1', x: 195, y: 55 }, { id: '2', x: 195, y: 165 }, { id: '3', x: 335, y: 112 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '1', v: '3' }, { u: '2', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Reverse DFS Computes sdom via Path-Min DSU',
        explanation: 'Node 3 sees predecessor 2 with higher dfn via root 0 -> sdom[3] = 0.',
        invariantCheck: 'Path-compression DSU tracks minimum sdom ancestor.',
        variables: [{ name: 'sdom[3]', value: '0' }],
        activeNodes: ['0', '3'],
      },
      {
        step: 3,
        title: 'Forward Pass Finalizes idom = [-1, 0, 0, 0]',
        explanation: 'Exact immediate dominators computed without any V×V set intersections.',
        invariantCheck: 'Matches iterative dataflow dominator tree exactly.',
        variables: [{ name: 'idom', value: '[-1, 0, 0, 0]' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 5. Brandes' Betweenness Centrality
  {
    id: 'brandes-betweenness-centrality',
    name: 'Brandes’ Betweenness Centrality',
    shortName: 'Brandes Central.',
    category: 'Advanced Graph Algorithms',
    visualType: 'tree-traversal',
    tagline: 'Compute exact shortest-path brokerage centrality for every vertex in O(V·E) by accumulating dependencies bottom-up.',
    timeComplexity: 'O(V · E) unweighted (O(V·E + V² log V) weighted)',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'All-pairs path enumeration O(V³) → One BFS + reverse dependency sweep per source',
    coreIdea:
      'Betweenness Centrality measures how often vertex v lies on shortest paths between other pairs (s, t). Brandes’ insight avoids enumerating pairs explicitly: for each source s, run BFS counting shortest paths sigma[w] and storing shortest-path predecessors pred[w], then pop vertices in reverse BFS order accumulating dependency delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]).',
    mentalModelSteps: [
      'For each source s: run BFS tracking dist[], shortest-path counts sigma[], and pred[][] lists.',
      'Push reached vertices onto stack S in order of non-decreasing distance from s.',
      'Pop w from S: for every v in pred[w], add (sigma[v] / sigma[w]) * (1 + delta[w]) into delta[v].',
      'If w != s, add delta[w] into CB[w] (halve at end for undirected graphs).',
    ],
    loopInvariant: 'When w is popped from S, delta[w] already contains exact dependencies from all farther shortest-path descendants.',
    whenToUse: ['Identifying critical hub/bridge servers, social brokers, or traffic chokepoints'],
    whenItFails: 'Huge million-node web graphs (use sampled k-source approximation instead of all V sources).',
    linkedTopics: ['Graphs & Topo Sort', 'Trees DFS/BFS'],
    linkedProblemSlugs: ['network-delay-time'],
    templates: {
      python: `from collections import deque

def brandes_betweenness(n: int, edges: list[tuple[int, int]]) -> list[float]:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    cb = [0.0] * n
    for s in range(n):
        stack = []
        pred = [[] for _ in range(n)]
        sigma = [0.0] * n
        sigma[s] = 1.0
        dist = [-1] * n
        dist[s] = 0
        q = deque([s])
        while q:
            v = q.popleft()
            stack.append(v)
            for w in adj[v]:
                if dist[w] < 0:
                    dist[w] = dist[v] + 1
                    q.append(w)
                if dist[w] == dist[v] + 1:
                    sigma[w] += sigma[v]
                    pred[w].append(v)
        delta = [0.0] * n
        while stack:
            w = stack.pop()
            for v in pred[w]:
                delta[v] += (sigma[v] / sigma[w]) * (1.0 + delta[w])
            if w != s:
                cb[w] += delta[w]
    return [round(x / 2.0, 4) for x in cb]`,
      js: `function brandesBetweenness(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  const cb = new Array(n).fill(0);
  for (let s = 0; s < n; s++) {
    const stack = [], pred = Array.from({ length: n }, () => []);
    const sigma = new Array(n).fill(0), dist = new Int32Array(n).fill(-1);
    sigma[s] = 1; dist[s] = 0;
    const q = [s]; let head = 0;
    while (head < q.length) {
      const v = q[head++]; stack.push(v);
      for (const w of adj[v]) {
        if (dist[w] < 0) { dist[w] = dist[v] + 1; q.push(w); }
        if (dist[w] === dist[v] + 1) { sigma[w] += sigma[v]; pred[w].push(v); }
      }
    }
    const delta = new Array(n).fill(0);
    while (stack.length) {
      const w = stack.pop();
      for (const v of pred[w]) delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
      if (w !== s) cb[w] += delta[w];
    }
  }
  return cb.map((x) => Math.round((x / 2) * 1000) / 1000);
}`,
      java: `class BrandesCentrality {
    static double[] betweenness(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        double[] cb = new double[n];
        for (int s = 0; s < n; s++) {
            Deque<Integer> stack = new ArrayDeque<>();
            List<List<Integer>> pred = new ArrayList<>();
            for (int i = 0; i < n; i++) pred.add(new ArrayList<>());
            double[] sigma = new double[n]; sigma[s] = 1.0;
            int[] dist = new int[n]; Arrays.fill(dist, -1); dist[s] = 0;
            Deque<Integer> q = new ArrayDeque<>(); q.offer(s);
            while (!q.isEmpty()) {
                int v = q.poll(); stack.push(v);
                for (int w : adj.get(v)) {
                    if (dist[w] < 0) { dist[w] = dist[v] + 1; q.offer(w); }
                    if (dist[w] == dist[v] + 1) { sigma[w] += sigma[v]; pred.get(w).add(v); }
                }
            }
            double[] delta = new double[n];
            while (!stack.isEmpty()) {
                int w = stack.pop();
                for (int v : pred.get(w)) delta[v] += (sigma[v] / sigma[w]) * (1.0 + delta[w]);
                if (w != s) cb[w] += delta[w];
            }
        }
        for (int i = 0; i < n; i++) cb[i] /= 2.0;
        return cb;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Star Graph: Center 0 Sits on Every Shortest Path',
        explanation: 'All leaf pairs (1,2), (1,3), (2,3) route strictly through center node 0.',
        invariantCheck: 'Leaves have betweenness 0.',
        variables: [{ name: 'N', value: '4' }, { name: 'pairs', value: '3' }],
        activeNodes: ['0'],
        graphSpec: {
          caption: 'Brandes Betweenness on Star Graph',
          nodes: [{ id: '0', x: 200, y: 112 }, { id: '1', x: 95, y: 55 }, { id: '2', x: 95, y: 170 }, { id: '3', x: 325, y: 112 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '0', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Accumulate Dependencies Bottom-Up From Stack',
        explanation: 'For source 1: nodes 2 and 3 pass delta = 1 back through center 0.',
        invariantCheck: 'No pair is enumerated explicitly.',
        variables: [{ name: 'delta[0]', value: '2.0' }],
        activeNodes: ['0', '2', '3'],
      },
      {
        step: 3,
        title: 'Final Scores (Undirected Halved): [3, 0, 0, 0]',
        explanation: 'Center 0 mediates all 3 unordered leaf pairs -> CB[0] = 3.0.',
        invariantCheck: 'Exact betweenness computed in O(V·E).',
        variables: [{ name: 'CB', value: '[3, 0, 0, 0]' }],
        activeNodes: ['0'],
      },
    ],
  },

  // 6. AHU Tree Isomorphism (Canonical Bottom-Up Labeling)
  {
    id: 'ahu-tree-isomorphism',
    name: 'AHU Tree Isomorphism (Canonical Hashing)',
    shortName: 'AHU Tree Iso',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-traversal',
    tagline: 'Test whether two unrooted trees have identical shape in O(N log N) using sorted child-ID canonical tuples rooted at centroids.',
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    complexityLeap: 'Try all N! vertex bijections → Canonical centroid-rooted ID compression checks equality in one pass',
    coreIdea:
      'Two rooted trees are isomorphic iff their canonical encodings match. AHU (Aho-Hopcroft-Ullman) assigns every leaf ID 0, then assigns each internal node a unique integer ID mapped from the sorted tuple of its children’s IDs. For unrooted trees, find the 1 or 2 tree centers (centroids/peeling leaves) of both trees and compare canonical root IDs.',
    mentalModelSteps: [
      'Find tree center(s) by iteratively peeling degree-1 leaves (at most 2 centers remain).',
      'Encode each tree bottom-up: leaf -> "()", internal -> "(" + sorted(childCodes).join("") + ")".',
      'Trees are isomorphic iff any center encoding of T1 matches any center encoding of T2.',
    ],
    loopInvariant: 'Two rooted subtrees share identical canonical parenthesis strings iff they are isomorphic.',
    whenToUse: ['Comparing AST/syntax trees, chemical molecules, or XML/DOM tree structures'],
    whenItFails: 'General graphs with cycles (Graph Isomorphism has no known polynomial algorithm).',
    linkedTopics: ['Trees DFS/BFS', 'Arrays & Prefix Sum'],
    linkedProblemSlugs: ['same-tree', 'find-duplicate-subtrees'],
    templates: {
      python: `def are_trees_isomorphic(n: int, edges1: list[tuple[int, int]], edges2: list[tuple[int, int]]) -> bool:
    if n == 0:
        return True
    if len(edges1) != n - 1 or len(edges2) != n - 1:
        return False

    def build_adj(edges):
        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)
        return adj

    def centers(adj):
        if n <= 2:
            return list(range(n))
        deg = [len(adj[i]) for i in range(n)]
        leaves = [i for i in range(n) if deg[i] == 1]
        rem = n
        while rem > 2:
            nxt = []
            for u in leaves:
                rem -= 1
                for v in adj[u]:
                    deg[v] -= 1
                    if deg[v] == 1:
                        nxt.append(v)
            leaves = nxt
        return leaves

    def encode(adj, root: int) -> str:
        def dfs(u: int, p: int) -> str:
            subs = sorted(dfs(v, u) for v in adj[u] if v != p)
            return '(' + ''.join(subs) + ')'
        return dfs(root, -1)

    a1, a2 = build_adj(edges1), build_adj(edges2)
    c1, c2 = centers(a1), centers(a2)
    if len(c1) != len(c2):
        return False
    code1 = encode(a1, c1[0])
    return any(encode(a2, r) == code1 for r in c2)`,
      js: `function areTreesIsomorphic(n, edges1, edges2) {
  if (n === 0) return true;
  if (edges1.length !== n - 1 || edges2.length !== n - 1) return false;
  const build = (es) => { const a = Array.from({ length: n }, () => []); for (const [u, v] of es) { a[u].push(v); a[v].push(u); } return a; };
  const centers = (adj) => {
    if (n <= 2) return Array.from({ length: n }, (_, i) => i);
    const deg = adj.map((l) => l.length);
    let leaves = []; for (let i = 0; i < n; i++) if (deg[i] === 1) leaves.push(i);
    let rem = n;
    while (rem > 2) {
      const nxt = [];
      for (const u of leaves) { rem--; for (const v of adj[u]) if (--deg[v] === 1) nxt.push(v); }
      leaves = nxt;
    }
    return leaves;
  };
  const encode = (adj, root) => {
    const dfs = (u, p) => '(' + adj[u].filter((v) => v !== p).map((v) => dfs(v, u)).sort().join('') + ')';
    return dfs(root, -1);
  };
  const a1 = build(edges1), a2 = build(edges2), c1 = centers(a1), c2 = centers(a2);
  if (c1.length !== c2.length) return false;
  const target = encode(a1, c1[0]);
  return c2.some((r) => encode(a2, r) === target);
}`,
      java: `class AHUTreeIsomorphism {
    static boolean areIsomorphic(int n, int[][] edges1, int[][] edges2) {
        if (n == 0) return true;
        if (edges1.length != n - 1 || edges2.length != n - 1) return false;
        List<List<Integer>> a1 = buildAdj(n, edges1), a2 = buildAdj(n, edges2);
        List<Integer> c1 = centers(n, a1), c2 = centers(n, a2);
        if (c1.size() != c2.size()) return false;
        String target = encode(a1, c1.get(0), -1);
        for (int r : c2) if (encode(a2, r, -1).equals(target)) return true;
        return false;
    }

    private static List<List<Integer>> buildAdj(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        return adj;
    }

    private static List<Integer> centers(int n, List<List<Integer>> adj) {
        List<Integer> leaves = new ArrayList<>();
        if (n <= 2) { for (int i = 0; i < n; i++) leaves.add(i); return leaves; }
        int[] deg = new int[n];
        for (int i = 0; i < n; i++) { deg[i] = adj.get(i).size(); if (deg[i] == 1) leaves.add(i); }
        int rem = n;
        while (rem > 2) {
            List<Integer> nxt = new ArrayList<>();
            for (int u : leaves) {
                rem--;
                for (int v : adj.get(u)) if (--deg[v] == 1) nxt.add(v);
            }
            leaves = nxt;
        }
        return leaves;
    }

    private static String encode(List<List<Integer>> adj, int u, int p) {
        List<String> subs = new ArrayList<>();
        for (int v : adj.get(u)) if (v != p) subs.add(encode(adj, v, u));
        Collections.sort(subs);
        StringBuilder sb = new StringBuilder("(");
        for (String s : subs) sb.append(s);
        return sb.append(")").toString();
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Peel Leaves to Find Unique Center(s)',
        explanation: 'Every unrooted tree has either 1 center or 2 adjacent centers — immune to vertex relabeling.',
        invariantCheck: 'Centers are invariant under all tree automorphisms.',
        variables: [{ name: 'centers', value: '1 or 2 nodes' }],
        activeNodes: ['0'],
        graphSpec: {
          caption: 'AHU Center-Rooted Canonical Form',
          nodes: [{ id: '0', x: 200, y: 55 }, { id: '1', x: 115, y: 135 }, { id: '2', x: 285, y: 135 }, { id: '3', x: 115, y: 195 }],
          edges: [{ u: '0', v: '1' }, { u: '0', v: '2' }, { u: '1', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Sort Child Encodings Bottom-Up',
        explanation: 'Leaf -> "()", node 1 -> "(())", root 0 -> "((())())".',
        invariantCheck: 'Sorting erases arbitrary child ordering.',
        variables: [{ name: 'code', value: '(()(()))' }],
        activeNodes: ['1', '2', '3'],
      },
      {
        step: 3,
        title: 'Compare Canonical Strings in O(N)',
        explanation: 'Identical encodings guarantee a valid vertex isomorphism exists.',
        invariantCheck: 'Exact isomorphism test with zero permutation search.',
        variables: [{ name: 'isomorphic', value: 'true' }],
        activeNodes: ['0', '1', '2', '3'],
      },
    ],
  },

  // 7. Community Detection (Label Propagation / Louvain Modularity & Laplacian)
  {
    id: 'louvain-spectral-clustering',
    name: 'Community Detection (Label Prop & Louvain)',
    shortName: 'Community Detect',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Discover dense communities in social and citation graphs via majority label propagation, Louvain modularity, and Laplacian cuts.',
    timeComplexity: 'O(iter · (V + E))',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'Global brute-force cut search O(2^V) → Fast local majority label flips converge in a handful of sweeps',
    coreIdea:
      'Label Propagation assigns each vertex its own unique label, then repeatedly switches every node to the most frequent label among its neighbors (breaking ties deterministically). Dense clusters quickly agree on one shared label while sparse bridges preserve separation. Louvain extends this by greedily maximizing Newman-Girvan modularity Q across hierarchical super-node contractions, while Spectral Clustering partitions via eigenvectors of the Graph Laplacian L = D - A.',
    mentalModelSteps: [
      'Initialize label[u] = u for every vertex.',
      'In each synchronous pass, read neighbor counts from the previous round: keep label[u] if it ties the maximum count, otherwise pick the smallest label with the maximum count.',
      'Stop early when an entire sweep changes zero labels.',
    ],
    loopInvariant: 'Every converged community maximizes local neighbor label agreement.',
    whenToUse: ['Large social graphs, fraud-ring detection, topic clustering, recommendation cohorts'],
    whenItFails: 'Non-deterministic oscillation on bipartite graphs without tie-breaking or damping.',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['number-of-provinces'],
    templates: {
      python: `from collections import Counter

def label_propagation_communities(n: int, edges: list[tuple[int, int]], max_iters: int = 20) -> list[int]:
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    labels = list(range(n))
    for _ in range(max_iters):
        next_labels = labels[:]
        changed = False
        for u in range(n):
            if not adj[u]:
                continue
            counts = Counter(labels[v] for v in adj[u])
            max_cnt = max(counts.values())
            if counts.get(labels[u], 0) == max_cnt:
                best_label = labels[u]
            else:
                best_label = min(l for l, c in counts.items() if c == max_cnt)
            if best_label != labels[u]:
                next_labels[u] = best_label
                changed = True
        labels = next_labels
        if not changed:
            break
    return labels`,
      js: `function labelPropagationCommunities(n, edges, maxIters = 20) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  let labels = Array.from({ length: n }, (_, i) => i);
  for (let it = 0; it < maxIters; it++) {
    const next = labels.slice();
    let changed = false;
    for (let u = 0; u < n; u++) {
      if (!adj[u].length) continue;
      const cnt = new Map();
      let maxCnt = 0;
      for (const v of adj[u]) {
        const c = (cnt.get(labels[v]) ?? 0) + 1;
        cnt.set(labels[v], c);
        if (c > maxCnt) maxCnt = c;
      }
      let best = labels[u];
      if ((cnt.get(labels[u]) ?? 0) < maxCnt) {
        best = Infinity;
        for (const [lbl, c] of cnt.entries()) {
          if (c === maxCnt && lbl < best) best = lbl;
        }
      }
      if (best !== labels[u]) { next[u] = best; changed = true; }
    }
    labels = next;
    if (!changed) break;
  }
  return labels;
}`,
      java: `class LabelPropagation {
    static int[] communities(int n, int[][] edges, int maxIters) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        int[] labels = new int[n];
        for (int i = 0; i < n; i++) labels[i] = i;
        for (int it = 0; it < maxIters; it++) {
            int[] next = labels.clone();
            boolean changed = false;
            for (int u = 0; u < n; u++) {
                if (adj.get(u).isEmpty()) continue;
                Map<Integer, Integer> cnt = new HashMap<>();
                int maxCnt = 0;
                for (int v : adj.get(u)) {
                    int c = cnt.merge(labels[v], 1, Integer::sum);
                    if (c > maxCnt) maxCnt = c;
                }
                int best = labels[u];
                if (cnt.getOrDefault(labels[u], 0) < maxCnt) {
                    best = Integer.MAX_VALUE;
                    for (Map.Entry<Integer, Integer> e : cnt.entrySet()) {
                        if (e.getValue() == maxCnt && e.getKey() < best) {
                            best = e.getKey();
                        }
                    }
                }
                if (best != labels[u]) { next[u] = best; changed = true; }
            }
            labels = next;
            if (!changed) break;
        }
        return labels;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Two Triangles Linked by One Bridge (2, 3)',
        explanation: 'Every node starts with its own unique label [0, 1, 2, 3, 4, 5].',
        invariantCheck: 'Synchronous pass: keep current label on max-count tie, else choose smallest max-count label.',
        variables: [{ name: 'labels', value: '[0, 1, 2, 3, 4, 5]' }],
        activeNodes: ['0', '1', '2', '3', '4', '5'],
        graphSpec: {
          caption: 'Two Dense Communities + Weak Bridge',
          nodes: [{ id: '0', x: 60, y: 60 }, { id: '1', x: 60, y: 165 }, { id: '2', x: 150, y: 112 }, { id: '3', x: 255, y: 112 }, { id: '4', x: 345, y: 60 }, { id: '5', x: 345, y: 165 }],
          edges: [{ u: '0', v: '1' }, { u: '1', v: '2' }, { u: '0', v: '2' }, { u: '2', v: '3' }, { u: '3', v: '4' }, { u: '4', v: '5' }, { u: '3', v: '5' }],
        },
      },
      {
        step: 2,
        title: 'Neighbors Vote Within Each Triangle',
        explanation: 'Left cluster pulls toward label 0; right cluster pulls toward label 3.',
        invariantCheck: 'Bridge weight 1 is outvoted by triangle degree 2.',
        variables: [{ name: 'left', value: '0' }, { name: 'right', value: '3' }],
        activeNodes: ['0', '1', '2'],
      },
      {
        step: 3,
        title: 'Converged Communities: [0,0,0,3,3,3]',
        explanation: 'Zero label flips on final sweep — two crisp clusters recovered.',
        invariantCheck: 'Community separation matches the true bridge cut.',
        variables: [{ name: 'communities', value: '2' }],
        activeNodes: ['0', '1', '2', '3', '4', '5'],
      },
    ],
  },

  // 8. Sleator-Tarjan Link-Cut Tree (Dynamic Forest Path Queries)
  {
    id: 'link-cut-tree',
    name: 'Link-Cut Tree (Sleator-Tarjan)',
    shortName: 'Link-Cut Tree',
    category: 'Range Queries & Advanced Trees',
    visualType: 'tree-traversal',
    tagline: 'Support dynamic forest link, cut, reroot, connectivity, and path-sum queries in O(log N) amortized time.',
    timeComplexity: 'O(log N) amortized per operation',
    spaceComplexity: 'O(N)',
    complexityLeap: 'HLD (static only) / DSU (no cuts) → Dynamic splay-preferred paths handle link, cut, reroot & path aggregates',
    coreIdea:
      'A Link-Cut Tree partitions a dynamic forest into "preferred paths", storing each path in an auxiliary Splay Tree keyed by depth. The single primitive access(x) exposes the root-to-x path as one splay tree. From access(x) + makeRoot(x) (lazy reversal flag), link(u, v), cut(u, v), connected(u, v), and pathSum(u, v) each take just 3 lines in O(log N) amortized time!',
    mentalModelSteps: [
      'access(x): splay x in its preferred path, cut its right child (deeper nodes), attach path parent pointer.',
      'makeRoot(x): access(x) and toggle lazy flip flag so x becomes the shallowest root of its tree.',
      'link(u, v): makeRoot(u) then set u.parent = v (if disconnected).',
      'pathSum(u, v): makeRoot(u), access(v), and return v.sum (entire u..v path!).',
    ],
    loopInvariant: 'In-order traversal of each auxiliary Splay Tree lists nodes strictly in increasing depth along its preferred path.',
    whenToUse: ['Dynamic forests needing BOTH edge cuts AND path-max/path-sum queries (e.g., Dinic’s O(VE log V) optimization)'],
    whenItFails: 'Do not use when edges are static (HLD is simpler) or only subtree-size/connectivity queries are needed (Euler Tour Tree).',
    linkedTopics: ['Trees DFS/BFS', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['lowest-common-ancestor'],
    templates: {
      python: `class LinkCutTree:
    def __init__(self, values: list[int]):
        n = len(values)
        self.ch = [[-1, -1] for _ in range(n)]
        self.par = [-1] * n
        self.val = list(values)
        self.sum = list(values)
        self.rev = [False] * n

    def _is_root(self, x: int) -> bool:
        p = self.par[x]
        return p == -1 or (self.ch[p][0] != x and self.ch[p][1] != x)

    def _pull(self, x: int):
        s = self.val[x]
        l, r = self.ch[x]
        if l != -1: s += self.sum[l]
        if r != -1: s += self.sum[r]
        self.sum[x] = s

    def _push(self, x: int):
        if self.rev[x]:
            self.rev[x] = False
            self.ch[x][0], self.ch[x][1] = self.ch[x][1], self.ch[x][0]
            for c in self.ch[x]:
                if c != -1: self.rev[c] = not self.rev[c]

    def _rotate(self, x: int):
        p = self.par[x]
        g = self.par[p]
        d = 1 if self.ch[p][1] == x else 0
        w = self.ch[x][d ^ 1]
        if not self._is_root(p):
            self.ch[g][1 if self.ch[g][1] == p else 0] = x
        self.ch[x][d ^ 1] = p
        self.ch[p][d] = w
        if w != -1: self.par[w] = p
        self.par[p] = x
        self.par[x] = g
        self._pull(p)
        self._pull(x)

    def _splay(self, x: int):
        st = [x]
        cur = x
        while not self._is_root(cur):
            cur = self.par[cur]
            st.append(cur)
        while st:
            self._push(st.pop())
        while not self._is_root(x):
            p = self.par[x]
            if not self._is_root(p):
                g = self.par[p]
                if (self.ch[p][0] == x) == (self.ch[g][0] == p):
                    self._rotate(p)
                else:
                    self._rotate(x)
            self._rotate(x)

    def access(self, x: int):
        last = -1
        y = x
        while y != -1:
            self._splay(y)
            self.ch[y][1] = last
            self._pull(y)
            last = y
            y = self.par[y]
        self._splay(x)

    def make_root(self, x: int):
        self.access(x)
        self.rev[x] = not self.rev[x]
        self._push(x)

    def find_root(self, x: int) -> int:
        self.access(x)
        while True:
            self._push(x)
            if self.ch[x][0] == -1:
                break
            x = self.ch[x][0]
        self._splay(x)
        return x

    def link(self, u: int, v: int):
        self.make_root(u)
        if self.find_root(v) != u:
            self.par[u] = v

    def cut(self, u: int, v: int):
        self.make_root(u)
        if self.find_root(v) == u and self.par[v] == u and self.ch[v][0] == -1:
            self.par[v] = self.ch[u][1] = -1
            self._pull(u)

    def path_sum(self, u: int, v: int) -> int:
        self.make_root(u)
        self.access(v)
        return self.sum[v]`,
      js: `function linkCutTreeOps(values, ops) {
  const n = values.length;
  const ch0 = new Int32Array(n).fill(-1), ch1 = new Int32Array(n).fill(-1), par = new Int32Array(n).fill(-1);
  const val = values.slice(), sum = values.slice(), rev = new Uint8Array(n);
  const isRoot = (x) => { const p = par[x]; return p === -1 || (ch0[p] !== x && ch1[p] !== x); };
  const pull = (x) => { sum[x] = val[x] + (ch0[x] !== -1 ? sum[ch0[x]] : 0) + (ch1[x] !== -1 ? sum[ch1[x]] : 0); };
  const push = (x) => { if (rev[x]) { rev[x] = 0; const t = ch0[x]; ch0[x] = ch1[x]; ch1[x] = t; if (ch0[x] !== -1) rev[ch0[x]] ^= 1; if (ch1[x] !== -1) rev[ch1[x]] ^= 1; } };
  const rot = (x) => {
    const p = par[x], g = par[p], isR = ch1[p] === x;
    const w = isR ? ch0[x] : ch1[x];
    if (!isRoot(p)) { if (ch1[g] === p) ch1[g] = x; else ch0[g] = x; }
    if (isR) { ch0[x] = p; ch1[p] = w; } else { ch1[x] = p; ch0[p] = w; }
    if (w !== -1) par[w] = p; par[p] = x; par[x] = g; pull(p); pull(x);
  };
  const splay = (x) => {
    const st = [x]; let c = x; while (!isRoot(c)) { c = par[c]; st.push(c); }
    while (st.length) push(st.pop());
    while (!isRoot(x)) {
      const p = par[x];
      if (!isRoot(p)) { const g = par[p]; rot((ch0[p] === x) === (ch0[g] === p) ? p : x); }
      rot(x);
    }
  };
  const access = (x) => { let last = -1; for (let y = x; y !== -1; y = par[y]) { splay(y); ch1[y] = last; pull(y); last = y; } splay(x); };
  const makeRoot = (x) => { access(x); rev[x] ^= 1; push(x); };
  const findRoot = (x) => { access(x); while (true) { push(x); if (ch0[x] === -1) break; x = ch0[x]; } splay(x); return x; };
  const out = [];
  for (const [op, u, v] of ops) {
    if (op === 'link') { makeRoot(u); if (findRoot(v) !== u) par[u] = v; }
    else if (op === 'cut') { makeRoot(u); if (findRoot(v) === u && par[v] === u && ch0[v] === -1) { par[v] = ch1[u] = -1; pull(u); } }
    else if (op === 'sum') { makeRoot(u); access(v); out.push(sum[v]); }
    else if (op === 'conn') { makeRoot(u); out.push(findRoot(v) === u); }
  }
  return out;
}`,
      java: `class LinkCutTree {
    private final int[] par, val, sum;
    private final int[][] ch;
    private final boolean[] rev;

    LinkCutTree(int[] values) {
        int n = values.length;
        par = new int[n]; Arrays.fill(par, -1);
        ch = new int[n][2]; for (int[] c : ch) Arrays.fill(c, -1);
        val = values.clone(); sum = values.clone(); rev = new boolean[n];
    }

    private boolean isRoot(int x) {
        int p = par[x];
        return p == -1 || (ch[p][0] != x && ch[p][1] != x);
    }

    private void pull(int x) {
        int s = val[x];
        if (ch[x][0] != -1) s += sum[ch[x][0]];
        if (ch[x][1] != -1) s += sum[ch[x][1]];
        sum[x] = s;
    }

    private void push(int x) {
        if (rev[x]) {
            rev[x] = false;
            int t = ch[x][0]; ch[x][0] = ch[x][1]; ch[x][1] = t;
            if (ch[x][0] != -1) rev[ch[x][0]] = !rev[ch[x][0]];
            if (ch[x][1] != -1) rev[ch[x][1]] = !rev[ch[x][1]];
        }
    }

    private void rotate(int x) {
        int p = par[x], g = par[p];
        int d = (ch[p][1] == x) ? 1 : 0;
        int w = ch[x][d ^ 1];
        if (!isRoot(p)) ch[g][ch[g][1] == p ? 1 : 0] = x;
        ch[x][d ^ 1] = p; ch[p][d] = w;
        if (w != -1) par[w] = p;
        par[p] = x; par[x] = g;
        pull(p); pull(x);
    }

    private void splay(int x) {
        Deque<Integer> st = new ArrayDeque<>();
        int c = x; st.push(c);
        while (!isRoot(c)) { c = par[c]; st.push(c); }
        while (!st.isEmpty()) push(st.pop());
        while (!isRoot(x)) {
            int p = par[x];
            if (!isRoot(p)) {
                int g = par[p];
                rotate((ch[p][0] == x) == (ch[g][0] == p) ? p : x);
            }
            rotate(x);
        }
    }

    void access(int x) {
        int last = -1;
        for (int y = x; y != -1; y = par[y]) {
            splay(y); ch[y][1] = last; pull(y); last = y;
        }
        splay(x);
    }

    void makeRoot(int x) { access(x); rev[x] = !rev[x]; push(x); }

    int findRoot(int x) {
        access(x);
        while (true) { push(x); if (ch[x][0] == -1) break; x = ch[x][0]; }
        splay(x);
        return x;
    }

    void link(int u, int v) {
        makeRoot(u);
        if (findRoot(v) != u) par[u] = v;
    }

    void cut(int u, int v) {
        makeRoot(u);
        if (findRoot(v) == u && par[v] == u && ch[v][0] == -1) {
            par[v] = ch[u][1] = -1; pull(u);
        }
    }

    int pathSum(int u, int v) {
        makeRoot(u); access(v); return sum[v];
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Link 0-1-2-3 With Values [10, 20, 30, 40]',
        explanation: 'Each preferred path lives in an auxiliary Splay Tree storing subtree path sums.',
        invariantCheck: 'In-order traversal follows strictly increasing depth.',
        variables: [{ name: 'pathSum(0,3)', value: '100' }],
        activeNodes: ['0', '1', '2', '3'],
        graphSpec: {
          caption: 'Link-Cut Dynamic Forest',
          nodes: [{ id: '0', x: 65, y: 112 }, { id: '1', x: 160, y: 112 }, { id: '2', x: 255, y: 112 }, { id: '3', x: 350, y: 112 }],
          edges: [{ u: '0', v: '1' }, { u: '1', v: '2' }, { u: '2', v: '3' }],
        },
      },
      {
        step: 2,
        title: 'Cut Edge (1, 2) -> Forest Splits Cleanly',
        explanation: 'makeRoot(1), verify par[2]==1 and ch[2][0]==-1, detach pointer in O(log N) amortized.',
        invariantCheck: 'connected(0, 3) immediately becomes false.',
        variables: [{ name: 'conn(0,3)', value: 'false' }],
        activeNodes: ['1', '2'],
      },
      {
        step: 3,
        title: 'Link (0, 3) -> New Path Sum(1, 2) = 100',
        explanation: 'Tree topology rewired to 1-0-3-2 dynamically with zero full-tree rebuild.',
        invariantCheck: 'All dynamic ops run in O(log N) amortized.',
        variables: [{ name: 'pathSum(1,2)', value: '100' }],
        activeNodes: ['1', '0', '3', '2'],
      },
    ],
  },
];

export const GRAPH_FRONTIER_PRACTICE: Record<string, AlgorithmPracticeSpec> = {
  'push-relabel-max-flow': {
    algorithmId: 'push-relabel-max-flow',
    functionName: 'pushRelabelMaxFlow',
    title: 'Push-Relabel Max-Flow',
    prompt: 'Compute maximum flow from s to t on a directed weighted graph using Goldberg-Tarjan Push-Relabel.',
    structuredSteps: [
      { step: '1. Init Preflow', detail: 'Set height[s]=n and saturate outgoing edges of s.' },
      { step: '2. Push Downhill', detail: 'Push excess along residual edges where height[u] == height[v] + 1.' },
      { step: '3. Relabel Stuck Node', detail: 'Raise height[u] to 1 + min residual neighbor height.' },
    ],
    starterCode: `function pushRelabelMaxFlow(n, edges, s, t) {\n  // TODO: Implement push-relabel max-flow\n  return 0;\n}`,
    solutionCode: `function pushRelabelMaxFlow(n, edges, s, t) {\n  const cap = Array.from({ length: n }, () => new Array(n).fill(0)); for (const [u, v, c] of edges) cap[u][v] += c;\n  const h = new Int32Array(n), ex = new Int32Array(n), inQ = new Uint8Array(n), q = []; h[s] = n; let hd = 0;\n  const push = (u, v) => { const d = Math.min(ex[u], cap[u][v]); if (d <= 0) return; cap[u][v] -= d; cap[v][u] += d; ex[u] -= d; ex[v] += d; if (v !== s && v !== t && !inQ[v]) { q.push(v); inQ[v] = 1; } };\n  for (let v = 0; v < n; v++) if (cap[s][v] > 0) { ex[s] += cap[s][v]; push(s, v); }\n  while (hd < q.length) { const u = q[hd++]; inQ[u] = 0; while (ex[u] > 0) { let ok = false; for (let v = 0; v < n; v++) if (cap[u][v] > 0 && h[u] === h[v] + 1) { push(u, v); ok = true; if (ex[u] === 0) break; } if (!ok) { let mh = Infinity; for (let v = 0; v < n; v++) if (cap[u][v] > 0 && h[v] < mh) mh = h[v]; h[u] = mh + 1; } } }\n  return ex[t];\n}`,
    testCases: [{ label: '4-node network max flow 5', args: [4, [[0, 1, 3], [0, 2, 2], [1, 2, 1], [1, 3, 2], [2, 3, 3]], 0, 3], expected: 5 }],
    platformDrills: [{ platform: 'CSES', number: '1694', title: 'Download Speed (Max Flow)', difficulty: 'Hard', focus: 'Preflow push & height labels' }],
  },
  'gomory-hu-tree': {
    algorithmId: 'gomory-hu-tree',
    functionName: 'gomoryHuEdges',
    title: 'Gomory-Hu All-Pairs Cut Tree',
    prompt: 'Return the V-1 edges [i, parent, weight] of Gusfield’s Gomory-Hu tree for an undirected weighted graph.',
    structuredSteps: [
      { step: '1. Star Init', detail: 'Set par[i] = 0 for all i.' },
      { step: '2. V-1 Min-Cut Runs', detail: 'Run s-t max-flow between i and par[i].' },
      { step: '3. Reparent s-Side', detail: 'Shift later nodes on s-side sharing par[i].' },
    ],
    starterCode: `function gomoryHuEdges(n, edges) {\n  // TODO: Gusfield Gomory-Hu tree\n  return [];\n}`,
    solutionCode: `function gomoryHuEdges(n, edges) {\n  const mc = (s, t) => { const c = Array.from({ length: n }, () => new Array(n).fill(0)); for (const [u, v, w] of edges) { c[u][v] += w; c[v][u] += w; } let f = 0, p; while (true) { p = new Int32Array(n).fill(-1); p[s] = s; const q = [s]; let h = 0; while (h < q.length && p[t] === -1) { const u = q[h++]; for (let v = 0; v < n; v++) if (p[v] === -1 && c[u][v] > 0) { p[v] = u; q.push(v); } } if (p[t] === -1) break; let ps = Infinity; for (let x = t; x !== s; x = p[x]) ps = Math.min(ps, c[p[x]][x]); for (let x = t; x !== s; x = p[x]) { c[p[x]][x] -= ps; c[x][p[x]] += ps; } f += ps; } const side = new Set(); for (let i = 0; i < n; i++) if (p[i] !== -1) side.add(i); return { f, side }; };\n  const par = new Int32Array(n), wt = new Int32Array(n);\n  for (let i = 1; i < n; i++) { const { f, side } = mc(i, par[i]); wt[i] = f; for (let j = i + 1; j < n; j++) if (side.has(j) && par[j] === par[i]) par[j] = i; }\n  return Array.from({ length: n - 1 }, (_, k) => [k + 1, par[k + 1], wt[k + 1]]);\n}`,
    testCases: [{ label: '4-node weighted graph', args: [4, [[0, 1, 3], [0, 2, 2], [1, 2, 1], [1, 3, 2], [2, 3, 2]]], expected: [[1, 0, 5], [2, 1, 5], [3, 1, 4]] }],
    platformDrills: [{ platform: 'CSES', number: 'GH', title: 'All-Pairs Min-Cut Tree', difficulty: 'Hard', focus: 'V-1 max-flow compression' }],
  },
  'edmonds-chu-liu-dmst': {
    algorithmId: 'edmonds-chu-liu-dmst',
    functionName: 'chuLiuDmst',
    title: 'Edmonds’ / Chu-Liu Directed MST',
    prompt: 'Return the minimum total weight of a directed spanning arborescence rooted at root (-1 if impossible).',
    structuredSteps: [
      { step: '1. Min Incoming Edge', detail: 'Pick cheapest incoming edge for every v != root.' },
      { step: '2. Detect Cycles', detail: 'Find cycles in pre[] parent pointers.' },
      { step: '3. Contract & Reweight', detail: 'Rewrite w’ = w - inCost[v] until acyclic.' },
    ],
    starterCode: `function chuLiuDmst(n, root, edges) {\n  // TODO: Directed MST via cycle contraction\n  return -1;\n}`,
    solutionCode: `function chuLiuDmst(n, root, edges) {\n  let total = 0, cur = edges.slice(), V = n, r = root;\n  while (true) { const inc = new Array(V).fill(Infinity), pre = new Int32Array(V).fill(-1); for (const [u, v, w] of cur) if (u !== v && w < inc[v]) { inc[v] = w; pre[v] = u; } inc[r] = 0; for (let i = 0; i < V; i++) if (i !== r && inc[i] === Infinity) return -1; for (let i = 0; i < V; i++) if (i !== r) total += inc[i]; const cmp = new Int32Array(V).fill(-1), vis = new Int32Array(V).fill(-1); let cid = 0; for (let i = 0; i < V; i++) { let v = i; while (vis[v] !== i && cmp[v] === -1 && v !== r) { vis[v] = i; v = pre[v]; } if (v !== r && cmp[v] === -1) { for (let u = pre[v]; u !== v; u = pre[u]) cmp[u] = cid; cmp[v] = cid++; } } if (!cid) break; for (let i = 0; i < V; i++) if (cmp[i] === -1) cmp[i] = cid++; const nxt = []; for (const [u, v, w] of cur) if (cmp[u] !== cmp[v]) nxt.push([cmp[u], cmp[v], w - inc[v]]); r = cmp[r]; V = cid; cur = nxt; }\n  return total;\n}`,
    testCases: [
      { label: 'Directed cycle 1<->2 contracted cleanly', args: [4, 0, [[0, 1, 5], [1, 2, 2], [2, 1, 2], [2, 3, 1]]], expected: 8 },
      { label: 'Unreachable node returns -1', args: [3, 0, [[0, 1, 4]]], expected: -1 },
    ],
    platformDrills: [{ platform: 'CSES', number: 'DMST', title: 'Minimum Spanning Arborescence', difficulty: 'Hard', focus: 'Cycle contraction & edge reweighting' }],
  },
  'lengauer-tarjan-dominators': {
    algorithmId: 'lengauer-tarjan-dominators',
    functionName: 'lengauerTarjanIdom',
    title: 'Lengauer-Tarjan Immediate Dominators',
    prompt: 'Compute exact immediate dominator idom[] from entry using semidominators and path-min DSU.',
    structuredSteps: [
      { step: '1. DFS Numbering', detail: 'Record dfn[], rev[], and par[].' },
      { step: '2. Semidominators', detail: 'Reverse DFS scan updating sdom[] via DSU find().' },
      { step: '3. Forward Finalize', detail: 'Resolve deferred idom[u] = idom[idom[u]].' },
    ],
    starterCode: `function lengauerTarjanIdom(n, edges, entry) {\n  // TODO: Lengauer-Tarjan dominators\n  return [];\n}`,
    solutionCode: `function lengauerTarjanIdom(n, edges, entry) {\n  const g = Array.from({ length: n }, () => []), rg = Array.from({ length: n }, () => []); for (const [u, v] of edges) { g[u].push(v); rg[v].push(u); }\n  const dfn = new Int32Array(n), rev = new Int32Array(n + 1), par = new Int32Array(n); let cnt = 0;\n  const dfs = (u) => { dfn[u] = ++cnt; rev[cnt] = u; for (const v of g[u]) if (!dfn[v]) { par[v] = u; dfs(v); } }; dfs(entry);\n  const sd = Int32Array.from({ length: n }, (_, i) => i), id = new Int32Array(n).fill(-1), dsu = Int32Array.from({ length: n }, (_, i) => i), mn = Int32Array.from({ length: n }, (_, i) => i), bk = Array.from({ length: n }, () => []);\n  const find = (u) => { if (dsu[u] === u) return u; const r = find(dsu[u]); if (dfn[sd[mn[dsu[u]]]] < dfn[sd[mn[u]]]) mn[u] = mn[dsu[u]]; return (dsu[u] = r); };\n  for (let i = cnt; i >= 2; i--) { const u = rev[i]; for (const p of rg[u]) if (dfn[p]) { find(p); if (dfn[sd[mn[p]]] < dfn[sd[u]]) sd[u] = sd[mn[p]]; } bk[sd[u]].push(u); dsu[u] = par[u]; for (const v of bk[par[u]]) { find(v); id[v] = sd[mn[v]] === sd[v] ? par[u] : mn[v]; } bk[par[u]].length = 0; }\n  for (let i = 2; i <= cnt; i++) { const u = rev[i]; if (id[u] !== sd[u]) id[u] = id[id[u]]; }\n  return Array.from(id);\n}`,
    testCases: [
      { label: 'Diamond CFG', args: [4, [[0, 1], [0, 2], [1, 3], [2, 3]], 0], expected: [-1, 0, 0, 0] },
      { label: 'Chain with bypass', args: [4, [[0, 1], [1, 2], [2, 3], [1, 3]], 0], expected: [-1, 0, 1, 1] },
    ],
    platformDrills: [{ platform: 'CSES', number: '1703', title: 'Critical Cities (Fast Dominators)', difficulty: 'Hard', focus: 'Semidominators & link-eval DSU' }],
  },
  'brandes-betweenness-centrality': {
    algorithmId: 'brandes-betweenness-centrality',
    functionName: 'brandesBetweenness',
    title: 'Brandes’ Exact Betweenness Centrality',
    prompt: 'Return exact undirected betweenness centrality for every vertex rounded to 3 decimals.',
    structuredSteps: [
      { step: '1. Forward BFS', detail: 'Count shortest paths sigma[] and collect pred[] lists.' },
      { step: '2. Reverse Stack Sweep', detail: 'Accumulate delta[v] += (sigma[v]/sigma[w])*(1+delta[w]).' },
      { step: '3. Halve Undirected', detail: 'Divide final CB scores by 2.' },
    ],
    starterCode: `function brandesBetweenness(n, edges) {\n  // TODO: Brandes betweenness centrality\n  return [];\n}`,
    solutionCode: `function brandesBetweenness(n, edges) {\n  const adj = Array.from({ length: n }, () => []); for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const cb = new Array(n).fill(0);\n  for (let s = 0; s < n; s++) { const st = [], pr = Array.from({ length: n }, () => []), sg = new Array(n).fill(0), d = new Int32Array(n).fill(-1); sg[s] = 1; d[s] = 0; const q = [s]; let h = 0; while (h < q.length) { const v = q[h++]; st.push(v); for (const w of adj[v]) { if (d[w] < 0) { d[w] = d[v] + 1; q.push(w); } if (d[w] === d[v] + 1) { sg[w] += sg[v]; pr[w].push(v); } } } const dl = new Array(n).fill(0); while (st.length) { const w = st.pop(); for (const v of pr[w]) dl[v] += (sg[v] / sg[w]) * (1 + dl[w]); if (w !== s) cb[w] += dl[w]; } }\n  return cb.map((x) => Math.round((x / 2) * 1000) / 1000);\n}`,
    testCases: [{ label: 'Star graph center = 3', args: [4, [[0, 1], [0, 2], [0, 3]]], expected: [3, 0, 0, 0] }],
    platformDrills: [{ platform: 'CSES', number: 'Brandes', title: 'Network Betweenness Centrality', difficulty: 'Hard', focus: 'O(V·E) dependency back-propagation' }],
  },
  'ahu-tree-isomorphism': {
    algorithmId: 'ahu-tree-isomorphism',
    functionName: 'areTreesIsomorphic',
    title: 'AHU Unrooted Tree Isomorphism',
    prompt: 'Return true iff two n-vertex unrooted trees have identical structural shape regardless of vertex numbering.',
    structuredSteps: [
      { step: '1. Find Centers', detail: 'Peel degree-1 leaves until 1 or 2 centers remain.' },
      { step: '2. Canonical Encoding', detail: 'Sort child parenthesis strings bottom-up.' },
      { step: '3. Compare Roots', detail: 'Check if any center code matches.' },
    ],
    starterCode: `function areTreesIsomorphic(n, edges1, edges2) {\n  // TODO: AHU canonical tree isomorphism\n  return false;\n}`,
    solutionCode: `function areTreesIsomorphic(n, edges1, edges2) {\n  if (n === 0) return true; if (edges1.length !== n - 1 || edges2.length !== n - 1) return false;\n  const bld = (es) => { const a = Array.from({ length: n }, () => []); for (const [u, v] of es) { a[u].push(v); a[v].push(u); } return a; };\n  const ctr = (a) => { if (n <= 2) return Array.from({ length: n }, (_, i) => i); const d = a.map((l) => l.length); let lv = []; for (let i = 0; i < n; i++) if (d[i] === 1) lv.push(i); let r = n; while (r > 2) { const nx = []; for (const u of lv) { r--; for (const v of a[u]) if (--d[v] === 1) nx.push(v); } lv = nx; } return lv; };\n  const enc = (a, rt) => { const dfs = (u, p) => '(' + a[u].filter((v) => v !== p).map((v) => dfs(v, u)).sort().join('') + ')'; return dfs(rt, -1); };\n  const a1 = bld(edges1), a2 = bld(edges2), c1 = ctr(a1), c2 = ctr(a2); if (c1.length !== c2.length) return false;\n  const t = enc(a1, c1[0]); return c2.some((r) => enc(a2, r) === t);\n}`,
    testCases: [
      { label: 'Relabeled isomorphic trees', args: [4, [[0, 1], [0, 2], [1, 3]], [[2, 3], [2, 0], [3, 1]]], expected: true },
      { label: 'Path vs star non-isomorphic', args: [4, [[0, 1], [1, 2], [2, 3]], [[0, 1], [0, 2], [0, 3]]], expected: false },
    ],
    platformDrills: [{ platform: 'CSES', number: '1700', title: 'Tree Isomorphism I & II', difficulty: 'Hard', focus: 'Canonical center-rooted tuple encoding' }],
  },
  'louvain-spectral-clustering': {
    algorithmId: 'louvain-spectral-clustering',
    functionName: 'labelPropagationCommunities',
    title: 'Label Propagation Community Detection',
    prompt: 'Assign communities via synchronous sweeps: keep current label if tied at max neighbor count, otherwise adopt the smallest label with max count.',
    structuredSteps: [
      { step: '1. Unique Labels', detail: 'Start with labels[u] = u.' },
      { step: '2. Synchronous Majority Vote', detail: 'Read neighbor counts from the previous round; keep labels[u] on tie at max count, else pick smallest max-count label.' },
      { step: '3. Converge', detail: 'Stop when a full pass makes zero updates.' },
    ],
    starterCode: `function labelPropagationCommunities(n, edges, maxIters = 20) {\n  // TODO: Label propagation clustering\n  return [];\n}`,
    solutionCode: `function labelPropagationCommunities(n, edges, maxIters = 20) {\n  const adj = Array.from({ length: n }, () => []); for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  let lb = Array.from({ length: n }, (_, i) => i);\n  for (let it = 0; it < maxIters; it++) { const nx = lb.slice(); let ch = false; for (let u = 0; u < n; u++) { if (!adj[u].length) continue; const cnt = new Map(); let mx = 0; for (const v of adj[u]) { const c = (cnt.get(lb[v]) ?? 0) + 1; cnt.set(lb[v], c); if (c > mx) mx = c; } let b = lb[u]; if ((cnt.get(lb[u]) ?? 0) < mx) { b = Infinity; for (const [k, c] of cnt) if (c === mx && k < b) b = k; } if (b !== lb[u]) { nx[u] = b; ch = true; } } lb = nx; if (!ch) break; }\n  return lb;\n}`,
    testCases: [{ label: 'Two triangles separated by bridge', args: [6, [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [3, 5]], 20], expected: [0, 0, 0, 3, 3, 3] }],
    platformDrills: [{ platform: 'CSES', number: 'LP', title: 'Community Detection & Modularity', difficulty: 'Medium', focus: 'Iterative local clustering' }],
  },
  'link-cut-tree': {
    algorithmId: 'link-cut-tree',
    functionName: 'linkCutTreeOps',
    title: 'Link-Cut Tree Dynamic Forest Ops',
    prompt: 'Execute ops (["link", u, v], ["cut", u, v], ["conn", u, v], ["sum", u, v]) on a Link-Cut Tree and return all conn/sum outputs.',
    structuredSteps: [
      { step: '1. Splay + Access', detail: 'Expose root-to-x path as one auxiliary splay tree.' },
      { step: '2. MakeRoot + Flip', detail: 'Toggle lazy reversal flag to reroot dynamically.' },
      { step: '3. Link / Cut / PathSum', detail: 'Perform all dynamic updates & queries in O(log N) amortized.' },
    ],
    starterCode: `function linkCutTreeOps(values, ops) {\n  // TODO: Sleator-Tarjan Link-Cut Tree\n  return [];\n}`,
    solutionCode: `function linkCutTreeOps(values, ops) {\n  const n = values.length, c0 = new Int32Array(n).fill(-1), c1 = new Int32Array(n).fill(-1), pr = new Int32Array(n).fill(-1), v = values.slice(), sm = values.slice(), rv = new Uint8Array(n);\n  const ir = (x) => { const p = pr[x]; return p === -1 || (c0[p] !== x && c1[p] !== x); };\n  const pl = (x) => { sm[x] = v[x] + (c0[x] !== -1 ? sm[c0[x]] : 0) + (c1[x] !== -1 ? sm[c1[x]] : 0); };\n  const ps = (x) => { if (rv[x]) { rv[x] = 0; const t = c0[x]; c0[x] = c1[x]; c1[x] = t; if (c0[x] !== -1) rv[c0[x]] ^= 1; if (c1[x] !== -1) rv[c1[x]] ^= 1; } };\n  const rt = (x) => { const p = pr[x], g = pr[p], R = c1[p] === x, w = R ? c0[x] : c1[x]; if (!ir(p)) { if (c1[g] === p) c1[g] = x; else c0[g] = x; } if (R) { c0[x] = p; c1[p] = w; } else { c1[x] = p; c0[p] = w; } if (w !== -1) pr[w] = p; pr[p] = x; pr[x] = g; pl(p); pl(x); };\n  const sp = (x) => { const s = [x]; let c = x; while (!ir(c)) { c = pr[c]; s.push(c); } while (s.length) ps(s.pop()); while (!ir(x)) { const p = pr[x]; if (!ir(p)) { const g = pr[p]; rt((c0[p] === x) === (c0[g] === p) ? p : x); } rt(x); } };\n  const ac = (x) => { let l = -1; for (let y = x; y !== -1; y = pr[y]) { sp(y); c1[y] = l; pl(y); l = y; } sp(x); };\n  const mr = (x) => { ac(x); rv[x] ^= 1; ps(x); };\n  const fr = (x) => { ac(x); while (true) { ps(x); if (c0[x] === -1) break; x = c0[x]; } sp(x); return x; };\n  const out = [];\n  for (const [op, a, b] of ops) { if (op === 'link') { mr(a); if (fr(b) !== a) pr[a] = b; } else if (op === 'cut') { mr(a); if (fr(b) === a && pr[b] === a && c0[b] === -1) { pr[b] = c1[a] = -1; pl(a); } } else if (op === 'sum') { mr(a); ac(b); out.push(sm[b]); } else out.push(fr(a) === fr(b)); }\n  return out;\n}`,
    testCases: [{ label: 'Link, sum, cut, conn, re-link, sum', args: [[10, 20, 30, 40], [['link', 0, 1], ['link', 1, 2], ['link', 2, 3], ['sum', 0, 3], ['cut', 1, 2], ['conn', 0, 3], ['link', 0, 3], ['sum', 1, 2]]], expected: [100, false, 100] }],
    platformDrills: [{ platform: 'CSES', number: 'LCT', title: 'Dynamic Tree Path Aggregates', difficulty: 'Hard', focus: 'Sleator-Tarjan preferred-path splay trees' }],
  },
};

export const GRAPH_FRONTIER_TUTOR_GUIDES: Record<string, AlgorithmTutorGuide> = {
  'push-relabel-max-flow': {
    algorithmId: 'push-relabel-max-flow',
    simpleAnalogy: 'Tilting a water-pipe network uphill at the source so water pours downhill locally from bucket to bucket; any bucket that gets stuck simply lifts itself one notch higher.',
    interviewScript30s: '"Push-Relabel maintains a preflow with local height labels instead of searching global augmenting paths. Nodes push excess downhill when height[u]==height[v]+1 and relabel when stuck; draining all intermediate excess guarantees exact max flow."',
    chooseWhen: 'Dense capacity graphs or parallel flow solvers.',
    avoidWhen: 'Sparse interview problems where Dinic’s or Edmonds-Karp is simpler.',
    followUpTwists: [{ question: 'How does highest-label selection speed up Push-Relabel?', invariantShift: 'Always discharge the active vertex with maximum height first.', complexityImpact: 'Tightens bound from O(V³) to O(V²√E).' }],
  },
  'gomory-hu-tree': {
    algorithmId: 'gomory-hu-tree',
    simpleAnalogy: 'Summarizing every city pair’s road bottleneck on a single highway tree so any pair’s min-cut is just the narrowest bridge along the path between them.',
    interviewScript30s: '"Gusfield’s Gomory-Hu algorithm computes exact all-pairs undirected min-cuts using only V-1 max-flow calls with zero graph contractions—storing the result as a weighted tree whose path-min equals G’s s-t min-cut."',
    chooseWhen: 'All-pairs undirected min-cut queries or network vulnerability matrices.',
    avoidWhen: 'Graph is directed (cut trees do not exist for directed networks).',
    followUpTwists: [{ question: 'How do you answer queries in O(log V) after building the tree?', invariantShift: 'Attach Binary Lifting path-min queries on the V-1 tree edges.', complexityImpact: 'O(V log V) build, O(log V) per pair query.' }],
  },
  'edmonds-chu-liu-dmst': {
    algorithmId: 'edmonds-chu-liu-dmst',
    simpleAnalogy: 'Every town picks its cheapest one-way incoming road; if towns form a loop cut off from the capital, shrink the loop into one district and discount roads entering it by the loop road they replace.',
    interviewScript30s: '"Kruskal/Prim fail on directed edges. Chu-Liu greedily picks the cheapest incoming edge per non-root vertex, contracts any cycle into a super-node, and reweights crossing edges to w - in[v] until acyclic."',
    chooseWhen: 'Minimum-cost directed broadcast trees or dependency parsing.',
    avoidWhen: 'Edges are undirected (use Kruskal/Prim/Borůvka).',
    followUpTwists: [{ question: 'Why is crossing edge weight lowered by in[v]?', invariantShift: 'Adding an outside edge into v replaces v’s previously counted cycle edge in[v], so net cost delta is w - in[v].', complexityImpact: 'Preserves exact global minimum arborescence.' }],
  },
  'lengauer-tarjan-dominators': {
    algorithmId: 'lengauer-tarjan-dominators',
    simpleAnalogy: 'Instead of checking every road closure one by one, compute each town’s earliest shortcut detour (semidominator) in reverse DFS order using a fast path-min ledger.',
    interviewScript30s: '"Lengauer-Tarjan computes exact immediate dominators in near-linear time using DFS discovery numbers, semidominators, and a weighted link-eval DSU—replacing O(V·E) iterative set intersections."',
    chooseWhen: 'Compilers (SSA construction) or massive service dependency graphs.',
    avoidWhen: 'Small graphs where iterative intersection is far easier to verify.',
    followUpTwists: [{ question: 'When does idom[u] equal sdom[u]?', invariantShift: 'When no vertex on the tree path from sdom[u] to u has a strictly smaller semidominator.', complexityImpact: 'Resolved directly in one forward sweep.' }],
  },
  'brandes-betweenness-centrality': {
    algorithmId: 'brandes-betweenness-centrality',
    simpleAnalogy: 'Scoring how often a transit transfer station sits on everyone’s shortest commute—tallying downstream passengers backward from the farthest stops.',
    interviewScript30s: '"Brandes avoids listing all O(V²) node pairs explicitly by running BFS from each source s to count shortest paths sigma[], then accumulating dependencies delta[] backward in reverse BFS order in O(V·E)."',
    chooseWhen: 'Finding critical network brokers, chokepoints, or social bridge nodes.',
    avoidWhen: 'Graphs have millions of nodes (use sampled k-source approximation).',
    followUpTwists: [{ question: 'How does Brandes handle weighted graphs?', invariantShift: 'Swap BFS for Dijkstra while keeping the exact same reverse-order delta[] accumulation.', complexityImpact: 'O(V·E + V² log V).' }],
  },
  'ahu-tree-isomorphism': {
    algorithmId: 'ahu-tree-isomorphism',
    simpleAnalogy: 'Giving every identical LEGO subtree the same sorted blueprint label starting from the leaves up, rooted at the tree’s middle node(s).',
    interviewScript30s: '"AHU peels degree-1 leaves to find the 1 or 2 invariant tree centers, encodes subtrees bottom-up by sorting children’s canonical strings, and compares root strings in O(N log N)."',
    chooseWhen: 'Checking structural equality of unrooted trees, ASTs, or molecular graphs.',
    avoidWhen: 'Graphs contain cycles (general Graph Isomorphism is harder).',
    followUpTwists: [{ question: 'How do you drop AHU encoding from O(N² worst string) to O(N log N)?', invariantShift: 'Map each sorted integer tuple of child IDs to a compact integer ID via a HashMap instead of concatenating raw strings.', complexityImpact: 'Linear total ID space and O(N log N) time.' }],
  },
  'louvain-spectral-clustering': {
    algorithmId: 'louvain-spectral-clustering',
    simpleAnalogy: 'People at a crowded party keep adopting the badge color worn by most of their immediate friends until each tight group wears one shared badge.',
    interviewScript30s: '"Label Propagation clusters dense communities in nearly linear time by adopting each node’s neighbor mode. Louvain improves quality by greedily maximizing modularity across hierarchical contractions, while Spectral Clustering cuts via Graph Laplacian eigenvectors."',
    chooseWhen: 'Fast unsupervised clustering on social, citation, or fraud graphs.',
    avoidWhen: 'Guaranteed balanced k-way partitions are required (use METIS/spectral k-cut).',
    followUpTwists: [{ question: 'What is the Graph Laplacian matrix L?', invariantShift: 'L = D - A (degree matrix minus adjacency matrix); its second-smallest eigenvector (Fiedler vector) approximates the sparsest cut.', complexityImpact: 'Core tool of Spectral Clustering.' }],
  },
  'link-cut-tree': {
    algorithmId: 'link-cut-tree',
    simpleAnalogy: 'Breaking a changing network of highways into express lanes stored in adjustable balanced lists so you can flip, split, reconnect, or sum any route in O(log N).',
    interviewScript30s: '"A Link-Cut Tree represents preferred paths in a dynamic forest as auxiliary splay trees keyed by depth. access(x) exposes root-to-x in one tree, turning link, cut, makeRoot, and pathSum into O(log N) amortized operations."',
    chooseWhen: 'Dynamic forests requiring BOTH edge cuts and path aggregates (sum/max/min).',
    avoidWhen: 'Forest is static (use HLD) or only connectivity/subtree sums are needed (use Euler Tour Tree).',
    followUpTwists: [{ question: 'How does Link-Cut Tree differ from Euler Tour Tree?', invariantShift: 'LCT excels at path queries (sum/max/LCA); ETT excels at subtree queries and batch-parallel connectivity.', complexityImpact: 'Both O(log N) amortized.' }],
  },
};

export const GRAPH_FRONTIER_METADATA: Record<string, AlgorithmUpgradeAndArchitectSpec> = {
  'push-relabel-max-flow': {
    algorithmId: 'push-relabel-max-flow',
    brute: { label: 'Ford-Fulkerson DFS', approach: 'Global augmenting paths.', time: 'O(E·F)', space: 'O(V + E)', bottleneckOrWin: 'Depends on capacity F.' },
    better: { label: 'Edmonds-Karp / Dinic', approach: 'BFS shortest / layered augmenting paths.', time: 'O(V²·E)', space: 'O(V + E)', bottleneckOrWin: 'Global scans per phase.' },
    optimal: { label: 'Push-Relabel', approach: 'Local excess pushes & height relabels.', time: 'O(V²·√E)', space: 'O(V²)', bottleneckOrWin: 'Strong asymptotic bound on dense graphs.' },
    codeLevelDfd: 'init h[s]=V & saturate s -> pop overflowing u -> push downhill or relabel h[u]=minH+1.',
    realWorldUseCases: ['Dense logistics / bipartite allocation', 'Image segmentation max-flow cuts'],
    challengesFaced: ['Forgetting to push reverse flow back to s safely (never enqueue s or t).'],
  },
  'gomory-hu-tree': {
    algorithmId: 'gomory-hu-tree',
    brute: { label: 'All-Pairs Max-Flow', approach: 'Run max-flow on all V(V-1)/2 pairs.', time: 'O(V²·MaxFlow)', space: 'O(V²)', bottleneckOrWin: 'Redundant flow work.' },
    better: { label: 'Contracting Gomory-Hu', approach: 'Build cut tree via explicit contractions.', time: 'O(V·MaxFlow)', space: 'O(V²)', bottleneckOrWin: 'Bookkeeping-heavy contraction.' },
    optimal: { label: 'Gusfield Gomory-Hu', approach: 'V-1 max-flows with zero contractions.', time: 'O(V·MaxFlow)', space: 'O(V²)', bottleneckOrWin: 'Compact 25-line exact cut tree.' },
    codeLevelDfd: 'par[i]=0 -> loop i=1..V-1 -> minCut(i, par[i]) -> record wt[i] -> reparent s-side nodes.',
    realWorldUseCases: ['All-pairs telecom cut capacity', 'Multi-terminal network reliability'],
    challengesFaced: ['Only valid on undirected non-negative weighted graphs.'],
  },
  'edmonds-chu-liu-dmst': {
    algorithmId: 'edmonds-chu-liu-dmst',
    brute: { label: 'Check Arborescences', approach: 'Enumerate rooted spanning subgraphs.', time: 'Exponential', space: 'O(V + E)', bottleneckOrWin: 'Impractical.' },
    better: { label: 'Greedy Min-In (no fix)', approach: 'Pick min incoming edge only.', time: 'O(E)', space: 'O(V)', bottleneckOrWin: 'Leaves disconnected cycles.' },
    optimal: { label: 'Chu-Liu / Edmonds', approach: 'Contract cycles + reweight w - in[v].', time: 'O(V·E)', space: 'O(V + E)', bottleneckOrWin: 'Provably optimal directed MST.' },
    codeLevelDfd: 'pick min incoming -> detect cycles -> contract super-nodes -> reweight crossing edges -> repeat.',
    realWorldUseCases: ['NLP dependency parsing', 'Directed multicast routing'],
    challengesFaced: ['Skip self-loops u==v created after contracting cycles.'],
  },
  'lengauer-tarjan-dominators': {
    algorithmId: 'lengauer-tarjan-dominators',
    brute: { label: 'Node-Deletion BFS', approach: 'Re-BFS after deleting each candidate.', time: 'O(V·(V+E))', space: 'O(V + E)', bottleneckOrWin: 'Too slow on large CFGs.' },
    better: { label: 'Iterative Intersection', approach: 'Fixed-point predecessor set intersect.', time: 'O(V·E)', space: 'O(V²)', bottleneckOrWin: 'Quadratic memory on big graphs.' },
    optimal: { label: 'Lengauer-Tarjan', approach: 'Semidominators + weighted link-eval DSU.', time: 'O((V+E) log V)', space: 'O(V + E)', bottleneckOrWin: 'Industry-standard compiler algorithm.' },
    codeLevelDfd: 'DFS numbering -> reverse sdom pass + bucket -> forward idom resolve.',
    realWorldUseCases: ['LLVM/GCC SSA construction', 'Million-node call-graph SPOF detection'],
    challengesFaced: ['Skipping unreachable predecessors (dfn[p]==0) is mandatory.'],
  },
  'brandes-betweenness-centrality': {
    algorithmId: 'brandes-betweenness-centrality',
    brute: { label: 'All-Pairs Shortest Paths', approach: 'Enumerate every shortest path for all pairs.', time: 'O(V³)', space: 'O(V²)', bottleneckOrWin: 'Memory/time blowup.' },
    better: { label: 'Sampled BFS Estimate', approach: 'Estimate using k random sources.', time: 'O(k·E)', space: 'O(V + E)', bottleneckOrWin: 'Approximate only.' },
    optimal: { label: 'Brandes Exact', approach: 'One BFS + reverse dependency stack per source.', time: 'O(V·E)', space: 'O(V + E)', bottleneckOrWin: 'Exact centrality with linear memory.' },
    codeLevelDfd: 'for s in V -> BFS counts sigma[] & pred[] -> reverse stack accumulates delta[] -> halve undirected.',
    realWorldUseCases: ['Social influence & bridge detection', 'Internet backbone bottleneck scoring'],
    challengesFaced: ['Remember to skip w==s when adding delta[w] into cb[w].'],
  },
  'ahu-tree-isomorphism': {
    algorithmId: 'ahu-tree-isomorphism',
    brute: { label: 'Vertex Permutations', approach: 'Test mappings between node labels.', time: 'O(N!)', space: 'O(N)', bottleneckOrWin: 'Impossible past N=12.' },
    better: { label: 'Try All Roots', approach: 'Encode T1 from 1 root vs all N roots of T2.', time: 'O(N²)', space: 'O(N)', bottleneckOrWin: 'Redundant root checks.' },
    optimal: { label: 'AHU Center-Rooted', approach: 'Compare only 1 or 2 invariant tree centers.', time: 'O(N log N)', space: 'O(N)', bottleneckOrWin: 'Exact canonical isomorphism check.' },
    codeLevelDfd: 'peel leaves to find centers -> DFS sort child codes -> match canonical strings.',
    realWorldUseCases: ['AST clone detection', 'Chemical/molecular tree comparison'],
    challengesFaced: ['Forgetting trees with 2 centers can match on either center orientation.'],
  },
  'louvain-spectral-clustering': {
    algorithmId: 'louvain-spectral-clustering',
    brute: { label: 'Max-Modularity Partition', approach: 'Check all 2^V partitions.', time: 'O(2^V)', space: 'O(V)', bottleneckOrWin: 'NP-hard.' },
    better: { label: 'Girvan-Newman', approach: 'Iteratively remove highest-betweenness edge.', time: 'O(V·E²)', space: 'O(V + E)', bottleneckOrWin: 'Slow on large networks.' },
    optimal: { label: 'Label Prop / Louvain', approach: 'Local majority flips / modularity gain merges.', time: 'O(iter·(V+E))', space: 'O(V + E)', bottleneckOrWin: 'Scales smoothly to massive graphs.' },
    codeLevelDfd: 'init unique labels -> assign neighbor mode (tie small ID) -> repeat until zero flips.',
    realWorldUseCases: ['Fraud ring detection', 'Social network community discovery'],
    challengesFaced: ['Deterministic tie-breaking prevents infinite oscillation on symmetric graphs.'],
  },
  'link-cut-tree': {
    algorithmId: 'link-cut-tree',
    brute: { label: 'DFS per Query', approach: 'Re-walk path on every query after edits.', time: 'O(Q·N)', space: 'O(N)', bottleneckOrWin: 'TLE on dynamic trees.' },
    better: { label: 'HLD / Static Lifting', approach: 'Fast path queries without edge cuts.', time: 'O(log² N)', space: 'O(N)', bottleneckOrWin: 'Cannot link or cut edges dynamically.' },
    optimal: { label: 'Link-Cut Tree', approach: 'Preferred-path auxiliary splay trees + lazy flip.', time: 'O(log N) amort.', space: 'O(N)', bottleneckOrWin: 'Full dynamic forest links, cuts, reroot & path sums.' },
    codeLevelDfd: 'splay path -> access(x) -> makeRoot(x) toggles rev -> link/cut/pathSum in O(log N).',
    realWorldUseCases: ['Dynamic network routing forests', 'O(VE log V) Dinic’s max-flow speedup'],
    challengesFaced: ['Always push lazy rev[] flags from root down BEFORE rotating inside splay().'],
  },
};
