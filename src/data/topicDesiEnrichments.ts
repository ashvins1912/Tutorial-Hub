export interface TopicDesiEnrichment {
  id: string;
  match: RegExp;
  topicBadge: string;
  indianHook: string;
  technicalBridge: string;
  productionTakeaway: string;
  deepTopicId: string;
}

/**
 * Granular topic-wise & concept-level Desi Mental Model hooks covering 100+ distinct topics
 * across DSA (all 28 patterns + sorting/graphs/DP/fuzzy), OS, DB Internals, OOP/SOLID/GoF,
 * Microservices, Languages/Runtimes, DevOps/SRE/SDLC Flight Sim, Cloud/FinTech/30 Case Studies,
 * AI/LLMs/Agentic/Spring AI 2.x, and Full-Stack/Networking/Browser CRP.
 */
export const TOPIC_DESI_ENRICHMENTS: TopicDesiEnrichment[] = [
  // ===================== DSA PATTERNS & ALGORITHMS =====================
  {
    id: 'topic-two-pointers',
    match: /two\s*pointer|container\s*with|trapping\s*rain|3sum|palindrome|opposite\s*end/i,
    topicBadge: 'Two Pointers',
    indianHook: 'Two friends searching for each other from opposite ends of a crowded Mumbai Local train platform — walking inward until they meet instead of scanning every coach twice.',
    technicalBridge: 'Left & Right indices shrink the search space deterministically from O(N²) nested pairs down to O(N) single-pass traversal.',
    productionTakeaway: 'Always verify the monotonic invariant (sorted array or boundary dominance) before moving left++ vs right--.',
    deepTopicId: 'dsa-binary-search-sliding-window',
  },
  {
    id: 'topic-sliding-window',
    match: /sliding\s*window|subarray|substring|longest\s*without|minimum\s*window|kadane/i,
    topicBadge: 'Sliding Window',
    indianHook: 'A moving train window gliding past stations — instead of recounting all passengers from the first coach every time, you add the new coach entering on the right and subtract the one leaving on the left.',
    technicalBridge: 'Maintains running window state (sum, frequency map, distinct count) in O(1) amortized updates per element for O(N) total time.',
    productionTakeaway: 'Used directly in API rate-limiting sliding window logs and real-time streaming moving averages.',
    deepTopicId: 'dsa-binary-search-sliding-window',
  },
  {
    id: 'topic-binary-search',
    match: /binary\s*search|bisect|lower\s*bound|rotated\s*sorted|koko|search\s*on\s*answer/i,
    topicBadge: 'Binary Search & Search on Answer',
    indianHook: 'Opening a 1,000-page Indian Railway timetable straight in the middle — if the train number is larger, tear away the entire first half in one shot.',
    technicalBridge: 'Halves the monotonic predicate space each step: 1 billion sorted records take at most 30 comparisons (O(log N)).',
    productionTakeaway: 'Use left + Math.floor((right - left) / 2) to prevent 32-bit integer overflow in Java/C++.',
    deepTopicId: 'dsa-binary-search-sliding-window',
  },
  {
    id: 'topic-fast-slow-linked-list',
    match: /fast\s*(&|and)?\s*slow|floyd|cycle|linked\s*list|tortoise|hare|reverse\s*list|lru/i,
    topicBadge: 'Linked Lists & Fast/Slow Pointers',
    indianHook: 'Two joggers running around a circular park track in Bengaluru — the faster jogger (2x speed) is guaranteed to lap and meet the slower jogger if the track loops back.',
    technicalBridge: 'O(1) space cycle detection and middle-node discovery without hash sets; doubly linked lists + HashMap power O(1) LRU caches.',
    productionTakeaway: 'Always use a dummy sentinel head node to eliminate null-pointer edge cases when inserting/deleting the first node.',
    deepTopicId: 'dsa-arrays-linked-lists',
  },
  {
    id: 'topic-prefix-sum-intervals',
    match: /prefix\s*sum|difference\s*array|merge\s*interval|meeting\s*room|sweep\s*line|calendar/i,
    topicBadge: 'Prefix Sums & Intervals',
    indianHook: 'Your monthly electricity meter reading — to know units used from Day 5 to Day 18, subtract Day 4’s cumulative reading from Day 18’s instead of adding 14 daily bills.',
    technicalBridge: 'Precomputes cumulative sums in O(N) so any range query answers in O(1); sorting intervals by start time merges overlaps in O(N log N).',
    productionTakeaway: 'Combine prefix sums with a HashMap of seen totals to solve subarray-sum-equals-K in linear time.',
    deepTopicId: 'dsa-arrays-linked-lists',
  },
  {
    id: 'topic-monotonic-stack-queue',
    match: /monotonic|next\s*greater|histogram|daily\s*temp|stack|queue|deque|parenthes/i,
    topicBadge: 'Stacks, Queues & Monotonic Deques',
    indianHook: 'A stack of steel thalis at a wedding buffet (LIFO) vs. a single-file metro ticket queue (FIFO) — a monotonic stack immediately clears shorter plates behind a taller one because they can never be the next taller view.',
    technicalBridge: 'Each element is pushed and popped at most once, collapsing O(N²) "next greater / sliding window maximum" scans to O(N).',
    productionTakeaway: 'Prefer ArrayDeque over legacy synchronized Stack/LinkedList in Java for cache-friendly O(1) ops.',
    deepTopicId: 'dsa-stacks-queues',
  },
  {
    id: 'topic-hashing-maps',
    match: /hash\s*map|hash\s*table|hash\s*set|two\s*sum|anagram|frequency|bucket|consistent\s*hash/i,
    topicBadge: 'Hash Maps & Constant-Time Lookup',
    indianHook: 'A temple footwear counter with numbered tokens — instead of searching through 500 pairs of chappals, Token #47 sends the attendant straight to Rack 47 in O(1).',
    technicalBridge: 'Hashes keys into bucket indices for O(1) average insert/lookup; resolves collisions via chaining or open addressing and resizes around 0.75 load factor.',
    productionTakeaway: 'Always defend against hash-flooding DoS in public APIs and override both equals() and hashCode() together in Java.',
    deepTopicId: 'dsa-hash-maps',
  },
  {
    id: 'topic-trees-bst-lca',
    match: /binary\s*tree|bst|avl|red.?black|lca|segment\s*tree|fenwick|traversal|inorder|preorder/i,
    topicBadge: 'Trees, BSTs & Segment Trees',
    indianHook: 'An Indian joint-family tree or district-to-taluka-to-village hierarchy — every branch divides the territory cleanly so finding a village never scans neighboring states.',
    technicalBridge: 'Balanced BSTs keep height O(log N); Segment/Fenwick trees support both point updates and range aggregates in O(log N).',
    productionTakeaway: 'Use iterative stack traversal for skewed trees in production to avoid StackOverflowError at 100k+ depth.',
    deepTopicId: 'dsa-trees-bst-heaps',
  },
  {
    id: 'topic-heaps-priority-queue',
    match: /heap|priority\s*queue|top.?k|kth\s*largest|median\s*from\s*stream|merge\s*k/i,
    topicBadge: 'Heaps & Two-Heap Medians',
    indianHook: 'An AIIMS Emergency Triage Desk — the most critical patient always bubbles straight to the top of the priority board in O(log N) without sorting the entire hospital.',
    technicalBridge: 'Array-backed binary heap guarantees O(1) peek and O(log K) insert/extract; pairing a Max-Heap and Min-Heap tracks live stream medians.',
    productionTakeaway: 'For Top-K out of 10 million records, keep a size-K Min-Heap in O(N log K) time and O(K) memory instead of sorting everything.',
    deepTopicId: 'dsa-trees-bst-heaps',
  },
  {
    id: 'topic-tries-ngram-fuzzy',
    match: /trie|prefix\s*tree|n.?gram|fuzzy|levenshtein|edit\s*distance|autocomplete|spell|trigram/i,
    topicBadge: 'Tries, N-Grams & Fuzzy Search',
    indianHook: 'Typing "Biry" on Swiggy or Zomato — every keystroke walks one branch deeper down a shared dictionary tree, and N-Gram chunks catch typos like "Briyani" → "Biryani" instantly.',
    technicalBridge: 'Trie lookup takes O(L) (word length, independent of 1M catalog entries); trigram inverted indices prune candidates before exact Levenshtein distance.',
    productionTakeaway: 'In production search (Elasticsearch/pg_trgm), cap fuzzy edit distance at 1–2 and pair with popularity ranking.',
    deepTopicId: 'dsa-tries-ngram-fuzzy',
  },
  {
    id: 'topic-graphs-dijkstra-bfs',
    match: /graph|dijkstra|bfs|dfs|bellman|floyd|a\*|shortest\s*path|island|bipartite|mst|prim|kruskal/i,
    topicBadge: 'Graphs, BFS/DFS & Shortest Path',
    indianHook: 'Google Maps routing from Koramangala to Bengaluru Airport — BFS checks fewest signal stops (unweighted), while Dijkstra’s Priority Queue always expands the lowest real-time traffic minute path first.',
    technicalBridge: 'Adjacency lists store sparse graphs in O(V + E); Dijkstra with a binary heap runs in O((V + E) log V) for non-negative edge weights.',
    productionTakeaway: 'Always guard visited state when pushing to BFS queues and handle negative cycles with Bellman-Ford instead of Dijkstra.',
    deepTopicId: 'dsa-graphs-dijkstra',
  },
  {
    id: 'topic-topo-dsu-sorting',
    match: /topological|kahn|union.?find|disjoint\s*set|dsu|merge\s*sort|quick\s*sort|radix|counting\s*sort|sorting|cycle\s*detect/i,
    topicBadge: 'Sorting, Union-Find (DSU) & Topological Sort',
    indianHook: 'Cooking a wedding thali in order (boil dal before tempering = Topological Sort), merging friend circles across colleges (Union-Find with Path Compression), and dividing exam answer sheets among teachers then merging sorted piles (Merge Sort).',
    technicalBridge: 'DSU with path compression + union by rank runs in near-O(1) α(N); Merge Sort guarantees stable O(N log N) without Quicksort’s O(N²) pivot trap.',
    productionTakeaway: 'Java’s TimSort and Python’s Timsort exploit real-world partially sorted runs for optimal hybrid performance.',
    deepTopicId: 'dsa-sorting-dsu-toposort',
  },
  {
    id: 'topic-recursion-backtracking',
    match: /recursion|backtrack|n-queen|sudoku|subset|permut|combinat|call\s*stack|decision\s*tree/i,
    topicBadge: 'Recursion & Backtracking',
    indianHook: 'Exploring Bhool Bhulaiyaa (Lucknow’s labyrinth) with chalk marks — walk down a corridor (choose), explore recursively, and if it hits a dead end, erase your chalk mark and step back (unchoose) to try the next door.',
    technicalBridge: 'Explores constrained state trees via Choose → Explore → Unchoose, pruning invalid branches early to slash exponential search.',
    productionTakeaway: 'Track call-stack depth strictly and prune constraint violations before recursing (e.g., O(1) bitmask/set checks for N-Queens).',
    deepTopicId: 'dsa-recursion-backtracking',
  },
  {
    id: 'topic-dp-memo-tabulation',
    match: /\bdp\b|dynamic\s*prog|knapsack|coin\s*change|lcs|lis|memoiz|tabulat|state\s*transition|climbing\s*stairs|house\s*robber/i,
    topicBadge: 'Dynamic Programming (Memo → Tabulation)',
    indianHook: 'A sharp kirana shopkeeper writing ₹18 × 7 = ₹126 on a wall slate the first time — whenever the same sub-calculation comes up again, he reads it off the slate in O(1) instead of multiplying from scratch.',
    technicalBridge: 'Replaces overlapping O(2^N) recursion trees with O(states × transitions) cached subproblems and space-optimized rolling arrays.',
    productionTakeaway: 'Follow the 4-step DP ladder: Recurrence → Top-Down Memo → Bottom-Up Table → Rolling-Row O(N) Space Optimization.',
    deepTopicId: 'dsa-dynamic-programming',
  },
  {
    id: 'topic-bit-greedy-math',
    match: /bit\s*manip|xor|bitmask|greedy|huffman|gas\s*station|jump\s*game|interval\s*sched/i,
    topicBadge: 'Greedy & Bit Manipulation',
    indianHook: 'Giving change at a metro counter using the fewest notes (always hand the largest ₹500/₹100 note that fits = Greedy) and flipping individual room light switches on a single 8-switch board (Bitmasking).',
    technicalBridge: 'Greedy works when local optimal choices satisfy the exchange property; bitwise XOR cancels duplicates in O(1) extra space.',
    productionTakeaway: 'Test Greedy with a counter-example first (e.g., Indian coin set [1, 3, 4] for target 6 needs DP, not Greedy!).',
    deepTopicId: 'dsa-dynamic-programming',
  },

  // ===================== DATABASES & INTERNALS =====================
  {
    id: 'topic-db-mvcc-locking',
    match: /mvcc|isolation|snapshot|pessimistic|optimistic|locking|deadlock|serializ|phantom|repeatable\s*read/i,
    topicBadge: 'MVCC, Locking & Isolation Levels',
    indianHook: 'Viewing live IRCTC seat availability (readers see a clean timestamped snapshot without blocking) while two passengers clicking "Book Berth 42" at once trigger either Pessimistic Row Locking (SELECT FOR UPDATE) or Optimistic Version Checking (version = version + 1).',
    technicalBridge: 'MVCC stores row versions (xmin/xmax) so readers never block writers; write-write conflicts serialize via row locks or optimistic CAS retries.',
    productionTakeaway: 'Never hold a DB transaction open while making an external HTTP/payment call — it pins locks and exhausts connection pools.',
    deepTopicId: 'db-mvcc-isolation-wal',
  },
  {
    id: 'topic-db-wal-pitr-recovery',
    match: /\bwal\b|write.?ahead|pitr|recovery|aries|checkpoint|durability|acid|crash/i,
    topicBadge: 'Write-Ahead Log (WAL) & Crash Recovery',
    indianHook: 'A jeweller writing every gold sale into a bound sequential cash diary BEFORE walking to the back vault to update individual customer ledgers — if power cuts mid-transaction, the diary replays every committed sale cleanly.',
    technicalBridge: 'Appending sequentially to WAL + fsync guarantees ACID Durability far faster than random 8 KB B-Tree page writes; PITR replays WAL up to any exact second.',
    productionTakeaway: 'Keep WAL archiving on separate durable object storage (S3/GCS) and test restore drills monthly.',
    deepTopicId: 'db-mvcc-isolation-wal',
  },
  {
    id: 'topic-db-btree-lsm-sharding',
    match: /b\+?tree|lsm|sstable|memtable|compaction|shard|partition|oltp|olap|columnar|parquet/i,
    topicBadge: 'B+Tree vs. LSM-Tree, Sharding & OLTP/OLAP',
    indianHook: 'A printed phone directory sorted in-place (B+Tree: fast reads, random page updates) vs. scribbling rapid orders on a notepad then sorting & merging into neat monthly binders at night (LSM-Tree: ultra-fast writes in RocksDB/Cassandra).',
    technicalBridge: 'OLTP stores rows together for fast point writes; OLAP stores columns together (Parquet/ClickHouse) for 10x compression and vectorized analytics.',
    productionTakeaway: 'Pick shard keys with high cardinality and uniform distribution — sharding by created_date creates a single hot-shard bottleneck!',
    deepTopicId: 'db-lsm-btree-sharding',
  },
  {
    id: 'topic-db-sql-optimizer-joins',
    match: /sql|explain|optimizer|hash\s*join|nested\s*loop|merge\s*join|index|covering|schema|view|trigger|window\s*func|cursor|cte/i,
    topicBadge: 'SQL Query Optimizer, Joins & Indexing',
    indianHook: 'Finding a book in a 10-lakh library: Seq Scan walks every shelf; Index Scan checks the card catalog; Covering Index answers directly from the catalog card without ever walking to the shelf!',
    technicalBridge: 'Cost-based optimizers pick Nested Loop (small indexed sets), Hash Join (large unsorted sets), or Merge Join (pre-sorted sets) using table histogram stats.',
    productionTakeaway: 'Run EXPLAIN (ANALYZE, BUFFERS) in Postgres — watch for high Shared Hit/Read counts and unintended Seq Scans on large tables.',
    deepTopicId: 'db-sql-optimizer-joins-explain',
  },
  {
    id: 'topic-db-vector-hnsw-nosql',
    match: /vector|hnsw|ivf|ann|nosql|cap\s*theorem|pacelc|mongo|cassandra|dynamo|graph\s*db|data.?eng/i,
    topicBadge: 'Vector Search (HNSW/IVF) & NoSQL/CAP',
    indianHook: 'Navigating India by expressway first (HNSW upper graph layers jump Delhi → Bengaluru in 2 hops) then taking local colony roads (bottom dense layer) to reach the exact semantic neighbor in milliseconds.',
    technicalBridge: 'HNSW builds multi-layer navigable small-world graphs for sub-10ms O(log N) approximate nearest-neighbor cosine search; CAP forces CP vs. AP during network splits.',
    productionTakeaway: 'Tune efSearch for recall vs. latency and pre-filter metadata carefully so HNSW graph traversal stays connected.',
    deepTopicId: 'db-nosql-cap-theorem',
  },
  {
    id: 'topic-db-probabilistic',
    match: /bloom\s*filter|hyperloglog|count.?min|probabilistic|sketch|cardinality/i,
    topicBadge: 'Bloom Filters & Probabilistic Sketches',
    indianHook: 'A wedding gate bouncer holding a compact VIP bit-checklist: if your name isn’t checked, you are 100% NOT on the list (zero wasted DB lookup); if it is checked, he verifies once at the main register (tiny false-positive rate).',
    technicalBridge: 'Bloom Filters use k hash functions over an m-bit array to reject missing keys in O(k) before hitting SSD SSTables; HyperLogLog estimates billion-scale uniques in 12 KB.',
    productionTakeaway: 'Every LSM-Tree (RocksDB, Cassandra) relies on per-SSTable Bloom Filters to avoid reading 20 disk files for a non-existent key.',
    deepTopicId: 'db-probabilistic-bloom-hll',
  },

  // ===================== OOP, SOLID, GOF PATTERNS & MICROSERVICES =====================
  {
    id: 'topic-ood-solid-pillars',
    match: /encapsul|inherit|polymorph|abstract|solid|srp|ocp|lsp|isp|dip|single\s*responsib|open.?closed|liskov|interface\s*segreg|dependency\s*invers|dry|kiss|demeter/i,
    topicBadge: 'OOP Pillars & SOLID Design Principles',
    indianHook: 'A standardized 3-pin Indian wall socket (Interface / DIP) — whether you plug in a mixer, phone charger, or laptop (Polymorphism / OCP), you never rip open the house wiring inside the wall (Encapsulation).',
    technicalBridge: 'Depend on abstractions rather than concrete classes so new payment/notification providers plug in without editing tested core orchestrators.',
    productionTakeaway: 'Favor composition over deep inheritance hierarchies — deep class trees break Liskov Substitution as soon as one subclass needs an exception.',
    deepTopicId: 'ood-oop-solid-principles',
  },
  {
    id: 'topic-ood-creational-structural',
    match: /factory|builder|singleton|prototype|adapter|decorator|facade|proxy|composite|bridge|flyweight|creational|structural|parking\s*lot|elevator/i,
    topicBadge: 'Creational & Structural GoF Patterns',
    indianHook: 'A Universal Travel Adapter converting a UK laptop plug to an Indian socket (Adapter), customizing a Subway/Chaat bowl step-by-step (Builder), and wrapping extra cheese/butter layers onto a dosa without changing the base batter (Decorator).',
    technicalBridge: 'Decouples object construction (Factory/Builder) and composes cross-cutting behaviors (Decorator/Proxy/Facade) cleanly without subclass explosion.',
    productionTakeaway: 'Avoid overusing global mutable Singletons — inject managed singletons via DI containers (Spring/NestJS) so unit tests stay isolated.',
    deepTopicId: 'ood-creational-structural-patterns',
  },
  {
    id: 'topic-ood-behavioral-resilience',
    match: /strategy|observer|state\s*pattern|chain\s*of\s*resp|command|template|mediator|iterator|circuit\s*breaker|bulkhead|retry|backoff|jitter|timeout|rate\s*limit/i,
    topicBadge: 'Behavioral Patterns & Microservice Resilience',
    indianHook: 'Your home MCB electrical trip-switch (Circuit Breaker) cutting off a short-circuited AC before it burns the whole house, plus separate water tanks per wing (Bulkhead) so one leaking pipe never drains the entire society.',
    technicalBridge: 'Strategy swaps algorithms at runtime; Circuit Breaker transitions Closed → Open → Half-Open; retries always pair exponential backoff + jitter + idempotency keys.',
    productionTakeaway: 'Never retry non-idempotent POST /charge calls without an Idempotency-Key — network retries will double-charge customers.',
    deepTopicId: 'ood-behavioral-circuit-breaker',
  },
  {
    id: 'topic-micro-saga-outbox',
    match: /saga|outbox|choreograph|orchestrat|compensat|2pc|cqrs|event\s*sourc|idempotent\s*consumer|database\s*per\s*service|shared\s*database/i,
    topicBadge: 'Sagas, Transactional Outbox & CQRS',
    indianHook: 'Booking a Goa trip across Flight + Hotel + Cab (3 separate vendors): if the Hotel cancels, you don’t rewind time — you issue a formal Refund/Cancel request to the Flight (Compensating Transaction). And writing both order + outbox slip in one DB commit stops dual-write ghost orders.',
    technicalBridge: 'Atomic local commit (Order + Outbox row) + CDC relay (Debezium → Kafka) + idempotent consumer inbox achieves reliable eventual consistency without slow 2PC locks.',
    productionTakeaway: 'Always store processed event IDs in an inbox table with a UNIQUE constraint so at-least-once Kafka redeliveries are harmless.',
    deepTopicId: 'ood-saga-outbox-distributed-tx',
  },
  {
    id: 'topic-micro-gateway-mesh-ddd',
    match: /api\s*gateway|bff|service\s*mesh|istio|mtls|sidecar|service\s*discover|strangler|bounded\s*context|ddd|domain.?driven|business\s*capab|decompos/i,
    topicBadge: 'API Gateway, Service Mesh & DDD Bounded Contexts',
    indianHook: 'An Airport Security & Check-in Concourse (API Gateway) verifying passports and rate limits once at the gate, while each airline terminal runs its own staff and baggage rules independently (Bounded Contexts) with an automated escort badge between terminals (mTLS Sidecar).',
    technicalBridge: 'Centralizes TLS termination, JWT auth, and routing at the edge while keeping domain invariants strictly isolated inside bounded-context services.',
    productionTakeaway: 'Keep your API Gateway thin — putting pricing/inventory business rules inside the gateway creates a single bottleneck monolith.',
    deepTopicId: 'ood-microservices-gateway-mesh',
  },

  // ===================== LANGUAGES & RUNTIMES =====================
  {
    id: 'topic-lang-jvm-python-concurrency',
    match: /java|python|jvm|gil|virtual\s*thread|completablefuture|thread|telemetry|version.?evol|coding.?mastery|java.?to.?python|collection|exception|runtime|compiler|ast|jit/i,
    topicBadge: 'JVM, Python GIL, Virtual Threads & Runtimes',
    indianHook: 'One heavy restaurant waiter blocked waiting 20 minutes beside a slow oven (OS Platform Thread) vs. a nimble waiter taking 50 tables’ orders while ovens cook in the background (Java 21 Virtual Threads / Node Event Loop) vs. one master kitchen spatula shared across chefs (Python GIL).',
    technicalBridge: 'JVM JIT compiles hot bytecode to native CPU instructions; Java 21 Virtual Threads park/unpark on carrier threads in microseconds; Python uses multiprocessing or free-threaded 3.13t for CPU parallelism.',
    productionTakeaway: 'Never run blocking JDBC/HTTP calls inside an Event Loop thread, and watch for pinned synchronized blocks on Java 21 virtual threads.',
    deepTopicId: 'ood-polyglot-runtimes-jvm-node-go-python',
  },

  // ===================== DEVOPS, CLOUD & FLIGHT SIMULATOR =====================
  {
    id: 'topic-devops-docker-k8s',
    match: /docker|container|kubernetes|k8s|pod|helm|hpa|ingress|namespace|cgroup|dev-tutorials/i,
    topicBadge: 'Docker Containers & Kubernetes Orchestration',
    indianHook: 'Mumbai Dabbawala standardized steel tiffin boxes (Docker Images) — every kitchen packs food into the exact same container format so trains and cycles (Kubernetes Nodes) can swap, scale, and self-heal deliveries automatically if one rider’s cycle gets a flat tire.',
    technicalBridge: 'Linux Namespaces isolate PID/net/mount views and cgroups cap CPU/RAM; Kubernetes Control Plane continuously reconciles actual Pod state toward desired YAML state.',
    productionTakeaway: 'Use multi-stage Docker builds with non-root distroless images and always set K8s readiness probes + CPU/memory requests & limits.',
    deepTopicId: 'devops-kubernetes-orchestration',
  },
  {
    id: 'topic-devops-cicd-rollouts-flight',
    match: /ci\/?cd|sdlc|pipeline|blue.?green|canary|rollout|gitops|argocd|flight|mission|deploy|release|sre|chaos|postmortem|observab|terraform|iac/i,
    topicBadge: 'CI/CD, Canary Rollouts & SRE Flight Control',
    indianHook: 'Launching a new metro line: first test trains empty in the yard (CI tests), open to 5% off-peak riders with live sensors (Canary), or keep the old track powered on standby for 1-second switchback (Blue-Green) if anything jolts.',
    technicalBridge: 'Automated pipelines build immutable artifacts once, scan CVEs/SBOMs, and promote via GitOps progressive delivery gated on p99 latency & error-budget burn alerts.',
    productionTakeaway: 'Separate deployment from release using feature flags, and make all DB schema migrations expand-and-contract backward-compatible.',
    deepTopicId: 'devops-blue-green-canary',
  },

  // ===================== CLOUD, SYSTEM DESIGN, FINTECH & 30 CASE STUDIES =====================
  {
    id: 'topic-cloud-upi-payments',
    match: /upi|payment|stripe|razorpay|wallet|idempoten|npci|paypal|ledger/i,
    topicBadge: 'UPI / Payment Rails & Double-Entry Ledgers',
    indianHook: 'Paying ₹250 for chai via UPI on shaky 4G — your app attaches a unique transaction receipt ID (Idempotency Key) so pressing "Pay" three times only debits your bank once, recorded as an immutable Bahi-Khata debit + credit pair.',
    technicalBridge: 'Idempotency keys stored in Redis/Postgres + double-entry append-only ledger tables guarantee zero double-charges and exact financial reconciliation.',
    productionTakeaway: 'Never store money as floating-point doubles — always store integer minor units (paise/cents) with immutable ledger rows.',
    deepTopicId: 'cloud-upi-idempotency-payments',
  },
  {
    id: 'topic-cloud-nse-bse-trading',
    match: /nse|bse|trading|stock\s*exchange|matching\s*engine|order\s*book|lmax|broker|zerodha/i,
    topicBadge: 'NSE/BSE Order Matching Engine',
    indianHook: 'A lightning-fast Dalal Street auction ring with one master clerk holding two sorted boards (Bids highest-first, Asks lowest-first) — zero locks, zero database round-trips on the hot path, matching trades in microseconds.',
    technicalBridge: 'Single-threaded LMAX Disruptor ring buffer in pinned L1/L2 RAM matches orders deterministically while asynchronously replicating to an append-only journal.',
    productionTakeaway: 'Eliminating lock contention and GC pauses beats throwing 64 threads at a shared mutable order book every single time.',
    deepTopicId: 'cloud-nse-bse-matching-engine',
  },
  {
    id: 'topic-cloud-bookmyshow-tickets',
    match: /bookmyshow|ticketmaster|seat\s*lock|concert|irctc|tatkal|booking|hotel|airbnb|flight\s*book/i,
    topicBadge: 'BookMyShow / IRCTC Seat Locking & Flash Sales',
    indianHook: 'Coldplay Mumbai tickets dropping at 12:00 PM: a virtual waiting lobby absorbs 2 million clicks, and clicking Seat G12 puts a 7-minute Redis TTL reservation sticker on that seat so nobody else pays for it simultaneously.',
    technicalBridge: 'Redis SET NX EX atomic locks hold temporary seat reservations during payment checkout; Postgres UNIQUE constraints act as the final source-of-truth safety net.',
    productionTakeaway: 'Always pair short-TTL distributed locks with DB uniqueness constraints so a Redis failover can never cause double-booked seats.',
    deepTopicId: 'cloud-cdn-and-seat-locking',
  },
  {
    id: 'topic-cloud-social-feed-chat-video',
    match: /instagram|twitter|x\s*feed|tiktok|youtube|netflix|whatsapp|slack|uber|swiggy|zomato|amazon|e-?commerce|url\s*short|dropbox|s3|case.?stud|masterbook|handbook|architecture|load\s*balanc|redis|kafka|cdn/i,
    topicBadge: 'Hyperscale System Design (Feeds, Chat, CDN & Queues)',
    indianHook: 'Serving Virat Kohli’s Instagram post to 25 crore followers: regular users push posts straight to friends’ mailboxes (Fan-Out-on-Write), while celebrity posts stay on a central CDN billboard fetched on demand (Fan-Out-on-Read) backed by Redis caches and Kafka queues.',
    technicalBridge: 'Combines Edge CDNs for static media, L7 Load Balancers, Redis read-through caching, Kafka async decoupling, and hybrid fan-out to keep p99 < 100ms.',
    productionTakeaway: 'Protect Redis with request coalescing (singleflight) + jittered TTLs so a hot celebrity key expiring never triggers a DB cache stampede.',
    deepTopicId: 'cloud-redis-caching',
  },

  // ===================== AI, LLMS, AGENTIC & SPRING AI 2.X =====================
  {
    id: 'topic-ai-spring-ai-2',
    match: /spring\s*ai|chatclient|chatmodel|advisor|beanoutput|structured\s*output|prompttemplate|session\s*api|boot\s*4/i,
    topicBadge: 'Spring AI 2.x Architecture & Advisors',
    indianHook: 'One universal Indian restaurant ordering pad (`ChatClient`) that sends the exact same clean Java order to OpenAI, Gemini, or local Ollama just by flipping `application.yml`, while automated kitchen inspectors (`Advisors`) add memory, RAG context, and safety checks before serving.',
    technicalBridge: 'Fluent `ChatClient` decouples vendor SDKs; `Advisor` chains intercept prompts/responses like Servlet Filters; `BeanOutputConverter` enforces strict typed Java Records.',
    productionTakeaway: 'Always chain a Guardrail/SafeGuard Advisor and Token-Budget Advisor before calling paid frontier models in production.',
    deepTopicId: 'ai-multi-agent-spring-ai-evals',
  },
  {
    id: 'topic-ai-rag-embeddings',
    match: /\brag\b|retriev|embed|chunk|rerank|vector\s*store|knowledge\s*base|questionanswer|hybrid\s*search/i,
    topicBadge: 'RAG Pipelines, Embeddings & Reranking',
    indianHook: 'An open-book UPSC exam: instead of memorizing every law amendment (hallucination risk), the candidate looks up the top 5 relevant paragraphs from an indexed handbook (Vector + BM25 Hybrid Search), reranks the sharpest 2 passages, and writes a cited answer.',
    technicalBridge: 'Dense embeddings capture semantic meaning, BM25 catches exact part numbers/IDs, Reciprocal Rank Fusion merges both, and Cross-Encoder reranking lifts precision.',
    productionTakeaway: 'Measure Retrieval Recall@K separately from LLM faithfulness — 80% of "RAG hallucinations" are actually bad chunking or missing retrieval.',
    deepTopicId: 'ai-rag-question-answer-advisor',
  },
  {
    id: 'topic-ai-agents-mcp-tools',
    match: /agent|mcp|model\s*context|@tool|tool\s*call|react\s*loop|langgraph|multi.?agent|harness|agentic|hitl/i,
    topicBadge: 'Agentic AI, Tool Calling & MCP',
    indianHook: 'A smart travel executive who doesn’t just talk — they think a step, pick up the standardized USB-C phone (MCP Server) to check live flight inventory (`@Tool`), inspect the result, and ask your final OTP approval (Human-in-the-Loop) before charging your card.',
    technicalBridge: 'ReAct loops alternate LLM reasoning with strict JSON-schema tool execution; MCP standardizes N×M tool integrations into one discoverable client-server protocol.',
    productionTakeaway: 'Always cap max agent iterations, validate tool arguments server-side, and require HITL confirmation for destructive/financial actions.',
    deepTopicId: 'ai-agents-tools-mcp',
  },
  {
    id: 'topic-ai-transformers-kv-lora',
    match: /transformer|attention|tokeniz|bpe|weight|kv\s*cache|quantiz|gpu|hbm|vllm|lora|qlora|rlhf|dpo|align|fine.?tun|pretrain|inference|chatgpt|gemini|claude/i,
    topicBadge: 'Transformers, Attention, KV-Cache & Alignment',
    indianHook: 'Reading a dense legal notice by highlighting which earlier clauses each pronoun refers to (Self-Attention), keeping your margin notes open so you never re-read pages 1–9 when writing page 10 (KV-Cache), and adding a thin sticky-note overlay for medical jargon without reprinting the entire dictionary (LoRA).',
    technicalBridge: 'Scaled dot-product attention weighs token relationships; PagedAttention (vLLM) prevents GPU HBM fragmentation; DPO/RLHF aligns helpfulness and safety.',
    productionTakeaway: 'LLM decoding is memory-bandwidth bound on GPU HBM — continuous batching + FP8/INT4 quantization + prefix caching deliver 4–8× higher throughput.',
    deepTopicId: 'ai-kv-cache-quantization-gpu',
  },

  // ===================== NETWORKING, FULL-STACK & BROWSER =====================
  {
    id: 'topic-net-lan-wan-vpn-routing',
    match: /\blan\b|\bwan\b|\bvlan\b|\bvpn\b|wireguard|ipsec|\bnat\b|cidr|subnet|ospf|bgp|routing|switch|arp|network/i,
    topicBadge: 'LAN, WAN, Subnets, BGP & VPN Tunnels',
    indianHook: 'Your office intercom & floor switch (LAN/VLAN), building reception translating one public landline into 200 extensions (NAT), Indian Postal Highway sorting between cities (BGP/WAN), and an armored cash van driving through public roads with an encrypted vault inside (WireGuard VPN).',
    technicalBridge: 'L2 switches forward by MAC table inside a broadcast domain; L3 routers use CIDR Longest-Prefix Match + BGP AS-paths; VPNs encapsulate encrypted L3 packets over UDP/IP.',
    productionTakeaway: 'Keep databases in private VPC subnets with zero public IPv4s and route outbound patches through NAT Gateways or VPC Endpoints.',
    deepTopicId: 'net-lan-vlan-nat-vpn',
  },
  {
    id: 'topic-net-internet-dns-http-browser',
    match: /internet|dns|tcp|tls|ssl|http\/?3|quic|browser|crp|render|pixel|search\s*engine|crawler|dom|cssom|react|frontend/i,
    topicBadge: 'Internet Packets, DNS, TLS 1.3 & Browser Rendering',
    indianHook: 'Sending a speed-post parcel across oceans: look up the exact PIN code in the phonebook (DNS), shake hands and seal a tamper-proof wax lock (TCP + TLS 1.3), receive numbered packets, and assemble furniture step-by-step from blueprint to painted room (DOM → CSSOM → Layout → Paint).',
    technicalBridge: 'DNS resolves hierarchically; TLS 1.3 achieves 1-RTT encrypted handshakes; HTTP/3 (QUIC over UDP) eliminates TCP head-of-line blocking on lossy mobile networks.',
    productionTakeaway: 'Eliminate render-blocking CSS/JS and optimize LCP/CLS — every 100ms saved on the Critical Rendering Path lifts checkout conversion.',
    deepTopicId: 'net-internet-dns-http3',
  },
  {
    id: 'topic-fs-frameworks-auth-jpa',
    match: /spring\s*boot|fastapi|django|flask|nestjs|express|gin|fiber|axum|rails|jpa|hibernate|hikari|oauth|jwt|rest|graphql|grpc|websocket|sse|webhook|polyglot|storyboard/i,
    topicBadge: 'Backend Frameworks, Auth (JWT/OAuth) & ORM Pools',
    indianHook: 'A hotel reception issuing a stamped tamper-proof wristband after checking your Aadhaar once (Stateless JWT / OAuth2), paired with a fixed fleet of 20 dedicated kitchen waiters (HikariCP DB Pool) fetching dishes cleanly without N+1 back-and-forth trips.',
    technicalBridge: 'Short-lived signed JWTs scale statelessly across replicas; HikariCP pools expensive TCP+Postgres connections; JOIN FETCH / DataLoader eliminates N+1 ORM queries.',
    productionTakeaway: 'Never store JWTs in localStorage if XSS is possible — prefer HttpOnly Secure SameSite cookies with short access TTL + rotating refresh tokens.',
    deepTopicId: 'fs-postgres-acid-btree-hikari',
  },
];

export function resolveTopicDesiEnrichment(
  contextHint?: string,
  subjectLabel?: string
): TopicDesiEnrichment | null {
  const combined = `${subjectLabel ?? ''} ${contextHint ?? ''}`.trim();
  if (!combined) return null;
  for (const item of TOPIC_DESI_ENRICHMENTS) {
    if (item.match.test(combined)) {
      return item;
    }
  }
  return null;
}
