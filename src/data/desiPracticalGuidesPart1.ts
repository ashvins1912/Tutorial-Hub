export interface DesiPracticalGuide {
  /** Zero-jargon 1-sentence takeaway anyone can understand in 5 seconds */
  simpleOneLiner: string;
  /** 3 concrete numbered steps with real numbers/scenarios showing how it actually works */
  walkthroughSteps: [string, string, string];
  /** Practical rule: reach for this when... */
  whenToUse: string;
  /** Practical warning: avoid this or pick an alternative when... */
  whenNotToUse: string;
  /** Ready-to-speak 30-second interview answer */
  interviewAnswer: string;
  /** Active-recall practical scenario check */
  quickCheck: {
    question: string;
    answer: string;
  };
}

export const DESI_PRACTICAL_GUIDES_PART_1: Record<string, DesiPracticalGuide> = {
  // ── DSA (10) ───────────────────────────────────────────────────────────────
  'dsa-arrays-vs-linked-lists': {
    simpleOneLiner:
      'Use an Array when you want instant jump-by-number lookups; use a Linked List only when you frequently splice items in the middle or build an O(1) LRU cache.',
    walkthroughSteps: [
      'Array lookup `coach[42]`: computer multiplies `baseAddress + 42 × 4 bytes` and lands on Seat 42 in 1 single jump (`~1 ns` in L1 cache).',
      'Array middle insert at seat 15: seats 15..71 must all shift one step right (57 moves) to open a gap.',
      'Linked List middle insert after Ramesh: change just 2 pointers (`ramesh.next = cousin`, `cousin.next = suresh`) — 0 shifts, even with 1 million people.',
    ],
    whenToUse:
      'Default to `ArrayList` / `ArrayDeque` / slices for 95% of real code because contiguous RAM makes CPU cache prefetching 10× faster.',
    whenNotToUse:
      'Avoid `ArrayList.remove(0)` inside a loop (causes O(N²) shifting) and avoid `LinkedList` for random indexing or large numeric scans.',
    interviewAnswer:
      'Arrays store elements side-by-side in memory for O(1) indexed reads and great CPU cache locality, whereas Linked Lists link scattered heap nodes via pointers for O(1) splices when you already hold the node reference.',
    quickCheck: {
      question: 'Why does iterating an `ArrayList` of 1M integers beat `LinkedList` by 5–10× even though both are O(N)?',
      answer:
        'CPU caches fetch 64-byte contiguous chunks at once, so `ArrayList` hits L1 cache almost every step, while `LinkedList` chases scattered heap pointers causing expensive RAM cache misses.',
    },
  },
  'dsa-stacks-and-queues': {
    simpleOneLiner:
      'A Stack always serves the newest item first (Undo, Back button, recursion), while a Queue always serves the oldest waiting item first (job buffers, BFS).',
    walkthroughSteps: [
      'Stack (Wedding Thalis): Push `Plate 1`, `Plate 2`, `Plate 3` → `pop()` returns `Plate 3` first (Last-In, First-Out).',
      'Queue (Tirupati Line): Enqueue `Devotee A`, `B`, `C` → `poll()` serves `Devotee A` first (First-In, First-Out).',
      'Monotonic Stack trick on `[73, 74, 75, 71, 69, 72]`: pop cooler days as soon as a warmer day arrives — each day enters and leaves the stack at most once = O(N).',
    ],
    whenToUse:
      'Use `ArrayDeque` for DFS/bracket matching/undo (Stack), level-by-level BFS/task buffers (Queue), and "Next Greater Element" scans (Monotonic Stack).',
    whenNotToUse:
      'Never use legacy synchronized `java.util.Stack` or unbounded `LinkedBlockingQueue` in high-traffic servers — unbounded queues cause OutOfMemory crashes during downstream slowdowns.',
    interviewAnswer:
      'Stacks enforce LIFO order for nested or most-recent-first work like call frames and monotonic scans, while bounded Queues enforce FIFO fairness and backpressure between producers and consumers.',
    quickCheck: {
      question: 'Your backend queue grows to 2 million pending emails because SMTP is slow, crashing JVM memory. What went wrong?',
      answer:
        'An unbounded queue accepted infinite tasks without backpressure. Cap the queue size and return HTTP 429 or spill overflow to a durable broker like Kafka/SQS.',
    },
  },
  'dsa-hash-maps': {
    simpleOneLiner:
      'A Hash Map turns any key (email, userId, word) into an array slot number using a hash function so you find values in 1 step instead of scanning everything.',
    walkthroughSteps: [
      'Insert `"ashvin" -> 98`: hash `"ashvin"` → number `184723` → `184723 % 16 = bucket 11` → store entry directly in slot 11.',
      'Collision: if `"priya"` also lands on slot 11, store both in a tiny bucket chain (or Red-Black tree in Java 8+ once a bucket exceeds 8 items).',
      'Resize: once 75% of slots fill (`loadFactor = 0.75`), double the array to 32 slots and re-distribute keys so lookups stay O(1).',
    ],
    whenToUse:
      'Use for O(1) deduplication, frequency counting, Two-Sum complements, memoization caches, and fast ID-to-object lookups.',
    whenNotToUse:
      'Avoid when you need sorted range queries (`price BETWEEN 100 AND 500` — use a `TreeMap`/B+Tree) or when using mutable objects as keys whose `hashCode()` can change after insertion.',
    interviewAnswer:
      'A Hash Map hashes keys into array buckets for O(1) average lookup, handles collisions via chaining or open addressing, and resizes around 0.75 load factor to avoid degradation.',
    quickCheck: {
      question: 'You put a custom `User` object into a Java `HashMap` and override `equals()` but forget `hashCode()`. What happens on `map.get(sameUser)`?',
      answer:
        'It returns `null`! Two equal objects produce different default memory-address hash codes, so `get()` checks the completely wrong bucket.',
    },
  },
  'dsa-dynamic-programming': {
    simpleOneLiner:
      'Dynamic Programming simply means: solve each smaller sub-problem once, write the answer on a rough sheet (table/map), and reuse it instead of recomputing the same work millions of times.',
    walkthroughSteps: [
      'Naive recursion for `climbStairs(40)` recalculates `climbStairs(5)` millions of times (over 2^40 calls — freezes!).',
      'Add Memoization (`memo[n]`): the first time you compute `ways(5) = 8`, save it; every future call reads `8` in O(1) → total work drops to 40 steps.',
      'Space optimize (Bottom-Up): since `ways(i)` only needs `ways(i-1)` and `ways(i-2)`, keep just 2 variables `prev2, prev1` → O(N) time, O(1) space!',
    ],
    whenToUse:
      'Reach for DP when a problem asks for min/max cost, number of ways, or yes/no feasibility AND subproblems repeat (Knapsack, Coin Change, Edit Distance, LCS).',
    whenNotToUse:
      'Skip DP when a provable Greedy rule works in O(N log N) (like merging intervals) or when subproblems never overlap (like Merge Sort).',
    interviewAnswer:
      'Dynamic Programming turns exponential overlapping recursion into polynomial time by defining a clear state, writing its recurrence relation, and caching results via top-down memoization or bottom-up tabulation.',
    quickCheck: {
      question: 'Why does Greedy ("pick biggest coin first") fail for coins `[1, 3, 4]` with target `6`, whereas DP gets it right?',
      answer:
        'Greedy picks `4 + 1 + 1` (3 coins), missing the optimal `3 + 3` (2 coins). DP checks every coin choice for every amount `1..6` and guarantees the global minimum.',
    },
  },
  'dsa-graphs-dijkstra-bfs': {
    simpleOneLiner:
      'Use BFS to find the fewest hops on unweighted roads, DFS to explore connected regions/cycles, and Dijkstra (with a Min-Heap) to find the fastest path when every road has a different traffic time.',
    walkthroughSteps: [
      'Start at `Koramangala (0 min)` in a Min-Heap; neighbors are `Indiranagar (12 min)` and `Silk Board (25 min)`.',
      'Always pop the smallest total time first (`Indiranagar = 12 min`), relax its outgoing roads (`Airport via Indiranagar = 12 + 30 = 42 min`).',
      'Skip stale heap entries where `poppedDist > dist[node]` — once a node is popped with its best time, no non-negative path can beat it.',
    ],
    whenToUse:
      'Use BFS for shortest unweighted paths/word ladders, DFS for connected components/topological order, and Dijkstra for weighted routing (maps, network OSPF latency).',
    whenNotToUse:
      'Never run Dijkstra if edges can have negative weights (use Bellman-Ford instead), and never forget the `visited` set or cyclic graphs will loop forever.',
    interviewAnswer:
      'BFS finds shortest paths in unweighted graphs in O(V + E), while Dijkstra uses a min-priority queue to greedily expand the lowest-cost frontier in O((V + E) log V) whenever edge weights are non-negative.',
    quickCheck: {
      question: 'When implementing BFS, should you mark a node `visited` when pushing it into the queue or when popping it?',
      answer:
        'Always mark `visited` when PUSHING into the queue! Marking on pop allows multiple neighbors to enqueue the same node repeatedly, blowing up memory and time.',
    },
  },
  'dsa-binary-search-sliding-window': {
    simpleOneLiner:
      'Binary Search halves a sorted/monotonic search range every step (1 billion items in 30 steps), while Sliding Window slides two pointers forward so you never recount the same subarray twice.',
    walkthroughSteps: [
      'Binary Search on Answer (`minShipCapacity`): test `mid = 15 kg`; if 15 kg works in ≤ 5 days, try smaller (`hi = mid`); if not, discard left half (`lo = mid + 1`).',
      'Sliding Window on `"abcabcbb"`: expand `right` adding `a, b, c` (best = 3); when the second `a` arrives, move `left` directly past the old `a` in O(1).',
      'Every element enters the window once and leaves at most once → guaranteed O(N) total work instead of O(N²) nested loops.',
    ],
    whenToUse:
      'Use Binary Search on sorted data or "minimize the maximum / maximize the minimum" problems; use Sliding Window for contiguous subarrays/substrings with positive numbers or character counts.',
    whenNotToUse:
      'Do NOT use variable-size Sliding Window for subarray sums when negative numbers exist (shrinking `left` might increase the sum!) — use Prefix Sum + HashMap instead.',
    interviewAnswer:
      'Binary Search cuts any monotonic search space in half each step for O(log N) lookups, and Sliding Window maintains incremental state across a moving `[left, right]` range to solve contiguous subarray problems in O(N).',
    quickCheck: {
      question: 'Why do senior engineers write `mid = lo + Math.floor((hi - lo) / 2)` instead of `(lo + hi) / 2`?',
      answer:
        'In 32-bit signed integers (Java/C++), `lo + hi` overflows past `2,147,483,647` into a negative number when searching large arrays, causing an `ArrayIndexOutOfBoundsException`.',
    },
  },
  'dsa-trees-bst-heaps': {
    simpleOneLiner:
      'A BST keeps data sorted hierarchically for fast range lookups, while a Heap only guarantees the single biggest or smallest item sits at the top in O(1) — perfect for Top-K and scheduling.',
    walkthroughSteps: [
      'BST search for `42`: at root `50` go left → at `30` go right → at `42` found in 3 hops (never scanned the entire right subtree of 500 nodes).',
      'Top-3 Trending Videos out of 10M: keep a tiny Min-Heap of size 3. If a new video has more views than `heap.peek()`, pop the smallest of the 3 and push the new one.',
      'Total memory = just 3 slots (`O(K)`), total time = `O(N log K)` — 100× lighter than sorting all 10 million videos!',
    ],
    whenToUse:
      'Use a Min/Max Heap for Top-K queries, streaming medians (two heaps), task schedulers, and Dijkstra; use balanced BSTs (`TreeMap`) for sorted range/floor/ceiling queries.',
    whenNotToUse:
      'Do not use a Heap if you need fast search for an arbitrary middle element (that is O(N) in a heap — use a HashMap or balanced BST instead).',
    interviewAnswer:
      'Balanced BSTs maintain full sorted order for O(log N) search and range queries, whereas Binary Heaps maintain partial heap order to give O(1) min/max peek and O(log N) push/pop for priority and Top-K workloads.',
    quickCheck: {
      question: 'To find the Top 10 largest salaries from 10 million rows, should you use a Max-Heap or a size-10 Min-Heap?',
      answer:
        'A size-10 Min-Heap! Its root holds the 10th-largest salary seen so far, letting you instantly discard any candidate smaller than the root in O(1) while keeping memory at just 10 items.',
    },
  },
  'dsa-tries-ngram-fuzzy': {
    simpleOneLiner:
      'A Trie shares common word prefixes for instant autocomplete (`O(word length)`), while N-Gram chunks catch spelling typos like `"Briyani" → "Biryani"` without scanning every word.',
    walkthroughSteps: [
      'User types `"bir"` on Swiggy: Trie walks `root → b → i → r` in 3 pointer hops and returns top popular completions (`biryani`, `biryani blues`) without touching 500k other dishes.',
      'User mistypes `"briyani"`: break into 3-char N-Grams (`^br, bri, riy, iya, yan, ani, ni$`) and intersect with inverted index — `"biryani"` shares 4+ overlapping grams!',
      'Run exact Levenshtein edit distance ONLY on the top 20 N-Gram candidates (1–2 edits away) instead of all 1 million catalog items.',
    ],
    whenToUse:
      'Use Tries for typeahead autocomplete, IP longest-prefix routing, and spell checkers; use Trigrams + Levenshtein for typo-tolerant search boxes.',
    whenNotToUse:
      'Avoid plain uncompressed Tries for huge random strings with no shared prefixes (high pointer memory — use a Radix Tree / Patricia Trie or HashMap instead).',
    interviewAnswer:
      'Tries answer prefix queries in O(L) independent of dictionary size, and pairing trigram inverted indexes with bounded edit distance makes fuzzy typo-tolerant search fast at million-record scale.',
    quickCheck: {
      question: 'Why don’t search engines run Levenshtein edit distance directly across all 10 million product names on every keystroke?',
      answer:
        'Running O(L1 × L2) edit distance on 10M strings takes seconds per query. First filter to ~50 candidate matches using an N-Gram inverted index, then score only those candidates.',
    },
  },
  'dsa-recursion-backtracking': {
    simpleOneLiner:
      'Backtracking explores choices like walking a maze with chalk: pick one option, go deeper, and if it fails, erase your mark (undo) and try the next branch — cutting dead ends early.',
    walkthroughSteps: [
      'N-Queens Row 1: place Queen at col 0 (`choose`), mark `col[0]`, `diag1`, `diag2` occupied in O(1) Sets.',
      'Recurse to Row 2 (`explore`): immediately skip cols 0 and 1 because the Sets flag an attack (`prune` dead branches before entering!).',
      'Hit a dead end? Remove Queen from Row 2 and clear its Set marks (`unchoose` / backtrack) so the shared board stays clean for the next column.',
    ],
    whenToUse:
      'Use for constraint-satisfaction puzzles (Sudoku, N-Queens), generating all subsets/permutations/combinations, and word search on grids.',
    whenNotToUse:
      'If the problem only asks for the COUNT or MIN/MAX value (not listing every actual combination) and subproblems repeat, switch to Dynamic Programming — Backtracking will time out.',
    interviewAnswer:
      'Backtracking systematically explores a decision tree using the Choose → Explore → Unchoose pattern and prunes invalid states early via O(1) constraint checks to avoid exploring impossible subtrees.',
    quickCheck: {
      question: 'What is the #1 bug beginners make in Backtracking when collecting valid paths into a `result` list?',
      answer:
        'Pushing the live mutable `path` reference (`result.push(path)`) instead of a snapshot copy (`result.push([...path])`), which leaves every saved entry empty once backtracking finishes!',
    },
  },
  'dsa-sorting-dsu-toposort': {
    simpleOneLiner:
      'Merge Sort guarantees stable O(N log N) ordering, Union-Find (DSU) merges connected groups in near-O(1), and Topological Sort orders tasks so prerequisites always finish first.',
    walkthroughSteps: [
      'Topological Sort (Kahn’s BFS): push tasks with `inDegree == 0` (no unmet prerequisites), pop one, decrement its dependents’ `inDegree`; if fewer than N tasks finish, a dependency cycle exists!',
      'Union-Find (DSU): `union(A, B)` attaches the shorter tree under the taller root (`union by rank`), and `find(x)` flattens pointers directly to the root (`path compression`).',
      'Merge Sort: split array in half until size 1, then zip two sorted halves cleanly in O(N) — guaranteed O(N log N) even on reverse-sorted input.',
    ],
    whenToUse:
      'Use DSU for dynamic connectivity/Kruskal MST/account merging, Kahn’s Topo Sort for build graphs/course prerequisites/DAG scheduling, and Timsort/Merge Sort for stable sorting.',
    whenNotToUse:
      'Do not use DSU when edges are frequently DELETED dynamically (DSU only supports fast unions), and do not use naive Quicksort with first-element pivots on already-sorted arrays.',
    interviewAnswer:
      'DSU with path compression and union by rank tracks dynamic connected components in near-O(1) α(N), Kahn’s algorithm resolves DAG prerequisites and detects cycles in O(V+E), and Merge/Timsort guarantees O(N log N) stable ordering.',
    quickCheck: {
      question: 'In Kahn’s Topological Sort, how do you instantly know a build pipeline has a circular dependency (A depends on B, B depends on A)?',
      answer:
        'Nodes inside a cycle never drop to `inDegree == 0`, so the BFS finishes having processed fewer than `N` total nodes (`processedCount < totalNodes`).',
    },
  },

  // ── OS & DATABASES (8) ─────────────────────────────────────────────────────
  'os-processes-threads-deadlock': {
    simpleOneLiner:
      'Processes have isolated private memory (safer, heavier), Threads share memory inside one process (faster, need locks), and Deadlocks happen when two threads each hold a lock the other is waiting for.',
    walkthroughSteps: [
      'Thread A locks `Account_101` and waits for `Account_202`; at the exact same millisecond Thread B locks `Account_202` and waits for `Account_101` → both freeze forever (Deadlock!).',
      'Simple fix (Lock Ordering): ALWAYS lock the smaller account ID first (`min(from, to)` then `max(from, to)`).',
      'Now both Thread A and Thread B request `Account_101` first — one wins, finishes, releases both, and the other proceeds cleanly. Zero deadlock!',
    ],
    whenToUse:
      'Use separate Processes for fault/security isolation (browser tabs, worker sandboxes) and Threads/Thread-Pools for fast shared-memory concurrency.',
    whenNotToUse:
      'Never acquire multiple locks in inconsistent order, and never hold a mutex while doing slow network/disk I/O.',
    interviewAnswer:
      'Processes isolate memory spaces for crash safety while threads share address space for low-overhead concurrency; breaking any one of the four Coffman conditions—most practically via strict global lock ordering—prevents deadlocks.',
    quickCheck: {
      question: 'Which single rule prevents 95% of multi-lock deadlocks in banking or inventory transfer code?',
      answer:
        'Enforce a strict global lock acquisition order (e.g., always lock accounts in ascending `accountId` order), which makes circular wait mathematically impossible.',
    },
  },
  'os-virtual-memory-paging-gc': {
    simpleOneLiner:
      'Virtual Memory gives every program its own clean address space mapped in 4 KB pages via the MMU + TLB cache, while Garbage Collection automatically reclaims unused heap objects.',
    walkthroughSteps: [
      'App reads virtual address `0x7FFF_1040`: CPU checks the tiny hardware **TLB cache** first (`~1 ns`).',
      'On TLB hit → instant physical RAM frame lookup! On TLB miss → MMU walks the Page Table; if the page is on SSD Swap, OS fires a **Page Fault** (`~100,000 ns` = 100,000× slower!).',
      'Generational GC (G1/ZGC): most objects die young (HTTP request DTOs), so young-gen collections sweep quickly without pausing the whole app for seconds.',
    ],
    whenToUse:
      'Monitor page-fault rates (`vmstat`/`sar`), keep hot working sets inside physical RAM, and tune modern low-pause GCs (ZGC/Shenandoah) for latency-sensitive APIs.',
    whenNotToUse:
      'Never rely on Linux Swap to handle normal production JVM/Redis RAM — once RAM overflows into swap thrashing, p99 latency jumps from 5 ms to 5,000 ms.',
    interviewAnswer:
      'Virtual memory isolates processes and maps fixed-size 4 KB pages to physical frames using page tables accelerated by the TLB, while generational garbage collectors reclaim short-lived heap allocations with minimal stop-the-world pauses.',
    quickCheck: {
      question: 'Why does a server suddenly slow down 100× when memory usage hits 98% even though CPU looks low?',
      answer:
        'Thrashing! The OS spends almost all its time swapping 4 KB pages back and forth between RAM and disk (hard page faults), leaving the CPU stalled waiting on disk I/O.',
    },
  },
  'db-mvcc-isolation-wal': {
    simpleOneLiner:
      'WAL writes every change to a fast append-only diary first so crashes never lose data, while MVCC gives each reader a clean version snapshot so reads never block writes.',
    walkthroughSteps: [
      'User transfers ₹500: Postgres writes the change to the sequential **WAL log** and calls `fsync()` — commit succeeds immediately without waiting for slow random B-Tree disk writes!',
      'Meanwhile, an analytics report reads the same table: **MVCC** serves the row version stamped before the transfer (`xmin/xmax`), so neither query blocks the other.',
      'Power cuts 2 seconds later? On restart, Postgres replays committed WAL entries from the last checkpoint — zero lost ₹500 transfers!',
    ],
    whenToUse:
      'Use `READ COMMITTED` for everyday web reads, `REPEATABLE READ` + `SELECT ... FOR UPDATE` (or optimistic `version` check) for balances/inventory, and `SERIALIZABLE` for strict multi-row invariants.',
    whenNotToUse:
      'Never keep an idle transaction open (`BEGIN` without `COMMIT`) in Postgres — it stops `VACUUM` from cleaning dead MVCC row versions, causing severe table bloat.',
    interviewAnswer:
      'WAL guarantees ACID durability via fast sequential disk appends before modifying data pages, while MVCC keeps multi-version row snapshots so concurrent readers and writers do not block each other.',
    quickCheck: {
      question: 'Two users both read `balance = 1000` under `READ COMMITTED`, and each withdraws `800`. How do you stop the balance hitting `-600`?',
      answer:
        'Use either a pessimistic row lock (`SELECT balance FROM accounts WHERE id = $1 FOR UPDATE`) or an atomic guarded update (`UPDATE accounts SET balance = balance - 800 WHERE id = $1 AND balance >= 800`).',
    },
  },
  'db-lsm-btree-sharding': {
    simpleOneLiner:
      'B+Trees update sorted 8 KB pages in-place for blazing fast reads (Postgres/MySQL), LSM-Trees batch writes sequentially in memory + sorted files for massive write throughput (Cassandra/RocksDB), and Sharding splits huge tables across servers.',
    walkthroughSteps: [
      'B+Tree read (`WHERE id = 4205`): traverses 3–4 levels from Root → Internal → Leaf page on SSD (`< 1 ms`), and leaf siblings link together for instant range scans.',
      'LSM-Tree write: appends straight to WAL + in-memory **MemTable** (instant!), then flushes sorted immutable **SSTables** to disk and merges them in the background (Compaction).',
      'Sharding by `user_id`: `shard = hash(user_id) % N` spreads 500M users evenly across 16 database servers so no single machine hits disk/CPU limits.',
    ],
    whenToUse:
      'Pick B+Tree engines (Postgres) for transactional read-heavy/mixed OLTP; pick LSM-Tree engines (Cassandra/ScyllaDB/RocksDB) for write-heavy logs, telemetry, and chat storage.',
    whenNotToUse:
      'Never shard early (optimize indexes, caching, and read replicas first!) and never shard on a monotonically increasing `created_at` date — all today’s writes will hammer Shard #1.',
    interviewAnswer:
      'B+Trees optimize read latency and range scans via balanced in-place disk pages, LSM-Trees convert random writes into sequential memtable/SSTable flushes for write-heavy workloads, and sharding horizontally partitions data when a single node hits write/storage limits.',
    quickCheck: {
      question: 'Why does an LSM-Tree database like Cassandra keep a Bloom Filter attached to every SSTable file?',
      answer:
        'Because a key might live in any of 15 SSTable files on disk — a tiny in-RAM Bloom Filter instantly tells the engine "definitely not in this file," avoiding wasted SSD reads.',
    },
  },
  'db-nosql-cap-theorem': {
    simpleOneLiner:
      'Pick your database by access pattern (Document, Wide-Column, Key-Value, Graph, Vector) — and remember that during a network split (P), you must choose either strict Consistency (CP) or always-on Availability (AP).',
    walkthroughSteps: [
      'Network cable snaps between Mumbai Primary and Delhi Replica (Partition `P` happens in real life!).',
      'CP system (Banking Ledger / Spanner / ZooKeeper): refuses writes on the isolated Delhi node rather than risking two different account balances.',
      'AP system (Shopping Cart / Social Likes / Cassandra): keeps accepting writes on both sides and reconciles conflicts later once the cable heals.',
    ],
    whenToUse:
      'Use Relational SQL for financial/structured joins, Document DBs (MongoDB) for flexible catalogs, Key-Value (Redis) for sub-ms state, and Wide-Column (Cassandra) for massive time-series writes.',
    whenNotToUse:
      'Don’t pick NoSQL just because "SQL doesn’t scale" — modern Postgres with partitioning and read replicas handles millions of users with full ACID safety.',
    interviewAnswer:
      'Since network partitions are unavoidable in distributed systems, CAP forces a trade-off during splits between linearizable consistency (CP, like banking) and high availability with eventual consistency (AP, like social feeds), while PACELC adds the normal-operation latency vs. consistency trade-off.',
    quickCheck: {
      question: 'Why is "Choose CA (Consistency + Availability without Partition tolerance)" not a real option for multi-node cloud databases?',
      answer:
        'Networks always drop packets or split eventually across availability zones. You cannot turn off partitions — you can only decide how your system behaves when one occurs (CP or AP).',
    },
  },
  'db-sql-optimizer-joins-explain': {
    simpleOneLiner:
      'Before guessing why a SQL query is slow, run `EXPLAIN ANALYZE` to see whether Postgres is doing a full-table Seq Scan, using a Covering Index, or picking Nested Loop vs. Hash Join.',
    walkthroughSteps: [
      'Slow query `WHERE status = "PAID" AND created_at > ...` shows `Seq Scan on orders (rows=2,000,000, 1400ms)` in `EXPLAIN ANALYZE`.',
      'Add a composite B-Tree index `(status, created_at)` (equality column FIRST, range column SECOND!).',
      'Re-run `EXPLAIN ANALYZE`: plan flips to `Index Only Scan (rows=45, 0.4ms)` — 3,500× faster without even touching the main heap table!',
    ],
    whenToUse:
      'Index high-selectivity `WHERE`, `JOIN`, and `ORDER BY` columns following the Leftmost Prefix rule (`equality → range → sort`).',
    whenNotToUse:
      'Don’t slap 15 indexes onto a write-heavy table (every `INSERT`/`UPDATE` must update every index!) and never wrap an indexed column in a function like `WHERE LOWER(email) = ...` unless you create a functional index.',
    interviewAnswer:
      'Cost-based SQL optimizers use table statistics to choose between Nested Loop, Hash Join, and Merge Join; reading `EXPLAIN (ANALYZE, BUFFERS)` exposes slow sequential scans, bad row estimates, and missing composite/covering indexes.',
    quickCheck: {
      question: 'You have an index on `(user_id, created_at)`. Will `WHERE created_at > "2026-01-01"` use that index efficiently?',
      answer:
        'Usually no! Composite B-Tree indexes follow the Leftmost Prefix Rule — skipping the leading `user_id` column prevents a direct B-Tree seek.',
    },
  },
  'db-probabilistic-bloom-hll': {
    simpleOneLiner:
      'Probabilistic structures trade 1% tiny inaccuracy for 1,000× smaller RAM: Bloom Filters say "definitely NOT present" in bytes, and HyperLogLog counts 1 billion unique visitors in just 12 KB.',
    walkthroughSteps: [
      'Bloom Filter check for username `"virat_18"`: run 3 hash functions → check bits `[4, 19, 88]`. If bit `19` is `0`, `"virat_18"` is **100% definitely free** — zero DB query needed!',
      'If all 3 bits are `1`, it is *probably* taken (~1% false positive) — do one quick DB lookup to be 100% certain.',
      'HyperLogLog tracks the longest run of leading zeros in hashed user IDs — estimating 500M unique viewers with ~0.8% error in only 12 KB instead of 4 GB of RAM!',
    ],
    whenToUse:
      'Use Bloom Filters in front of slow disk/DB lookups (LSM SSTables, malicious URL checks, username checks) and HyperLogLog (`PFADD`/`PFCOUNT` in Redis) for massive unique counts.',
    whenNotToUse:
      'Never use a Bloom Filter where a false positive cannot be verified (e.g., deciding whether to grant bank access!) and note standard Bloom Filters do not support deleting items.',
    interviewAnswer:
      'Bloom Filters guarantee zero false negatives in O(k) time to filter out missing keys before hitting disk, while HyperLogLog estimates billion-scale distinct cardinalities within ~1% error using only 12 KB of memory.',
    quickCheck: {
      question: 'Can a Bloom Filter EVER say "not present" for an item that was actually inserted?',
      answer:
        'Never! Standard Bloom Filters have a 0% false-negative rate — once an item sets its k bits to 1, those bits stay 1 forever (only false positives are possible).',
    },
  },
  'os-compilers-ast-jit': {
    simpleOneLiner:
      'A Compiler turns your source code into an Abstract Syntax Tree (AST) and bytecode, and a JIT compiler watches which loops run hot at runtime and compiles them straight into native CPU machine code.',
    walkthroughSteps: [
      'Lexer & Parser turn `price = qty * 100` into a structured **AST** tree (`Assign(price, Mul(qty, 100))`) and catch syntax/type errors early.',
      'Ahead-of-Time (javac) emits portable **Bytecode** (`.class`), which starts immediately via the JVM interpreter.',
      'After a hot method runs ~10,000 times, the **C2 JIT Compiler** inlines small helpers and compiles that method straight into ultra-fast native x86/ARM machine instructions!',
    ],
    whenToUse:
      'Warm up JVM/V8 services before shifting full production traffic onto a brand-new pod (or use GraalVM/CRaC snapshots when instant cold-start matters).',
    whenNotToUse:
      'Never benchmark Java or JavaScript on the very first iteration — un-warmed interpreter runs look 20× slower than real JIT-compiled steady-state speed.',
    interviewAnswer:
      'Compilers lex and parse code into an AST and intermediate bytecode, while runtime JIT engines profile live execution to inline and optimize hot code paths into native CPU instructions.',
    quickCheck: {
      question: 'Why does a freshly booted Spring Boot pod often show a 30-second p99 latency spike right after Kubernetes sends it traffic?',
      answer:
        'Cold JVM startup! Hot paths are still running interpreted before C2 JIT compiles them, and connection pools/caches are cold — solve with startup warmup probes or CRaC.',
    },
  },

  // ── OOP, PATTERNS, MICROSERVICES & RUNTIMES (7) ────────────────────────────
  'ood-oop-solid-principles': {
    simpleOneLiner:
      'SOLID keeps large codebases easy to change: give each class one job, plug new features in via clean interfaces instead of editing old if-else blocks, and depend on contracts instead of concrete vendors.',
    walkthroughSteps: [
      'Messy code: `PaymentService` has a 200-line `if (type == "UPI") ... else if (type == "CARD")` — adding Apple Pay risks breaking UPI!',
      'Apply OCP + DIP: define one small `PaymentGateway` interface (`charge(amount)`) and implement `UpiGateway`, `CardGateway`, `WalletGateway` separately.',
      'Adding a new payment rail now means writing 1 new class without touching a single line of tested `OrderService` code!',
    ],
    whenToUse:
      'Apply SOLID wherever requirements evolve frequently (payment providers, notification channels, pricing engines, storage adapters).',
    whenNotToUse:
      'Do not create 5 layers of interfaces for a tiny 20-line helper that only has one implementation — over-abstraction hurts readability.',
    interviewAnswer:
      'SOLID principles—especially Single Responsibility, Open-Closed, and Dependency Inversion—decouple business logic from volatile implementations through focused interfaces so teams can extend behavior without breaking existing code.',
    quickCheck: {
      question: 'How does making a `Square` extend `Rectangle` violate the Liskov Substitution Principle (LSP)?',
      answer:
        'Code expecting a `Rectangle` assumes `setWidth(5); setHeight(4)` yields area `20`, but `Square` mutates both sides giving `16` — the subclass broke the parent’s behavioral contract.',
    },
  },
  'ood-creational-structural-patterns': {
    simpleOneLiner:
      'Creational patterns (Factory, Builder) keep object setup clean, while Structural patterns (Adapter, Decorator, Facade) let incompatible APIs work together and layer features without messy subclasses.',
    walkthroughSteps: [
      'Builder (`new OrderRequest.Builder().user(id).coupon("DIWALI").express(true).build()`): replaces unreadable 8-parameter constructors with self-documenting fluent setup.',
      'Adapter: wraps Razorpay’s unique SDK behind your internal `PaymentProcessor` interface so your checkout service stays vendor-neutral.',
      'Decorator: wraps `BaseCoffee` with `LoggingDecorator` or `CachingDecorator` dynamically at runtime instead of creating 16 rigid subclasses.',
    ],
    whenToUse:
      'Use Builder for complex immutable DTOs, Adapter for 3rd-party SDK isolation, Facade to simplify noisy subsystems, and Decorator for composable cross-cutting layers (caching, logging, retries).',
    whenNotToUse:
      'Avoid global mutable `Singleton.getInstance()` — it hides dependencies and breaks parallel unit tests; let Spring/DI containers manage singletons instead.',
    interviewAnswer:
      'Factory and Builder isolate complex object construction, while Adapter translates external interfaces and Decorator stacks runtime behaviors cleanly without inheritance explosion.',
    quickCheck: {
      question: 'What is the practical difference between an Adapter and a Decorator?',
      answer:
        'An Adapter CHANGES an object’s interface to match what your code expects (like a UK-to-India plug), whereas a Decorator KEEPS the exact same interface while adding extra behavior around it (like caching or logging).',
    },
  },
  'ood-behavioral-circuit-breaker': {
    simpleOneLiner:
      'Strategy lets you swap algorithms cleanly at runtime, Observer broadcasts events to subscribers, and a Circuit Breaker stops your service from endlessly calling a dead dependency and crashing your whole app.',
    walkthroughSteps: [
      'Normal state (**Closed**): `OrderService` calls `SmsGateway` smoothly (`20 ms`).',
      'Outage hits: `SmsGateway` hangs for 10 seconds on 50% of calls → **Circuit Breaker trips OPEN** and fails fast in `1 ms` (falling back to Email/Queue) so your API threads stay free!',
      'After 30s cooldown (**Half-Open**): breaker sends 3 test probes; if they succeed, it closes again automatically.',
    ],
    whenToUse:
      'Wrap EVERY external network call (payment gateways, LLM APIs, SMS, partner APIs) with strict timeouts + Circuit Breaker + Bulkhead isolation.',
    whenNotToUse:
      'Never retry a failing call blindly without exponential backoff, random jitter, and an Idempotency Key — retry storms multiply outages by 10×.',
    interviewAnswer:
      'Behavioral patterns decouple how components collaborate (Strategy swaps logic, Observer broadcasts events), while Circuit Breakers protect distributed systems by failing fast when a downstream service degrades and auto-recovering via half-open probes.',
    quickCheck: {
      question: 'Why must you add random "jitter" to exponential backoff retries?',
      answer:
        'Without jitter, 10,000 failed clients all retry at the exact same second (1s, 2s, 4s), creating synchronized "thundering herd" waves that knock the recovering server right back down.',
    },
  },
  'ood-microservices-gateway-mesh': {
    simpleOneLiner:
      'An API Gateway acts as your single front security desk (auth, TLS, rate limits, routing), while a Service Mesh handles encrypted service-to-service traffic, retries, and tracing automatically via sidecars.',
    walkthroughSteps: [
      'Mobile app calls `POST /api/orders`: **API Gateway** verifies the JWT token, enforces 100 req/min rate limit, and routes to `OrderService`.',
      '`OrderService` calls `InventoryService`: the local **Envoy Sidecar** upgrades the connection to mutual TLS (mTLS), records an OpenTelemetry trace span, and load-balances across healthy pods.',
      'Your Java/Node business code never writes raw certificate rotation or rate-limit boilerplate!',
    ],
    whenToUse:
      'Adopt microservices when multiple independent teams need independent deploy velocity and scaling isolation; start with a well-structured Modular Monolith for small teams.',
    whenNotToUse:
      'Never put complex pricing/checkout business rules inside the API Gateway (it turns into a brittle single-point-of-failure monolith), and never let two microservices share the same database tables directly.',
    interviewAnswer:
      'API Gateways centralize north-south edge concerns like authentication, routing, and rate limiting, while Service Meshes offload east-west mTLS, retries, and observability to sidecar proxies so services stay focused on business logic.',
    quickCheck: {
      question: 'Why is sharing one single database table between `OrderService` and `InventoryService` considered an anti-pattern?',
      answer:
        'Any schema change in one team breaks the other team’s deployments and locks — you end up with a "distributed monolith" that has all the network pain of microservices with none of the independence.',
    },
  },
  'ood-saga-outbox-distributed-tx': {
    simpleOneLiner:
      'Because you cannot run one ACID transaction across 3 separate microservice databases, Sagas undo earlier steps via compensating actions on failure, and the Transactional Outbox guarantees DB writes and Kafka events never go out of sync.',
    walkthroughSteps: [
      'Step 1 (Outbox): `OrderService` inserts the `orders` row AND an `outbox_events` row inside ONE single local Postgres transaction (100% atomic — zero dual-write bug!).',
      'Step 2 (CDC Relay): Debezium streams the outbox row into Kafka (`OrderCreated`) → `InventoryService` reserves stock → `PaymentService` tries to charge card.',
      'Step 3 (Saga Rollback): Card declines! `PaymentFailed` triggers `InventoryService` to release the reserved items and `OrderService` to mark `CANCELLED`.',
    ],
    whenToUse:
      'Use Saga + Transactional Outbox + Idempotent Consumers whenever an action spans multiple independent services (checkout, travel booking, payout workflows).',
    whenNotToUse:
      'Avoid distributed 2-Phase Commit (2PC) across web microservices — it holds database locks over the network and freezes everything when one coordinator crashes.',
    interviewAnswer:
      'Sagas achieve eventual consistency across microservices through local transactions and compensating rollbacks, while the Transactional Outbox with CDC eliminates the dual-write problem between database commits and message brokers.',
    quickCheck: {
      question: 'Why is writing to Postgres and then calling `kafka.send()` in the next line of Java code unsafe?',
      answer:
        'If the pod crashes right after the Postgres commit and before `kafka.send()` completes, the order exists in the DB forever while Inventory and Payment never hear about it (the classic Dual-Write bug).',
    },
  },
  'ood-polyglot-runtimes-jvm-node-go-python': {
    simpleOneLiner:
      'Choose your concurrency model by workload: Event Loops (Node/asyncio) and Virtual Threads (Java 21 / Go goroutines) shine at thousands of waiting I/O calls, while multi-core OS threads/processes handle heavy CPU math.',
    walkthroughSteps: [
      'Classic OS Thread: 1 thread = ~1 MB stack RAM, so 10,000 waiting DB calls eat 10 GB RAM and stall on OS context switches.',
      'Java 21 Virtual Threads / Go Goroutines: tiny KB stacks parked in user-space whenever a DB/HTTP call waits — easily handling 100,000+ concurrent requests on 8 CPU cores!',
      'Node.js Event Loop / Python GIL: single-threaded JS/Python flies on async I/O, but ONE heavy synchronous JSON/crypto loop blocks every other user on that worker.',
    ],
    whenToUse:
      'Use Java 21 Virtual Threads or Go for high-throughput backend APIs, Node/FastAPI for fast I/O orchestration, and Python + C/CUDA native extensions (PyTorch/NumPy) for AI/ML.',
    whenNotToUse:
      'Never run blocking CPU loops on the Node.js event loop, and in Java 21 watch out for pinning virtual threads inside `synchronized` blocks doing I/O (use `ReentrantLock` or upgrade to Java 24+ JEP 491).',
    interviewAnswer:
      'I/O-bound services scale massively with non-blocking event loops or lightweight user-space threads (Java Virtual Threads, Go goroutines), whereas CPU-bound tasks need true multi-core parallelism free of single-thread bottlenecks like the Python GIL.',
    quickCheck: {
      question: 'Why did a single `JSON.parse()` on a 50 MB payload freeze all other users on a Node.js server for 2 seconds?',
      answer:
        'Node.js runs JavaScript on one single-threaded event loop — any heavy synchronous CPU work blocks the loop from servicing any other incoming HTTP requests until it finishes.',
    },
  },
  'ood-ddd-hexagonal-clean': {
    simpleOneLiner:
      'Hexagonal Architecture puts your core business rules in the center with zero framework/DB imports, plugging databases and HTTP controllers in at the edges — while DDD splits huge apps into clean Bounded Contexts.',
    walkthroughSteps: [
      'Core Domain (`Order.approve()`): pure Java/TypeScript rules with zero SQL, Kafka, or Spring annotations — unit tests run in `2 ms` without booting a database!',
      'Ports (Interfaces): core defines `OrderRepository` and `PaymentPort` specifying what it needs.',
      'Adapters (Outer Ring): `PostgresOrderAdapter` and `StripePaymentAdapter` plug into those ports — swapping Postgres or Stripe never touches business logic.',
    ],
    whenToUse:
      'Use DDD Bounded Contexts and Hexagonal Architecture for long-lived core domains (fintech ledgers, insurance underwriting, e-commerce order engines) where business rules outlive frameworks.',
    whenNotToUse:
      'Skip heavy DDD boilerplate for simple CRUD admin panels or throwaway prototypes where direct repository-to-controller mapping is cleaner.',
    interviewAnswer:
      'DDD aligns service boundaries with real business Bounded Contexts so each team owns clear domain terms, and Hexagonal Architecture isolates pure domain logic from databases and HTTP frameworks via Ports and Adapters.',
    quickCheck: {
      question: 'In an e-commerce company, why should "Product" mean slightly different models in Catalog vs. Warehouse vs. Billing?',
      answer:
        'Each is a separate Bounded Context: Catalog cares about photos and SEO, Warehouse cares about weight and shelf aisle, and Billing cares about HSN tax codes — cramming all 80 fields into one shared class couples every team.',
    },
  },

  // ── 6 OPERATING SYSTEMS MODULE MODELS ──────────────────────────────────────
  'os-module-foundations-rwa-vault': {
    simpleOneLiner:
      'Your CPU separates apps (Ring 3 User Mode) from hardware control (Ring 0 Kernel Mode) so one buggy app cannot crash the OS — apps must politely ask the Kernel via a System Call.',
    walkthroughSteps: [
      'Your app calls `read(file)` in User Mode (Ring 3) — it is blocked from touching the NVMe disk directly.',
      'CPU executes the `syscall` trap instruction, flips the privilege bit to Kernel Mode (Ring 0), and checks file permissions.',
      'Kernel reads the disk via DMA, copies bytes safely to your app buffer, and flips back to Ring 3 via `sysret`.',
    ],
    whenToUse:
      'Always batch I/O with buffered streams, `sendfile()`, or `io_uring` to minimize expensive Ring 3 ↔ Ring 0 transitions.',
    whenNotToUse:
      'Never call unbuffered 1-byte `read()`/`write()` or flush logs on every loop iteration inside a high-RPS service.',
    interviewAnswer:
      'Dual-mode hardware execution isolates unprivileged user programs in Ring 3 from kernel hardware access in Ring 0, routing all I/O and resource requests through validated system call traps.',
    quickCheck: {
      question: 'Why is reading a 10 MB file one byte at a time 1,000× slower than reading in 64 KB chunks?',
      answer:
        'One byte at a time executes 10 million Ring 3 → Ring 0 syscall mode switches, whereas 64 KB chunks only need ~160 syscalls.',
    },
  },
  'os-module-processes-darshini-kitchen': {
    simpleOneLiner:
      'A Program is just a passive file on disk; a Process is a live running instance tracked by an OS metadata slip called the PCB (PID, registers, memory map, open files).',
    walkthroughSteps: [
      'Double-click Chrome twice: OS loads the same binary into two independent Processes, each with its own **PCB** and isolated Virtual Memory.',
      'Process starts in `NEW` → moves to `READY` queue → CPU picks it (`RUNNING`).',
      'When it waits for a network packet, OS saves its CPU registers into its PCB, moves it to `BLOCKED/WAITING`, and instantly switches the CPU to another ready process!',
    ],
    whenToUse:
      'Inspect `/proc/<pid>` or `ps`/`top` in Linux to debug stuck `D` (uninterruptible I/O), `Z` (zombie), or high context-switch processes.',
    whenNotToUse:
      'Don’t spawn 5,000 heavy OS processes for simple web requests — each process carries heavy PCB, page-table, and context-switch overhead.',
    interviewAnswer:
      'A process is an active execution instance of a program whose state—PID, program counter, registers, memory maps, and open descriptors—is stored in the kernel’s PCB to enable clean preemptive context switching.',
    quickCheck: {
      question: 'What is a "Zombie Process" (`Z` state) in Linux and why does it still appear in `ps`?',
      answer:
        'A finished child process whose memory is already freed, but whose tiny PCB entry stays in the process table waiting for the parent process to call `wait()` and read its exit code.',
    },
  },
  'os-module-cpu-scheduling-sbi-kirana': {
    simpleOneLiner:
      'CPU Schedulers decide which ready task runs next: FCFS is simple but gets stuck behind huge jobs, Round Robin gives fair short slices for snappy apps, and Priority + Aging prevents starvation.',
    walkthroughSteps: [
      'Convoy Problem (FCFS): one 100 ms batch job arrives 1 ms before five 2 ms UI clicks — all 5 users wait 100+ ms!',
      'Round Robin (`quantum = 4 ms`): every task gets a crisp 4 ms turn so all five 2 ms UI clicks finish immediately while the big job progresses steadily.',
      'Linux CFS (Completely Fair Scheduler): tracks each task’s virtual runtime (`vruntime`) in a Red-Black Tree and always runs the task that got the least CPU time so far.',
    ],
    whenToUse:
      'Choose time-sliced fair schedulers (Round Robin / CFS / MLFQ) for interactive web/desktop workloads and SJF/batch queues for pure throughput pipelines.',
    whenNotToUse:
      'Never set a Round Robin time quantum too tiny (e.g., 10 µs) — the CPU will spend more time context-switching than running actual work!',
    interviewAnswer:
      'CPU scheduling balances throughput, turnaround time, and interactive responsiveness—avoiding FCFS convoy delays via preemptive time-slicing (Round Robin/CFS) and preventing priority starvation through aging.',
    quickCheck: {
      question: 'How does "Aging" fix starvation in a Priority Scheduler?',
      answer:
        'It gradually boosts the priority of any low-priority job the longer it waits in the ready queue, guaranteeing it eventually climbs to the front and runs.',
    },
  },
  'os-module-sync-deadlock-halwai-banker': {
    simpleOneLiner:
      'Mutexes allow 1 thread at a time into a critical section, Semaphores allow up to K slots (like a connection pool), and Deadlock Prevention breaks circular waits before they can freeze the system.',
    walkthroughSteps: [
      'Race condition: two threads run `count++` simultaneously (read 10 → add 1 → write 11) and lose an update (result is 11 instead of 12!).',
      'Wrap the critical section in a **Mutex** (or lock-free `AtomicInteger` CAS) so only 1 thread modifies `count` at a time.',
      'Use a **Counting Semaphore(5)** when up to 5 workers can safely share 5 database connections simultaneously.',
    ],
    whenToUse:
      'Use `Atomic*` CAS for simple counters, Mutexes for exclusive shared state, Semaphores for bounded resource pools, and strict lock ordering to prevent deadlocks.',
    whenNotToUse:
      'Never use busy-wait spinlocks for operations that block on disk or network I/O — they burn 100% CPU doing nothing.',
    interviewAnswer:
      'Mutexes enforce single-owner mutual exclusion on critical sections, counting semaphores bound concurrent access to K shared slots, and deadlocks are avoided by enforcing global lock order or timeouts.',
    quickCheck: {
      question: 'What is the key difference between a Binary Mutex and a Counting Semaphore?',
      answer:
        'A Mutex has strict ownership (only the thread that locked it can unlock it) for mutual exclusion, whereas a Semaphore is a signaling counter (0..K) where any thread can `signal()`/`release()` a slot.',
    },
  },
  'os-module-memory-hostel-desk-trunk': {
    simpleOneLiner:
      'Paging chops RAM into uniform 4 KB frames to end external fragmentation, the TLB caches recent page translations in hardware, and LRU Page Replacement evicts the coldest page when RAM fills up.',
    walkthroughSteps: [
      'Virtual Address splits into `(Page Number, Offset)` — e.g., Page 7, byte offset 120.',
      'CPU checks the **TLB** (sticky note on your desk): 99% hit rate gives physical Frame 34 in `1 ns`!',
      'If Page 7 is not in RAM (Page Fault), OS evicts the Least Recently Used (LRU) frame to swap disk, loads Page 7 into that frame, and resumes the instruction seamlessly.',
    ],
    whenToUse:
      'Use HugePages (2 MB) for large databases like Postgres/Oracle to dramatically cut TLB misses on multi-GB buffers.',
    whenNotToUse:
      'Avoid FIFO page replacement in memory systems — it can suffer Belady’s Anomaly where adding MORE RAM frames actually causes MORE page faults!',
    interviewAnswer:
      'Paging eliminates external fragmentation using fixed-size frames mapped by page tables and accelerated by the TLB, while demand paging loads pages on first access using LRU-approximation replacement.',
    quickCheck: {
      question: 'If a TLB hit takes 1 ns and a RAM page-table lookup takes 50 ns, why does a 98% TLB hit rate matter so much?',
      answer:
        'Effective access time is `0.98 × 51 + 0.02 × 101 ≈ 52 ns` instead of `100 ns` on every single memory read — nearly doubling overall CPU memory speed!',
    },
  },
  'os-module-file-disk-lift-library': {
    simpleOneLiner:
      'Unix Inodes store file metadata and block pointers (separating filenames from data), while SCAN/LOOK disk scheduling moves like an apartment lift sweeping in one direction to cut seek thrashing.',
    walkthroughSteps: [
      'Opening `/var/log/app.log`: directory table maps name `"app.log"` → **Inode #4821**.',
      'Inode #4821 holds permissions, size, and 12 direct block pointers (instant for small files) + indirect pointers (scales cleanly to multi-TB files!).',
      'On spinning disks, LOOK/C-SCAN sweeps cylinders smoothly in one direction like an elevator; on modern NVMe SSDs, random I/O has zero mechanical seek so multi-queue parallelism wins.',
    ],
    whenToUse:
      'Understand Inodes when debugging `No space left on device` errors (you can run out of inodes from millions of tiny files even with 50% disk space free!).',
    whenNotToUse:
      'Never store millions of tiny 1 KB files in a single Linux directory — group them into hashed subdirectories or object storage (S3).',
    interviewAnswer:
      'Unix separates directory filenames from Inode metadata and multi-level block pointers (enabling hard links and fast small-file reads), while modern storage stacks pair page caching with NVMe multi-queue scheduling.',
    quickCheck: {
      question: 'How can `df -h` show 40% free disk space while Linux still throws `No space left on device`?',
      answer:
        'You exhausted the filesystem’s fixed **Inode table** (`df -i` at 100%) — typically caused by millions of tiny uncleaned temp/session/cache files.',
    },
  },
};
