# Full Application Content & Completeness Audit

**Scope:** Deep programmatic completeness scan across all static content datasets (`src/data/`, `src/features/topics/data/`, `src/features/dsa-games/data/`, `src/features/ai-academy/data/`, `src/features/fde-academy/`, `shared/`, and `server/seed/`).  
**Honesty note:** Structural completeness, cross-link parity, and executable checks do **not** replace human semantic review across all ~1.7M words. Per [`docs/learning-content-quality-audit.json`](learning-content-quality-audit.json), unassessed secondary surfaces remain honestly labeled `not_assessed`.

---

## 1. Verified Dataset Inventory & Structural Completeness

| Surface / Dataset | Count | Structural Check | Result |
| --- | ---: | --- | --- |
| Registered `TopView` surfaces | 27 | `audit:learning-surfaces` & `audit:learning-content` | PASS (`473` unique paths, `53` test files) |
| Static content files scanned for empty strings / placeholders | 206 | Empty `explanation`/`summary`/`mentalModel`/`tagline`/`coreIdea`/`plainEnglish`/`whatIs`/`analogy`/`title`/`prompt`, `FIXME`/`TBD`/`COMING SOON` | **0 empty fields, 0 placeholder tokens** |
| Curriculum Topics (`CURRICULUM_TOPICS`) | 22 | Blueprints, analogies, `whenToUse`/`whenNotToUse`, bug traps, brute & optimal code | **22 / 22 complete** |
| Complete DSA Course Lessons (`DSA_COMPLETE_LESSONS`) | 23 | Key terms, concepts, method, deep dive, worked example, code, traces | **23 / 23 complete** (dense sentences split) |
| Senior Mastery Guide (`seniorMasteryGuide.json`) | 20 topics, 12 SD core, 15 apps, 12 custom DS, 450 bank | Schema parity vs source HTML + 85 technical errata + simplified `whatIs` | **100% parity** |
| 9-Book Teaching Lenses (`teachingReferenceLenses.ts`) | 9 writers, 22 DSA, 12 SD, 12 acronyms | Original plain-English study lenses (Bhargava, Wengrow, Karumanchi, Christian & Griffiths, Cormen, Alex Xu Vol. 1, Vitillo, Kleppmann, Gaurav Sen) | **100% coverage** |
| Core Array & Boyer-Moore Java Guide (`coreArrayPatternsGuide.ts`) | 13 patterns, 12 LC classics | Executable `javac`/`java` tests + `plainWhy` + `example` + `lineByLine` | **13 / 13 pass & explained** |
| Core Linked Problems Deep Dive (`coreLinkedProblemsDeepDive.ts`) | 7 cards (`#1`, `#41`, `#49`, `#53/#169`, `#128`, `#238`, `#560`) | Constraints, dry-run tables, overflow/mutation/sentinel caveats, T1/T2 twist answers | **7 / 7 complete** |
| Classic Lab Problems (`PROBLEMS`) | 23 | `topicQuizId` → `SEED_TOPIC_QUIZZES`, `patternId`/`topicQuizId` → `TOPIC_RESOURCES`, signals & summary | **23 / 23 mapped** (fixed 18 broken quiz routes & 8 missing resource matches!) |
| Topic Pattern Quizzes (`SEED_TOPIC_QUIZZES`) | 13 | Previously only 5 (18 problems silently fell back to Sliding Window!) | **Expanded 5 → 13 (`0` broken)** |
| Concept Academy Resources (`TOPIC_RESOURCES`) | 11 | Previously only 4 (13 problems silently fell back to Arrays & Hashing!) | **Expanded 4 → 11 (`0` broken)** |
| Visual Algorithms Catalog (`ALGORITHMS_CATALOG`) | 135 | Unique IDs, Python/JS/Java templates, `coreIdea`, `loopInvariant`, `whenToUse`, `whenItFails`, `linkedProblemSlugs` | **135 / 135 templates & linked problems** (`108 → 113 → 127 → 135`, `0` stubs) |
| 28-Pattern Roadmap (`DSA28_PATTERNS`) | 28 patterns / 168 problems | Summaries & problem counts | **28 / 28 complete** |
| System Design Handbook (`systemDesignHandbookData.ts`) | 10 case studies, 18 HLD, 24 OOP, 12 arch, 10 DS | `plainEnglish` coverage | **Complete** |

---

## 2. Critical Real Bugs Found & Fixed in This Deep Audit

1. **Silent wrong-quiz routing on 18 / 23 Classic Lab problems:** `SEED_TOPIC_QUIZZES` contained only 5 topics (`sliding-window`, `monotonic-stack`, `binary-search-answer`, `graph-topo-sort`, `dp-1d`), so clicking **Topic Pattern Quiz** on `#1 Two Sum`, `#560 Subarray Sum Equals K`, `#146 LRU Cache`, `#200 Number of Islands`, `#207 Course Schedule`, `#215 Kth Largest Element`, `#102 Binary Tree Level Order`, `#70 Climbing Stairs`, etc. silently fell back to the **Sliding Window** quiz. Added 8 real topic quizzes (`arrays-hashing`, `two-pointers`, `linked-lists`, `binary-search`, `graphs-dfs-bfs`, `trees-dfs-bfs`, `heaps-intervals`, `dynamic-programming`) and corrected 10 mismatched `topicQuizId` fields across [`src/data/problems.ts`](../src/data/problems.ts), [`src/data/topInterviewProblemsB.ts`](../src/data/topInterviewProblemsB.ts), and [`src/data/topInterviewProblemsC.ts`](../src/data/topInterviewProblemsC.ts).
2. **Silent wrong-resource fallback on 13 / 23 Classic Lab problems:** `TOPIC_RESOURCES` only covered 4 topics, causing `ConceptAcademyDrawer` to silently show `arrays-hashing` on `#42 Trapping Rain Water`, `#15 3Sum`, `#11 Container With Most Water`, `#206 Reverse Linked List`, `#141 Linked List Cycle`, `#33 Search Rotated Sorted Array`, `#200 Number of Islands`, `#207 Course Schedule`, `#215 Kth Largest Element`, `#102 Binary Tree Level Order`, `#53 Maximum Subarray`, `#70 Climbing Stairs`, and `#198 House Robber`. Added 7 missing resources (`two-pointers`, `linked-lists`, `dynamic-programming`, `binary-search`, `graphs-dfs-bfs`, `trees-dfs-bfs`, `heaps-intervals`) to [`src/data/academyResources.ts`](../src/data/academyResources.ts), and renamed the misleading tab label `'100% Sub-Concepts'` → `'Core Sub-Concepts'` in [`src/components/cognitive/ConceptAcademyDrawer.tsx`](../src/components/cognitive/ConceptAcademyDrawer.tsx).
3. **3 catalog algorithms missing practice links:** Added `linkedProblemSlugs` to `li-chao-tree` ([`src/data/algorithmsFrontierPartA.ts`](../src/data/algorithmsFrontierPartA.ts)), `miller-rabin-crt`, and `fft-ntt-convolution` ([`src/data/algorithmsFrontierPartB.ts`](../src/data/algorithmsFrontierPartB.ts)).
4. **8-area UX, accuracy & mobile viewport fixes** (drawer overlay, bottom nav clipping, `PracticeInGameBar` truncation/overflow, DSA-first nav ordering, gated admin DB sync controls, telemetry clarity, Binary Search first exercise, Prefix Sum Count vs Longest separation + verified `nums=[1,-1,1,1]` trace `k=1 → 5, k=0 → 2`, Dijkstra `O((V+E) log V)`, weak heatmap starter links, analogy deduplication, numeric `1–5` self-rating controls).

---

## 3. Second-Pass Semantic Analysis & Real Correctness Fixes (61+ Fixes)

A dedicated semantic audit across 9 DSA algorithm packs and 8 Systems/DB/OS/DevOps/OOD data files identified and resolved:

### DSA Algorithm Packs (26 fixes + 14×3-frame expansion)
- **Bellman-Ford Java** (`src/data/algorithmsAdvGraphs.ts`): Added `d[e[0]] < 1_000_000_000` reachability guard so unreachable negative edges do not corrupt distances or trigger false negative-cycle reports.
- **Floyd-Warshall Py/JS/Java** (`src/data/algorithmsAdvGraphs.ts`): Added `< INF` guards so `INF + (-w) < INF` cannot relax unreachable pairs.
- **D&C DP `minKPartitionCost` Py/JS** (`src/data/algorithmsFrontierPartA.ts`): Initialized rows with `Infinity` and started `solve` at index `g` to enforce strictly non-empty partitions (e.g., `[-5, 5], k=2` returns `50` instead of `0`).
- **Extended GCD JS** (`src/data/algorithmsAdvMathRand.ts`): Switched `Math.floor(a / b)` → `Math.trunc(a / b)` so Bezout coefficients match JS truncation semantics on negative inputs.
- **Mod Exponentiation JS** (`src/data/algorithmsAdvMathRand.ts`): Initialized `res = 1n % m` and normalized negative bases `((b % m) + m) % m` (fixes `mod === 1` returning `1`).
- **Convex Hull JS** (`src/data/algorithmsAdvMathRand.ts`): Deduplicated input points so identical-point inputs return `[[x, y]]` instead of `[]`.
- **Kruskal Python** (`src/data/algorithmsSpecialistPack.ts`): Added `n <= 1` return `0` guard (matching JS/Java).
- **2-SAT** (`src/data/algorithmsFrontierPartA.ts`): Resolved Tarjan (`comp[2x] < comp[2x+1]`) vs Kosaraju (`>`) sign contradiction.
- **Binary Lifting frame 1** (`src/data/algorithmsAdvTrees.ts`): Fixed `up[6][2]` from `0` to `-1` (above root; node 6 has depth 3).
- **Tree Rerooting Python** (`src/data/algorithmsAdvDp.ts`): Fixed `ans[0] +=` → `ans[u] +=`.
- **Lazy Segment Tree Py/JS** (`src/data/algorithmsAdvTrees.ts`): Guarded empty array construction (`n == 0`) and switched Java midpoint to `l + (r - l) / 2`.
- **Complexity, links & caveats:** Fixed Edmonds-Karp space (`O(V²)` matrix), Myers Diff trace space (`O(D²)`), Dijkstra frame 5 (`O((V + E) log V)`), Kasai lemma (`LCP[rank[i + 1]]`), Java `Integer.compare`, Merge Sort title (`Merge Sort (Divide & Conquer)`), and Euler Tour LCA slug (`lowest-common-ancestor`).
- **14 frontier/specialist algorithms expanded to 3 step-by-step animated frames each:** `108 / 108` catalog entries now ship with **3+ frames**, Python/JS/Java templates, and linked practice problems.

### Systems, Database, DevOps, OS & OOD (35 fixes)
- **Broken quiz distractor** (`src/data/databaseInternalsData.ts`, `q-cdc-dual-write`): Replaced factually correct option `b` with a genuine misconception (claiming dual writes form a single atomic ACID transaction).
- **100× capacity-math contradiction** (`src/data/systemDesignHandbookData.ts`): Clarified URL Shortener preset distinguishes redirect log volume (~1.1 PB / 5 yr 3×) from new-link metadata (~11 TB at 100:1 R:W).
- **Quorum / DynamoDB accuracy** (`src/data/databaseInternalsData.ts`, `src/data/systemDesignMasterRoadmapData.ts`): Scoped `W + R > N` to replica overlap under strict non-sloppy quorums (not unconditional linearizability), clarified AWS DynamoDB is leader-based per partition, and updated Raft odd-node wording (`typically use`).
- **Inverted Terraform drift command** (`src/data/devopsCloudCurriculumData.ts`, Incident 03): Changed `terraform plan -refresh-only` → `terraform plan` and flipped diff signs to match restoring `35.235.240.0/20`.
- **PG, Security, K8s & OOD accuracy:** Scoped RLS guarantees (`FORCE ROW LEVEL SECURITY`, `BYPASSRLS`), marked `uuidv7()` as PG 18+, changed `statement_timeout = '30s'` → `'0'` for `CREATE INDEX CONCURRENTLY`, noted `184,920 × 8 KiB ≈ 1.41 GiB`, noted CodeCommit/CSR deprecation & Terraform 1.10+ native S3 lockfile, qualified Blue-Green/Shadow/HTTP 302/Singleton/Prototype/`IdempotentGateway` claims, fixed Flyweight key collision (`name + ":" + color`), clarified JVM `klass` pointer & `CrashLoopBackOff` pod status, and noted fixed 32-bit ISA on `PC <- PC + 4`.

---

## 4. Backlog Cleared & MIT 6.851 Advanced Data Structures Added

All four backlog waves and all five MIT 6.851 reference topics are now implemented and verified:

1. **Literal JS asymptotic bounds:** Upgraded `zero-one-bfs`, `dual-heaps-median`, `a-star-search`, `prims-mst`, `max-flow-edmonds-karp`, `aho-corasick`, and `huffman-coding` (both readable templates and interactive challenge `solutionCode`) from `.sort()`/`.shift()`/`.splice()` to `O(1)` `Int32Array`/index-pointer deques & queues and `O(log N)` binary heaps; switched `quickselect` JS template & challenge to a randomized pivot (`Math.random()`).
2. **Verified problem packs expanded (`245 → 273` directories, `0` skipped):** Authored and verified **27 deterministic missing problems** across `two-pointers`, `greedy`, `bit-manipulation`, `bst`, `backtracking`, `prefix-sum`, `intervals`, `graphs`, `hashing`, `stack-queue`, and `advanced-data-structures` (including `MyHashMap`, `StockSpanner`, `LFUCache`, `Twitter`, `NumArray`, `NumMatrix`, `SegmentTree`, `FenwickTree`, `Skiplist`, `UndergroundSystem`, `AllOne`, `Employee Free Time`, and `Clone Graph`), plus **`insert-delete-getrandom-o1`** verified deterministically via the new `randomized_set` invariant checker in [`scripts/verify-verified-content.py`](../scripts/verify-verified-content.py) (`201` cases passing across Python & Java brute/optimal).
3. **Problem Bank consolidation:** Created [`src/data/unifiedProblemExplorer.ts`](../src/data/unifiedProblemExplorer.ts) and [`src/components/interview/UnifiedProblemExplorer.tsx`](../src/components/interview/UnifiedProblemExplorer.tsx) merging all 5 overlapping roadmap sheets (`852` rows → **`557` unique problems**, `295` duplicates collapsed, `136` multi-sheet high-ROI problems flagged) as the default tab inside `roadmap` while preserving all legacy sheet deep-links and back-links.
4. **Deep-link wiring complete:** Wired `GLOBAL_SEARCH_NAVIGATE_EVENT` + `consumePendingGlobalSearchTarget` listeners in [`NGramFuzzyStudio.tsx`](../src/components/fuzzy/NGramFuzzyStudio.tsx) (plus `initialModuleId` on [`FuzzyCurriculumTrack.tsx`](../src/components/fuzzy/FuzzyCurriculumTrack.tsx)), [`AIEngineeringAcademy.tsx`](../src/features/ai-academy/components/AIEngineeringAcademy.tsx), and [`FdeEngineeringAcademy.tsx`](../src/features/fde-academy/FdeEngineeringAcademy.tsx).
5. **MIT 6.851 Advanced Data Structures (`108 → 113` catalog algorithms):** Added [`src/data/algorithmsMit6851Pack.ts`](../src/data/algorithmsMit6851Pack.ts) with complete runnable **Java, JavaScript, and Python** implementations, 3 animated frames each, tutor guides, upgrade ladders, and interactive JS practice challenges:
   - `dynamic-lca` — inspired by `6851-2021/Dynamic-LCA` (online binary lifting + Gabow multilevel `O(1)` LCA / `O(log N)` amortized insert overview)
   - `cache-oblivious-veb-layout` — inspired by `6851-2021/Cache-Oblivious-Data-Structures` (recursive van Emde Boas BST layout + cache-oblivious matrix walk)
   - `dynamic-euler-tour-tree` — inspired by `arXiv:1810.10738` (Batch-Parallel Euler Tour Trees via join/split skip lists; fuzz-tested 300 ops Python & 250 ops Java against BFS)
   - `xy-fast-trie` — inspired by `6851-2021/predecessor-java` (Willard `w`-bit X-Fast Trie + Y-Fast Trie `O(N)` space indirection)
   - `range-tree-2d` — inspired by `6851-2021/range-trees-visualization` (2D Orthogonal Range Tree + fractional cascading upgrade)

**Remaining explicit non-goal:** `verificationStatus` remains honestly `not_assessed` across `27 / 27` `TopView` surfaces in [`docs/learning-content-quality-audit.json`](learning-content-quality-audit.json) pending independent human semantic sign-off (never fabricated by automation).

---

## 5. Six-Pillar Pedagogical Consistency Audit & Improvements

Every core DSA learning item was audited against the six learning pillars (**Explain**, **Understand**, **Visualize**, **Animate**, **Simulate / Playground**, and **Curriculum · 28 Patterns** linkage):

| Surface / Dataset | Count | Explain | Understand | Visualize | Animate | Simulate / Lab | Curriculum · 28-Pattern Link |
| --- | ---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Curriculum Topics (`CURRICULUM_TOPICS`) | 22 | 22/22 (`mentalModelSteps`, `eli5Analogy`) | 22/22 (`whenToUse`/`whenNotToUse`, `coreInvariant`, `commonBugsAndTraps`) | 22/22 (`visualizer`, DFD diagram) | 22/22 (dry-run stepper + Visualizer tab) | 22/22 (`problemLadder`, brute/optimal code) | **22/22** via [`sixPillarLearningMap.ts`](../src/data/sixPillarLearningMap.ts) & [`SixPillarLearningBar.tsx`](../src/components/shared/SixPillarLearningBar.tsx) |
| 28-Pattern Roadmap (`DSA28_PATTERNS` + `DSA28_TRICKY_TEMPLATES`) | 28 | 28/28 (`summary`, `mentalModel`, `triggerSignals`) | **28/28** Python/TS/Java templates (**expanded `16 → 28`**) | 28/28 (linked visual stage) | 28/28 (linked 3+ frame algo animation) | 28/28 (linked interactive JS lab) | **28/28** linked to Curriculum & Algo Lab |
| Algorithms Catalog (`ALGORITHMS_CATALOG`) | 113 | 113/113 (`ALGORITHM_TUTOR_GUIDES`, `coreIdea`) | **113/113 JS, 113/113 Python, 113/113 Java (`0` stubs!)** | 113/113 visual payloads | 113/113 (`3+` frames each) | 113/113 (`ALL_PRACTICE_CHALLENGES`) | **113/113** linked to Curriculum & 28 Patterns |
| Complete DSA Course (`DSA_COMPLETE_LESSONS`) | 23 | 23/23 (`mentalModel`, `keyTerms`) | 23/23 (`concepts`, `recognition`, `method`) | 23/23 (`workedExample`) | 23/23 (`traceExercises`) | 23/23 (`codeExamples`, `assessment`) | Cross-linked from Curriculum Chapters |

### Concrete Improvements Landed in This Wave
1. **Completed 28/28 Pattern Code Templates (`src/data/dsa28PatternTemplates.ts`):** Added complete **Python, TypeScript, and Java** templates (with `whenToUse`, `keyInvariant`, `complexity`, and `commonPitfalls`) for the 12 core patterns that previously lacked templates (`#1`, `#3`, `#4`, `#5`, `#7`, `#8`, `#9`, `#10`, `#11`, `#17`, `#20`, `#21`). Existing `hasTrickyTemplate` badges stay intact to distinguish tricky vs. core patterns.
2. **Eliminated ALL remaining Python & Java catalog stubs (`0` stubs across JS, Python, and Java):**
   - `hyperloglog` ([`src/data/algorithmsMasterAdvancedPack.ts`](../src/data/algorithmsMasterAdvancedPack.ts)): Full Python (`hll_estimate` + `hll_merge`) and Java (`class HyperLogLog`) implementations, plus added the Murmur3 `fmix32` avalanche finalizer across Python, JS, and Java so all three match `solutionCode` (`403` estimate on `u0..u499` at `p=6` across all three languages).
   - `buddy-memory-allocator` ([`src/data/algorithmsMasterAdvancedPack.ts`](../src/data/algorithmsMasterAdvancedPack.ts)): Full Python (`class BuddyAllocator`) and Java (`class BuddyAllocator` with `TreeSet` free lists and XOR buddy coalescing) implementations.
   - `raft-paxos-consensus` ([`src/data/algorithmsMasterSystemsPack.ts`](../src/data/algorithmsMasterSystemsPack.ts)): Full Python (`raft_elect_and_commit`) and Java (`class RaftNode`) implementations.
   - **All 57 remaining condensed Java templates expanded** across 10 catalog packs (`algorithmsMasterCorePack`, `algorithmsAdvTrees`, `algorithmsAdvGraphs`, `algorithmsAdvStrings`, `algorithmsAdvDp`, `algorithmsAdvMathRand`, `algorithmsFrontierPartA`, `algorithmsFrontierPartB`, `algorithmsMasterSystemsPack`, `algorithmsMasterAdvancedPack`), plus wrapped pre-existing standalone `insert()` in `trie-prefix-autocomplete` inside `class TrieAutocomplete`. All 57 new classes compile together under `javac` and pass runtime smoke assertions.
3. **Unified 6-Pillar Navigation Bar across all 3 core DSA studios:**
   - Created [`src/data/sixPillarLearningMap.ts`](../src/data/sixPillarLearningMap.ts) (canonical bidirectional map covering all `22` Curriculum topics, `28` Patterns, and `113` Algorithms; `0` invalid/missing links) and registered it in [`docs/learning-surface-registry.json`](learning-surface-registry.json).
   - Created [`src/components/shared/SixPillarLearningBar.tsx`](../src/components/shared/SixPillarLearningBar.tsx) and mounted it in [`TheoryMentalModelPane.tsx`](../src/features/topics/components/TheoryMentalModelPane.tsx), [`Patterns28RoadmapView.tsx`](../src/components/Patterns28RoadmapView.tsx), and [`AlgorithmsStudio.tsx`](../src/components/algorithms/AlgorithmsStudio.tsx) with direct 1-click actions for Explain, Understand, Visualize, Animate, Simulate, and Pattern/Curriculum switching.

### Honest Remaining Gaps (App-Wide)
- **`ALGORITHMS_CATALOG` code parity:** **`113 / 113` prior catalog entries** compile cleanly under `javac` (`0` errors, `0` stubs, `0` snippets `<= 6` lines), plus **`14 / 14` Graph Mastery** (`113 → 127`) and **`8 / 8` Graph Frontier** (`127 → 135`) verified across JS, Python, and Java — **`135 / 135`** total with `0` stubs.
- **Automated surface test coverage:** **`27 / 27` `TopView` surfaces** now map to automated tests (`53` test files registered) after adding [`surface-integrity-p0.test.mjs`](../tests/content-authoring/surface-integrity-p0.test.mjs) and [`surface-integrity-p1-p2.test.mjs`](../tests/content-authoring/surface-integrity-p1-p2.test.mjs).
- **Content-quality audit certification (requires human review):** `6 / 27` core/P0 `TopView` surfaces (`start`, `algorithms`, `workspace`, `roadmap`, `system-design`, `db-internals`) are marked `contentStatus: topic_review_in_progress`, while `21 / 27` remain `not_assessed` and **`27 / 27` keep `verificationStatus: not_assessed`** in [`docs/learning-content-quality-audit.json`](learning-content-quality-audit.json) — automated tests do not substitute for human semantic sign-off.
- **`content/verified/` coverage:** **`273 / 273`** problem directories verified with **`0` skipped** (`insert-delete-getrandom-o1` is deterministically verified via `randomized_set` in [`scripts/verify-verified-content.py`](../scripts/verify-verified-content.py)).

---

## 6. Complete 11-Domain Graph Theory & Algorithms Coverage (`113 → 127`)

Added [`src/data/algorithmsGraphMasteryPartA.ts`](../src/data/algorithmsGraphMasteryPartA.ts) (Domains 1–6, 7 algorithms) and [`src/data/algorithmsGraphMasteryPartB.ts`](../src/data/algorithmsGraphMasteryPartB.ts) (Domains 7–11, 7 algorithms) — each with runnable **Python**, **JavaScript**, **standalone `javac`-compilable Java class**, **3 animated step frames**, **tutor guide**, **upgrade ladder**, **interactive JS practice challenge**, and **`shared/brainCases.ts`** entry:

| Domain | New Algorithm IDs |
| --- | --- |
| 1. Fundamentals & Representations | `csr-graph-representation` |
| 2. Traversal & Search | `iddfs-ida-star` |
| 3. Shortest Paths | `spfa-dial-dag-shortest`, `yens-k-shortest-paths` |
| 4. Connectivity & Components | `dsu-rollback-block-cut` |
| 5. DAGs & Ordering | `dominator-tree-dag-dp` |
| 6. Spanning Trees | `boruvka-second-mst-dmst` |
| 7. Network Flow & Cuts | `min-cost-max-flow`, `stoer-wagner-min-cut` |
| 8. Graph Matching & Covering | `edmonds-blossom-matching` |
| 9. Cycles, Tours & Permutations | `brent-cycle-de-bruijn` |
| 10. Tree-Specific Graph Algorithms | `dsu-on-tree-sack` |
| 11. Advanced & Applied Graph Theory | `graph-coloring-welsh-powell`, `pagerank-brandes-community` |

Verified **`14/14` JS practice**, **`14/14` Python**, and **`14/14` Java** assertions passing on the first run; total catalog expanded to **`127 / 127`** across JS, Python, and Java with `0` stubs.

---

## 7. Standalone Advanced Graph Frontier Pack (`127 → 135`)

Added [`src/data/algorithmsGraphFrontierPack.ts`](../src/data/algorithmsGraphFrontierPack.ts) extracting 8 standalone advanced graph algorithms with runnable **Python**, **JavaScript**, **standalone `javac`-compilable Java class**, **3 animated step frames**, **tutor guide**, **upgrade ladder**, **interactive JS practice challenge**, and **`shared/brainCases.ts`** entry:

| Algorithm ID | Category | Key Fix Verified |
| --- | --- | --- |
| `push-relabel-max-flow` | Advanced Graph Algorithms | Passing across Py / JS / Java |
| `gomory-hu-tree` | Advanced Graph Algorithms | Gusfield tree test expectation aligned (`[[1,0,5],[2,1,5],[3,1,4]]`) |
| `edmonds-chu-liu-dmst` | Advanced Graph Algorithms | Passing across Py / JS / Java |
| `lengauer-tarjan-dominators` | Advanced Graph Algorithms | Reset `cnt = 0` inside Java `immediateDominators` for safe reuse |
| `brandes-betweenness-centrality` | Advanced Graph Algorithms | Passing across Py / JS / Java |
| `ahu-tree-isomorphism` | Range Queries & Advanced Trees | Passing across Py / JS / Java |
| `louvain-spectral-clustering` | Advanced Graph Algorithms | Switched Py / JS / Java + `solutionCode` to synchronous sweep keeping current label on max-count tie (`[0,0,0,3,3,3]`) |
| `link-cut-tree` | Range Queries & Advanced Trees | Passing across Py / JS / Java |

Verified **`8/8` JS template**, **`8/8` JS practice `solutionCode`**, **`8/8` Python**, and **`8/8` Java (`javac` + runtime)** assertions passing; total catalog is now **`135 / 135`** across JS, Python, and Java with `0` stubs.


