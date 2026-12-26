import { FRONTIER_14_TUTOR_GUIDES } from '../../src/data/algorithmsFrontierMeta.ts';
import { MIT_6851_TUTOR_GUIDES } from '../../src/data/algorithmsMit6851Pack.ts';
import { GRAPH_MASTERY_A_TUTOR_GUIDES } from '../../src/data/algorithmsGraphMasteryPartA.ts';
import { GRAPH_MASTERY_B_TUTOR_GUIDES } from '../../src/data/algorithmsGraphMasteryPartB.ts';
import { GRAPH_FRONTIER_TUTOR_GUIDES } from '../../src/data/algorithmsGraphFrontierPack.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALGORITHM_TUTOR_GUIDES } from '../../src/data/algorithmTutorGuides.ts';
import { MASTER_40_TUTOR_GUIDES } from '../../src/data/algorithmMasterMetadata.ts';
import { MASTER_40_COMPLEXITY_PROFILES, MASTER_BESPOKE_UPGRADE_SPECS } from '../../src/data/algorithmMasterMetadata.ts';

const expectedGuideIds = [
  'prefix-sum-hash',
  'two-pointers',
  'sliding-window',
  'binary-search',
  'fast-slow-pointers',
  'monotonic-stack',
  'tree-bfs-dfs',
  'heap-intervals',
  'graph-topo-sort',
  'dijkstra-shortest-path',
  'backtracking-trie',
  'dynamic-programming',
  'merge-sort-divide-conquer',
  'greedy-algorithms',
  'kadanes-algorithm',
  'cyclic-sort',
  'depth-first-search',
  'union-find-dsu',
  'bit-manipulation',
  'kmp-rabin-karp',
  'bellman-ford',
  'floyd-warshall',
  'tarjan-kosaraju-scc',
  'a-star-search',
  'max-flow-edmonds-karp',
  'prims-mst',
  'segment-tree-lazy',
  'fenwick-tree-bit',
  'binary-lifting-lca',
  'heavy-light-decomposition',
  'mos-algorithm',
  'z-algorithm',
  'manachers-algorithm',
  'aho-corasick',
  'suffix-array-lcp',
  'bitmask-dp',
  'digit-dp',
  'dp-on-trees-rerooting',
  'convex-hull-trick',
  'sieve-of-eratosthenes',
  'euclidean-extended-gcd',
  'modular-exponentiation',
  'convex-hull-graham-scan',
  'reservoir-sampling',
  'monotonic-deque',
  'zero-one-bfs',
  'bidirectional-bfs',
  'kruskals-mst',
  'bipartite-graph-coloring',
  'sweep-line-events',
  'dual-heaps-median',
  'lis-patience-sorting',
  'meet-in-the-middle',
  'quickselect'
];

test('algorithm tutor guides have complete, non-empty teaching contracts', () => {
  assert.equal(expectedGuideIds.length, 54, 'local guide inventory must contain all 54 explicitly maintained guides');
  assert.equal(Object.keys(MASTER_40_TUTOR_GUIDES).length, 40, 'master guide inventory must match its declared 40-guide contract');
  assert.equal(Object.keys(FRONTIER_14_TUTOR_GUIDES).length, 14);
  assert.equal(Object.keys(MIT_6851_TUTOR_GUIDES).length, 5);
  assert.equal(Object.keys(GRAPH_MASTERY_A_TUTOR_GUIDES).length, 7);
  assert.equal(Object.keys(GRAPH_MASTERY_B_TUTOR_GUIDES).length, 7);
  assert.equal(Object.keys(GRAPH_FRONTIER_TUTOR_GUIDES).length, 8);
  const expectedMergedGuideIds = [...new Set([
    ...expectedGuideIds,
    ...Object.keys(MASTER_40_TUTOR_GUIDES),
    ...Object.keys(FRONTIER_14_TUTOR_GUIDES),
    ...Object.keys(MIT_6851_TUTOR_GUIDES),
    ...Object.keys(GRAPH_MASTERY_A_TUTOR_GUIDES),
    ...Object.keys(GRAPH_MASTERY_B_TUTOR_GUIDES),
    ...Object.keys(GRAPH_FRONTIER_TUTOR_GUIDES),
  ])].sort();
  assert.deepEqual(Object.keys(ALGORITHM_TUTOR_GUIDES).sort(), expectedMergedGuideIds, 'merged guide inventory must equal local, master, frontier, MIT 6.851, Graph Mastery and Graph Frontier guide sources');
  for (const [key, guide] of Object.entries(ALGORITHM_TUTOR_GUIDES)) {
    assert.equal(guide.algorithmId, key, `algorithmId mismatch for ${key}`);
    for (const field of ['simpleAnalogy', 'interviewScript30s', 'chooseWhen', 'avoidWhen']) {
      assert.equal(typeof guide[field], 'string', `${key}: ${field} must be text`);
      assert.ok(guide[field].trim().length > 0, `${key}: ${field} must not be empty`);
    }
    assert.ok(Array.isArray(guide.followUpTwists), `${key}: followUpTwists must be an array`);
    assert.ok(guide.followUpTwists.length > 0, `${key}: add at least one learner follow-up twist`);
    for (const [index, twist] of guide.followUpTwists.entries()) {
      for (const field of ['question', 'invariantShift', 'complexityImpact']) {
        assert.equal(typeof twist[field], 'string', `${key} twist ${index}: ${field} must be text`);
        assert.ok(twist[field].trim().length > 0, `${key} twist ${index}: ${field} must not be empty`);
      }
    }
  }
});

test('high-risk algorithm tutor claims retain necessary assumptions and caveats', () => {
  const guides = ALGORITHM_TUTOR_GUIDES;
  assert.match(guides['backtracking-trie'].avoidWhen, /no universal N threshold/i);
  assert.match(guides['backtracking-trie'].followUpTwists.find(x => /N-Queens conflict/.test(x.question)).complexityImpact, /depends on implementation/i);
  assert.match(guides['dijkstra-shortest-path'].followUpTwists.find(x => /distinct shortest paths/.test(x.question)).complexityImpact, /strictly positive edge weights/i);
  assert.match(guides['two-pointers'].interviewScript30s, /excluding input and output/i);
  assert.match(guides['binary-search'].interviewScript30s, /candidate range of size R/i);
  assert.match(guides['prefix-sum-hash'].followUpTwists.find(x => /DIVISIBLE by K/i.test(x.question)).invariantShift, /K ≠ 0|non-zero K/i);
  assert.match(guides['prefix-sum-hash'].followUpTwists.find(x => /DIVISIBLE by K/i.test(x.question)).complexityImpact, /K = 0/i);
  assert.match(guides['sliding-window'].interviewScript30s, /validity is monotone/i);
  const streamQuery = Object.values(guides).flatMap(g => g.followUpTwists).find(x => /Stream of Characters/i.test(x.question));
  assert.ok(streamQuery, 'Stream of Characters follow-up should exist');
  assert.match(streamQuery.complexityImpact, /O\(matches\)/i);
  assert.match(streamQuery.invariantShift, /O\(L\) worst case per query/i);
  assert.match(guides['modular-exponentiation'].interviewScript30s, /sufficiently wide\/exact modular-multiply/i);
  assert.match(guides['modular-exponentiation'].avoidWhen, /reducing modulo M after an already-inexact multiplication is too late/i);
  assert.match(guides.quickselect.followUpTwists.find(x => /all-duplicate arrays/i.test(x.question)).complexityImpact, /3-way partitioning/i);
  assert.match(guides['floyd-warshall'].interviewScript30s, /not negative cycles/i);
  assert.match(guides['zero-one-bfs'].followUpTwists.find(x => /pushed into the deque more than once/i.test(x.question)).complexityImpact, /vertex can be re-enqueued/i);
  assert.match(guides['tree-bfs-dfs'].followUpTwists.find(x => /speed up Word Ladder/i.test(x.question)).complexityImpact, /not a universal bound/i);
  assert.match(guides['bellman-ford'].interviewScript30s, /negative cycles reachable from the chosen source/i);
  assert.match(guides['sieve-of-eratosthenes'].followUpTwists.find(x => /primes in/i.test(x.question)).complexityImpact, /base-prime list/i);
  assert.match(guides['mos-algorithm'].followUpTwists.find(x => /support point updates/i.test(x.question)).complexityImpact, /N \+ Q \+ U/i);
  assert.match(guides['z-algorithm'].interviewScript30s, /separator that cannot occur/i);
  assert.match(guides['manachers-algorithm'].followUpTwists.find(x => /sentinel characters/i.test(x.question)).invariantShift, /cannot occur in the input/i);
  assert.match(guides.quickselect.interviewScript30s, /expected recurrence is not a guaranteed half-size geometric series/i);
  assert.match(guides.quickselect.interviewScript30s, /recursive implementations also use stack space/i);
  assert.match(guides['prims-mst'].interviewScript30s, /indexed\/decrease-key heap/i);
  assert.match(guides['prims-mst'].followUpTwists.find(x => /Prim’s beat Kruskal/i.test(x.question)).complexityImpact, /explicit O\(V²\) edge storage/i);
  assert.match(guides['bellman-ford'].simpleAnalogy, /reachable vertices when no reachable negative cycle exists/i);
  assert.match(guides['bidirectional-bfs'].interviewScript30s, /irregular graphs do not have that universal bound/i);
  assert.match(guides['kmp-rabin-karp'].interviewScript30s, /collisions require verification/i);
  assert.match(guides['mos-algorithm'].followUpTwists.find(x => /reduce pointer movement/i.test(x.question)).complexityImpact, /not a fixed percentage/i);
  assert.match(guides['euclidean-extended-gcd'].followUpTwists.find(x => /integer overflow when computing/i.test(x.question)).complexityImpact, /final LCM fits/i);
  assert.match(guides['modular-exponentiation'].simpleAnalogy, /grows logarithmically/i);
  assert.match(guides['mos-algorithm'].followUpTwists.find(x => /reduce pointer movement/i.test(x.question)).complexityImpact, /not a fixed percentage/i);
  assert.match(guides['convex-hull-trick'].followUpTwists.find(x => /floating-point precision/i.test(x.question)).invariantShift, /fixed-width 64-bit products can still overflow/i);
  assert.match(guides['suffix-array-lcp'].followUpTwists.find(x => /Longest Common Substring/i.test(x.question)).invariantShift, /separator is absent from both strings/i);
  assert.match(guides['fenwick-tree-bit'].simpleAnalogy, /O\(log N\) steps/i);
  assert.match(guides['manachers-algorithm'].interviewScript30s, /separator absent from the input/i);
  assert.match(guides['bipartite-graph-coloring'].simpleAnalogy, /odd-length rivalry cycle/i);
  assert.match(guides['meet-in-the-middle'].simpleAnalogy, /match complementary sums/i);
  assert.match(guides['fast-slow-pointers'].simpleAnalogy, /different stopping conditions/i);
  assert.match(guides['monotonic-stack'].simpleAnalogy, /next-greater-to-the-right/i);
  assert.match(guides['mos-algorithm'].interviewScript30s, /supports efficient add\/remove operations/i);
  assert.match(guides['dual-heaps-median'].followUpTwists.find(x => /90th percentile/i.test(x.question)).invariantShift, /read `hi.top\(\)` as P90/i);
  assert.doesNotMatch(MASTER_40_TUTOR_GUIDES['linear-search'].interviewScript30s, /2–4×|2-4×/i);
  assert.match(MASTER_40_TUTOR_GUIDES['elementary-sorts'].interviewScript30s, /cutoff and exact integration are implementation-specific/i);
  assert.match(MASTER_40_TUTOR_GUIDES['quadtree-octree-spatial'].interviewScript30s, /worst-case traversal can be O\(N\)/i);
  assert.match(MASTER_40_TUTOR_GUIDES['bloom-filter'].interviewScript30s, /insert-only Bloom Filter/i);
  assert.match(MASTER_40_TUTOR_GUIDES['count-min-sketch'].interviewScript30s, /updates and queries take O\(d\) time/i);
  assert.match(MASTER_40_TUTOR_GUIDES['bwt-fm-index'].interviewScript30s, /rank is O\(1\)/i);
  assert.match(MASTER_40_TUTOR_GUIDES['buddy-memory-allocator'].interviewScript30s, /external fragmentation/i);
  assert.match(MASTER_40_TUTOR_GUIDES['lockfree-cas-rcu'].interviewScript30s, /not automatically wait-free/i);
  assert.match(MASTER_40_TUTOR_GUIDES['bplus-tree-storage'].interviewScript30s, /not a fixed guarantee/i);
  assert.match(MASTER_40_TUTOR_GUIDES['lsm-tree-compaction'].followUpTwists.find(x => /Size-Tiered Compaction/i.test(x.question)).invariantShift, /ratios depend on level sizing/i);
  assert.match(MASTER_40_TUTOR_GUIDES['hyperloglog'].interviewScript30s, /relative standard error/i);
  assert.match(MASTER_40_TUTOR_GUIDES['count-min-sketch'].interviewScript30s, /non-negative stream frequencies/i);
  assert.match(MASTER_40_TUTOR_GUIDES['buddy-memory-allocator'].interviewScript30s, /external fragmentation/i);
  assert.match(MASTER_40_TUTOR_GUIDES['lockfree-cas-rcu'].interviewScript30s, /not automatically wait-free/i);
  assert.match(MASTER_40_TUTOR_GUIDES['bplus-tree-storage'].interviewScript30s, /not a fixed guarantee/i);
  assert.match(MASTER_40_TUTOR_GUIDES['lsm-tree-compaction'].followUpTwists.find(x => /Size-Tiered Compaction/i.test(x.question)).invariantShift, /ratios depend on level sizing/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['quadtree-octree-spatial'].recursiveTimeBigO, /O\(N\) worst case/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['lockfree-cas-rcu'].recursiveTimeBigO, /implementation-dependent/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['bplus-tree-storage'].recursiveTimeBigO, /actual page count depends/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['buddy-memory-allocator'].tradeoffVerdict, /external fragmentation can still occur/i);
  assert.match(MASTER_BESPOKE_UPGRADE_SPECS['raft-paxos-consensus'].optimal.time, /quorum RTT/i);
  assert.match(MASTER_BESPOKE_UPGRADE_SPECS['crdt-gcounter-orset'].optimal.bottleneckOrWin, /storage\/network latency remains/i);
  assert.match(MASTER_BESPOKE_UPGRADE_SPECS['bloom-filter'].optimal.bottleneckOrWin, /insert-only use/i);
  assert.doesNotMatch(MASTER_40_TUTOR_GUIDES['consistent-hashing-dht'].interviewScript30s, /remaps ~100%/i);
  assert.match(MASTER_40_TUTOR_GUIDES['consistent-hashing-dht'].followUpTwists.find(x => /Virtual Nodes/i.test(x.question)).invariantShift, /depends on vnode count/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['hyperloglog'].recursiveSpaceBigO, /O\(m\) registers/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['lsm-tree-compaction'].iterativeTimeBigO, /O\(k\) plus level\/SSTable lookup/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['external-kway-merge'].recurrenceRelation, /merge fan-in/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['hash-table-probing'].recursiveSpaceBigO, /O\(1\) auxiliary state/i);
  assert.match(MASTER_40_COMPLEXITY_PROFILES['crdt-gcounter-orset'].iterativeTimeBigO, /no synchronous cross-region consensus/i);
  assert.match(MASTER_40_TUTOR_GUIDES['linear-search'].chooseWhen, /no universal size cutoff/i);
  assert.match(MASTER_40_TUTOR_GUIDES['elementary-sorts'].chooseWhen, /implementation-specific cutoff/i);
  assert.match(MASTER_40_TUTOR_GUIDES['linked-list-reversal'].interviewScript30s, /pointer invariants still need careful checks/i);
  assert.match(MASTER_40_TUTOR_GUIDES['skip-list'].interviewScript30s, /careful CAS and reclamation design/i);
  assert.match(MASTER_40_TUTOR_GUIDES['hash-table-probing'].interviewScript30s, /Implementations choose their own resize threshold/i);
  assert.match(MASTER_40_TUTOR_GUIDES['trie-prefix-autocomplete'].interviewScript30s, /O\(L\) expected time when child access is O\(1\)/i);
  assert.match(MASTER_40_TUTOR_GUIDES['external-kway-merge'].interviewScript30s, /initial run count and merge fan-in/i);
  assert.match(MASTER_40_TUTOR_GUIDES['aries-wal-recovery'].followUpTwists.find(x => /Compensation Log Record/i.test(x.question)).complexityImpact, /how often recovery is interrupted/i);
  assert.match(MASTER_40_TUTOR_GUIDES['sql-joins-volcano'].interviewScript30s, /expected O\(R \+ S\)/i);
  assert.match(MASTER_40_TUTOR_GUIDES['sql-joins-volcano'].followUpTwists.find(x => /Vectorized Execution/i.test(x.question)).complexityImpact, /depend on operator, data layout, and hardware/i);
  assert.match(guides['kmp-rabin-karp'].followUpTwists.find(x => /Shortest Palindrome/i.test(x.question)).invariantShift, /separator absent from s/i);
  assert.match(guides['sweep-line-events'].interviewScript30s, /Ignore empty intervals/i);
});
