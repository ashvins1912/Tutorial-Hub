import type { AlgorithmTutorGuide } from './algorithmTutorGuides';
import type { AlgorithmUpgradeAndArchitectSpec } from './algorithmUpgradeLadders';

export const FRONTIER_14_TUTOR_GUIDES: Record<string, AlgorithmTutorGuide> = {
  'levenshtein-distance': {
    algorithmId: 'levenshtein-distance',
    simpleAnalogy:
      'Think of a copyeditor transforming one word into another using the fewest keystrokes: insert a letter, backspace one, or overwrite one.',
    interviewScript30s:
      '"I define dp[i][j] as min edits between prefixes a[0..i-1] and b[0..j-1]. Because each row reads only the previous row, I swap so `a` is shorter, trim identical prefix/suffix, and run a single rolling Uint16Array in O(min(M, N)) space—plus an optional maxDist rowMin check for early exit."',
    chooseWhen: 'Fuzzy string search ranking, spell-checkers, DNA alignment, and LC 72/161/583 edit-distance variants.',
    avoidWhen: 'Adjacent transpositions ("teh"→"the") must cost 1 (use Damerau-Levenshtein) or you need fast git-style diffs with tiny edit count D (use Myers Diff).',
    followUpTwists: [
      {
        question: 'How do you reconstruct the exact edit operations using only O(min(M, N)) space?',
        invariantShift: 'Apply Hirschberg’s divide-and-conquer algorithm: compute forward and backward rolling rows to split `a` at mid, then recurse on both halves.',
        complexityImpact: 'Still O(M·N) time, O(min(M, N)) space instead of O(M·N) backtracking table.',
      },
      {
        question: 'How do you speed up spell-check filtering across 100k dictionary words when maxDist = 2?',
        invariantShift: 'Reject immediately when |lenA - lenB| > maxDist, abort when rowMin > maxDist, or index words in a BK-Tree / trigram inverted index.',
        complexityImpact: 'Cuts typical runtime from O(M·N) to O(k·min(M, N)) per candidate.',
      },
    ],
  },
  'myers-diff-algorithm': {
    algorithmId: 'myers-diff-algorithm',
    simpleAnalogy:
      'Like stepping across stepping-stones in a grid where matching characters are free zip-lines straight diagonally forward.',
    interviewScript30s:
      '"Myers explores the edit graph by edit count D along diagonals k = x - y, greedily sliding down free matching snakes. The moment a wave touches (N, M), D is the provably shortest insert/delete script in O((N+M)·D) time."',
    chooseWhen: 'Diffing large source files or configs where only a few lines changed (D << N).',
    avoidWhen: 'Strings are nearly unrelated (D ≈ N+M) or single-character substitution should cost 1 instead of 2.',
    followUpTwists: [
      {
        question: 'How do you recover the actual diff hunks without keeping O(N·M) memory?',
        invariantShift: 'Use Myers’ linear-space divide-and-conquer variant ("middle snake" meeting forward and backward waves).',
        complexityImpact: 'O((N+M)·D) time with O(N+M) memory.',
      },
    ],
  },
  'dinics-max-flow': {
    algorithmId: 'dinics-max-flow',
    simpleAnalogy:
      'Instead of sending one truck at a time down the road, Dinic builds a one-way traffic map of all shortest lanes and fills every lane to capacity in a single wave.',
    interviewScript30s:
      '"I alternate BFS to build a shortest-path level graph with DFS using a current-arc pointer `ptr[u]` to push a blocking flow strictly across level[u]+1 edges. Each phase strictly increases S→T distance, giving O(V²·E) general and O(E√V) on unit-capacity networks."',
    chooseWhen: 'Large Max Flow / Min Cut or bipartite matching networks where Edmonds-Karp times out.',
    avoidWhen: 'Edges carry per-unit costs (use Min-Cost Max-Flow).',
    followUpTwists: [
      {
        question: 'How do you extract the Minimum Cut after Dinic finishes?',
        invariantShift: 'Run one final BFS from S along edges with remaining capacity > 0; every original edge from reachable to unreachable belongs to the Min Cut.',
        complexityImpact: 'O(V + E) post-pass.',
      },
    ],
  },
  'two-sat-implication': {
    algorithmId: 'two-sat-implication',
    simpleAnalogy:
      'Every "either A or B" rule acts like two domino chains: knocking down A forces B up, and knocking down B forces A up.',
    interviewScript30s:
      '"I turn each clause (A ∨ B) into directed implications (¬A → B) and (¬B → A), run Tarjan SCCs on 2N nodes, return UNSAT if x and ¬x share an SCC, and otherwise assign x true iff its SCC appears later in topological order."',
    chooseWhen: 'Boolean choice problems with strictly pairwise (at-most-2-literal) clauses.',
    avoidWhen: 'Clauses contain 3+ literals (general 3-SAT is NP-complete).',
    followUpTwists: [
      {
        question: 'How do you encode "x MUST be true" in 2-SAT?',
        invariantShift: 'Add the clause (x ∨ x), which creates the single forcing edge (¬x → x).',
        complexityImpact: 'Zero extra complexity; still O(V + E).',
      },
    ],
  },
  'sos-dp-submasks': {
    algorithmId: 'sos-dp-submasks',
    simpleAnalogy:
      'Like tallying receipts across N boolean checkboxes one checkbox at a time—first fold in unchecked box 0, then box 1, and every combo ends up with the exact total of all its subsets.',
    interviewScript30s:
      '"Instead of enumerating all 3^N submask pairs, I treat each bit 0..N-1 as a DP dimension. After sweeping mask & (1<<i), dp[mask] += dp[mask^(1<<i)], every mask aggregates all of its submasks in O(N·2^N)."',
    chooseWhen: 'Bitmask problems up to N ≈ 20 asking for sums/counts/max over all submasks or disjoint masks.',
    avoidWhen: 'N > 22 where 2^N blows memory limits.',
    followUpTwists: [
      {
        question: 'How do you count pairs (i, j) where (A[i] & A[j]) === 0?',
        invariantShift: 'Compute SOS frequency table over all masks, then sum freq[~A[i] & ALL_BITS] for every element.',
        complexityImpact: 'O(N·2^N) instead of O(N²).',
      },
    ],
  },
  'divide-conquer-dp': {
    algorithmId: 'divide-conquer-dp',
    simpleAnalogy:
      'Once you find where the best middle cut sits, left-side cuts can never jump past it to the right, and right-side cuts can never jump back left.',
    interviewScript30s:
      '"When transition costs satisfy the quadrangle inequality, opt(k, i) is monotonic in i. Evaluating the midpoint first splits the candidate split range in two disjoint halves, lowering each DP layer from O(N²) to O(N log N)."',
    chooseWhen: 'K-group partition DP with convex/quadrangle cost and N ≤ 10^4.',
    avoidWhen: 'Cost function lacks monotonic split points (verify on small random inputs first!).',
    followUpTwists: [
      {
        question: 'What if K is huge (K ≈ N) so even O(K·N log N) is too slow?',
        invariantShift: 'Apply the Aliens Trick (WQS binary search on a per-group penalty λ) to remove the K dimension.',
        complexityImpact: 'O(N log N log(maxCost)).',
      },
    ],
  },
  'li-chao-tree': {
    algorithmId: 'li-chao-tree',
    simpleAnalogy:
      'A bracket tournament for straight lines: each region remembers only who is winning at its midpoint, and sends the loser down whichever single half it could still upset.',
    interviewScript30s:
      '"Li Chao is a segment tree over X where every node keeps the line winning at mid. Because two lines cross at most once, the losing line can beat the winner on at most one half, so both insert and query run in O(log X) regardless of slope order."',
    chooseWhen: 'Convex Hull Trick DP when slopes or query points arrive in arbitrary unsorted order.',
    avoidWhen: 'Domain X is huge without coordinate compression unless using dynamic/sparse node allocation.',
    followUpTwists: [
      {
        question: 'How do you insert a line segment active only on [ql, qr]?',
        invariantShift: 'Split the segment into O(log X) segment-tree nodes covering [ql, qr], then run the standard Li Chao push inside each.',
        complexityImpact: 'O(log² X) per segment insert, O(log X) query.',
      },
    ],
  },
  'sparse-table-rmq': {
    algorithmId: 'sparse-table-rmq',
    simpleAnalogy:
      'Like keeping pre-printed weather records for every 1-, 2-, 4-, and 8-day block: to find the coldest day in any span, just read two overlapping blocks and take the colder one.',
    interviewScript30s:
      '"For idempotent ops like min, max, or GCD, overlapping blocks don’t double-count. I precompute st[k][i] for lengths 2^k in O(N log N) and answer any [l, r] query in two array reads — strict O(1)."',
    chooseWhen: 'Immutable arrays with massive RMQ/GCD query volume or O(1) LCA via Euler Tour.',
    avoidWhen: 'Array receives updates or the query operation is non-idempotent like sum (unless using Disjoint Sparse Table).',
    followUpTwists: [
      {
        question: 'Why does overlapping fail for SUM?',
        invariantShift: 'Elements in the overlap region are added twice, violating idempotence.',
        complexityImpact: 'Use Prefix Sum O(1) for static sums or Fenwick Tree O(log N) for dynamic sums.',
      },
    ],
  },
  'euler-tour-flattening': {
    algorithmId: 'euler-tour-flattening',
    simpleAnalogy:
      'Tracing around the outside of a tree with a marker turns every branch family into one neat straight line segment on paper.',
    interviewScript30s:
      '"A single DFS writes entry time tin[u] and exit time tout[u]. Every descendant of u lands inside [tin[u], tout[u]], turning subtree sums and updates into ordinary flat array range queries on a Fenwick or Segment Tree."',
    chooseWhen: 'Subtree sum/min/update queries or O(1) ancestor checks.',
    avoidWhen: 'Arbitrary node-to-node path max updates (use Heavy-Light Decomposition).',
    followUpTwists: [
      {
        question: 'How do you support point updates with root-to-node path sum queries?',
        invariantShift: 'Add +delta at tin[u] and -delta at tout[u]+1 in a Fenwick Tree; prefix sum at tin[v] gives exact path sum root→v.',
        complexityImpact: 'O(log N) update and O(log N) query.',
      },
    ],
  },
  'treap-randomized-bst': {
    algorithmId: 'treap-randomized-bst',
    simpleAnalogy:
      'An address book sorted alphabetically left-to-right, with sticky-note lottery numbers keeping the tallest priority on top so it never tilts into a stick.',
    interviewScript30s:
      '"A Treap assigns each node a random priority and enforces BST order on keys plus heap order on priorities. Just two short primitives—split and merge—handle insert, delete, k-th order stats, and implicit sequence cut/reverse in O(log N) expected."',
    chooseWhen: 'Implicit rope/sequence edits (cut, paste, reverse) or fast-to-code mergeable ordered sets.',
    avoidWhen: 'Hard real-time worst-case bounds are mandatory (prefer AVL/Red-Black).',
    followUpTwists: [
      {
        question: 'How do you turn a key-based Treap into a lazy-reversible array (Implicit Treap)?',
        invariantShift: 'Drop explicit keys and split by subtree size `sz(t.l)`; attach a lazy `rev` boolean that swaps children on push.',
        complexityImpact: 'O(log N) expected substring reverse/cut/paste.',
      },
    ],
  },
  'miller-rabin-crt': {
    algorithmId: 'miller-rabin-crt',
    simpleAnalogy:
      'Instead of testing every divisor up to a billion, interrogate the number with 12 smart math witnesses that catch even clever impostors like Carmichael numbers.',
    interviewScript30s:
      '"Factor n-1 = d·2^s, run BigInt modPow(a, d, n), and repeatedly square looking for n-1. Twelve fixed prime bases deterministically decide every 64-bit integer in O(k log³ N). Pair with CRT to reconstruct answers modulo pairwise coprime factors."',
    chooseWhen: 'Checking primality of single huge numbers (10^12–10^18) or recombining modular remainders.',
    avoidWhen: 'Generating all primes up to N simultaneously (use Sieve of Eratosthenes).',
    followUpTwists: [
      {
        question: 'How do you combine Miller-Rabin to factor huge 64-bit composites?',
        invariantShift: 'Pair Miller-Rabin with Pollard’s Rho randomized cycle finding for O(N^(1/4)) expected factorization.',
        complexityImpact: 'Factors 64-bit numbers in milliseconds.',
      },
    ],
  },
  'fft-ntt-convolution': {
    algorithmId: 'fft-ntt-convolution',
    simpleAnalogy:
      'Evaluating two curves at smart evenly-spaced points lets you multiply them column-by-column in one pass, then snap right back to the polynomial coefficients.',
    interviewScript30s:
      '"Iterative Cooley-Tukey FFT evaluates both polynomials at N complex roots of unity in O(N log N), multiplies pointwise in O(N), and runs the inverse transform to recover exact convolution coefficients."',
    chooseWhen: 'Multiplying high-degree polynomials, sum-set counting, or wildcard string matching at N ≥ 10^4.',
    avoidWhen: 'Small arrays (N < 64) or when exact large prime-modulo arithmetic demands NTT mod 998244353.',
    followUpTwists: [
      {
        question: 'Why does iterative NTT often replace FFT in contests?',
        invariantShift: 'Replace complex roots of unity with primitive root powers mod 998244353 — zero floating-point rounding drift!',
        complexityImpact: 'Same O(N log N), exact integer math.',
      },
    ],
  },
  'closest-pair-geometry': {
    algorithmId: 'closest-pair-geometry',
    simpleAnalogy:
      'Find the closest pair inside the left room and right room first, then only measure people standing within arm’s reach of the doorway between them.',
    interviewScript30s:
      '"Sort by x, recursively compute d = min(dL, dR), and scan the y-sorted strip |x - midX| < d. By the 2D packing lemma, at most 7 higher points can fit inside a d×2d box, bounding strip work to O(N) per level → O(N log N) total."',
    chooseWhen: 'Minimum Euclidean distance among large 2D point clouds.',
    avoidWhen: 'Very high dimensions (D > 20), where LSH or KD-Trees outperform 2D strip bounds.',
    followUpTwists: [
      {
        question: 'How do you avoid losing precision or spending extra time calling Math.sqrt()?',
        invariantShift: 'Store squared distances internally (comparing dy² >= bestSq) and take Math.sqrt() only once at return.',
        complexityImpact: 'Exact integer comparisons, zero float drift.',
      },
    ],
  },
  'boyer-moore-fisher-yates': {
    algorithmId: 'boyer-moore-fisher-yates',
    simpleAnalogy:
      'If more than half the room supports Team A, pairing off opposing voters one-by-one can never knock Team A out—at least one Team A voter always remains standing.',
    interviewScript30s:
      '"Boyer-Moore keeps one candidate and a counter, cancelling differing pairs in O(N) time and O(1) space—followed by a verification pass if majority isn’t guaranteed. Fisher-Yates produces exact 1/N! uniform shuffles in one backward O(N) swap pass."',
    chooseWhen: 'LC 169/229 majority queries in O(1) RAM or any unbiased in-place array shuffle.',
    avoidWhen: 'Skipping the verification pass when no strict majority exists, or using biased `sort(() => Math.random() - 0.5)`.',
    followUpTwists: [
      {
        question: 'How do you find ALL elements appearing strictly more than N/3 times?',
        invariantShift: 'Keep two candidate/count slots; decrement both ONLY when the current element matches neither.',
        complexityImpact: 'Still O(N) time, O(1) space with verification pass.',
      },
    ],
  },
};

export const FRONTIER_14_UPGRADE_SPECS: Record<string, AlgorithmUpgradeAndArchitectSpec> = {
  'levenshtein-distance': {
    algorithmId: 'levenshtein-distance',
    brute: { label: 'Brute Force', approach: 'Recursive insert/delete/replace branching with zero memoization.', time: 'O(3^(M+N))', space: 'O(M+N)', bottleneckOrWin: 'Explodes exponentially on identical prefixes past length 15.' },
    better: { label: 'Better', approach: 'Full 2D DP table dp[M+1][N+1].', time: 'O(M·N)', space: 'O(M·N)', bottleneckOrWin: 'Allocates megabytes for long docs; garbage-collection pressure spikes.' },
    optimal: { label: 'Optimal', approach: 'Shorter-string swap + prefix/suffix trim + rolling Uint16Array + maxDist early-exit.', time: 'O(M·N) worst · O(k·min(M,N)) bounded', space: 'O(min(M,N))', bottleneckOrWin: 'Eliminates 2D allocations and aborts hopeless candidates immediately.' },
    codeLevelDfd: 'Strings (a, b, maxDist) → fast-path equal/empty → swap shortest → trim head/tail → rolling Uint16Array row → early exit if rowMin > maxDist → return prev[lenA].',
    realWorldUseCases: ['Search-as-you-type fuzzy spell correction & typo tolerance (Elastic/PatternForge)', 'DNA/protein sequence alignment & OCR post-processing'],
    challengesFaced: ['Forgetting to save `diag = prev[i]` before overwriting `prev[i]`.', 'Forgetting |lenB - lenA| > maxDist fast-reject.', 'Using plain Levenshtein when adjacent swaps ("teh"→"the") should cost 1 (use Damerau-Levenshtein).'],
  },
  'myers-diff-algorithm': {
    algorithmId: 'myers-diff-algorithm',
    brute: { label: 'Brute Force', approach: 'Full LCS DP grid over all line pairs.', time: 'O(N·M)', space: 'O(N·M)', bottleneckOrWin: 'Too slow and memory-heavy for 10,000-line files with 3 edited lines.' },
    better: { label: 'Better', approach: 'Trim common prefix and suffix before running LCS DP.', time: 'O(N·M)', space: 'O(min(N,M))', bottleneckOrWin: 'Still quadratic when edits sit near opposite ends.' },
    optimal: { label: 'Optimal', approach: 'Greedy diagonal snake search expanding by edit distance D.', time: 'O((N+M)·D)', space: 'O(D)', bottleneckOrWin: 'Linear time when files are mostly identical.' },
    codeLevelDfd: 'Inputs (a, b) → round d=0..N+M → sweep diagonals k=-d..d → choose max-X move → snake equal chars → stop at (N,M).',
    realWorldUseCases: ['Git diff engine & pull-request code review tools', 'Document version control & incremental text sync'],
    challengesFaced: ['Negative diagonal indexing without offset `off = N + M`.', 'Forgetting snakes are free (do not increment d).'],
  },
  'dinics-max-flow': {
    algorithmId: 'dinics-max-flow',
    brute: { label: 'Brute Force', approach: 'Ford-Fulkerson DFS pushing 1 unit at a time on worst-case capacities.', time: 'O(E · maxFlow)', space: 'O(V+E)', bottleneckOrWin: 'Times out instantly on large edge capacities.' },
    better: { label: 'Better', approach: 'Edmonds-Karp shortest-path BFS augmenting one path per search.', time: 'O(V·E²)', space: 'O(V+E)', bottleneckOrWin: 'Rebuilds BFS from scratch after every single augmenting path.' },
    optimal: { label: 'Optimal', approach: 'BFS level graph + DFS blocking flow with current-arc pointer `ptr[u]`.', time: 'O(V²·E) · O(E√V) unit', space: 'O(V+E)', bottleneckOrWin: 'Saturates all shortest paths per phase.' },
    codeLevelDfd: 'Graph → BFS level[] → if level[T]==-1 stop → reset ptr[] → DFS strictly level+1 → push residual & reverse edges → sum flow.',
    realWorldUseCases: ['Bipartite job/resource matching & airline crew scheduling', 'Image segmentation min-cut & network bandwidth routing'],
    challengesFaced: ['Omitting `ptr[u]` causes re-scanning dead edges and ruins O(V²E) bound.', 'Wrong reverse-edge index corrupts residual capacity.'],
  },
  'two-sat-implication': {
    algorithmId: 'two-sat-implication',
    brute: { label: 'Brute Force', approach: 'Test all 2^N boolean assignments.', time: 'O(2^N · M)', space: 'O(N)', bottleneckOrWin: 'Intractable past N = 25.' },
    better: { label: 'Better', approach: 'Backtracking with unit propagation (DPLL).', time: 'Worst-case exponential', space: 'O(N)', bottleneckOrWin: 'Fast on easy clauses, can still blow up on adversarial inputs.' },
    optimal: { label: 'Optimal', approach: 'Implication graph + Tarjan SCC reverse-topological assignment.', time: 'O(V+E)', space: 'O(V+E)', bottleneckOrWin: 'Guaranteed linear time on every 2-CNF instance.' },
    codeLevelDfd: 'Clauses (a∨b) → edges (!a→b, !b→a) → Tarjan SCC → check comp[x]≠comp[!x] → assign comp[x]<comp[!x].',
    realWorldUseCases: ['Constraint-based configuration & dependency resolution', 'VLSI circuit placement and pairwise scheduling conflicts'],
    challengesFaced: ['Reversing the inequality (`<` vs `>`) between Tarjan (sink-first) and Kosaraju (source-first) SCC IDs!'],
  },
  'sos-dp-submasks': {
    algorithmId: 'sos-dp-submasks',
    brute: { label: 'Brute Force', approach: 'Check every pair (mask, sub) for (mask & sub) === sub.', time: 'O(4^N)', space: 'O(2^N)', bottleneckOrWin: 'Explodes past N = 10.' },
    better: { label: 'Better', approach: 'Enumerate only actual submasks via `sub = (sub - 1) & mask`.', time: 'O(3^N)', space: 'O(2^N)', bottleneckOrWin: 'Still times out past N = 13.' },
    optimal: { label: 'Optimal', approach: 'Bit-dimension SOS DP folding `dp[mask] += dp[mask^(1<<i)]`.', time: 'O(N·2^N)', space: 'O(2^N)', bottleneckOrWin: 'Solves N = 20 in milliseconds.' },
    codeLevelDfd: 'Copy A→dp → for bit i=0..N-1 → for mask=0..2^N-1 → if mask&(1<<i): dp[mask]+=dp[mask^(1<<i)].',
    realWorldUseCases: ['Bitwise feature-flag & permission compatibility analytics', 'OR/AND convolution in boolean lattice combinatorics'],
    challengesFaced: ['Putting mask on outer loop and bit on inner loop double-counts submasks!'],
  },
  'divide-conquer-dp': {
    algorithmId: 'divide-conquer-dp',
    brute: { label: 'Brute Force', approach: 'Try every partition split point recursively.', time: 'O(C(N, K))', space: 'O(N)', bottleneckOrWin: 'Exponential explosion.' },
    better: { label: 'Better', approach: 'Standard 2D DP scanning all j ∈ [0..i] per layer.', time: 'O(K·N²)', space: 'O(N)', bottleneckOrWin: 'TLEs at N = 5,000–10,000.' },
    optimal: { label: 'Optimal', approach: 'Recursive midpoint evaluation exploiting monotonic opt(k, i).', time: 'O(K·N log N)', space: 'O(N)', bottleneckOrWin: 'Cuts split search to amortized O(N) per recursion depth.' },
    codeLevelDfd: 'Prefix sums → prev[] layer 1 → for g=2..K: solve(l,r,optL,optR) at mid → recurse left/right disjoint ranges.',
    realWorldUseCases: ['Optimal document/message batching & video keyframe segmentation', 'Cluster/warehouse partitioning with convex transport cost'],
    challengesFaced: ['Using D&C DP without confirming quadrangle inequality.', 'Wrong upper bound `optR` instead of `Math.min(optR, mid)`.'],
  },
  'li-chao-tree': {
    algorithmId: 'li-chao-tree',
    brute: { label: 'Brute Force', approach: 'Evaluate every stored line for each query x.', time: 'O(Q · N)', space: 'O(N)', bottleneckOrWin: 'Quadratic at N, Q = 10^5.' },
    better: { label: 'Better', approach: 'Monotonic Convex Hull Trick deque.', time: 'O(N+Q)', space: 'O(N)', bottleneckOrWin: 'Breaks completely when slopes arrive unsorted!' },
    optimal: { label: 'Optimal', approach: 'Segment tree over X keeping one mid-winner line per node.', time: 'O(log X)', space: 'O(X) / O(N log X)', bottleneckOrWin: 'Handles arbitrary unsorted lines & queries cleanly.' },
    codeLevelDfd: 'addLine(nw) → compare at mid & swap loser → compare at left/right → recurse single losing half → query min root→leaf.',
    realWorldUseCases: ['Non-monotonic DP cost-envelope optimization', 'Dynamic piecewise-linear pricing & telemetry bounds'],
    challengesFaced: ['Integer overflow on `m*x + b` for large coordinates.', 'Forgetting coordinate compression on huge X domains.'],
  },
  'sparse-table-rmq': {
    algorithmId: 'sparse-table-rmq',
    brute: { label: 'Brute Force', approach: 'Loop i from l to r on every query.', time: 'O(Q · N)', space: 'O(1)', bottleneckOrWin: 'TLEs with 10^5 range queries.' },
    better: { label: 'Better', approach: 'Segment Tree query.', time: 'O(log N) query', space: 'O(N)', bottleneckOrWin: 'Extra tree recursion overhead for static arrays.' },
    optimal: { label: 'Optimal', approach: 'Overlapping 2^k idempotent Sparse Table lookup.', time: 'O(N log N) build · O(1) query', space: 'O(N log N)', bottleneckOrWin: 'Two memory reads answer any RMQ.' },
    codeLevelDfd: 'Precompute lg[] → seed st[0] → build st[k][i] from st[k-1] → query min(st[k][l], st[k][r-2^k+1]).',
    realWorldUseCases: ['O(1) Lowest Common Ancestor (Euler Tour + Sparse Table)', 'Suffix array LCP range minimum queries'],
    challengesFaced: ['Wrongly using overlapping blocks for SUM (double-counts middle).', 'Off-by-one `r - (1<<k) + 1`.'],
  },
  'euler-tour-flattening': {
    algorithmId: 'euler-tour-flattening',
    brute: { label: 'Brute Force', approach: 'Run a fresh DFS over subtree(u) on every query.', time: 'O(Q · N)', space: 'O(N)', bottleneckOrWin: 'Quadratic on deep skewed trees.' },
    better: { label: 'Better', approach: 'Precompute static subtree sums once.', time: 'O(N)', space: 'O(N)', bottleneckOrWin: 'Cannot handle dynamic node value updates.' },
    optimal: { label: 'Optimal', approach: 'Flatten tree into [tin[u], tout[u]] and run BIT/Segment Tree.', time: 'O(log N)', space: 'O(N)', bottleneckOrWin: 'Turns hierarchical queries into flat array slices.' },
    codeLevelDfd: 'DFS tree → record tin[u], flat[t]=val[u], tout[u] → wrap flat[] in Prefix Sum / Fenwick / SegTree.',
    realWorldUseCases: ['Org-chart / file-system recursive quota aggregation', 'Dynamic DOM subtree analytics'],
    challengesFaced: ['Confusing half-open [tin, tout) vs inclusive [tin, tout] indexing.', 'Stack overflow on skewed 10^5 trees (use iterative DFS).'],
  },
  'treap-randomized-bst': {
    algorithmId: 'treap-randomized-bst',
    brute: { label: 'Brute Force', approach: 'Unbalanced BST or plain array splice.', time: 'O(N)', space: 'O(N)', bottleneckOrWin: 'Degenerates to O(N) on sorted inserts.' },
    better: { label: 'Better', approach: 'AVL / Red-Black Tree rotations.', time: 'O(log N)', space: 'O(N)', bottleneckOrWin: 'Hard to extend to implicit sequence cut/paste/reverse.' },
    optimal: { label: 'Optimal', approach: 'Randomized priority Treap with split() and merge().', time: 'O(log N) expected', space: 'O(N)', bottleneckOrWin: 'Compact, bug-resistant, and natively supports ropes/lazy reversals.' },
    codeLevelDfd: 'Node(key, randPri, sz) → split(t, k) returns [L, R] → merge(a, b) keeps higher priority as root → pull(sz).',
    realWorldUseCases: ['Text editor rope buffers & dynamic sequence slices', 'Order-statistic sets and versioned persistent trees'],
    challengesFaced: ['Forgetting to call `pull(t)` after every split/merge child reassignment.'],
  },
  'miller-rabin-crt': {
    algorithmId: 'miller-rabin-crt',
    brute: { label: 'Brute Force', approach: 'Trial division up to √N.', time: 'O(√N)', space: 'O(1)', bottleneckOrWin: 'Takes centuries on 64-bit numbers.' },
    better: { label: 'Better', approach: 'Fermat primality test a^(n-1) ≡ 1 (mod n).', time: 'O(k log³ N)', space: 'O(1)', bottleneckOrWin: 'Fooled by Carmichael numbers like 561.' },
    optimal: { label: 'Optimal', approach: 'Deterministic-base BigInt Miller-Rabin + CRT recombination.', time: 'O(k log³ N)', space: 'O(1)', bottleneckOrWin: '100% accurate across all 64-bit integers.' },
    codeLevelDfd: 'Factor n-1=d·2^s → BigInt modPow(a, d, n) → square s-1 times watching for n-1 → catch non-trivial sqrt(1).',
    realWorldUseCases: ['TLS/RSA cryptographic prime generation', 'Large modular arithmetic & distributed hash ring sizing'],
    challengesFaced: ['Using JS IEEE-754 Numbers instead of BigInt causes silent precision loss past 2^53.'],
  },
  'fft-ntt-convolution': {
    algorithmId: 'fft-ntt-convolution',
    brute: { label: 'Brute Force', approach: 'Double loop computing c[i+j] += a[i] * b[j].', time: 'O(N²)', space: 'O(N)', bottleneckOrWin: 'TLEs past degree 20,000.' },
    better: { label: 'Better', approach: 'Karatsuba divide-and-conquer polynomial multiply.', time: 'O(N^1.585)', space: 'O(N)', bottleneckOrWin: 'Still far slower than N log N at scale.' },
    optimal: { label: 'Optimal', approach: 'Iterative Cooley-Tukey FFT (or exact NTT mod 998244353).', time: 'O(N log N)', space: 'O(N)', bottleneckOrWin: 'Turns convolution into linear pointwise multiplication.' },
    codeLevelDfd: 'Pad to power of 2 → bit-reverse permute → butterfly FFT forward → pointwise multiply → inverse FFT → round.',
    realWorldUseCases: ['Audio/image DSP convolution filters', 'Big-integer multiplication & wildcard string matching'],
    challengesFaced: ['Forgetting to round or divide by N during inverse FFT.', 'Float precision drift on huge coefficients (use NTT).'],
  },
  'closest-pair-geometry': {
    algorithmId: 'closest-pair-geometry',
    brute: { label: 'Brute Force', approach: 'Compare every pair (i, j) of 2D points.', time: 'O(N²)', space: 'O(1)', bottleneckOrWin: '10^10 checks for 10^5 points.' },
    better: { label: 'Better', approach: 'Grid bucketing or KD-Tree heuristic.', time: 'O(N) avg / O(N²) worst', space: 'O(N)', bottleneckOrWin: 'Degrades on adversarial clustered inputs.' },
    optimal: { label: 'Optimal', approach: 'Divide & Conquer on X + bounded 7-neighbor Y-strip.', time: 'O(N log N)', space: 'O(N)', bottleneckOrWin: 'Provable worst-case O(N log N).' },
    codeLevelDfd: 'Sort by x → recurse left/right for d → filter |dx| < d → sort strip by y → break when dy ≥ d.',
    realWorldUseCases: ['Collision detection & air-traffic separation alerts', 'Geospatial nearest-neighbor clustering'],
    challengesFaced: ['Using `Math.sqrt` inside inner loops instead of squared distance comparisons.'],
  },
  'boyer-moore-fisher-yates': {
    algorithmId: 'boyer-moore-fisher-yates',
    brute: { label: 'Brute Force', approach: 'HashMap frequency count / biased `sort(() => Math.random()-0.5)`.', time: 'O(N) / O(N log N)', space: 'O(N)', bottleneckOrWin: 'Extra O(N) memory or skewed permutation distribution.' },
    better: { label: 'Better', approach: 'Sort array to find median/majority candidate.', time: 'O(N log N)', space: 'O(1)', bottleneckOrWin: 'Unnecessary sorting log factor and mutates input.' },
    optimal: { label: 'Optimal', approach: 'Boyer-Moore pair cancellation + verification pass; Fisher-Yates backward swap.', time: 'O(N)', space: 'O(1)', bottleneckOrWin: 'Exact streaming majority & provably uniform 1/N! shuffle.' },
    codeLevelDfd: 'Vote: count==0→adopt cand, match→+1, diff→-1 → pass 2 verify freq>N/2. Shuffle: i=n-1..1 swap(i, rand(0..i)).',
    realWorldUseCases: ['High-volume log/stream heavy-hitter exact check', 'Gaming card decks, A/B splits & randomized pivot selection'],
    challengesFaced: ['Omitting the verification pass when majority is not guaranteed.', 'Picking `j ∈ [0, n-1]` instead of `[0, i]` breaks Fisher-Yates uniformity!'],
  },
};
