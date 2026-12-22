# Brain Drill

Open DSA Games → Brain Drill. Choose an unlocked problem or take the recommendation. A five-minute warmup runs on one continuous clock across drills. Finish each round before it ends to bank the result. Untimed practice outside the warmup counts toward skills and unlocks without speed points.

| Skill | Drills | Decision to explain |
| --- | --- | --- |
| Arrays & hashing | Receipt pairs, Duplicate alerts, Balanced ledger | Store counts for multiplicity, positions for distance and prefix frequencies for signed sums. |
| Two pointers | Exact fare, Mirror check, Lifeboats | Prove why each endpoint can be discarded before moving it. |
| Sliding window | Rolling sales, Unique run, Minimum delivery run | Distinguish fixed width, duplicate eviction and repeated shrinking under positivity. |
| Trees & graphs | Tree batches, Nearest station, Minimum transfers | Separate levels, seed all sources when required and preserve FIFO for unit costs. |
| Dynamic programming | Stair routes, Coin combinations, Nonadjacent rewards | Define the base case, decide whether order matters and identify which earlier optimum is legal. |

## Practice library

Open **DSA practice library** above the skill tree. Search by topic or coding problem, filter by category or review status, or choose **Mixed practice** to hide the topic. The 28 core patterns each link to six coding exercises. Those 168 links open external exercises and do not count as in-game passes.

The library covers all 136 DSA topic IDs registered with Learning Coach. Each has a case and a transfer round, giving 272 library rounds plus 15 campaign drills. The library is available immediately. Its scores and review dates do not unlock campaign bosses. After all campaign passes the recommendation can also draw from the library.

| Category | Topics | Coverage |
| --- | ---: | --- |
| Core patterns | 28 | HashMap / HashSet, Prefix Sum / Diff, Two Pointers (Inward), Partition Pointers, Fixed Window, Dynamic Window, Kadane's Algo, Cyclic Sort, Merge Intervals, Matrix Simulation, Fast & Slow Pointers, LL Reversal, Monotonic Stack, Monotonic Deque, Modified Binary Search, BS on Answer, Top K (Heap), Two Heaps, K-Way Merge, Tree DFS, Tree BFS, Trie (Prefix Tree), Graph & Multi-BFS, Topological Sort, Union-Find (DSU), Shortest Path, Backtracking, Dynamic Programming |
| Array & String Patterns | 10 | Prefix Sum, Two Pointers, Sliding Window, Fast & Slow, Monotonic Stack, Kadane’s Algo, Monotonic Deque, List Reversal, Shunting-Yard, Hash Table Probing |
| Searching & Sorting | 11 | Binary Search, Heaps & Intervals, Merge / Quick Sort, Cyclic Sort, Sweep Line, Dual Heaps, Linear Search, Interpolation, Insertion / Bubble, Heapify & HeapSort, Counting & Radix |
| Tree & Graph Traversal | 9 | BFS (Queue), Topo Sort & BFS, Dijkstra’s Algo, DFS (Recursion), Union-Find (DSU), Bidirectional BFS, Bipartite 2-Color, AVL & Red-Black, Trie Auto-Complete |
| Optimization & Decision Making | 5 | Backtracking, Dynamic Programming, Greedy, Meet in Middle, Huffman Coding |
| Specialized Algorithms | 2 | Bit Manipulation, KMP / Rabin-Karp |
| Advanced Graph Algorithms | 14 | 0-1 BFS, Kruskal MST, Bellman-Ford, Floyd-Warshall, Tarjan / Kosaraju, A* Search, Max Flow (EK), Prim’s MST, Bipartite Matching, Eulerian Path, Tarjan Bridges, Johnson’s APSP, Dinic Max Flow, 2-SAT |
| Range Queries & Advanced Trees | 13 | Segment Tree, Fenwick Tree (BIT), Binary Lifting, Heavy-Light (HLD), Mo’s Algorithm, Splay Tree, K-D Tree, Quadtree / Octree, Centroid Decomp, Li Chao Tree, Sparse Table, Euler Tour, Treap |
| Advanced String Algorithms | 8 | Z-Algorithm, Manacher’s Algo, Aho-Corasick, Suffix Array & LCP, BWT & FM-Index, LZW Compression, Levenshtein DP, Myers Diff |
| Advanced Dynamic Programming | 7 | LIS O(N log N), Bitmask DP, Digit DP, Tree Rerooting DP, Convex Hull Trick, SOS DP, D&C DP Opt |
| Number Theory & Geometry | 7 | Prime Sieve, Extended GCD, Mod Exponentiation, Convex Hull, Miller-Rabin & CRT, FFT / NTT, Closest Pair |
| Randomized & Heuristic Algorithms | 3 | Reservoir Sampling, Quickselect, Boyer-Moore & FY |
| Probabilistic & Memory Systems | 8 | Bloom Filter, Skip List, Count-Min Sketch, HyperLogLog, LRU / LFU / ARC, Buddy Allocator, Persistent Trees, Lock-Free CAS & RCU |
| Database Storage & Query Engines | 5 | B+ Tree Storage, LSM-Tree Compaction, External K-Way Sort, ARIES WAL Recovery, SQL Joins & Volcano |
| Distributed Systems & Consensus | 6 | Consistent Hashing, Raft & Paxos, Gossip & Phi Accrual, Merkle Tree Sync, Vector Clocks, CRDTs (G-Counter/OR) |

Case rounds combine a task and a distinguishing technique. Transfer rounds add another application. Reconstruct the workshop trace or catalog walkthrough in its reference order. The final stage uses the reference trace to check a faulty claim in the case round and asks for a correction in the transfer round. Some examples have only one snapshot followed by an invariant check. Related techniques may also solve a problem under different assumptions.

The catalog tests compare IDs to the coach inventory, check links against the registered slugs, play all four stages, and verify that misses schedule the other variant. They do not independently prove every imported statement, test external site availability or certify mastery of every possible problem.

## Play and scoring

1. Select all decisive phrases within 35 seconds. Read the constraint as well as the requested output.
2. Choose a pattern within 15 seconds. Feedback explains all four options.
3. In 75 seconds drag the blocks or move them with arrows. The first mismatch is checked against the authored sequence. Other equivalent algorithms are outside this exercise.
4. In 60 seconds debug a single changed line in the corrected sequence. Play or step through the authored snapshots. These illustrate the fault and do not execute arbitrary code.

Pass with a correct match and at least three correct stages. Pass all three problems at a node and replace the quadratic block with a correct linear alternative to unlock the next node. The work bar uses simulated units for 10,000 items. It is not a benchmark.

A completed timed round earns 10 XP per correct stage. Consecutive matches within eight seconds multiply the match points up to three times. Only the improvement over the day's best on that problem is credited. Each duel pays 100 XP once. Streaks count consecutive UTC dates with XP.

## Engine connections

- The shared transition function validates each action. Keyword, pattern, sequence and trace results update the local Learning Coach's application, recognition, logic and debugging evidence. A duel updates efficiency on its linked topic. The coach profile is browser-local and separated by account.
- The next drill prioritizes due reviews, then combines unlocked progress, stage accuracy, coach weaknesses and recency. A pattern miss restarts that family's schedule. It uses days 1, 3 and 7 from the shared mastery schedule. Early repeats and the original question cannot advance it. Late reviews remain at least a day apart.
- The debrief requests a same-topic exercise from the learning engine when mapped, otherwise a same-topic reasoning round. Intelligence search supplies related DSA links separately. Follow-ups are unscored.
- Guests use browser storage. Signed-in players use the Supabase session and `GET/POST /api/dsa-games/brain`. MongoDB stores the current drill, progress and review state per user. The server uses its clock and a revision check to reject concurrent stale writes. Development can use volatile memory. Production requires MongoDB.
- The daily board shows the top ten players ranked by daily XP, displayed under random aliases (`Player <hex>`). Optionally set `BRAIN_REDIS_REST_URL` and `BRAIN_REDIS_REST_TOKEN` on the server to cache only these rows for 30 seconds via Redis REST. Reads fall back to MongoDB. Guest activity stays separate.
- Answers ship with the educational client. Treat rankings as practice feedback. Neither scores nor the radar establish interview readiness.
