# Work plan to 100%: topologically sorted and prioritized

This plan is generated from a dependency graph of 42 tasks. The order comes from Kahn's algorithm with a priority queue: a task appears only after everything it depends on, and among the tasks that are ready, the lowest priority number (most urgent) goes first. Priority 1 is most urgent; 5 is least.

## What "100%" means

Every task in the table below is done, and all of these hold at the same time:

- All 293 inventory problems have brute-force and optimal solutions in Python and Java, verified by `scripts/verify-verified-content.py`.
- The advanced and probabilistic guides pass their audits in Python and Java.
- Lint, type check, and the production build pass, and the security items in the repo review are resolved.
- The PR is merged to `main`, and every audit runs in CI.

Stretch goals G3 and G4 are not required for 100%. They extend the guides beyond the inventory.

## Blockers that need you

- **D1, D2 (decisions):** whether to connect verified content to the app, and the sandbox policy for learner code.
- **E1 (environment):** package installs are disabled for this account. Without them, lint, type checking, and the build cannot run, so F2 and everything after it are blocked.

## Status at the time of writing

- Verified inventory problems: 90 of 293 (matched by title, so this is approximate).
- Remaining: 203 problems across 17 topics, plus the tasks below.
- Required tasks: 40 (8 small, 20 medium, 12 large). Stretch tasks: 2.

## Ordered checklist

| # | ID | Pri | Size | Task | Depends on | Done when |
|---|---|---|---|---|---|---|
| 1 | D1 | P1 | S | Decide: connect content/verified to the app (src/data) or keep it separate | - | Written decision recorded in docs |
| 2 | D2 | P1 | S | Decide: sandbox policy for learner code (new Function in a worker vs README "no browser eval" rule) | - | Written decision; S7 follows it |
| 3 | E1 | P1 | S | Enable package installs for this account (npm/pip network setting) | - | npm install succeeds in the session |
| 4 | S3 | P1 | M | Move WebSocket auth token out of the query string (use a subprotocol or first message) | - | Pair WebSocket accepts token without query string; tests pass |
| 5 | C-binary-search | P2 | L | Verify remaining binary-search problems (14) in Python and Java | - | All 14 binary-search problems verified; audits pass; README status updated. Pure functions |
| 6 | C-heaps | P2 | M | Verify remaining heaps problems (9) in Python and Java | - | All 9 heaps problems verified; audits pass; README status updated. Pure top-k problems first; median stream needs I2 |
| 7 | F2 | P2 | M | Run lint, tsc and the Vite build (needs E1) | E1 | Lint, tsc and build pass, or each remaining error is listed with a reason |
| 8 | A1 | P2 | L | Connect verified content to the app (per D1) | D1, F2 | App shows verified problems with brute and optimal solutions; build passes |
| 9 | I1 | P2 | M | Verifier: input types for tree (level-order with nulls), linked list, and graph | - | Harness runs a tree/list/graph problem in Python and Java against brute force |
| 10 | C-binary-trees | P2 | L | Verify remaining binary-trees problems (17) in Python and Java | I1 | All 17 binary-trees problems verified; audits pass; README status updated. Needs tree input type (I1) |
| 11 | C-bst | P2 | M | Verify remaining bst problems (9) in Python and Java | I1 | All 9 bst problems verified; audits pass; README status updated. Needs tree input type (I1) |
| 12 | C-graphs | P2 | L | Verify remaining graphs problems (18) in Python and Java | I1 | All 18 graphs problems verified; audits pass; README status updated. Needs graph input type (I1) |
| 13 | C-linked-lists | P2 | L | Verify remaining linked-lists problems (15) in Python and Java | I1 | All 15 linked-lists problems verified; audits pass; README status updated. Needs linked-list input type (I1) |
| 14 | I2 | P2 | M | Verifier: stateful design harness (call a class with a sequence of operations) | - | Harness runs a design problem (e.g. LRU) with random operation sequences vs brute force, in Python and Java |
| 15 | C-hashing | P2 | M | Verify remaining hashing problems (9) in Python and Java | I2 | All 9 hashing problems verified; audits pass; README status updated. Design problems (LRU, HashMap, RandomizedSet) need I2 |
| 16 | C-stack-queue | P2 | L | Verify remaining stack-queue problems (13) in Python and Java | I2 | All 13 stack-queue problems verified; audits pass; README status updated. Min Stack and queue designs need I2 |
| 17 | S1 | P2 | M | Add async error handling (try/catch or wrapper) to the 4 route files without it | - | Every async route returns a 5xx JSON on failure; tests for one failing route |
| 18 | S2 | P2 | S | Add .catch to server startup (startServer) with clear exit code | - | Startup failure logs and exits non-zero; test with a bad port or DB URL |
| 19 | S6 | P2 | S | Move tsx from devDependencies to dependencies (start script depends on it) | - | Production start works with production install |
| 20 | S7 | P2 | M | Apply sandbox policy to learner-code execution (sandboxTestRunner) | D2 | Learner code runs only where the policy allows; tests cover the rule |
| 21 | C-advanced-data-structures | P3 | M | Verify remaining advanced-data-structures problems (10) in Python and Java | I2 | All 10 advanced-data-structures problems verified; audits pass; README status updated. LRU/LFU/segment tree/fenwick are stateful |
| 22 | C-backtracking | P3 | L | Verify remaining backtracking problems (14) in Python and Java | - | All 14 backtracking problems verified; audits pass; README status updated. Pure functions; outputs are lists of lists (unordered_rows checker) |
| 23 | C-bit-manipulation | P3 | L | Verify remaining bit-manipulation problems (12) in Python and Java | - | All 12 bit-manipulation problems verified; audits pass; README status updated. Pure functions |
| 24 | C-greedy | P3 | L | Verify remaining greedy problems (12) in Python and Java | - | All 12 greedy problems verified; audits pass; README status updated. Pure functions |
| 25 | C-intervals | P3 | M | Verify remaining intervals problems (10) in Python and Java | I2 | All 10 intervals problems verified; audits pass; README status updated. Calendar designs need I2 |
| 26 | C-mathematics | P3 | M | Verify remaining mathematics problems (10) in Python and Java | - | All 10 mathematics problems verified; audits pass; README status updated. Pure functions |
| 27 | C-prefix-sum | P3 | M | Verify remaining prefix-sum problems (8) in Python and Java | I2 | All 8 prefix-sum problems verified; audits pass; README status updated. Mutable range sum needs I2 |
| 28 | C-sliding-window | P3 | M | Verify remaining sliding-window problems (4) in Python and Java | - | All 4 sliding-window problems verified; audits pass; README status updated. Four problems left |
| 29 | C-sorting | P3 | M | Verify remaining sorting problems (9) in Python and Java | - | All 9 sorting problems verified; audits pass; README status updated. Pure functions |
| 30 | C-trie | P3 | M | Verify remaining trie problems (7) in Python and Java | I2 | All 7 trie problems verified; audits pass; README status updated. Trie is a stateful design |
| 31 | C-two-pointers | P3 | M | Verify remaining two-pointers problems (3) in Python and Java | - | All 3 two-pointers problems verified; audits pass; README status updated. Three problems left |
| 32 | S4 | P3 | M | Verify Supabase JWT locally instead of calling getUser on every request | - | Auth tests pass; one remote call per session, not per request |
| 33 | S5 | P3 | L | Enable strict TypeScript in tsconfig (after F2 shows the error count) | F2 | tsc --strict passes or errors are fixed |
| 34 | S8 | P3 | M | Replace in-memory rate limiter with a shared store (or document single-instance limit) | - | Limit holds across two instances, or the limit is documented as per-instance |
| 35 | F1 | P4 | L | Split the 3 largest data files (dsaCompleteLessons, systemDesignMockInterviewData, caseStudies30MasterbookData) | F2 | Each file under 100 KB; build and audits pass |
| 36 | G1 | P4 | L | Java versions of the advanced algorithm guide (14 algorithms) | I2 | audit passes for Java as well as Python |
| 37 | G2 | P4 | M | Java versions of the probabilistic guide (5 structures) | I2 | audit passes for Java as well as Python |
| 38 | A2 | P3 | S | Update ALGORITHM_CONTENT_VERIFICATION_REPORT and READMEs with final counts | C-hashing, C-heaps, C-binary-search, C-stack-queue, C-linked-lists, C-binary-trees, C-bst, C-graphs, C-greedy, C-bit-manipulation, C-intervals, C-prefix-sum, C-sorting, C-mathematics, C-backtracking, C-trie, C-advanced-data-structures, C-two-pointers, C-sliding-window, G1, G2 | Numbers match the audit output |
| 39 | I3 | P4 | S | Run audits in CI (audit:verified, audit:advanced, audit:probabilistic, audit:solutions) | I1, I2 | CI job fails on any audit failure |
| 40 | R1 | P1 | S | Merge PR to main after every audit and build passes | A2, S1, S2, S3, S7, F2, I3 | PR merged; main audits pass |
| 41 | G3 | P5 | L | Add probabilistic structures: cuckoo filter, MinHash, t-digest (stretch) | G2 | Each has tested code and a guarantee check |
| 42 | G4 | P5 | L | Add advanced topics: suffix array, max flow, heavy-light decomposition (stretch) | G1 | Each has tested code and a brute-force check |

## How to read the order

- Start at #1. Anything with no open dependency can be done at any time, so a blocked item never stops the work.
- The decisions and environment fix (D1, D2, E1) come first because later tasks depend on them.
- Tooling (I1, I2) comes before the topics that need it, so each topic is written once against the final harness.
- Security items (S1, S2, S3, S7) are early because they are production risks, not content.
- The release (R1) waits for every audit and the build, so nothing merges half-done.

## How the order is checked

The plan was generated by a script that asserts the graph has no cycles and that every dependency exists. The script is kept out of the repo; the table above is the output.
