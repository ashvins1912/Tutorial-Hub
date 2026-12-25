import type { AlgorithmDefinition } from './algorithmsCatalog';
import type { AlgorithmPracticeSpec } from './algorithmsPracticeExtras';

export const FRONTIER_PART_A_ALGORITHMS: AlgorithmDefinition[] = [
  // 1. Levenshtein Distance (Edit Distance + Rolling Array + Bounded Early-Exit)
  {
    id: 'levenshtein-distance',
    name: 'Levenshtein Distance (Edit Distance & Bounded DP)',
    shortName: 'Levenshtein DP',
    category: 'Advanced String Algorithms',
    visualType: 'dp-table',
    tagline: 'Minimum single-char insertions, deletions, and substitutions — upgraded from O(M·N) RAM to O(min(M,N)) Uint16Array with prefix/suffix trimming and maxDist early exit.',
    timeComplexity: 'O(M · N) worst · O(k · min(M,N)) bounded',
    spaceComplexity: 'O(min(M, N))',
    complexityLeap: 'O(M·N) 2D matrix RAM → O(min(M,N)) rolling Uint16Array + trim + early-exit cutoff',
    coreIdea:
      'dp[i][j] equals the minimum edits to turn prefix a[0..i-1] into b[0..j-1]. If chars match, copy the diagonal dp[i-1][j-1]; else take 1 + min(delete, insert, replace). Because row j only reads row j-1, collapse the 2D table into a single Uint16Array over the shorter string, trim identical prefix/suffix first, and abort the instant an entire row exceeds maxDist.',
    mentalModelSteps: [
      'Fast-path identical or empty strings, and swap so `a` is the shorter string for O(min(M, N)) memory.',
      'Trim matching prefix and suffix in O(min(M, N)) — unchanged ends contribute zero edits.',
      'Check |lenB - lenA| > maxDist right away; if true, immediately return maxDist + 1.',
      'Sweep a single rolling Uint16Array prev[0..lenA], saving diagonal `diag` before overwriting prev[i]; if rowMin > maxDist, exit early.',
    ],
    loopInvariant:
      'At the end of outer iteration j, prev[i] holds the exact Levenshtein distance between trimmed a[0..i-1] and trimmed b[0..j-1].',
    whenToUse: [
      'Spell-checking, fuzzy search ranking, and CLI/IDE "Did you mean?" suggestions',
      'Edit Distance (LC 72), One Edit Distance (LC 161), and Delete Operation for Two Strings (LC 583)',
      'Bioinformatics sequence alignment & OCR error correction',
      'Threshold filtering: reject candidates when editDistance(q, doc, maxDist) > maxDist',
    ],
    whenItFails:
      'If adjacent character swaps (e.g., "teh" → "the") should cost 1 instead of 2, upgrade to Damerau-Levenshtein (keep two previous rows). If you must reconstruct the full alignment script in linear memory, use Hirschberg’s divide-and-conquer DP; for git-style diffs with small edit count D, use Myers Diff.',
    linkedTopics: ['Dynamic Programming'],
    linkedProblemSlugs: ['edit-distance', 'longest-common-subsequence'],
    hasDpLabLink: true,
    templates: {
      python: `def levenshtein_distance(a: str, b: str, max_dist: int | None = None) -> int:
    if a == b:
        return 0
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    if max_dist is not None and n - m > max_dist:
        return max_dist + 1
    start = 0
    while start < m and a[start] == b[start]:
        start += 1
    while m > start and n > start and a[m - 1] == b[n - 1]:
        m -= 1
        n -= 1
    a, b = a[start:m], b[start:n]
    if not a:
        return len(b)
    prev = list(range(len(a) + 1))
    for j, bj in enumerate(b, 1):
        diag, prev[0] = prev[0], j
        row_min = j
        for i, ai in enumerate(a, 1):
            up = prev[i]
            cost = 0 if ai == bj else 1
            val = min(up + 1, prev[i - 1] + 1, diag + cost)
            prev[i], diag = val, up
            if val < row_min:
                row_min = val
        if max_dist is not None and row_min > max_dist:
            return max_dist + 1
    return prev[-1]`,
      js: `function levenshteinDistance(a, b, maxDist) {
  if (a === b) return 0;
  let m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (m > n) { [a, b] = [b, a]; [m, n] = [n, m]; }
  if (maxDist !== undefined && n - m > maxDist) return maxDist + 1;

  let start = 0;
  while (start < m && a.charCodeAt(start) === b.charCodeAt(start)) start++;
  while (m > start && n > start && a.charCodeAt(m - 1) === b.charCodeAt(n - 1)) { m--; n--; }

  const lenA = m - start, lenB = n - start;
  if (lenA === 0) return lenB;
  const prev = new Uint16Array(lenA + 1);
  for (let i = 0; i <= lenA; i++) prev[i] = i;

  for (let j = 1; j <= lenB; j++) {
    const bj = b.charCodeAt(start + j - 1);
    let diag = prev[0];
    prev[0] = j;
    let rowMin = j;
    for (let i = 1; i <= lenA; i++) {
      const up = prev[i];
      const cost = a.charCodeAt(start + i - 1) === bj ? 0 : 1;
      const val = Math.min(up + 1, prev[i - 1] + 1, diag + cost);
      prev[i] = val;
      diag = up;
      if (val < rowMin) rowMin = val;
    }
    if (maxDist !== undefined && rowMin > maxDist) return maxDist + 1;
  }
  return prev[lenA];
}`,
      java: `public int levenshteinDistance(String a, String b, Integer maxDist) {
  if (a.equals(b)) return 0;
  if (a.length() > b.length()) { String t = a; a = b; b = t; }
  int m = a.length(), n = b.length();
  if (maxDist != null && n - m > maxDist) return maxDist + 1;
  int start = 0;
  while (start < m && a.charAt(start) == b.charAt(start)) start++;
  while (m > start && n > start && a.charAt(m - 1) == b.charAt(n - 1)) { m--; n--; }
  int lenA = m - start, lenB = n - start;
  if (lenA == 0) return lenB;
  int[] prev = new int[lenA + 1];
  for (int i = 0; i <= lenA; i++) prev[i] = i;
  for (int j = 1; j <= lenB; j++) {
    char bj = b.charAt(start + j - 1);
    int diag = prev[0], rowMin = j;
    prev[0] = j;
    for (int i = 1; i <= lenA; i++) {
      int up = prev[i], cost = (a.charAt(start + i - 1) == bj) ? 0 : 1;
      int val = Math.min(Math.min(up + 1, prev[i - 1] + 1), diag + cost);
      prev[i] = val; diag = up;
      if (val < rowMin) rowMin = val;
    }
    if (maxDist != null && rowMin > maxDist) return maxDist + 1;
  }
  return prev[lenA];
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Seed base cases & trim shared suffix ("kitten" vs "sitting")',
        explanation: 'Initialize row 0 as [0..6] and col 0 as [0..7]. Notice the final "n" ≠ "g", while "itt" matches inside.',
        invariantCheck: 'dp[i][0] = i deletions; dp[0][j] = j insertions.',
        variables: [{ name: 'a', value: '"kitten"' }, { name: 'b', value: '"sitting"' }, { name: 'RAM', value: 'Uint16Array(7)' }],
        matrix: {
          subtitle: 'Edit Distance DP — Classic "kitten" → "sitting"',
          rowLabels: ['ε', 'k', 'i', 't', 't', 'e', 'n'],
          colLabels: ['ε', 's', 'i', 't', 't', 'i', 'n', 'g'],
          cells: [
            [0, 1, 2, 3, 4, 5, 6, 7],
            [1, '?', '?', '?', '?', '?', '?', '?'],
            [2, '?', '?', '?', '?', '?', '?', '?'],
            [3, '?', '?', '?', '?', '?', '?', '?'],
            [4, '?', '?', '?', '?', '?', '?', '?'],
            [5, '?', '?', '?', '?', '?', '?', '?'],
            [6, '?', '?', '?', '?', '?', '?', '?'],
          ],
          activeCells: [[0, 0]],
        },
      },
      {
        step: 2,
        title: 'Replace k→s (cost 1), then match i, t, t (cost 0 each!)',
        explanation: 'Diagonal transitions keep distance steady at 1 whenever characters match ("i"=="i", "t"=="t", "t"=="t").',
        invariantCheck: 'Matching diagonal never increases edit cost.',
        variables: [{ name: 'edits so far', value: '1 (k→s)' }, { name: 'matches', value: 'i, t, t' }],
        matrix: {
          subtitle: 'Diagonal Cost-0 Highway through "itt"',
          rowLabels: ['ε', 'k', 'i', 't', 't', 'e', 'n'],
          colLabels: ['ε', 's', 'i', 't', 't', 'i', 'n', 'g'],
          cells: [
            [0, 1, 2, 3, 4, 5, 6, 7],
            [1, 1, 2, 3, 4, 5, 6, 7],
            [2, 2, 1, 2, 3, 4, 5, 6],
            [3, 3, 2, 1, 2, 3, 4, 5],
            [4, 4, 3, 2, 1, 2, 3, 4],
            [5, '?', '?', '?', '?', '?', '?', '?'],
            [6, '?', '?', '?', '?', '?', '?', '?'],
          ],
          matchedCells: [[1, 1], [2, 2], [3, 3], [4, 4]],
        },
      },
      {
        step: 3,
        title: 'Replace e→i (+1), match n (+0), insert g (+1) → Distance = 3!',
        explanation: 'Bottom-right cell holds exact minimum 3 edits: k→s, e→i, +g. With rolling Uint16Array only one row lived in RAM.',
        invariantCheck: 'Optimal path = 3 edits; maxDist=2 would early-exit after row 5.',
        variables: [{ name: 'distance', value: '3' }, { name: 'ops', value: 'k→s, e→i, +g' }],
        matrix: {
          subtitle: 'Completed Matrix (rolling row keeps O(min(M,N)) RAM)',
          rowLabels: ['ε', 'k', 'i', 't', 't', 'e', 'n'],
          colLabels: ['ε', 's', 'i', 't', 't', 'i', 'n', 'g'],
          cells: [
            [0, 1, 2, 3, 4, 5, 6, 7],
            [1, 1, 2, 3, 4, 5, 6, 7],
            [2, 2, 1, 2, 3, 4, 5, 6],
            [3, 3, 2, 1, 2, 3, 4, 5],
            [4, 4, 3, 2, 1, 2, 3, 4],
            [5, 5, 4, 3, 2, 2, 3, 4],
            [6, 6, 5, 4, 3, 3, 2, 3],
          ],
          matchedCells: [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [6, 7]],
        },
      },
    ],
  },

  // 2. Myers Diff Algorithm
  {
    id: 'myers-diff-algorithm',
    name: 'Myers Diff Algorithm (Shortest Edit Script)',
    shortName: 'Myers Diff',
    category: 'Advanced String Algorithms',
    visualType: 'dp-table',
    tagline: 'Powering `git diff`: find the shortest insert/delete edit script in O((N + M) · D) when files are mostly alike.',
    timeComplexity: 'O((N + M) · D)',
    spaceComplexity: 'O(D²) trace · O(D) length (O(N + M) with linear-space D&C)',
    complexityLeap: 'O(N·M) full LCS grid → O((N+M)·D) greedy diagonal snake search',
    coreIdea:
      'Instead of filling all N×M cells, explore edit graph states by increasing edit count d = 0, 1, 2, ... along diagonals k = x - y. For each diagonal, pick the furthest x reached from k-1 (delete) or k+1 (insert), then slide greedily down free matching diagonals ("snakes") until reaching (N, M).',
    mentalModelSteps: [
      'Model text A (len N) on X-axis and text B (len M) on Y-axis: right = delete, down = insert, diagonal = free match.',
      'Maintain array V[k] = furthest X reached on diagonal k = x - y after exactly d edits.',
      'For d = 0 .. N+M, sweep diagonals k = -d .. d stepping by 2.',
      'Slide along matches while a[x] === b[y]; the first d hitting (N, M) is the exact minimum edit distance.',
    ],
    loopInvariant: 'After round d, V[k] equals the maximum reachable X coordinate on diagonal k using at most d insert/delete edits.',
    whenToUse: [
      'Line-by-line code diffs (`git diff`, PR reviewers, document versioning)',
      'Two large sequences with very small edit distance D << N',
      'Minimum insertions + deletions distance (LC 583 variant without substitutions)',
    ],
    whenItFails: 'When strings are completely different (D ≈ N + M), worst case hits O((N+M)²); pair with histogram/patience diff heuristics or Levenshtein DP.',
    linkedTopics: ['Dynamic Programming', 'Graphs & Topo Sort'],
    linkedProblemSlugs: ['edit-distance', 'longest-common-subsequence'],
    templates: {
      python: `def myers_edit_distance(a, b):
    n, m = len(a), len(b)
    max_d = n + m
    v = {1: 0}
    for d in range(max_d + 1):
        for k in range(-d, d + 1, 2):
            if k == -d or (k != d and v.get(k - 1, -1) < v.get(k + 1, -1)):
                x = v.get(k + 1, 0)  # down (insert)
            else:
                x = v.get(k - 1, 0) + 1  # right (delete)
            y = x - k
            while x < n and y < m and a[x] == b[y]:
                x += 1; y += 1
            v[k] = x
            if x >= n and y >= m:
                return d
    return max_d`,
      js: `function myersEditDistance(a, b) {
  const n = a.length, m = b.length, max = n + m;
  const off = max;
  const v = new Int32Array(2 * max + 1);
  for (let d = 0; d <= max; d++) {
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && v[k - 1 + off] < v[k + 1 + off])) {
        x = v[k + 1 + off];
      } else {
        x = v[k - 1 + off] + 1;
      }
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) { x++; y++; }
      v[k + off] = x;
      if (x >= n && y >= m) return d;
    }
  }
  return max;
}`,
      java: `public int myersEditDistance(String a, String b) {
  int n = a.length(), m = b.length(), max = n + m, off = max;
  int[] v = new int[2 * max + 1];
  for (int d = 0; d <= max; d++) {
    for (int k = -d; k <= d; k += 2) {
      int x = (k == -d || (k != d && v[k - 1 + off] < v[k + 1 + off]))
        ? v[k + 1 + off] : v[k - 1 + off] + 1;
      int y = x - k;
      while (x < n && y < m && a.charAt(x) == b.charAt(y)) { x++; y++; }
      v[k + off] = x;
      if (x >= n && y >= m) return d;
    }
  }
  return max;
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Round d = 0: Walk diagonal k = 0 greedily across matches',
        explanation: 'Comparing "ABC" → "ABXC": matches "A","B" slide (0,0)→(2,2) for zero edit cost!',
        invariantCheck: 'Every snake step consumes equal chars with d unchanged.',
        variables: [{ name: 'd', value: '0' }, { name: 'V[0]', value: '2 (2,2)' }],
        array: ['A', 'B', 'C'],
        secondaryArray: ['A', 'B', 'X', 'C'],
        matchedIndices: [0, 1],
      },
      {
        step: 2,
        title: 'Round d = 1: Step down (insert X) onto diagonal k = -1',
        explanation: 'From (2,2) insert "X" to (2,3), then snake through "C" straight to (3,4) — done in D = 1 edit!',
        invariantCheck: 'Only 2 diagonals inspected instead of a full 12-cell grid.',
        variables: [{ name: 'd', value: '1 (HIT!)' }, { name: 'script', value: 'keep AB, +X, keep C' }],
        array: ['A', 'B', 'C'],
        secondaryArray: ['A', 'B', 'X', 'C'],
        matchedIndices: [0, 1, 2],
      },
      {
        step: 3,
        title: 'Backtrack Saved V[] Snapshots to Emit Minimal Diff',
        explanation: 'Walking backward from (3,4) through saved diagonal snapshots emits git-style hunks: =A, =B, +X, =C with exact minimum edit distance D = 1.',
        invariantCheck: 'Output script transforms source into target using exactly D inserts/deletes.',
        variables: [{ name: 'total edits', value: '1 (+X)' }, { name: 'complexity', value: 'O((N+M)·D)' }],
        array: ['A', 'B', 'C'],
        secondaryArray: ['A', 'B', 'X', 'C'],
        matchedIndices: [0, 1, 2],
      },
    ],
  },

  // 3. Dinic's Maximum Flow Algorithm
  {
    id: 'dinics-max-flow',
    name: 'Dinic’s Algorithm (Level Graph & Blocking Flow)',
    shortName: 'Dinic Max Flow',
    category: 'Advanced Graph Algorithms',
    visualType: 'weighted-network',
    tagline: 'Upgrades Edmonds-Karp from O(V·E²) to O(V²·E) — and blazing O(E√V) on unit-capacity bipartite matching.',
    timeComplexity: 'O(V² · E) · O(E√V) unit',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'O(V·E²) single-path BFS → O(V²·E) layered blocking-flow DFS with current-arc pointer',
    coreIdea:
      'Repeatedly build a shortest-path BFS level graph where edges only move from level[u] to level[u] + 1. Then launch DFS with a current-arc pointer `ptr[u]` to saturate EVERY shortest path simultaneously ("blocking flow") before rebuilding the level graph. Each phase strictly increases S→T distance, bounding total phases to < V.',
    mentalModelSteps: [
      'Store residual edges in pairs: forward edge at index e and reverse edge at index e ^ 1.',
      'BFS from source S assigns level[v] only over edges with remaining capacity > 0.',
      'Reset current-arc pointer ptr[v] = 0, then push blocking flow via DFS strictly along level[v] === level[u] + 1.',
      'Advance ptr[u] past dead edges so each phase inspects every edge at most once.',
    ],
    loopInvariant: 'After each blocking-flow phase, no S→T path exists using edges of the previous shortest length; dist(S, T) strictly increases.',
    whenToUse: [
      'High-scale Max Flow / Min Cut problems where Edmonds-Karp TLEs (V > 500)',
      'Fast Bipartite Matching, Project Selection Closure, and Circulation with Demands',
      'Minimum Vertex Cover (König’s Theorem) & Edge-Disjoint Paths',
    ],
    whenItFails: 'When edges also carry per-unit cost, switch to Min-Cost Max-Flow (Successive Shortest Paths with potentials).',
    linkedTopics: ['Graphs & Topo Sort', 'Union-Find & Shortest Path'],
    linkedProblemSlugs: ['course-schedule', 'number-of-islands'],
    templates: {
      python: `from collections import deque
class Dinic:
    def __init__(self, n):
        self.g = [[] for _ in range(n)]
    def add_edge(self, u, v, cap):
        self.g[u].append([v, cap, len(self.g[v])])
        self.g[v].append([u, 0, len(self.g[u]) - 1])
    def max_flow(self, s, t):
        flow, n = 0, len(self.g)
        while True:
            lvl = [-1] * n; lvl[s] = 0; q = deque([s])
            while q:
                u = q.popleft()
                for v, cap, _ in self.g[u]:
                    if cap > 0 and lvl[v] == -1:
                        lvl[v] = lvl[u] + 1; q.append(v)
            if lvl[t] == -1: return flow
            ptr = [0] * n
            def dfs(u, pushed):
                if u == t or pushed == 0: return pushed
                while ptr[u] < len(self.g[u]):
                    v, cap, rev = self.g[u][ptr[u]]
                    if cap > 0 and lvl[v] == lvl[u] + 1:
                        tr = dfs(v, min(pushed, cap))
                        if tr > 0:
                            self.g[u][ptr[u]][1] -= tr
                            self.g[v][rev][1] += tr
                            return tr
                    ptr[u] += 1
                return 0
            while (pushed := dfs(s, float('inf'))) > 0:
                flow += pushed`,
      js: `function dinicMaxFlow(n, edges, s, t) {
  const g = Array.from({ length: n }, () => []);
  const addEdge = (u, v, cap) => {
    g[u].push([v, cap, g[v].length]);
    g[v].push([u, 0, g[u].length - 1]);
  };
  for (const [u, v, c] of edges) addEdge(u, v, c);
  let flow = 0;
  while (true) {
    const lvl = new Int32Array(n).fill(-1);
    lvl[s] = 0;
    const q = [s];
    for (let qi = 0; qi < q.length; qi++) {
      const u = q[qi];
      for (const [v, cap] of g[u]) {
        if (cap > 0 && lvl[v] === -1) { lvl[v] = lvl[u] + 1; q.push(v); }
      }
    }
    if (lvl[t] === -1) return flow;
    const ptr = new Int32Array(n);
    const dfs = (u, pushed) => {
      if (u === t || pushed === 0) return pushed;
      for (; ptr[u] < g[u].length; ptr[u]++) {
        const e = g[u][ptr[u]];
        if (e[1] > 0 && lvl[e[0]] === lvl[u] + 1) {
          const tr = dfs(e[0], Math.min(pushed, e[1]));
          if (tr > 0) { e[1] -= tr; g[e[0]][e[2]][1] += tr; return tr; }
        }
      }
      return 0;
    };
    let pushed;
    while ((pushed = dfs(s, Infinity)) > 0) flow += pushed;
  }
}`,
      java: `class Dinic {
    private static class Edge {
        final int to, rev;
        int cap;
        Edge(int to, int rev, int cap) { this.to = to; this.rev = rev; this.cap = cap; }
    }

    private final int n;
    private final List<List<Edge>> g = new ArrayList<>();
    private int[] level, ptr;

    Dinic(int n) {
        this.n = n;
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    }

    void addEdge(int u, int v, int cap) {
        Edge a = new Edge(v, g.get(v).size(), cap);
        Edge b = new Edge(u, g.get(u).size(), 0);
        g.get(u).add(a);
        g.get(v).add(b);
    }

    private boolean bfs(int s, int t) {
        level = new int[n];
        Arrays.fill(level, -1);
        level[s] = 0;
        Deque<Integer> q = new ArrayDeque<>();
        q.offer(s);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (Edge e : g.get(u)) {
                if (e.cap > 0 && level[e.to] == -1) {
                    level[e.to] = level[u] + 1;
                    q.offer(e.to);
                }
            }
        }
        return level[t] != -1;
    }

    private int dfs(int u, int t, int pushed) {
        if (pushed == 0 || u == t) return pushed;
        for (; ptr[u] < g.get(u).size(); ptr[u]++) {
            Edge e = g.get(u).get(ptr[u]);
            if (e.cap > 0 && level[e.to] == level[u] + 1) {
                int tr = dfs(e.to, t, Math.min(pushed, e.cap));
                if (tr > 0) {
                    e.cap -= tr;
                    g.get(e.to).get(e.rev).cap += tr;
                    return tr;
                }
            }
        }
        return 0;
    }

    int maxFlow(int s, int t) {
        int flow = 0;
        while (bfs(s, t)) {
            ptr = new int[n];
            int pushed;
            while ((pushed = dfs(s, t, Integer.MAX_VALUE)) > 0) flow += pushed;
        }
        return flow;
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Phase 1 BFS: Build Level Graph (S=L0, A/B=L1, T=L2)',
        explanation: 'Only forward edges advancing strictly by +1 level remain active for DFS blocking flow.',
        invariantCheck: 'Shortest S→T path length is 2 edges.',
        variables: [{ name: 'phase', value: '1' }, { name: 'dist(S,T)', value: '2' }],
        graphSpec: {
          caption: 'Level graph forces monotonic progress',
          nodes: [
            { id: 'S', x: 80, y: 120, sub: 'L0' },
            { id: 'A', x: 240, y: 55, sub: 'L1' },
            { id: 'B', x: 240, y: 185, sub: 'L1' },
            { id: 'T', x: 400, y: 120, sub: 'L2' },
          ],
          edges: [
            { u: 'S', v: 'A', label: '10', directed: true },
            { u: 'S', v: 'B', label: '10', directed: true },
            { u: 'A', v: 'B', label: '2', directed: true, dashed: true },
            { u: 'A', v: 'T', label: '4', directed: true },
            { u: 'B', v: 'T', label: '8', directed: true },
          ],
        },
        activeNodes: ['S', 'A', 'B', 'T'],
      },
      {
        step: 2,
        title: 'Saturate Blocking Flow (+4 via A, +8 via B) → 12 total!',
        explanation: 'Current-arc DFS saturates both L0→L1→L2 routes in one phase; Phase 2 finds dist(S,T)=3 (S→A→B→T) or stops if saturated!',
        invariantCheck: 'Total pushed = 12; A→B unused because B→T is full.',
        variables: [{ name: 'flow', value: '12' }, { name: 'blocked', value: 'A→T, B→T' }],
        activeNodes: ['T'],
      },
      {
        step: 3,
        title: 'Phase 2 BFS Fails to Reach T → Max Flow = Min Cut = 12!',
        explanation: 'Residual edges from S reach {S, A, B}, while T is unreachable because A→T (4/4) and B→T (8/8) are both saturated. By Max-Flow Min-Cut, 12 is provably optimal.',
        invariantCheck: 'Cut ({S, A, B}, {T}) has exact capacity 4 + 8 = 12.',
        variables: [{ name: 'max flow', value: '12' }, { name: 'min cut', value: '{A→T, B→T}' }],
        visitedNodes: ['S', 'A', 'B'],
        activeNodes: ['T'],
      },
    ],
  },

  // 4. 2-SAT (Implication Graph + Tarjan SCC)
  {
    id: 'two-sat-implication',
    name: '2-SAT Solver (Implication Graph + Tarjan SCC)',
    shortName: '2-SAT',
    category: 'Advanced Graph Algorithms',
    visualType: 'graph-topo',
    tagline: 'Solve boolean constraint systems of 2-literal clauses (A ∨ B) in guaranteed linear O(V + E) time.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    complexityLeap: 'O(2^N) truth-table brute force → O(N + M) SCC topological assignment',
    coreIdea:
      'Every clause (A ∨ B) is logically identical to two directed implications: (¬A → B) and (¬B → A). Encode variable x as node 2x and ¬x as 2x+1, run Tarjan/Kosaraju SCCs: if x and ¬x share an SCC, the formula is UNSAT; otherwise assign x = (comp[2x] < comp[2x+1]) in Tarjan reverse-topological IDs (or > in Kosaraju forward-topological IDs)!',
    mentalModelSteps: [
      'Create 2N vertices: node(x, true) = 2x, node(x, false) = 2x^1.',
      'For each clause (A ∨ B), add directed edges (¬A → B) and (¬B → A).',
      'Compute Strongly Connected Components (Tarjan returns reverse-topological SCC IDs).',
      'If scc[2x] === scc[2x+1], return null (UNSAT); else set x = scc[2x] < scc[2x+1] (Tarjan order).',
    ],
    loopInvariant: 'Setting literals true in sink-first SCC order guarantees no true node ever implies a false node.',
    whenToUse: [
      'Scheduling/coloring with "at least one of two" constraints (Giant Pizza — CSES 1684)',
      'Door-switch / toggle puzzles where each door is controlled by exactly two switches',
      'Pairwise conflict/choice constraints solvable without general NP-hard SAT',
    ],
    whenItFails: 'Adding even a single 3-literal clause (A ∨ B ∨ C) turns the problem into 3-SAT (NP-complete)!',
    linkedTopics: ['Graphs & Topo Sort', 'Backtracking & Tries'],
    linkedProblemSlugs: ['course-schedule', 'is-graph-bipartite'],
    templates: {
      python: `def solve_2sat(n, clauses):
    # clause = (u_lit, v_lit), where lit = 2*var + (0 if pos else 1)
    g = [[] for _ in range(2 * n)]
    for a, b in clauses:
        g[a ^ 1].append(b)
        g[b ^ 1].append(a)
    idx = 0; disc = [-1]*(2*n); low = [0]*(2*n); comp = [-1]*(2*n)
    st = []; on_st = [False]*(2*n); cid = 0
    def dfs(u):
        nonlocal idx, cid
        disc[u] = low[u] = idx; idx += 1
        st.append(u); on_st[u] = True
        for v in g[u]:
            if disc[v] == -1:
                dfs(v); low[u] = min(low[u], low[v])
            elif on_st[v]:
                low[u] = min(low[u], disc[v])
        if low[u] == disc[u]:
            while True:
                w = st.pop(); on_st[w] = False; comp[w] = cid
                if w == u: break
            cid += 1
    for i in range(2 * n):
        if disc[i] == -1: dfs(i)
    ans = []
    for i in range(n):
        if comp[2*i] == comp[2*i+1]: return None
        ans.append(comp[2*i] < comp[2*i+1])
    return ans`,
      js: `function solve2SAT(n, clauses) {
  // literal encoding: var i true = 2*i, false = 2*i + 1
  const g = Array.from({ length: 2 * n }, () => []);
  for (const [a, b] of clauses) {
    g[a ^ 1].push(b);
    g[b ^ 1].push(a);
  }
  const disc = new Int32Array(2 * n).fill(-1);
  const low = new Int32Array(2 * n);
  const comp = new Int32Array(2 * n).fill(-1);
  const onSt = new Uint8Array(2 * n);
  const st = [];
  let timer = 0, cid = 0;
  function dfs(u) {
    disc[u] = low[u] = timer++;
    st.push(u); onSt[u] = 1;
    for (const v of g[u]) {
      if (disc[v] === -1) { dfs(v); low[u] = Math.min(low[u], low[v]); }
      else if (onSt[v]) low[u] = Math.min(low[u], disc[v]);
    }
    if (low[u] === disc[u]) {
      while (true) {
        const w = st.pop(); onSt[w] = 0; comp[w] = cid;
        if (w === u) break;
      }
      cid++;
    }
  }
  for (let i = 0; i < 2 * n; i++) if (disc[i] === -1) dfs(i);
  const assign = [];
  for (let i = 0; i < n; i++) {
    if (comp[2 * i] === comp[2 * i + 1]) return null;
    assign.push(comp[2 * i] < comp[2 * i + 1]);
  }
  return assign;
}`,
      java: `class TwoSAT {
    private final int n;
    private final List<List<Integer>> g = new ArrayList<>();
    private final List<List<Integer>> gr = new ArrayList<>();

    TwoSAT(int vars) {
        this.n = vars;
        for (int i = 0; i < 2 * vars; i++) {
            g.add(new ArrayList<>());
            gr.add(new ArrayList<>());
        }
    }

    private void addImp(int u, int v) {
        g.get(u).add(v);
        gr.get(v).add(u);
    }

    void addOr(int a, boolean valA, int b, boolean valB) {
        int u = 2 * a + (valA ? 0 : 1);
        int v = 2 * b + (valB ? 0 : 1);
        addImp(u ^ 1, v);
        addImp(v ^ 1, u);
    }

    boolean[] solve() {
        int m = 2 * n;
        boolean[] vis = new boolean[m];
        List<Integer> order = new ArrayList<>();
        for (int i = 0; i < m; i++) if (!vis[i]) dfs1(i, vis, order);
        int[] comp = new int[m];
        Arrays.fill(comp, -1);
        int cid = 0;
        for (int i = m - 1; i >= 0; i--) {
            int u = order.get(i);
            if (comp[u] == -1) dfs2(u, cid++, comp);
        }
        boolean[] ans = new boolean[n];
        for (int i = 0; i < n; i++) {
            if (comp[2 * i] == comp[2 * i + 1]) return null;
            ans[i] = comp[2 * i] > comp[2 * i + 1];
        }
        return ans;
    }

    private void dfs1(int u, boolean[] vis, List<Integer> order) {
        vis[u] = true;
        for (int v : g.get(u)) if (!vis[v]) dfs1(v, vis, order);
        order.add(u);
    }

    private void dfs2(int u, int cid, int[] comp) {
        comp[u] = cid;
        for (int v : gr.get(u)) if (comp[v] == -1) dfs2(v, cid, comp);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Convert Clauses (x₀ ∨ x₁) ∧ (¬x₀ ∨ x₁) to Implication Edges',
        explanation: 'Edges: ¬x₀→x₁, ¬x₁→x₀, x₀→x₁, ¬x₁→¬x₀. Both choices force x₁ = TRUE!',
        invariantCheck: 'Every implication edge preserves logical equivalence.',
        variables: [{ name: 'clauses', value: '(x₀∨x₁) ∧ (¬x₀∨x₁)' }, { name: 'nodes', value: '4 literals' }],
        graphSpec: {
          caption: 'Implication Graph (Tarjan SCC IDs decide assignment)',
          nodes: [
            { id: 'x0', x: 100, y: 60 },
            { id: '!x0', x: 100, y: 175 },
            { id: 'x1', x: 340, y: 60 },
            { id: '!x1', x: 340, y: 175 },
          ],
          edges: [
            { u: '!x0', v: 'x1', directed: true },
            { u: '!x1', v: 'x0', directed: true },
            { u: 'x0', v: 'x1', directed: true },
            { u: '!x1', v: '!x0', directed: true },
          ],
        },
        activeNodes: ['x1'],
      },
      {
        step: 2,
        title: 'Check SCCs: No (x, ¬x) collision → SAT! x₁ = true',
        explanation: 'Literal x₁ lies in a sink SCC (lowest Tarjan comp ID), so setting x₁ = true satisfies every clause.',
        invariantCheck: 'comp[x] !== comp[!x] for all x.',
        variables: [{ name: 'status', value: 'SAT' }, { name: 'x1', value: 'true' }],
        matchedIndices: [0, 1],
      },
      {
        step: 3,
        title: 'Verify Assignment Against Every Original Clause',
        explanation: 'With x₀ = false (or true) and x₁ = true: (x₀ ∨ true) = true AND (¬x₀ ∨ true) = true. Tarjan SCC computes all assignments in strictly O(V + E) linear time.',
        invariantCheck: 'Choosing the later topological SCC avoids any x → ¬x contradiction.',
        variables: [{ name: 'x0', value: 'true/false' }, { name: 'x1', value: 'true' }, { name: 'all clauses', value: 'PASS' }],
        matchedIndices: [0, 1],
      },
    ],
  },

  // 5. SOS DP (Sum Over Subsets)
  {
    id: 'sos-dp-submasks',
    name: 'SOS DP (Sum Over Subsets) & Submask Enumeration',
    shortName: 'SOS DP',
    category: 'Advanced Dynamic Programming',
    visualType: 'bit-grid',
    tagline: 'Aggregate a function over ALL 2^N subsets of every bitmask in O(N · 2^N) instead of O(3^N) or O(4^N).',
    timeComplexity: 'O(N · 2^N)',
    spaceComplexity: 'O(2^N)',
    complexityLeap: 'O(4^N) pair loop → O(3^N) submask loop → O(N · 2^N) bit-dimension DP',
    coreIdea:
      'Brute submask enumeration visits 3^N pairs, which explodes past N = 13. SOS DP treats each bit position i = 0..N-1 as a DP dimension: for every mask that has bit i set, simply add dp[mask ^ (1 << i)]! After N sweeps, dp[mask] equals the exact sum of A[sub] over all sub ⊆ mask.',
    mentalModelSteps: [
      'Seed dp[mask] = A[mask] for all 0 ≤ mask < 2^N.',
      'Loop bit dimension i from 0 to N - 1 on the OUTER loop (never reverse order!).',
      'Loop mask from 0 to 2^N - 1: if mask & (1 << i), do dp[mask] += dp[mask ^ (1 << i)].',
      'For Sum Over Supersets (mask ⊆ super), flip the update to dp[mask ^ (1 << i)] += dp[mask].',
    ],
    loopInvariant: 'After outer loop i, dp[mask] aggregates every submask that can differ from mask only in bits 0..i.',
    whenToUse: [
      'Count compatible pairs where (a & b) === 0 (equivalent to b ⊆ ~a!)',
      'Subset/Superset frequency queries up to N = 20–22 bits (2^20 ≈ 10^6)',
      'Fast Zeta / Möbius transforms on boolean lattices (OR/AND convolution)',
    ],
    whenItFails: 'When N > 22, 2^N arrays exceed memory; switch to Meet in the Middle or exact inclusion-exclusion over fewer factors.',
    linkedTopics: ['Dynamic Programming'],
    linkedProblemSlugs: ['subsets'],
    hasDpLabLink: true,
    templates: {
      python: `def sos_sum_over_subsets(a, n):
    dp = list(a)
    for i in range(n):
        bit = 1 << i
        for mask in range(1 << n):
            if mask & bit:
                dp[mask] += dp[mask ^ bit]
    return dp`,
      js: `function sosSumOverSubsets(values, n) {
  const size = 1 << n;
  const dp = values.slice(0, size);
  for (let i = 0; i < n; i++) {
    const bit = 1 << i;
    for (let mask = 0; mask < size; mask++) {
      if (mask & bit) dp[mask] += dp[mask ^ bit];
    }
  }
  return dp;
}`,
      java: `public long[] sosSumOverSubsets(long[] values, int n) {
  int size = 1 << n;
  long[] dp = java.util.Arrays.copyOf(values, size);
  for (int i = 0; i < n; i++) {
    int bit = 1 << i;
    for (int mask = 0; mask < size; mask++) {
      if ((mask & bit) != 0) dp[mask] += dp[mask ^ bit];
    }
  }
  return dp;
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Seed 2-bit masks A = [1, 2, 3, 4] (00, 01, 10, 11)',
        explanation: 'Goal: compute dp[mask] = Σ A[sub] for all sub ⊆ mask.',
        invariantCheck: 'Zero bits processed yet: each mask holds only itself.',
        variables: [{ name: 'i (bit)', value: 'init' }, { name: 'dp', value: '[1, 2, 3, 4]' }],
        array: [1, 2, 3, 4],
      },
      {
        step: 2,
        title: 'Process bit 0: masks 01 and 11 absorb their bit-0-off twin',
        explanation: 'dp[01] += dp[00] → 3; dp[11] += dp[10] → 7.',
        invariantCheck: 'Bit 0 resolved without double counting.',
        variables: [{ name: 'i (bit)', value: '0' }, { name: 'dp', value: '[1, 3, 3, 7]' }],
        array: [1, 3, 3, 7],
        highlightIndices: [1, 3],
      },
      {
        step: 3,
        title: 'Process bit 1: masks 10 and 11 absorb their bit-1-off twin!',
        explanation: 'dp[10] += dp[00] → 4; dp[11] += dp[01] → 10 (= 1+2+3+4)!',
        invariantCheck: 'Every submask counted EXACTLY once via unique bit-flip path.',
        variables: [{ name: 'i (bit)', value: '1 (DONE)' }, { name: 'dp', value: '[1, 3, 4, 10]' }],
        array: [1, 3, 4, 10],
        matchedIndices: [0, 1, 2, 3],
      },
    ],
  },

  // 6. Divide & Conquer DP Optimization
  {
    id: 'divide-conquer-dp',
    name: 'Divide & Conquer DP Optimization',
    shortName: 'D&C DP Opt',
    category: 'Advanced Dynamic Programming',
    visualType: 'dp-table',
    tagline: 'Crush O(K · N²) partition DP down to O(K · N log N) whenever optimal split points are monotonic.',
    timeComplexity: 'O(K · N log N)',
    spaceComplexity: 'O(N)',
    complexityLeap: 'O(K · N²) split search → O(K · N log N) recursive split-range halving',
    coreIdea:
      'For layer transitions dp[k][i] = min_{j ≤ i} (dp[k-1][j-1] + cost(j, i)), if the optimal split opt(k, i) never moves left as i grows (guaranteed by the quadrangle inequality), compute the midpoint mid first, find its best split bestJ in [optL, min(optR, mid)], then recurse left on [optL, bestJ] and right on [bestJ, optR]!',
    mentalModelSteps: [
      'Confirm cost(a, c) + cost(b, d) ≤ cost(a, d) + cost(b, c) (Quadrangle Inequality / monotonic opt).',
      'Compute one DP layer k at a time from previous layer prev[] into cur[].',
      'In solve(l, r, optL, optR): solve mid = (l + r) >> 1 scanning only j ∈ [optL, min(optR, mid)].',
      'Recurse solve(l, mid-1, optL, bestJ) and solve(mid+1, r, bestJ, optR). Depth is O(log N) and each depth totals O(N)!',
    ],
    loopInvariant: 'Every i ∈ [l, r] is mathematically proven to have its optimal split point inside [optL, optR].',
    whenToUse: [
      'Partition an array into K contiguous groups minimizing sum of group costs (K ≤ N ≤ 10^4)',
      'Guards / Ciel and Gondolas (CF 321E), Subarray Squares (CSES 2086)',
      'Whenever brute DP is O(K·N²) and cost is convex / quadrangle',
    ],
    whenItFails: 'Do NOT assume monotonicity without checking small N tests! If cost is a linear function of prefix sums, Convex Hull Trick or Aliens Trick is even faster.',
    linkedTopics: ['Dynamic Programming'],
    linkedProblemSlugs: ['split-array-largest-sum'],
    hasDpLabLink: true,
    templates: {
      python: `def min_k_partition_cost(nums, k):
    n = len(nums)
    pref = [0] * (n + 1)
    for i, x in enumerate(nums): pref[i + 1] = pref[i] + x
    def cost(l, r):  # (sum of subarray)^2 obeys quadrangle inequality
        s = pref[r + 1] - pref[l]
        return s * s
    prev = [cost(0, i) for i in range(n)]
    for g in range(1, k):
        cur = [float('inf')] * n
        def solve(l, r, opt_l, opt_r):
            if l > r: return
            mid = (l + r) // 2
            best_v, best_j = float('inf'), opt_l
            for j in range(opt_l, min(opt_r, mid) + 1):
                cand = (prev[j - 1] if j > 0 else 0) + cost(j, mid)
                if cand < best_v:
                    best_v, best_j = cand, j
            cur[mid] = best_v
            solve(l, mid - 1, opt_l, best_j)
            solve(mid + 1, r, best_j, opt_r)
        solve(g, n - 1, g, n - 1)
        prev = cur
    return prev[n - 1]`,
      js: `function minKPartitionCost(nums, k) {
  const n = nums.length;
  const pref = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + nums[i];
  const cost = (l, r) => {
    const s = pref[r + 1] - pref[l];
    return s * s;
  };
  let prev = new Float64Array(n);
  for (let i = 0; i < n; i++) prev[i] = cost(0, i);

  for (let g = 1; g < k; g++) {
    const cur = new Float64Array(n).fill(Infinity);
    const solve = (l, r, optL, optR) => {
      if (l > r) return;
      const mid = l + ((r - l) >> 1);
      let bestV = Infinity, bestJ = optL;
      const hi = Math.min(optR, mid);
      for (let j = optL; j <= hi; j++) {
        const cand = prev[j - 1] + cost(j, mid);
        if (cand < bestV) { bestV = cand; bestJ = j; }
      }
      cur[mid] = bestV;
      solve(l, mid - 1, optL, bestJ);
      solve(mid + 1, r, bestJ, optR);
    };
    solve(g, n - 1, g, n - 1);
    prev = cur;
  }
  return prev[n - 1];
}`,
      java: `class DivideConquerDP {
    private static final long INF = Long.MAX_VALUE / 4;
    private long[] pref, prev, cur;

    long minKPartitionCost(int[] nums, int k) {
        int n = nums.length;
        pref = new long[n + 1];
        for (int i = 0; i < n; i++) pref[i + 1] = pref[i] + nums[i];
        prev = new long[n + 1];
        cur = new long[n + 1];
        Arrays.fill(prev, INF);
        prev[0] = 0;
        for (int g = 1; g <= k; g++) {
            Arrays.fill(cur, INF);
            solve(g, n, g - 1, n - 1);
            long[] tmp = prev; prev = cur; cur = tmp;
        }
        return prev[n];
    }

    private long cost(int l, int r) {
        long s = pref[r] - pref[l];
        return s * s;
    }

    private void solve(int l, int r, int optL, int optR) {
        if (l > r) return;
        int mid = (l + r) >>> 1;
        long bestVal = INF;
        int bestJ = optL;
        int upper = Math.min(optR, mid - 1);
        for (int j = optL; j <= upper; j++) {
            if (prev[j] >= INF) continue;
            long val = prev[j] + cost(j, mid);
            if (val < bestVal) {
                bestVal = val;
                bestJ = j;
            }
        }
        cur[mid] = bestVal;
        solve(l, mid - 1, optL, bestJ);
        solve(mid + 1, r, bestJ, optR);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Evaluate midpoint i = mid scanning j ∈ [0, mid]',
        explanation: 'Suppose bestJ = 3 minimizes prev[j-1] + cost(j, mid). The entire split range splits into two disjoint halves!',
        invariantCheck: 'opt(left) ≤ 3 ≤ opt(right) by quadrangle inequality.',
        variables: [{ name: 'range', value: '[0..7]' }, { name: 'bestJ(mid)', value: '3' }],
        array: [2, 3, 1, 2, 4, 3, 2, 1],
        pointers: [{ label: 'bestJ', index: 3, tone: 'emerald' }],
      },
      {
        step: 2,
        title: 'Total search work across each recursion depth stays O(N)',
        explanation: 'Left scans [0..3], right scans [3..7] — overlap is only 1 element per split! Depth log₂N → O(K·N log N).',
        invariantCheck: 'Sum of (optR - optL) per level ≤ 2N.',
        variables: [{ name: 'left', value: '[0..3]' }, { name: 'right', value: '[3..7]' }],
        array: [2, 3, 1, 2, 4, 3, 2, 1],
        windowRange: [0, 3],
        matchedIndices: [3],
      },
      {
        step: 3,
        title: 'Base Case Leaves Finalize Row dp[k][0..N-1]',
        explanation: 'Repeat the divide-and-conquer split for each layer k = 1..K. Each layer finishes in O(N log N) instead of O(N²), saving a full factor of N/log N when cost is convex.',
        invariantCheck: 'Requires monotone opt[k][i] ≤ opt[k][i+1] (verify quadrangle inequality first!).',
        variables: [{ name: 'total', value: 'O(K·N log N)' }, { name: 'vs naive', value: 'O(K·N²)' }],
        array: [2, 3, 1, 2, 4, 3, 2, 1],
        windowRange: [3, 7],
        matchedIndices: [3, 7],
      },
    ],
  },

  // 7. Li Chao Tree (Dynamic Convex Hull Trick)
  {
    id: 'li-chao-tree',
    name: 'Li Chao Tree (Dynamic Convex Hull Trick)',
    shortName: 'Li Chao Tree',
    category: 'Range Queries & Advanced Trees',
    visualType: 'geometry-hull',
    tagline: 'Insert ANY linear function y = m·x + b and query min/max at any x in O(log X) — zero slope sorting required!',
    timeComplexity: 'O(log X) insert & query',
    spaceComplexity: 'O(X) · O(N log X) sparse',
    complexityLeap: 'Sorted CHT (monotonic slopes only) → Dynamic Li Chao Tree for arbitrary insertion order',
    coreIdea:
      'A segment tree over X coordinates stores ONE line per node: the winner at midpoint m = (l + r)/2. When inserting a new line, compare it against the node’s line at mid — keep the winner here, and notice the loser can beat the winner on AT MOST one half (left or right), so recurse down only that single side!',
    mentalModelSteps: [
      'Each node covering [l, r] stores a single line {m, b} minimizing (or maximizing) at mid.',
      'To addLine(nw): swap nw with node.line if nw(mid) < node.line(mid).',
      'Compare nw(l) vs node.line(l): if nw wins at left end, push nw left; else if nw wins at right end, push nw right.',
      'To query(x): walk root → leaf containing x, taking min(node.line(x)) along the path in O(log X)!',
    ],
    loopInvariant: 'For every x ∈ [l, r], the true minimum line over all inserted lines is stored in some node along the root-to-x path.',
    whenToUse: [
      'Convex Hull Trick DP when slopes m OR query points x are NOT sorted (CSES 2085 Monster Game II)',
      'Frog 3 (AtCoder DP Z) & Escape Through Leaf (CF 932F with tree merge)',
      'Real-time linear envelope queries with arbitrary arrival order',
    ],
    whenItFails: 'For huge floating/int ranges (e.g., X up to 10^9) without coordinate compression, use dynamically allocated nodes to keep memory O(N log X).',
    linkedTopics: ['Dynamic Programming', 'Modified Binary Search'],
    linkedProblemSlugs: ['frog-jump-cht', 'acquire-land-cht'],
    templates: {
      python: `class LiChaoTree:
    def __init__(self, lo, hi):
        self.lo, self.hi = lo, hi
        self.size = 4 * (hi - lo + 2)
        self.lines = [(0, float('inf'))] * self.size
    def _val(self, line, x): return line[0] * x + line[1]
    def add_line(self, m, b, node=1, l=None, r=None):
        if l is None: l, r = self.lo, self.hi
        mid = (l + r) // 2
        nw = (m, b)
        if self._val(nw, mid) < self._val(self.lines[node], mid):
            self.lines[node], nw = nw, self.lines[node]
        if l == r: return
        if self._val(nw, l) < self._val(self.lines[node], l):
            self.add_line(nw[0], nw[1], node * 2, l, mid)
        elif self._val(nw, r) < self._val(self.lines[node], r):
            self.add_line(nw[0], nw[1], node * 2 + 1, mid + 1, r)
    def query(self, x, node=1, l=None, r=None):
        if l is None: l, r = self.lo, self.hi
        res = self._val(self.lines[node], x)
        if l == r: return res
        mid = (l + r) // 2
        if x <= mid: return min(res, self.query(x, node * 2, l, mid))
        return min(res, self.query(x, node * 2 + 1, mid + 1, r))`,
      js: `class LiChaoTree {
  constructor(lo, hi) {
    this.lo = lo; this.hi = hi;
    this.lines = Array.from({ length: 4 * (hi - lo + 2) }, () => [0, Infinity]);
  }
  val(line, x) { return line[0] * x + line[1]; }
  addLine(m, b, node = 1, l = this.lo, r = this.hi) {
    let nw = [m, b];
    const mid = Math.floor((l + r) / 2);
    if (this.val(nw, mid) < this.val(this.lines[node], mid)) {
      const tmp = this.lines[node]; this.lines[node] = nw; nw = tmp;
    }
    if (l === r) return;
    if (this.val(nw, l) < this.val(this.lines[node], l)) {
      this.addLine(nw[0], nw[1], node * 2, l, mid);
    } else if (this.val(nw, r) < this.val(this.lines[node], r)) {
      this.addLine(nw[0], nw[1], node * 2 + 1, mid + 1, r);
    }
  }
  query(x, node = 1, l = this.lo, r = this.hi) {
    const res = this.val(this.lines[node], x);
    if (l === r) return res;
    const mid = Math.floor((l + r) / 2);
    return x <= mid
      ? Math.min(res, this.query(x, node * 2, l, mid))
      : Math.min(res, this.query(x, node * 2 + 1, mid + 1, r));
  }
}`,
      java: `class LiChaoTree {
    private static class Line {
        final long m, b;
        Line(long m, long b) { this.m = m; this.b = b; }
        long eval(long x) { return m * x + b; }
    }

    private static class Node {
        Line line;
        Node left, right;
        Node(Line line) { this.line = line; }
    }

    private final long minX, maxX;
    private Node root;

    LiChaoTree(long minX, long maxX) {
        this.minX = minX;
        this.maxX = maxX;
    }

    void addLine(long m, long b) {
        root = insert(root, minX, maxX, new Line(m, b));
    }

    private Node insert(Node node, long l, long r, Line line) {
        if (node == null) return new Node(line);
        long mid = l + (r - l) / 2;
        boolean leftBetter = line.eval(l) < node.line.eval(l);
        boolean midBetter = line.eval(mid) < node.line.eval(mid);
        if (midBetter) {
            Line tmp = node.line; node.line = line; line = tmp;
        }
        if (l == r) return node;
        if (leftBetter != midBetter) node.left = insert(node.left, l, mid, line);
        else node.right = insert(node.right, mid + 1, r, line);
        return node;
    }

    long query(long x) {
        return query(root, minX, maxX, x);
    }

    private long query(Node node, long l, long r, long x) {
        if (node == null) return Long.MAX_VALUE / 4;
        long res = node.line.eval(x);
        if (l == r) return res;
        long mid = l + (r - l) / 2;
        long sub = x <= mid ? query(node.left, l, mid, x) : query(node.right, mid + 1, r, x);
        return Math.min(res, sub);
    }
}`,
    },
    frames: [
      {
        step: 1,
        title: 'Compare new line vs stored line at midpoint mid',
        explanation: 'Two lines intersect at most ONCE — so whichever loses at mid can win on at most ONE side!',
        invariantCheck: 'Every insert descends strictly 1 branch → O(log X).',
        variables: [{ name: 'range', value: '[0, 8]' }, { name: 'query x', value: '5' }],
        geometrySpec: {
          mode: 'lines',
          caption: 'Arbitrary lines resolved cleanly at mid = 4',
          queryX: 5,
          points: [],
          lines: [
            { m: 1, b: 2, label: 'y = x + 2', status: 'hull' },
            { m: -1, b: 10, label: 'y = -x + 10', status: 'active' },
            { m: 0, b: 9, label: 'y = 9', status: 'pruned' },
          ],
        },
      },
      {
        step: 2,
        title: 'Keep Midpoint Winner; Push Loser to One Half Only',
        explanation: 'At mid = 4, y = -x + 10 (6) ties y = x + 2 (6). Comparing at left endpoint x = 0 shows y = -x + 10 (10) beats y = x + 2 (2), so recurse into [0, 4] for the competing line.',
        invariantCheck: 'A line crossing at most once can overturn the stored winner on at most one child interval.',
        variables: [{ name: 'mid', value: '4' }, { name: 'winner at x=0', value: '-x+10 (10)' }],
        geometrySpec: {
          mode: 'lines',
          caption: 'Only the single losing side receives a recursive insert',
          queryX: 2,
          points: [],
          lines: [
            { m: 1, b: 2, label: 'y = x + 2', status: 'active' },
            { m: -1, b: 10, label: 'y = -x + 10', status: 'hull' },
          ],
        },
      },
      {
        step: 3,
        title: 'Answer Query(x = 5) by Taking Best Along Root-to-Leaf Path',
        explanation: 'Walk from root to x = 5, evaluating the single stored line at every visited node (~log₂ X nodes). Take min (or max) across those candidates in O(log X) time.',
        invariantCheck: 'Best line at x is guaranteed to live on the unique root-to-x path.',
        variables: [{ name: 'query x', value: '5' }, { name: 'insert/query', value: 'O(log X)' }],
        geometrySpec: {
          mode: 'lines',
          caption: 'Evaluate each ancestor node line once along path to x = 5',
          queryX: 5,
          points: [],
          lines: [
            { m: 1, b: 2, label: 'y = x + 2 (7)', status: 'hull' },
            { m: -1, b: 10, label: 'y = -x + 10 (5)', status: 'active' },
          ],
        },
      },
    ],
  },
];

export const FRONTIER_PART_A_PRACTICE: Record<string, AlgorithmPracticeSpec> = {
  'levenshtein-distance': {
    algorithmId: 'levenshtein-distance',
    functionName: 'levenshteinDistance',
    title: 'Bounded Rolling-Array Levenshtein Distance',
    prompt: 'Return the minimum edit distance (insert, delete, replace) between strings a and b. If maxDist is provided and the distance exceeds maxDist, return maxDist + 1 early.',
    structuredSteps: [
      { step: '1. Fast Paths & Swap', detail: 'Handle equal/empty strings, swap so a is shorter, check |lenB - lenA| > maxDist.' },
      { step: '2. Prefix/Suffix Trim', detail: 'Skip identical head and tail chars before allocating the DP row.' },
      { step: '3. Rolling Uint16Array', detail: 'Track diag, update prev[i], and early-exit if rowMin > maxDist.' },
    ],
    starterCode: `function levenshteinDistance(a, b, maxDist) {
  // TODO: Rolling Uint16Array DP with prefix/suffix trim and maxDist early exit
  return 0;
}`,
    solutionCode: `function levenshteinDistance(a, b, maxDist) {
  if (a === b) return 0;
  let m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (m > n) { const t = a; a = b; b = t; const tl = m; m = n; n = tl; }
  if (maxDist !== undefined && n - m > maxDist) return maxDist + 1;
  let start = 0;
  while (start < m && a.charCodeAt(start) === b.charCodeAt(start)) start++;
  while (m > start && n > start && a.charCodeAt(m - 1) === b.charCodeAt(n - 1)) { m--; n--; }
  const lenA = m - start, lenB = n - start;
  if (lenA === 0) return lenB;
  const prev = new Uint16Array(lenA + 1);
  for (let i = 0; i <= lenA; i++) prev[i] = i;
  for (let j = 1; j <= lenB; j++) {
    const bj = b.charCodeAt(start + j - 1);
    let diag = prev[0]; prev[0] = j; let rowMin = j;
    for (let i = 1; i <= lenA; i++) {
      const up = prev[i];
      const cost = a.charCodeAt(start + i - 1) === bj ? 0 : 1;
      const val = Math.min(up + 1, prev[i - 1] + 1, diag + cost);
      prev[i] = val; diag = up;
      if (val < rowMin) rowMin = val;
    }
    if (maxDist !== undefined && rowMin > maxDist) return maxDist + 1;
  }
  return prev[lenA];
}`,
    testCases: [
      { label: 'Classic kitten → sitting', args: ['kitten', 'sitting'], expected: 3 },
      { label: 'Exact match', args: ['algorithm', 'algorithm'], expected: 0 },
      { label: 'Single typo within maxDist=1', args: ['algorithm', 'algoritm', 1], expected: 1 },
      { label: 'Exceeds maxDist=1 returns 2', args: ['kitten', 'sitting', 1], expected: 2 },
      { label: 'Shared prefix/suffix trim', args: ['prefix_a_suffix', 'prefix_b_suffix'], expected: 1 },
    ],
    platformDrills: [
      { platform: 'LeetCode', number: 'LC 72', title: 'Edit Distance', difficulty: 'Medium', focus: 'Canonical 2D DP → O(min(M,N)) rolling row' },
      { platform: 'LeetCode', number: 'LC 583', title: 'Delete Operation for Two Strings', difficulty: 'Medium', focus: 'Insert/delete only (no replace)' },
      { platform: 'LeetCode', number: 'LC 161', title: 'One Edit Distance', difficulty: 'Medium', focus: 'maxDist = 1 early-exit linear check' },
    ],
  },
  'myers-diff-algorithm': {
    algorithmId: 'myers-diff-algorithm',
    functionName: 'myersEditDistance',
    title: 'Myers Diff Minimum Insert/Delete Distance',
    prompt: 'Compute the minimum number of insertions and deletions (no substitutions) to convert string a into b using Myers’ diagonal frontier search.',
    structuredSteps: [
      { step: '1. Diagonal Array V', detail: 'Maintain furthest X coordinate reached on diagonal k = x - y.' },
      { step: '2. Expand Edit Rounds', detail: 'For d = 0..n+m, step down (insert) or right (delete) from best neighbor.' },
      { step: '3. Greedy Snake', detail: 'Advance while a[x] === b[y] until reaching (n, m).' },
    ],
    starterCode: `function myersEditDistance(a, b) {
  // TODO: Myers O((N+M)D) diagonal wave
  return 0;
}`,
    solutionCode: `function myersEditDistance(a, b) {
  const n = a.length, m = b.length, max = n + m, off = max;
  const v = new Int32Array(2 * max + 1);
  for (let d = 0; d <= max; d++) {
    for (let k = -d; k <= d; k += 2) {
      let x = (k === -d || (k !== d && v[k - 1 + off] < v[k + 1 + off]))
        ? v[k + 1 + off] : v[k - 1 + off] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) { x++; y++; }
      v[k + off] = x;
      if (x >= n && y >= m) return d;
    }
  }
  return max;
}`,
    testCases: [
      { label: 'Single insert ABC → ABXC', args: ['ABC', 'ABXC'], expected: 1 },
      { label: 'Classic ABCABBA → CBABAC', args: ['ABCABBA', 'CBABAC'], expected: 5 },
      { label: 'Identical strings', args: ['gitdiff', 'gitdiff'], expected: 0 },
    ],
    platformDrills: [
      { platform: 'LeetCode', number: 'LC 583', title: 'Delete Operation for Two Strings', difficulty: 'Medium', focus: 'Matches Myers insert/delete count exactly' },
      { platform: 'LeetCode', number: 'LC 1143', title: 'Longest Common Subsequence', difficulty: 'Medium', focus: 'LCS = (N + M - D) / 2' },
    ],
  },
  'dinics-max-flow': {
    algorithmId: 'dinics-max-flow',
    functionName: 'dinicMaxFlow',
    title: 'Dinic’s Maximum Flow',
    prompt: 'Given n nodes, directed edges [u, v, cap], source s, and sink t, return the maximum flow using BFS level graphs and current-arc DFS.',
    structuredSteps: [
      { step: '1. Residual Adjacency', detail: 'Add forward edge cap and reverse edge 0 with paired index.' },
      { step: '2. BFS Level Graph', detail: 'Compute shortest residual distances from s; stop if t unreachable.' },
      { step: '3. Current-Arc DFS', detail: 'Push blocking flow strictly along level[v] === level[u] + 1.' },
    ],
    starterCode: `function dinicMaxFlow(n, edges, s, t) {
  // TODO: Implement Dinic level graph + blocking flow
  return 0;
}`,
    solutionCode: `function dinicMaxFlow(n, edges, s, t) {
  const g = Array.from({ length: n }, () => []);
  for (const [u, v, c] of edges) {
    g[u].push([v, c, g[v].length]);
    g[v].push([u, 0, g[u].length - 1]);
  }
  let flow = 0;
  while (true) {
    const lvl = new Int32Array(n).fill(-1); lvl[s] = 0;
    const q = [s];
    for (let qi = 0; qi < q.length; qi++) {
      const u = q[qi];
      for (const [v, cap] of g[u]) if (cap > 0 && lvl[v] === -1) { lvl[v] = lvl[u] + 1; q.push(v); }
    }
    if (lvl[t] === -1) return flow;
    const ptr = new Int32Array(n);
    const dfs = (u, pushed) => {
      if (u === t || pushed === 0) return pushed;
      for (; ptr[u] < g[u].length; ptr[u]++) {
        const e = g[u][ptr[u]];
        if (e[1] > 0 && lvl[e[0]] === lvl[u] + 1) {
          const tr = dfs(e[0], Math.min(pushed, e[1]));
          if (tr > 0) { e[1] -= tr; g[e[0]][e[2]][1] += tr; return tr; }
        }
      }
      return 0;
    };
    let p; while ((p = dfs(s, Infinity)) > 0) flow += p;
  }
}`,
    testCases: [
      { label: 'Classic 4-node diamond', args: [4, [[0, 1, 10], [0, 2, 10], [1, 2, 2], [1, 3, 4], [2, 3, 8]], 0, 3], expected: 12 },
      { label: 'CLRS 6-node network', args: [6, [[0, 1, 16], [0, 2, 13], [1, 2, 10], [2, 1, 4], [1, 3, 12], [3, 2, 9], [2, 4, 14], [4, 3, 7], [3, 5, 20], [4, 5, 4]], 0, 5], expected: 23 },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 1694', title: 'Download Speed', difficulty: 'Hard', focus: 'Direct Max Flow benchmark' },
      { platform: 'CSES', number: 'CSES 1695', title: 'Police Chase', difficulty: 'Hard', focus: 'Min Cut from final residual BFS' },
    ],
  },
  'two-sat-implication': {
    algorithmId: 'two-sat-implication',
    functionName: 'is2Satisfiable',
    title: '2-SAT Satisfiability Checker',
    prompt: 'Given n boolean variables and clauses [a, b] (literal = 2*var + (0 for true, 1 for false)), return true if satisfiable or false if UNSAT.',
    structuredSteps: [
      { step: '1. Build Implications', detail: 'Add edges a^1 -> b and b^1 -> a for every clause.' },
      { step: '2. Tarjan SCCs', detail: 'Compute strongly connected components across 2n literal nodes.' },
      { step: '3. Conflict Test', detail: 'Return false if any variable shares an SCC with its negation.' },
    ],
    starterCode: `function is2Satisfiable(n, clauses) {
  // TODO: Implication graph + Tarjan SCC
  return true;
}`,
    solutionCode: `function is2Satisfiable(n, clauses) {
  const g = Array.from({ length: 2 * n }, () => []);
  for (const [a, b] of clauses) { g[a ^ 1].push(b); g[b ^ 1].push(a); }
  const disc = new Int32Array(2 * n).fill(-1), low = new Int32Array(2 * n), comp = new Int32Array(2 * n).fill(-1);
  const onSt = new Uint8Array(2 * n), st = [];
  let t = 0, cid = 0;
  const dfs = (u) => {
    disc[u] = low[u] = t++; st.push(u); onSt[u] = 1;
    for (const v of g[u]) {
      if (disc[v] === -1) { dfs(v); low[u] = Math.min(low[u], low[v]); }
      else if (onSt[v]) low[u] = Math.min(low[u], disc[v]);
    }
    if (low[u] === disc[u]) {
      while (true) { const w = st.pop(); onSt[w] = 0; comp[w] = cid; if (w === u) break; }
      cid++;
    }
  };
  for (let i = 0; i < 2 * n; i++) if (disc[i] === -1) dfs(i);
  for (let i = 0; i < n; i++) if (comp[2 * i] === comp[2 * i + 1]) return false;
  return true;
}`,
    testCases: [
      { label: 'Satisfiable (x0 ∨ x1) ∧ (!x0 ∨ x1)', args: [2, [[0, 2], [1, 2]]], expected: true },
      { label: 'Unsatisfiable contradiction', args: [1, [[0, 0], [1, 1]]], expected: false },
      { label: 'XOR-like pair satisfiable', args: [2, [[0, 2], [1, 3]]], expected: true },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 1684', title: 'Giant Pizza', difficulty: 'Hard', focus: 'Canonical 2-SAT assignment extraction' },
    ],
  },
  'sos-dp-submasks': {
    algorithmId: 'sos-dp-submasks',
    functionName: 'sosSumOverSubsets',
    title: 'SOS DP (Sum Over Subsets)',
    prompt: 'Given an array values of length 2^n and bit width n, return dp[] where dp[mask] = sum of values[sub] for all submasks sub of mask.',
    structuredSteps: [
      { step: '1. Copy Base Array', detail: 'Start with dp = values.slice().' },
      { step: '2. Bit Dimension Outer Loop', detail: 'Loop i from 0 to n-1.' },
      { step: '3. Fold Submask Twin', detail: 'If mask & (1<<i), add dp[mask ^ (1<<i)].' },
    ],
    starterCode: `function sosSumOverSubsets(values, n) {
  // TODO: O(N * 2^N) SOS DP
  return [];
}`,
    solutionCode: `function sosSumOverSubsets(values, n) {
  const size = 1 << n, dp = values.slice(0, size);
  for (let i = 0; i < n; i++) {
    const bit = 1 << i;
    for (let mask = 0; mask < size; mask++) {
      if (mask & bit) dp[mask] += dp[mask ^ bit];
    }
  }
  return dp;
}`,
    testCases: [
      { label: '2-bit mask [1, 2, 3, 4]', args: [[1, 2, 3, 4], 2], expected: [1, 3, 4, 10] },
      { label: '3-bit uniform ones', args: [[1, 1, 1, 1, 1, 1, 1, 1], 3], expected: [1, 2, 2, 4, 2, 4, 4, 8] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 1654', title: 'Bit Problem', difficulty: 'Hard', focus: 'SOS subset + superset + disjoint count' },
    ],
  },
  'divide-conquer-dp': {
    algorithmId: 'divide-conquer-dp',
    functionName: 'minKPartitionCost',
    title: 'K-Partition Minimum Squared-Sum Cost (D&C DP)',
    prompt: 'Split nums into exactly k contiguous non-empty subarrays minimizing the sum of (subarraySum)^2 using Divide & Conquer DP optimization.',
    structuredSteps: [
      { step: '1. Prefix Sums & Cost', detail: 'Compute prefix sums so cost(l, r) = (pref[r+1] - pref[l])^2 in O(1).' },
      { step: '2. Base Layer', detail: 'Initialize prev[i] = cost(0, i) for 1 group.' },
      { step: '3. Monotonic D&C Sweep', detail: 'For each added group, run solve(l, r, optL, optR).' },
    ],
    starterCode: `function minKPartitionCost(nums, k) {
  // TODO: O(K * N log N) D&C DP
  return 0;
}`,
    solutionCode: `function minKPartitionCost(nums, k) {
  const n = nums.length, pref = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + nums[i];
  const cost = (l, r) => { const s = pref[r + 1] - pref[l]; return s * s; };
  let prev = new Float64Array(n);
  for (let i = 0; i < n; i++) prev[i] = cost(0, i);
  for (let g = 1; g < k; g++) {
    const cur = new Float64Array(n).fill(Infinity);
    const solve = (l, r, optL, optR) => {
      if (l > r) return;
      const mid = l + ((r - l) >> 1);
      let bestV = Infinity, bestJ = optL;
      const hi = Math.min(optR, mid);
      for (let j = optL; j <= hi; j++) {
        const cand = prev[j - 1] + cost(j, mid);
        if (cand < bestV) { bestV = cand; bestJ = j; }
      }
      cur[mid] = bestV;
      solve(l, mid - 1, optL, bestJ);
      solve(mid + 1, r, bestJ, optR);
    };
    solve(g, n - 1, g, n - 1);
    prev = cur;
  }
  return prev[n - 1];
}`,
    testCases: [
      { label: 'Split [1, 2, 3, 4] into 2', args: [[1, 2, 3, 4], 2], expected: 52 },
      { label: 'Split [3, 3, 3] into 3', args: [[3, 3, 3], 3], expected: 27 },
      { label: 'Single group [1, 2, 3]', args: [[1, 2, 3], 1], expected: 36 },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 2086', title: 'Subarray Squares', difficulty: 'Hard', focus: 'Exact same squared-sum K-partition D&C DP' },
    ],
  },
  'li-chao-tree': {
    algorithmId: 'li-chao-tree',
    functionName: 'evalLiChaoQueries',
    title: 'Dynamic Line Minimum via Li Chao Tree',
    prompt: 'Insert arbitrary lines [m, b] (representing y = m*x + b) over domain [0, maxX] and return the minimum y value for each integer query x in queries.',
    structuredSteps: [
      { step: '1. Node Stores Mid Winner', detail: 'Compare incoming line against node line at mid and swap if smaller.' },
      { step: '2. Recurse Single Half', detail: 'Push losing line only to the half where it beats the winner at the endpoint.' },
      { step: '3. Root-to-Leaf Query', detail: 'Take min across all nodes covering x.' },
    ],
    starterCode: `function evalLiChaoQueries(lines, queries, maxX) {
  // TODO: Li Chao Tree insert & query
  return [];
}`,
    solutionCode: `function evalLiChaoQueries(lines, queries, maxX) {
  const tree = Array.from({ length: 4 * (maxX + 2) }, () => [0, Infinity]);
  const val = (ln, x) => ln[0] * x + ln[1];
  const add = (nw, node, l, r) => {
    const mid = (l + r) >> 1;
    if (val(nw, mid) < val(tree[node], mid)) { const t = tree[node]; tree[node] = nw; nw = t; }
    if (l === r) return;
    if (val(nw, l) < val(tree[node], l)) add(nw, node * 2, l, mid);
    else if (val(nw, r) < val(tree[node], r)) add(nw, node * 2 + 1, mid + 1, r);
  };
  const qry = (x, node, l, r) => {
    const res = val(tree[node], x);
    if (l === r) return res;
    const mid = (l + r) >> 1;
    return x <= mid ? Math.min(res, qry(x, node * 2, l, mid)) : Math.min(res, qry(x, node * 2 + 1, mid + 1, r));
  };
  for (const ln of lines) add(ln, 1, 0, maxX);
  return queries.map((x) => qry(x, 1, 0, maxX));
}`,
    testCases: [
      { label: 'Three crossing lines', args: [[[1, 2], [-1, 10], [0, 9]], [0, 4, 8], 10], expected: [2, 6, 2] },
      { label: 'Single line envelope', args: [[[2, 3]], [1, 3, 5], 10], expected: [5, 9, 13] },
    ],
    platformDrills: [
      { platform: 'CSES', number: 'CSES 2085', title: 'Monster Game II', difficulty: 'Hard', focus: 'Non-monotonic Li Chao Tree upgrade to CHT' },
    ],
  },
};
