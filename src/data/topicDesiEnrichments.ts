import type { DesiDomainId } from './desiMentalModelsTypes';

export interface TopicDesiEnrichment {
  id: string;
  match: RegExp;
  topicBadge: string;
  /** Zero-jargon 1-sentence summary a beginner grasps in 5 seconds */
  plainOneLiner: string;
  /** Everyday relatable Indian story mirroring the exact mechanics */
  indianHook: string;
  /** Concrete mini-example with real numbers or requests */
  quickExample: string;
  /** Clear translation from the story into production code/systems */
  technicalBridge: string;
  /** Practical rule engineers follow to avoid production bugs */
  productionTakeaway: string;
  /** Authoritative ID from DESI_MENTAL_MODEL_TOPICS */
  deepTopicId: string;
}

/**
 * Granular topic-wise & concept-level Desi Mental Model hooks covering 100+ distinct topics
 * across DSA, OS, DB Internals, OOP/SOLID/GoF, Microservices, Runtimes, DevOps/SRE,
 * Cloud/FinTech, AI/LLMs/Spring AI 2.x, and Full-Stack/Networking/Security.
 */
export const TOPIC_DESI_ENRICHMENTS: TopicDesiEnrichment[] = [
  // ===================== DSA PATTERNS & ALGORITHMS =====================
  {
    id: 'topic-two-pointers',
    match: /two\s*pointer|container\s*with|trapping\s*rain|3sum|palindrome|opposite\s*end/i,
    topicBadge: 'Two Pointers',
    plainOneLiner:
      'Instead of checking every possible pair with two nested loops, walk two fingers inward from opposite ends to solve the problem in one quick pass.',
    indianHook:
      'Two friends searching for each other from opposite ends of a crowded Mumbai Local platform — walking inward step by step until they meet instead of scanning every coach twice.',
    quickExample:
      'Find two prices in `[10, 20, 35, 50, 75]` summing to `70`: start `L=10, R=75` (sum 85 too big → move `R` left to `50`) → `10+50=60` (too small → move `L` right to `20`) → `20+50=70` found in 3 steps.',
    technicalBridge:
      'Left and right indices shrink the search space deterministically from `O(N²)` nested pairs down to `O(N)` single-pass traversal with `O(1)` extra space.',
    productionTakeaway:
      'Always verify the monotonic rule (sorted order or taller boundary) before deciding whether to move `left++` or `right--`.',
    deepTopicId: 'dsa-binary-search-sliding-window',
  },
  {
    id: 'topic-sliding-window',
    match: /sliding\s*window|subarray|substring|longest\s*without|minimum\s*window|kadane/i,
    topicBadge: 'Sliding Window',
    plainOneLiner:
      'Keep a running total for a moving slice of items by adding the new item entering on the right and subtracting the old one leaving on the left.',
    indianHook:
      'A moving train window gliding past stations — instead of recounting passengers from Coach 1 every time, you add the coach entering on the right and drop the one leaving on the left.',
    quickExample:
      'Max 3-day sales in `[4, 2, 7, 1, 9]`: Day 1–3 sum = `13`. Slide 1 step right: `13 - 4 + 1 = 10`. Slide again: `10 - 2 + 9 = 17` — no re-adding the middle days.',
    technicalBridge:
      'Maintains running window state (sum, character count, or distinct keys) in `O(1)` amortized work per step for `O(N)` total time.',
    productionTakeaway:
      'Used directly in API rate-limiter sliding logs and real-time rolling metrics (e.g., error rate in the last 60 seconds).',
    deepTopicId: 'dsa-binary-search-sliding-window',
  },
  {
    id: 'topic-binary-search',
    match: /binary\s*search|bisect|lower\s*bound|rotated\s*sorted|koko|search\s*on\s*answer/i,
    topicBadge: 'Binary Search & Search on Answer',
    plainOneLiner:
      'Whenever items (or valid answers) are sorted, check the middle first so every single guess throws away half the remaining possibilities.',
    indianHook:
      'Opening a 1,000-page Indian Railway timetable straight in the middle — if your train number is larger, skip the entire first 500 pages in one flip.',
    quickExample:
      'Searching 1,000,000 sorted user IDs: linear scan can take 1,000,000 checks, while binary search cuts `1M → 500k → 250k ... → 1` in at most 20 checks.',
    technicalBridge:
      'Halves any monotonic predicate space each step: 1 billion sorted records take at most 30 comparisons (`O(log N)`).',
    productionTakeaway:
      'Write `left + Math.floor((right - left) / 2)` to avoid 32-bit integer overflow in Java/C++ and always verify your termination condition on a 2-element array.',
    deepTopicId: 'dsa-binary-search-sliding-window',
  },
  {
    id: 'topic-fast-slow-linked-list',
    match: /fast\s*(&|and)?\s*slow|floyd|cycle|linked\s*list|tortoise|hare|reverse\s*list|lru/i,
    topicBadge: 'Linked Lists & Fast/Slow Pointers',
    plainOneLiner:
      'Move one pointer at 2× speed and another at 1× speed — if a list loops back on itself they will collide, and if it ends, the slow one lands right at the middle.',
    indianHook:
      'Two joggers running around a Cubbon Park loop in Bengaluru — the jogger running at double speed is guaranteed to lap and meet the slower jogger if the path is circular.',
    quickExample:
      'In a 5-node list `1→2→3→4→5`: Step 1 `slow=2, fast=3`; Step 2 `slow=3, fast=5` (end reached) → `slow` sits directly on middle node `3` with zero extra memory.',
    technicalBridge:
      '`O(1)` space cycle detection and middle-node discovery without a HashSet; doubly linked lists + HashMap power `O(1)` LRU caches.',
    productionTakeaway:
      'Always use a dummy sentinel `head` node so inserting or deleting the very first element never needs special null checks.',
    deepTopicId: 'dsa-arrays-vs-linked-lists',
  },
  {
    id: 'topic-prefix-sum-intervals',
    match: /prefix\s*sum|difference\s*array|merge\s*interval|meeting\s*room|sweep\s*line|calendar/i,
    topicBadge: 'Prefix Sums & Intervals',
    plainOneLiner:
      'Pre-calculate running totals once up front so any range sum between Day A and Day B is just one subtraction instead of a loop.',
    indianHook:
      'Your home electricity meter reading — to find units used from Day 5 to Day 18, subtract Day 4’s cumulative meter reading from Day 18’s instead of adding 14 daily bills.',
    quickExample:
      'Daily sales `[10, 20, 30, 40]` → prefix `[0, 10, 30, 60, 100]`. Sales for Days 2–4 = `prefix[4] - prefix[1] = 100 - 10 = 90` in `O(1)` time.',
    technicalBridge:
      'Precomputes cumulative sums in `O(N)` so any range query answers in `O(1)`; sorting intervals by start time merges overlaps in `O(N log N)`.',
    productionTakeaway:
      'Pair a running prefix sum with a HashMap of previously seen totals to solve "subarray sum equals K" in linear `O(N)` time.',
    deepTopicId: 'dsa-arrays-vs-linked-lists',
  },
  {
    id: 'topic-monotonic-stack-queue',
    match: /monotonic|next\s*greater|histogram|daily\s*temp|\bstack\b|\bqueue\b|\bdeque\b|parenthes/i,
    topicBadge: 'Stacks, Queues & Monotonic Deques',
    plainOneLiner:
      'Use a Stack when the newest item must be handled first (Undo, brackets), a Queue for strict fair order (tickets), and a Monotonic Stack to discard shadowed items immediately.',
    indianHook:
      'A stack of steel thalis at a wedding buffet (LIFO — always pick the top plate) vs. a single-file metro ticket queue (FIFO) — and in a height line, a taller person blocks shorter ones behind them from ever being the next taller view.',
    quickExample:
      'Daily temps `[30, 28, 35]`: push `30`, push `28`. When `35` arrives, it pops `28` (waited 1 day) and `30` (waited 2 days) in one sweep — each day is pushed and popped at most once.',
    technicalBridge:
      'Because every element enters and leaves the stack at most once, "next greater element" and "sliding window maximum" drop from `O(N²)` to `O(N)`.',
    productionTakeaway:
      'In Java, always use `ArrayDeque` instead of legacy synchronized `Stack` or pointer-heavy `LinkedList` for cache-friendly `O(1)` push/pop.',
    deepTopicId: 'dsa-stacks-and-queues',
  },
  {
    id: 'topic-hashing-maps',
    match: /hash\s*map|hash\s*table|hash\s*set|two\s*sum|anagram|frequency|hash\s*bucket/i,
    topicBadge: 'Hash Maps & Constant-Time Lookup',
    plainOneLiner:
      'Turn any key (like a phone number or email) into a direct slot number so you can look up or store its value instantly without scanning a list.',
    indianHook:
      'A temple footwear counter with numbered wooden tokens — instead of hunting through 500 pairs of chappals, Token #47 sends the attendant straight to Rack 47 in one step.',
    quickExample:
      'Checking if `userId="u9821"` is banned among 10 million users: scanning an array takes up to 10M comparisons, while `bannedSet.has("u9821")` computes a bucket index and answers in 1 hop (`O(1)`).',
    technicalBridge:
      'Hashes keys into array buckets for `O(1)` average lookup; handles collisions via chaining/tree-bins and resizes around `0.75` load factor.',
    productionTakeaway:
      'In Java, always override `equals()` and `hashCode()` together on custom keys — otherwise `map.get(key)` silently returns `null`.',
    deepTopicId: 'dsa-hash-maps',
  },
  {
    id: 'topic-trees-bst-lca',
    match: /binary\s*tree|bst|avl|red.?black|lca|segment\s*tree|fenwick|traversal|inorder|preorder/i,
    topicBadge: 'Trees, BSTs & Segment Trees',
    plainOneLiner:
      'Organize sorted data into left-smaller / right-larger branches so searching, inserting, or computing range totals only walks down one thin path.',
    indianHook:
      'India’s State → District → Taluka → Village hierarchy — every branch narrows the search cleanly so looking up a village never inspects neighboring states.',
    quickExample:
      'Finding `73` in a balanced BST of 1,024 numbers takes at most 10 left/right turns (`log2(1024) = 10`), and in-order traversal prints every number in sorted order automatically.',
    technicalBridge:
      'Self-balancing BSTs (`TreeMap`, Red-Black trees) guarantee `O(log N)` height; Segment and Fenwick trees support live updates + range sums in `O(log N)`.',
    productionTakeaway:
      'Prefer iterative traversal over deep recursion on user-supplied trees in production to prevent `StackOverflowError` on skewed 100k-node chains.',
    deepTopicId: 'dsa-trees-bst-heaps',
  },
  {
    id: 'topic-heaps-priority-queue',
    match: /heap|priority\s*queue|top.?k|kth\s*largest|median\s*from\s*stream|merge\s*k/i,
    topicBadge: 'Heaps & Two-Heap Medians',
    plainOneLiner:
      'When you only care about the biggest, smallest, or Top-K items right now, keep them in a Heap instead of wasting time sorting the entire dataset.',
    indianHook:
      'An AIIMS Emergency Triage Desk — the most critical patient always bubbles straight to the top of the priority board in `O(log N)` without sorting every patient in the hospital.',
    quickExample:
      'Top 10 trending reels out of 10 million: keep a size-10 Min-Heap. Only push a reel if its views beat the heap top — uses tiny `O(10)` RAM instead of sorting 10M rows.',
    technicalBridge:
      'Array-backed binary heaps give `O(1)` peek and `O(log K)` insert/extract; pairing a Max-Heap (lower half) with a Min-Heap (upper half) tracks live medians.',
    productionTakeaway:
      'For Top-K problems on huge streams, use a size-K Min-Heap (`O(N log K)` time, `O(K)` memory) rather than `Arrays.sort()` (`O(N log N)`).',
    deepTopicId: 'dsa-trees-bst-heaps',
  },
  {
    id: 'topic-tries-ngram-fuzzy',
    match: /trie|prefix\s*tree|n.?gram|fuzzy|levenshtein|edit\s*distance|autocomplete|spell|trigram/i,
    topicBadge: 'Tries, N-Grams & Fuzzy Search',
    plainOneLiner:
      'Share common word prefixes in a letter-by-letter tree for instant autocomplete, and slice words into 3-letter chunks (trigrams) to catch spelling mistakes fast.',
    indianHook:
      'Typing `"Biry"` on Swiggy or Zomato — every keystroke walks one branch deeper down a shared dictionary tree, while N-Gram chunks catch `"Briyani"` → `"Biryani"` in milliseconds.',
    quickExample:
      'Looking up `"Biryani"` (7 letters) in a 1-million dish Trie takes only 7 pointer hops (`O(L)`), completely independent of how many dishes exist in the catalog.',
    technicalBridge:
      'Tries run in `O(L)` prefix length; trigram inverted indices prune 99% of candidates before computing exact Levenshtein edit distance.',
    productionTakeaway:
      'In production search (`pg_trgm` or Elasticsearch), cap fuzzy edit distance at `1–2` and rank results by popularity/conversion so rare typos never outrank top items.',
    deepTopicId: 'dsa-tries-ngram-fuzzy',
  },
  {
    id: 'topic-graphs-dijkstra-bfs',
    match: /graph|dijkstra|bfs|dfs|bellman|floyd|a\*|shortest\s*path|island|bipartite|mst|prim|kruskal/i,
    topicBadge: 'Graphs, BFS/DFS & Shortest Path',
    plainOneLiner:
      'Use BFS to find the fewest hops when every road costs the same, and Dijkstra’s Priority Queue when roads have different travel times or tolls.',
    indianHook:
      'Navigating Bengaluru from Koramangala to the Airport — BFS counts the fewest traffic signals, while Dijkstra always expands the route with the lowest real-time traffic minutes first.',
    quickExample:
      'Route A has 1 road taking `45 min`; Route B has 2 roads taking `12 + 15 = 27 min`. BFS picks Route A (1 hop), while Dijkstra relaxes neighbors via Min-Heap and picks Route B (`27 min`).',
    technicalBridge:
      'Adjacency lists store sparse graphs in `O(V + E)`; Dijkstra with a binary heap runs in `O((V + E) log V)` for non-negative edge weights.',
    productionTakeaway:
      'Mark nodes visited when enqueuing in BFS (not when dequeuing) to prevent queue blowup, and switch to Bellman-Ford if negative weights can exist.',
    deepTopicId: 'dsa-graphs-dijkstra-bfs',
  },
  {
    id: 'topic-topo-dsu-sorting',
    match: /topological|kahn|union.?find|disjoint\s*set|dsu|merge\s*sort|quick\s*sort|radix|counting\s*sort|sorting|cycle\s*detect/i,
    topicBadge: 'Sorting, Union-Find (DSU) & Topological Sort',
    plainOneLiner:
      'Topological Sort orders tasks with dependencies, Union-Find merges connected groups almost instantly, and Merge Sort divides data cleanly into guaranteed fast sorted runs.',
    indianHook:
      'Cooking a wedding thali in order (boil dal before tempering = Topological Sort), merging friend circles across colleges (Union-Find), and splitting exam papers among teachers before merging sorted stacks (Merge Sort).',
    quickExample:
      'Build pipeline `Core → Auth → Billing`: Kahn’s algorithm starts with `indegree=0` (`Core`), removes its outgoing edges, unlocks `Auth`, then `Billing` — if any task stays stuck, a circular dependency exists.',
    technicalBridge:
      'DSU with path compression + union by rank runs in near-`O(1)` `α(N)`; Merge Sort guarantees stable `O(N log N)` without Quicksort’s worst-case `O(N²)` pivot trap.',
    productionTakeaway:
      'Java’s and Python’s built-in `TimSort` merges already-sorted runs automatically — never write a custom sort in production unless solving a specialized integer/external-disk problem.',
    deepTopicId: 'dsa-sorting-dsu-toposort',
  },
  {
    id: 'topic-recursion-backtracking',
    match: /recursion|backtrack|n-queen|sudoku|subset|permut|combinat|call\s*stack|decision\s*tree/i,
    topicBadge: 'Recursion & Backtracking',
    plainOneLiner:
      'Try one valid choice, go deeper to see if it finishes the puzzle, and if you hit a dead end, undo that choice and try the next option.',
    indianHook:
      'Exploring Lucknow’s Bhool Bhulaiyaa labyrinth with chalk — step into a corridor (Choose), explore further (Recurse), and if it hits a wall, erase your mark and step back (Unchoose).',
    quickExample:
      'Solving Sudoku cell `(0,2)`: try `4` → valid in row/col/box → recurse to next empty cell → downstream cell has zero legal digits → erase `4` and try `7`.',
    technicalBridge:
      'Explores constrained decision trees via Choose → Explore → Unchoose, pruning invalid branches early to avoid checking millions of impossible states.',
    productionTakeaway:
      'Always prune violations in `O(1)` before recursing (e.g., bitmasks or hash sets for used rows/columns) and cap recursion depth on untrusted inputs.',
    deepTopicId: 'dsa-recursion-backtracking',
  },
  {
    id: 'topic-dp-memo-tabulation',
    match: /\bdp\b|dynamic\s*prog|knapsack|coin\s*change|lcs|lis|memoiz|tabulat|state\s*transition|climbing\s*stairs|house\s*robber/i,
    topicBadge: 'Dynamic Programming (Memo → Tabulation)',
    plainOneLiner:
      'Solve each smaller subproblem once, write its answer in a table, and reuse it whenever the same subproblem shows up again.',
    indianHook:
      'A sharp kirana shopkeeper writing `₹18 × 7 = ₹126` on a wall slate the first time — whenever the same calculation repeats, he reads it off the slate in `O(1)` instead of multiplying from scratch.',
    quickExample:
      'Fibonacci `fib(50)`: naive recursion makes over 40 billion repeated calls, while caching `dp[0..50]` computes it in just 50 additions (and only 2 variables of memory).',
    technicalBridge:
      'Collapses overlapping `O(2^N)` recursion trees into `O(states × transitions)` cached tables, often shrinking memory further with rolling arrays.',
    productionTakeaway:
      'Follow the 4-step DP ladder every time: Recurrence → Top-Down Memo → Bottom-Up Table → Space Optimization.',
    deepTopicId: 'dsa-dynamic-programming',
  },
  {
    id: 'topic-bit-greedy-math',
    match: /bit\s*manip|xor|bitmask|greedy|huffman|gas\s*station|jump\s*game|interval\s*sched/i,
    topicBadge: 'Greedy & Bit Manipulation',
    plainOneLiner:
      'Greedy makes the best-looking choice right now without looking back (only when provably safe), while Bitmasking packs dozens of yes/no flags into one tiny integer.',
    indianHook:
      'Handing out change at a metro counter with the fewest notes (always pick the biggest ₹500/₹100 note that fits = Greedy) and flipping 8 room lights on one compact switchboard (Bitmasking).',
    quickExample:
      'Finding the single unpaired ID in `[4, 1, 2, 1, 2]`: XOR all numbers (`4^1^2^1^2`) — duplicates cancel to `0`, leaving `4` in `O(N)` time and `O(1)` space.',
    technicalBridge:
      'Greedy requires the exchange property to stay optimal; bitwise shifts, masks, and XOR run in single CPU clock cycles with zero heap allocation.',
    productionTakeaway:
      'Always test a Greedy idea with a counter-example first — e.g., coins `[1, 3, 4]` for target `6` gives `4+1+1` (3 coins) under Greedy, whereas DP finds `3+3` (2 coins).',
    deepTopicId: 'dsa-dynamic-programming',
  },

  // ===================== OPERATING SYSTEMS & DATABASES =====================
  {
    id: 'topic-os-processes-threads',
    match: /process|pcb|context\s*switch|fork|syscall|kernel\s*mode|user\s*mode|mutex|semaphore|race\s*condition|ipc|os\s*deadlock/i,
    topicBadge: 'OS Processes, Threads, Syscalls & Synchronization',
    plainOneLiner:
      'Each Process runs in its own isolated memory room, while Threads share that room for speed and use locks so two workers never corrupt the same shared variable.',
    indianHook:
      'Two separate restaurant kitchens (Processes) have walled-off pantries, while two chefs inside one kitchen (Threads) share one spice rack and pass a single ladle token (Mutex) so they never spill oil together.',
    quickExample:
      'A context switch between two Threads in the same Process keeps the page table and TLB warm (~1 µs), whereas switching Processes flushes address-space state and costs ~5–15 µs.',
    technicalBridge:
      'The kernel saves registers in the PCB/TCB on traps/syscalls; mutexes, semaphores, and strict lock ordering prevent data races and Coffman deadlocks.',
    productionTakeaway:
      'Always acquire multiple locks in one global canonical order (e.g., lowest `accountId` first) so circular wait deadlocks become mathematically impossible.',
    deepTopicId: 'os-processes-threads-deadlock',
  },
  {
    id: 'topic-os-cpu-scheduling',
    match: /cpu\s*schedul|round\s*robin|sjf|srtf|fcfs|\bcfs\b|time\s*quantum|preempt|starvation|convoy\s*effect/i,
    topicBadge: 'CPU Scheduling, Time Quanta & Fairness',
    plainOneLiner:
      'The OS scheduler slices CPU time into tiny millisecond turns so quick clicks and background jobs share cores fairly without one slow task freezing the system.',
    indianHook:
      'A smart bank token desk giving every customer a 2-minute slot (Round-Robin Quantum) so a person depositing 100 cheques never traps someone making a 10-second passbook update behind them.',
    quickExample:
      'With a `4 ms` time quantum, an interactive keystroke thread wakes up within milliseconds even while a video encoder is burning 100% CPU in the background.',
    technicalBridge:
      'Linux CFS/EEVDF tracks virtual runtime (`vruntime`) in a Red-Black tree so I/O-bound interactive tasks always receive low-latency preemption over CPU hogs.',
    productionTakeaway:
      'Set Kubernetes CPU `requests` accurately and watch `nr_throttled` — aggressive CPU `limits` cause Linux CFS quota throttling spikes on latency-sensitive Java/Node pods.',
    deepTopicId: 'os-processes-threads-deadlock',
  },
  {
    id: 'topic-os-virtual-memory-paging',
    match: /virtual\s*memory|page\s*table|\btlb\b|page\s*fault|thrashing|paging|swap|mmu|oom\s*killer|memory\s*manag/i,
    topicBadge: 'Virtual Memory, Page Tables, TLB & Paging',
    plainOneLiner:
      'Every app sees a clean, private address space while the CPU and OS silently map 4 KB virtual pages onto physical RAM frames and cache hot translations in the TLB.',
    indianHook:
      'A hotel reception ledger mapping your clean room card "Suite 101" (Virtual Address) to whichever physical wing room is free (RAM Frame), with a sticky note at the desk for repeat VIPs (TLB Cache).',
    quickExample:
      'A TLB hit translates a virtual address in `~1 ns`, while a major page fault reading evicted data back from SSD stalls the thread for `~100,000 ns` (100,000× slower).',
    technicalBridge:
      'Multi-level page tables save RAM on sparse 64-bit address spaces, the hardware MMU caches hot PTEs in the TLB, and Clock/LRU eviction prevents thrashing.',
    productionTakeaway:
      'Disable swap (or keep `vm.swappiness=1`) on latency-critical database and JVM nodes — swapping a heap page during GC causes 10-second freeze storms.',
    deepTopicId: 'os-virtual-memory-paging-gc',
  },
  {
    id: 'topic-os-filesystem-inode-disk',
    match: /file\s*system|inode|ext4|nvme|disk\s*schedul|page\s*cache|journaling|\bvfs\b|fsync|raid|block\s*storage/i,
    topicBadge: 'File Systems, Inodes, Page Cache & NVMe I/O',
    plainOneLiner:
      'Linux separates human filenames from file metadata (`inodes`), buffers hot disk blocks in RAM (`Page Cache`), and uses a journal so sudden power cuts never corrupt folders.',
    indianHook:
      'A library catalog drawer where the title card (Filename) points to a numbered index card (Inode) listing the exact shelf numbers (Disk Blocks), while a crash diary (Journal) prevents half-filed books.',
    quickExample:
      'Writing without `fsync()` lands in RAM Page Cache in `~5 µs` (fast, lost on power cut); calling `fsync()` flushes cleanly to NVMe flash in `~80 µs` for true durability.',
    technicalBridge:
      'VFS unifies ext4, XFS, and network mounts; `io_uring` and `sendfile()` bypass repeated user-kernel copies for zero-copy high-throughput I/O.',
    productionTakeaway:
      'Monitor inode exhaustion (`df -i`) alongside disk space (`df -h`) — millions of tiny temp/cache files can hit 100% inodes even with 60% free gigabytes.',
    deepTopicId: 'os-virtual-memory-paging-gc',
  },
  {
    id: 'topic-db-mvcc-locking',
    match: /mvcc|isolation|snapshot|pessimistic|optimistic|locking|deadlock|serializ|phantom|repeatable\s*read/i,
    topicBadge: 'MVCC, Locking & Isolation Levels',
    plainOneLiner:
      'MVCC keeps older versions of rows so readers never freeze writers, while row locks or version checks stop two users from overwriting the same seat or balance at once.',
    indianHook:
      'Browsing live IRCTC seat availability (readers see a clean timestamped snapshot without waiting) while two people clicking "Book Berth 42" at the exact same millisecond serialize via a row lock (`SELECT FOR UPDATE`) or version check.',
    quickExample:
      'Wallet balance ₹1,000: Tx-A and Tx-B both read `version=5`. Tx-A updates `balance=800, version=6 WHERE version=5` (1 row updated); Tx-B runs the same check, gets `0 rows updated`, and safely retries.',
    technicalBridge:
      'MVCC tags row tuples with transaction IDs (`xmin`/`xmax`) for non-blocking snapshots; write-write conflicts resolve via pessimistic row locks or optimistic CAS retries.',
    productionTakeaway:
      'Never call an external payment or HTTP API while holding an open DB transaction — it holds row locks for seconds and starves your connection pool.',
    deepTopicId: 'db-mvcc-isolation-wal',
  },
  {
    id: 'topic-db-wal-pitr-recovery',
    match: /\bwal\b|write.?ahead|pitr|recovery|aries|checkpoint|durability|acid|crash/i,
    topicBadge: 'Write-Ahead Log (WAL) & Crash Recovery',
    plainOneLiner:
      'Write every committed change to a fast sequential safety log BEFORE touching the main database files so a sudden power cut never loses committed data.',
    indianHook:
      'A jeweller writing every gold sale into a bound sequential cash diary before walking to the back vault to update customer ledgers — if power fails mid-sale, the diary replays every confirmed receipt cleanly.',
    quickExample:
      'Appending a 200-byte WAL record sequentially takes `~0.1 ms` vs. scattering random 8 KB B-Tree page writes across disk — and Point-in-Time Recovery replays WAL right up to `14:02:59` before an accidental `DROP TABLE`.',
    technicalBridge:
      'Sequential WAL append + `fsync` guarantees ACID Durability at high throughput; periodic checkpoints flush dirty memory buffers to data files and bound crash replay time.',
    productionTakeaway:
      'Ship WAL archives continuously to separate durable object storage (S3/GCS) and actually test a timed restore drill every month.',
    deepTopicId: 'db-mvcc-isolation-wal',
  },
  {
    id: 'topic-db-btree-lsm-sharding',
    match: /b\+?tree|lsm|sstable|memtable|compaction|shard|table\s*partition|db\s*partition|partitioning|oltp|olap|columnar|parquet/i,
    topicBadge: 'B+Tree vs. LSM-Tree, Sharding & OLTP/OLAP',
    plainOneLiner:
      'B+Trees excel at fast point lookups and range reads (Postgres/MySQL), while LSM-Trees turn heavy random writes into super-fast sequential appends (Cassandra/RocksDB).',
    indianHook:
      'A neatly printed phone directory updated in-place (B+Tree: fast reads, slower random edits) vs. scribbling rush-hour orders on a front notepad and merging them into sorted binders at night (LSM-Tree: blazing write speed).',
    quickExample:
      'At 100k telemetry writes/sec, B+Tree triggers random 8 KB page splits across disk, whereas LSM-Tree appends straight into RAM `MemTable` + sequential WAL and compacts sorted `SSTables` in the background.',
    technicalBridge:
      'OLTP stores complete rows together for fast transactional edits; OLAP stores each column together (Parquet/ClickHouse) for 10× compression and vectorized analytics.',
    productionTakeaway:
      'Choose a high-cardinality, evenly distributed shard key like `hash(user_id)` — sharding by `created_date` sends 100% of today’s traffic to one melting hot shard.',
    deepTopicId: 'db-lsm-btree-sharding',
  },
  {
    id: 'topic-db-sql-optimizer-joins',
    match: /sql|explain|optimizer|hash\s*join|nested\s*loop|merge\s*join|index|covering|schema|view|trigger|window\s*func|cursor|cte/i,
    topicBadge: 'SQL Query Optimizer, Joins & Indexing',
    plainOneLiner:
      'An index lets the database jump straight to matching rows instead of reading the entire table from top to bottom — and `EXPLAIN ANALYZE` shows which plan it actually picked.',
    indianHook:
      'Finding a book in a 10-lakh library: Seq Scan walks every shelf; Index Scan checks the card catalog first; a Covering Index answers directly from the catalog card without ever walking to the shelf!',
    quickExample:
      'Querying `WHERE status=\'PAID\' AND user_id=42` on 5M rows: Seq Scan takes `1,200 ms`; composite index `(user_id, status)` drops it to `0.4 ms` (3,000× faster).',
    technicalBridge:
      'Cost-based optimizers pick Nested Loop (small indexed sets), Hash Join (large unsorted sets), or Merge Join (pre-sorted sets) using table histogram statistics.',
    productionTakeaway:
      'Run `EXPLAIN (ANALYZE, BUFFERS)` in Postgres before shipping a query — watch for unexpected `Seq Scan`s and high buffer reads on multi-million-row tables.',
    deepTopicId: 'db-sql-optimizer-joins-explain',
  },
  {
    id: 'topic-db-vector-hnsw-nosql',
    match: /vector|hnsw|ivf|ann|nosql|cap\s*theorem|pacelc|mongo|cassandra|dynamo|graph\s*db|data.?eng/i,
    topicBadge: 'Vector Search (HNSW/IVF) & NoSQL/CAP',
    plainOneLiner:
      'HNSW finds meaning-similar vectors in milliseconds using highway-like shortcut layers, while CAP explains why distributed databases must choose strict consistency or high availability during network splits.',
    indianHook:
      'Travelling across India by expressway first (HNSW top layers jump Delhi → Bengaluru in 2 hops) then switching to colony streets (bottom dense layer) to reach the exact matching neighbor.',
    quickExample:
      'Searching 1 million 1536-dim embeddings: exact brute-force scan compares all 1M vectors (`~450 ms`), while HNSW checks ~350 graph hops and returns top-5 matches in `~4 ms` with 98% recall.',
    technicalBridge:
      'HNSW builds multi-layer navigable small-world graphs for `O(log N)` approximate cosine search; during a network partition, CP systems reject stale writes while AP systems stay available and reconcile later.',
    productionTakeaway:
      'Tune `efSearch` to balance recall vs. latency, and be careful with highly selective metadata filters that can disconnect an HNSW graph.',
    deepTopicId: 'db-nosql-cap-theorem',
  },
  {
    id: 'topic-db-probabilistic',
    match: /bloom\s*filter|hyperloglog|count.?min|probabilistic|sketch|cardinality/i,
    topicBadge: 'Bloom Filters & Probabilistic Sketches',
    plainOneLiner:
      'Trade a tiny, controlled chance of false positives (or ~1% count error) to answer membership and unique-count questions across billions of records using kilobytes of RAM.',
    indianHook:
      'A wedding gate guard holding a compact VIP bit-checklist: if your bit is 0, you are 100% NOT invited (zero wasted DB lookup); if it is 1, he double-checks the main register once.',
    quickExample:
      'Counting unique IPL viewers across 500M clicks: an exact HashSet needs `~15 GB` RAM, while Redis `HyperLogLog` (`PFADD`/`PFCOUNT`) tracks it within `0.81%` accuracy using a fixed `12 KB`!',
    technicalBridge:
      'Bloom Filters hash each key with `k` functions into an `m`-bit array to reject missing keys in `O(k)` before touching SSDs; Count-Min Sketch tracks heavy-hitter frequencies in fixed space.',
    productionTakeaway:
      'LSM-Tree engines (RocksDB, Cassandra, HBase) attach a Bloom Filter to every SSTable so lookups for non-existent keys never read 20 disk files.',
    deepTopicId: 'db-probabilistic-bloom-hll',
  },

  // ===================== OOP, SOLID, GOF PATTERNS & MICROSERVICES =====================
  {
    id: 'topic-ood-solid-pillars',
    match: /encapsul|inherit|polymorph|abstract|solid|srp|ocp|lsp|isp|dip|single\s*responsib|open.?closed|liskov|interface\s*segreg|dependency\s*invers|dry|kiss|demeter/i,
    topicBadge: 'OOP Pillars & SOLID Design Principles',
    plainOneLiner:
      'Design code around small, focused interfaces so adding a new payment method or notification channel means plugging in a new class instead of hacking fragile existing code.',
    indianHook:
      'A standard 3-pin Indian wall socket (Interface / DIP) — whether you plug in a mixer, phone charger, or laptop (Polymorphism / OCP), you never break open the wall wiring (Encapsulation).',
    quickExample:
      'Instead of `if (type=="UPI") ... else if (type=="CARD") ...` in 6 files, define `interface PaymentGateway { pay(amount); }` — adding `RuPayGateway` touches zero lines of checkout orchestration.',
    technicalBridge:
      'High-level business logic depends on abstractions (DIP) split into narrow role interfaces (ISP), keeping each module owning one clear reason to change (SRP).',
    productionTakeaway:
      'Prefer composition over deep inheritance trees — deep subclasses inevitably violate Liskov Substitution the moment one child needs an exception.',
    deepTopicId: 'ood-oop-solid-principles',
  },
  {
    id: 'topic-ood-creational-structural',
    match: /factory|builder|singleton|prototype|adapter|decorator|facade|proxy|composite|bridge\s*pattern|flyweight|creational|structural|parking\s*lot|elevator/i,
    topicBadge: 'Creational & Structural GoF Patterns',
    plainOneLiner:
      'Creational patterns build complex objects cleanly. Structural patterns wrap or translate existing objects to add features without rewriting them.',
    indianHook:
      'Think of three everyday tools. A travel plug converts a UK charger for an Indian wall socket (Adapter). You customize a chaat bowl step by step (Builder). Adding butter or cheese to a dosa changes the topping, never the base batter (Decorator).',
    quickExample:
      'Skip ugly `new HttpRequest(url, null, null, 5000, true, false)`. A Builder reads `HttpRequest.builder().url(u).timeoutMs(5000).retry(true).build()`, so you never swap booleans by mistake.',
    technicalBridge:
      'Factory and Builder hide messy object creation. Decorator, Proxy, and Facade layer logging, caching, and auth cleanly without subclass clutter.',
    productionTakeaway:
      'Avoid hand-coded global `Singleton.getInstance()` calls. Let Spring or NestJS manage singleton scope so unit tests stay isolated.',
    deepTopicId: 'ood-creational-structural-patterns',
  },
  {
    id: 'topic-ood-behavioral-resilience',
    match: /strategy|observer|state\s*pattern|chain\s*of\s*resp|command|template|mediator|iterator|circuit\s*breaker|bulkhead|retry|backoff|jitter|timeout/i,
    topicBadge: 'Behavioral Patterns & Microservice Resilience',
    plainOneLiner:
      'Behavioral patterns let objects swap rules or react to events cleanly, while Circuit Breakers and Bulkheads stop one slow downstream service from crashing your entire app.',
    indianHook:
      'Your home MCB trip-switch (Circuit Breaker) cutting off a short-circuited AC before it burns the house wiring, plus separate overhead tanks per wing (Bulkhead) so one burst pipe never drains the whole society.',
    quickExample:
      'If SMS Vendor B hits 50% timeouts over 20 calls, the Circuit Breaker flips `OPEN` for 30s and fails fast in `1 ms` (falling back to Vendor A) instead of hanging 500 threads for 10 seconds each.',
    technicalBridge:
      'Strategy swaps algorithms at runtime; Circuit Breaker cycles `Closed → Open → Half-Open`; retries always pair bounded timeouts + exponential backoff + random jitter.',
    productionTakeaway:
      'Never retry a non-idempotent `POST /charge` without an `Idempotency-Key` — retrying after a response timeout will double-charge the customer.',
    deepTopicId: 'ood-behavioral-circuit-breaker',
  },
  {
    id: 'topic-micro-saga-outbox',
    match: /saga|outbox|choreograph|orchestrat|compensat|2pc|cqrs|event\s*sourc|idempotent\s*consumer|database\s*per\s*service|shared\s*database/i,
    topicBadge: 'Sagas, Transactional Outbox & CQRS',
    plainOneLiner:
      'When one business action spans multiple microservices, replace fragile global locks with local DB commits, an Outbox event slip, and explicit undo steps if a later service fails.',
    indianHook:
      'Booking a Goa trip across Flight + Hotel + Cab: if the Hotel cancels, you can’t rewind time — you trigger a formal Flight Cancellation/Refund (Compensating Transaction). Writing both Order + Outbox row in one DB commit stops ghost orders.',
    quickExample:
      'Order Service saves `orders` row + `outbox_events` row inside ONE local Postgres commit → Debezium streams the outbox row to Kafka → Payment Service checks `processed_events(event_id)` to ensure exactly-once handling.',
    technicalBridge:
      'Atomic local commit + CDC relay (Debezium → Kafka) + idempotent consumer inbox achieves reliable eventual consistency without slow 2-Phase Commit locks.',
    productionTakeaway:
      'Never write to Postgres and then `kafka.send()` directly in application code — if the pod crashes between the two lines, the order exists with no payment event.',
    deepTopicId: 'ood-saga-outbox-distributed-tx',
  },
  {
    id: 'topic-micro-gateway-mesh-ddd',
    match: /api\s*gateway|bff|service\s*mesh|istio|mtls|sidecar|service\s*discover|strangler|bounded\s*context|ddd|domain.?driven|business\s*capab|decompos/i,
    topicBadge: 'API Gateway, Service Mesh & DDD Bounded Contexts',
    plainOneLiner:
      'Check auth, routing, and rate limits once at the API Gateway. Let sidecars encrypt internal hops (Mesh), and keep each business domain owning its own data.',
    indianHook:
      'Picture an airport concourse. Main security checks passports once at entry (API Gateway). Each airline runs its own gates and baggage rules (Bounded Contexts), while staff swipe verified badges between terminals (mTLS).',
    quickExample:
      'Your app calls `GET /v1/home`. The Gateway checks JWT in `2 ms`, enforces `100 req/min`, and routes to Catalog and Cart over mTLS—so backend services skip duplicate auth code.',
    technicalBridge:
      'Centralizes TLS, auth, and traffic shaping at the edge. DDD Bounded Contexts stop teams from coupling over shared database tables.',
    productionTakeaway:
      'Keep your API Gateway thin. Putting pricing or inventory logic inside it turns it into a deploy-blocking monolith.',
    deepTopicId: 'ood-microservices-gateway-mesh',
  },

  // ===================== LANGUAGES & RUNTIMES =====================
  {
    id: 'topic-lang-jvm-python-concurrency',
    match: /java|python|jvm|\bgil\b|virtual\s*thread|completablefuture|thread|telemetry|version.?evol|coding.?mastery|java.?to.?python|collection|exception|runtime|compiler|\bast\b|\bjit\b/i,
    topicBadge: 'JVM, Python GIL, Virtual Threads & Runtimes',
    plainOneLiner:
      'Match your concurrency model to the job. Virtual Threads and event loops excel at waiting I/O, while multi-process or native threads win on heavy CPU math.',
    indianHook:
      'Compare three kitchens. An OS thread is one waiter standing idle beside a slow tandoor. A Java 21 Virtual Thread or Node loop serves 50 tables while dishes cook. Python’s GIL is one shared master spatula passed between chefs.',
    quickExample:
      'Serving 50,000 calls waiting `100 ms` on Postgres: 50k OS threads need ~50 GB RAM and crash. Meanwhile, 50k Java 21 Virtual Threads park on ~16 carrier threads using under 150 MB.',
    technicalBridge:
      'JVM JIT compiles hot bytecode to native CPU code, and Java 21 Virtual Threads unmount on blocking I/O. Python uses `multiprocessing` or free-threaded 3.13t for true multi-core CPU work.',
    productionTakeaway:
      'Never run blocking CPU loops on Node’s Event Loop. In Java 21, avoid pinning virtual threads inside `synchronized` I/O blocks—use `ReentrantLock` or Java 24+.',
    deepTopicId: 'ood-polyglot-runtimes-jvm-node-go-python',
  },

  // ===================== DEVOPS, CLOUD & FLIGHT SIMULATOR =====================
  {
    id: 'topic-devops-docker',
    match: /docker|container|dockerfile|image|namespace|cgroup/i,
    topicBadge: 'Docker Containers, Namespaces & cgroups',
    plainOneLiner:
      'Package your app plus its exact runtime and libraries into one sealed lightweight box so it runs identically on your laptop, CI, and production servers.',
    indianHook:
      'A sealed Mumbai Dabbawala steel tiffin box — whether it travels by local train, cycle, or handcart (Dev, Staging, AWS Prod), the meal inside arrives untouched and tastes identical.',
    quickExample:
      'A multi-stage Dockerfile compiles Java with a `450 MB` JDK stage, then copies only the `.jar` into a `45 MB` distroless non-root runtime image — 10× smaller downloads and tiny attack surface.',
    technicalBridge:
      'Linux `namespaces` isolate processes, filesystems, and ports while `cgroups` enforce hard CPU/RAM caps — sharing the host kernel so containers boot in milliseconds instead of minutes like VMs.',
    productionTakeaway:
      'Always use multi-stage builds, pin exact base image versions (never `:latest`), and run containers as a non-root `USER`.',
    deepTopicId: 'devops-docker-containers',
  },
  {
    id: 'topic-devops-kubernetes',
    match: /kubernetes|k8s|pod|helm|hpa|ingress|kubelet|orchestr|dev-tutorials/i,
    topicBadge: 'Kubernetes Orchestration & Self-Healing',
    plainOneLiner:
      'Tell Kubernetes the exact number of healthy app copies you want in YAML, and its control loop watches 24/7 to restart crashes, shift traffic, and scale replicas automatically.',
    indianHook:
      'The Mumbai Dabbawala network supervisor — if one delivery rider falls sick (Pod crashes) or traffic spikes on a festival day, another rider is reassigned automatically so zero customers miss lunch.',
    quickExample:
      'You declare `replicas: 4` in YAML. Node #2 loses power and drops 2 Pods → Kubernetes detects `actual=2 != desired=4`, schedules 2 fresh Pods on Nodes #1 and #3, and shifts Service traffic once `readinessProbe` passes.',
    technicalBridge:
      'The Control Plane (`etcd` + API Server + Controllers) runs a continuous reconciliation loop comparing actual cluster state to desired YAML manifests.',
    productionTakeaway:
      'Always configure `readinessProbe`, `livenessProbe`, and CPU/memory `requests` & `limits` — without readiness probes, Kubernetes sends live user traffic to half-booted Spring apps.',
    deepTopicId: 'devops-kubernetes',
  },
  {
    id: 'topic-devops-cicd-rollouts-flight',
    match: /ci\/?cd|sdlc|pipeline|blue.?green|canary|rollout|gitops|argocd|flight|mission|deploy|release/i,
    topicBadge: 'CI/CD, Canary & Blue-Green Deployments',
    plainOneLiner:
      'Test every commit automatically, package one immutable build artifact, and roll it out to 5% of users first (or on a parallel standby fleet) so any bug rolls back in seconds.',
    indianHook:
      'Opening a new metro flyover: first run empty test trains (CI), open one lane to 5% off-peak traffic with sensors (Canary), or keep the old road open for a 1-second U-turn (Blue-Green) if a pothole appears.',
    quickExample:
      'v2.4 rolls out to `5%` of traffic. Within 2 minutes, `5xx` errors rise from `0.1%` to `1.8%` → Argo Rollouts automatically aborts and routes `100%` back to v2.3 before 95% of users ever notice.',
    technicalBridge:
      'Build once, scan CVEs/SBOMs, and promote the exact same SHA digest across Dev → Staging → Prod via GitOps progressive delivery.',
    productionTakeaway:
      'Decouple code deployment from feature release using feature flags, and make all DB schema changes expand-and-contract backward-compatible.',
    deepTopicId: 'devops-blue-green-canary',
  },
  {
    id: 'topic-devops-sre-iac-observability',
    match: /sre|slo|sli|error\s*budget|chaos|postmortem|observab|otel|opentelemetry|prometheus|grafana|terraform|iac|cloud-vs-onprem/i,
    topicBadge: 'IaC, OpenTelemetry Observability & SRE',
    plainOneLiner:
      'Manage cloud servers as versioned code (Terraform), track every request via metrics/logs/traces (OpenTelemetry), and use SLO error budgets to balance speed against reliability.',
    indianHook:
      'An aircraft cockpit with an exact build blueprint (Terraform IaC), live fuel/altitude dials + black-box flight recorder (Metrics/Logs/Traces), and clear weather safety limits before takeoff (SLO Error Budgets).',
    quickExample:
      'A `99.9%` monthly SLO allows `43.2 minutes` of error budget. If a bad deploy burns 30 minutes in one morning, SRE freezes risky feature launches and prioritizes reliability fixes.',
    technicalBridge:
      'Terraform reconciles declarative infra state plans; OpenTelemetry propagates a `trace_id` across every microservice hop so slow p99 spans pinpoint the exact bottleneck query.',
    productionTakeaway:
      'Alert on user-facing symptoms (checkout error rate / p99 latency burn rate), not noisy causes like a single pod hitting 82% CPU for 10 seconds.',
    deepTopicId: 'devops-sre-slo-chaos',
  },

  // ===================== CLOUD, SYSTEM DESIGN, FINTECH & CASE STUDIES =====================
  {
    id: 'topic-cloud-upi-payments',
    match: /upi|payment|stripe|razorpay|wallet|idempoten|npci|paypal|ledger/i,
    topicBadge: 'UPI / Payment Rails & Double-Entry Ledgers',
    plainOneLiner:
      'Attach a unique receipt ID (`Idempotency-Key`) to every payment attempt so shaky-network retries never double-charge, and store money as immutable debit+credit entries in paise.',
    indianHook:
      'Paying ₹250 for chai via UPI on patchy 4G — your app stamps one unique receipt token on the request so tapping "Pay" three times only debits your bank once, recorded in an immutable Bahi-Khata ledger.',
    quickExample:
      'Tap 1 (`Idempotency-Key: pay_881`) succeeds but the phone loses signal before seeing `200 OK`. Tap 2 sends the exact same key → server sees `pay_881` in Redis/Postgres and returns the original receipt without charging again.',
    technicalBridge:
      'Idempotency keys stored atomically with an append-only double-entry ledger guarantee zero duplicate debits and mathematically exact reconciliation (`SUM(debits) == SUM(credits)`).',
    productionTakeaway:
      'Never store currency as `float` or `double` (`0.1 + 0.2 = 0.30000000000000004`) — always store integer minor units (`paise`/`cents`).',
    deepTopicId: 'cloud-upi-idempotency-payments',
  },
  {
    id: 'topic-cloud-nse-bse-trading',
    match: /nse|bse|trading|stock\s*exchange|matching\s*engine|order\s*book|lmax|broker|zerodha/i,
    topicBadge: 'NSE/BSE Order Matching Engine',
    plainOneLiner:
      'Run order matching in a single ultra-fast, lock-free in-memory thread with pre-allocated memory so microsecond trades never wait on database locks or garbage collection.',
    indianHook:
      'A lightning-fast Dalal Street auction ring with one master clerk holding two sorted boards (Bids highest-first, Asks lowest-first) — zero locks, zero database round-trips on the hot path.',
    quickExample:
      'Best Ask is `₹1,500 (100 shares)`. A Buy order arrives at `₹1,502 (60 shares)`: single-threaded ring buffer matches `60 @ ₹1,500` in `< 5 µs`, leaves `40` on the book, and logs the fill asynchronously to disk.',
    technicalBridge:
      'LMAX Disruptor ring buffer pinned to L1/L2 CPU cache matches orders deterministically while replicating events to an append-only journal for crash replay.',
    productionTakeaway:
      'Eliminating lock contention and GC pauses on one pinned thread beats throwing 64 contending threads at a synchronized order book every time.',
    deepTopicId: 'cloud-nse-bse-matching-engine',
  },
  {
    id: 'topic-cloud-bookmyshow-tickets',
    match: /bookmyshow|ticketmaster|seat\s*lock|concert|irctc|tatkal|booking|hotel|airbnb|flight\s*book|cdn|edge|akamai|cloudfront/i,
    topicBadge: 'CDN Edge & BookMyShow / IRCTC Seat Locking',
    plainOneLiner:
      'Serve static posters and seat maps from nearby CDN edge servers, and hold a user’s selected seat with a short timed Redis lock while Postgres enforces the final no-double-booking guarantee.',
    indianHook:
      'Coldplay Mumbai tickets opening at 12:00 PM: a virtual waiting lobby absorbs 2 million clicks, nearby CDN kiosks serve images, and picking Seat G12 sticks a 7-minute Redis reservation timer on it during checkout.',
    quickExample:
      'Two users click Seat G12 simultaneously: `SET seat:G12 userA NX EX 420` succeeds for User A and returns `nil` for User B in `0.5 ms`. If User A abandons payment, TTL auto-releases Seat G12 after 7 minutes.',
    technicalBridge:
      'Atomic Redis `SET NX EX` holds temporary seat reservations during payment checkout; a Postgres `UNIQUE(show_id, seat_id)` constraint acts as the final durable safety net.',
    productionTakeaway:
      'Never trust a Redis lock alone for financial/ticket inventory — always enforce the invariant with a database `UNIQUE` constraint or optimistic version column.',
    deepTopicId: 'cloud-cdn-distributed-db',
  },
  {
    id: 'topic-cloud-load-balancer-scaling',
    match: /load\s*balanc|alb|nlb|l4|l7|auto.?scal|consistent\s*hash|rate\s*limit|token\s*bucket|throttl/i,
    topicBadge: 'Load Balancing, Rate Limiting & Auto-Scaling',
    plainOneLiner:
      'Spread user traffic evenly across healthy servers, cap abusive bursts with a token bucket, and spin up extra servers automatically before traffic spikes overwhelm CPU.',
    indianHook:
      'A bank branch manager (Load Balancer) guiding crowds evenly across 5 open counters, opening 3 extra counters during salary week (Auto-Scaling), and handing out fixed entry passes per minute (Rate Limiter).',
    quickExample:
      'A `100 req/min` Token Bucket lets a legitimate user burst 10 clicks when loading a page, then smoothly throttles a scraping bot at HTTP `429 Too Many Requests` before it ever hits Postgres.',
    technicalBridge:
      'L7 Load Balancers terminate TLS and route by URL/headers with health checks; Consistent Hashing keeps cache keys pinned when nodes join/leave.',
    productionTakeaway:
      'Combine predictive/scheduled pre-warming (e.g., 10 minutes before an IPL toss or Tatkal 10 AM window) with reactive CPU/RPS auto-scaling.',
    deepTopicId: 'cloud-load-balancer',
  },
  {
    id: 'topic-cloud-kafka-queues',
    match: /kafka|message\s*queue|broker|dlq|dead\s*letter|pub.?sub|async\s*worker|rabbitmq|sqs/i,
    topicBadge: 'Kafka & Async Message Queues',
    plainOneLiner:
      'Drop slow work like emails and invoices onto a durable conveyor belt. Your API replies in 20 ms while background workers drain the spike safely.',
    indianHook:
      'Think of a busy Udupi Darshini token counter. The cashier hands you a token in 3 seconds (fast HTTP reply) and clips your slip onto the kitchen rail (Kafka topic). Cooks then work at a steady pace without crashing.',
    quickExample:
      'A Diwali sale hits 50,000 orders/sec. Your API writes the order and publishes to 24 Kafka partitions in `15 ms`, while Email, Warehouse, and Loyalty groups read independently.',
    technicalBridge:
      'Partitioned append-only logs keep strict order per key (like `order_id`), support offset replays, and quarantine poison pills in Dead-Letter Queues.',
    productionTakeaway:
      'Make every consumer idempotent, and move repeatedly failing payloads to a DLQ after 3 retries so one bad message never stalls a partition.',
    deepTopicId: 'cloud-kafka-queues',
  },
  {
    id: 'topic-cloud-social-feed-caching',
    match: /instagram|twitter|x\s*feed|tiktok|youtube|netflix|whatsapp|slack|uber|swiggy|zomato|amazon|e-?commerce|url\s*short|dropbox|\bs3\b|redis|cach|ttl|evict|stampede/i,
    topicBadge: 'Hyperscale Caching (Redis) & Feed Architecture',
    plainOneLiner:
      'Keep hot data in RAM (Redis) so 95% of reads finish in under 1 millisecond without hammering your primary database.',
    indianHook:
      'A smart kirana owner keeps Parle-G, milk, and sugar right on the front counter (Redis RAM) instead of walking to the back godown (Postgres SSD) every time. Celebrity posts live on a central billboard (Fan-Out-on-Read).',
    quickExample:
      'At 50k reads/sec on a product page, Redis replies in `0.8 ms` with a `98%` hit rate. That drops Postgres load from 50,000 queries/sec down to 1,000.',
    technicalBridge:
      'Cache-Aside reads Redis first, loads Postgres on a miss, and writes back with jittered TTLs. Hybrid fan-out pushes normal posts on write and merges celebrity posts on read.',
    productionTakeaway:
      'Add random TTL jitter (`300s + 0–60s`) and singleflight locks on hot keys so one expiry never triggers a cache stampede.',
    deepTopicId: 'cloud-caching-redis',
  },
  {
    id: 'topic-cloud-system-design-hld',
    match: /system\s*design|\bhld\b|scalab|high\s*availab|fault\s*toleran|back.?of.?the.?envelope|capacity\s*estim|handbook|masterbook|distributed\s*architecture|multi.?region|disaster\s*recov|active.?active/i,
    topicBadge: 'System Design (HLD), Scale & Multi-Region Resilience',
    plainOneLiner:
      'Scale any system by removing single points of failure, caching hot reads near users, buffering write bursts in queues, and sizing capacity with quick back-of-the-envelope math.',
    indianHook:
      'Planning a national railway network: keep multiple parallel tracks across zones (Multi-AZ/Region), run ticket windows at local stations (CDN & Cache), and hold extra trains ready for Diwali rush (Auto-Scaling + Queues).',
    quickExample:
      '10M daily active users averaging 20 requests/day ≈ `2,300 avg RPS` and `~7,000 peak RPS` (3× burst) — instant back-of-the-envelope math tells you whether 1 Postgres primary + Redis suffices before over-sharding.',
    technicalBridge:
      'Combines stateless horizontal compute, CDN/Redis read offloading, async Kafka write decoupling, and multi-region failover aligned to clear RPO/RTO targets.',
    productionTakeaway:
      'Always start with concrete QPS, storage, and read:write ratio math — adding Kafka or sharding too early adds operational pain without solving the actual bottleneck.',
    deepTopicId: 'cloud-bahi-khata-vpc-dr',
  },

  // ===================== AI, LLMS, AGENTIC & SPRING AI 2.X =====================
  {
    id: 'topic-ai-spring-ai-2',
    match: /spring\s*ai|chatclient|chatmodel|beanoutput|structured\s*output|prompttemplate|boot\s*4/i,
    topicBadge: 'Spring AI 2.x Architecture & Structured Outputs',
    plainOneLiner:
      'Write vendor-neutral Java with `ChatClient` so swapping OpenAI, Gemini, or Ollama is a 1-line YAML change. Map replies straight into strict Java Records.',
    indianHook:
      'Think of one universal restaurant order pad (`ChatClient`). Flip `application.yml` to route orders to any cloud or local kitchen, while a strict form (`BeanOutputConverter`) guarantees every reply returns clean typed fields.',
    quickExample:
      '`chatClient.prompt().user("Extract invoice").call().entity(InvoiceRecord.class)` adds the JSON Schema, parses the output with Jackson, and retries if a field breaks.',
    technicalBridge:
      'Fluent `ChatClient` decouples your app from vendor SDKs. `PromptTemplate` loads `.st` templates safely, and `BeanOutputConverter` returns typed Java 21 records.',
    productionTakeaway:
      'Pin exact model IDs in `application.yml`, use typed records at service edges, and run automated evals before every model upgrade.',
    deepTopicId: 'ai-multi-agent-spring-ai-evals',
  },
  {
    id: 'topic-ai-advisors-memory-guardrails',
    match: /advisor|guardrail|safeguard|session\s*api|chat\s*memory|compaction|red.?team|prompt\s*inject/i,
    topicBadge: 'Spring AI Advisors, Memory & Guardrails',
    plainOneLiner:
      'Wrap every LLM call in reusable `Advisors` that load chat history, block PII or prompt injection, and compact old turns before you hit token limits.',
    indianHook:
      'Picture airport security scanners and customs officers (`Advisors`) standing before and after the LLM. They stop banned items (`SafeGuardAdvisor`), hand over your travel log (`Session API`), and record every pass.',
    quickExample:
      'A user pastes an Aadhaar number into chat. `SafeGuardAdvisor` masks the PII before it leaves your VPC, while `MessageChatMemoryAdvisor` loads the last 8 turns plus a short recap.',
    technicalBridge:
      'Advisors run as an AOP chain around the model (`Advisor 1 → Advisor 2 → LLM`). Spring AI 2.0 `Session API` stores append-only logs with turn-aware compaction.',
    productionTakeaway:
      'Always put a `SafeGuardAdvisor` and a token-budget cap in front of paid frontier models in production.',
    deepTopicId: 'ai-advisors-guardrails-memory',
  },
  {
    id: 'topic-ai-rag-embeddings',
    match: /\brag\b|retriev|embed|chunk|rerank|vector\s*store|knowledge\s*base|questionanswer|hybrid\s*search/i,
    topicBadge: 'RAG Pipelines, Embeddings & Reranking',
    plainOneLiner:
      'Instead of asking an AI to guess your company docs from memory, search your own documents first and paste the top 3–5 matching paragraphs straight into the prompt.',
    indianHook:
      'An open-book UPSC exam: instead of guessing a 2026 tax amendment from memory (hallucination), the candidate looks up the exact paragraph in an indexed handbook and writes a cited answer.',
    quickExample:
      'User asks "What is our paternity leave policy?" → Hybrid Search (Vector + BM25) fetches 20 chunks → Cross-Encoder reranks top 3 chunks → LLM answers "15 working days (HR Policy §4.2)" with zero guessing.',
    technicalBridge:
      'Dense embeddings match meaning, BM25 catches exact invoice/error codes, Reciprocal Rank Fusion merges both, and Cross-Encoder reranking sharpens precision before generation.',
    productionTakeaway:
      'Measure retrieval `Recall@5` separately from answer quality — 80% of "RAG hallucinations" happen because the right chunk was never retrieved in the first place.',
    deepTopicId: 'ai-rag-open-book',
  },
  {
    id: 'topic-ai-agents-mcp-tools',
    match: /agent|mcp|model\s*context|@tool|tool\s*call|react\s*loop|langgraph|multi.?agent|harness|agentic|hitl/i,
    topicBadge: 'Agentic AI, Tool Calling & MCP',
    plainOneLiner:
      'Give an LLM structured Java functions (`@Tool`) or standardized MCP servers so it can check live databases and APIs step-by-step instead of only generating static text.',
    indianHook:
      'A sharp travel executive who doesn’t just chat — they think a step, plug into a universal USB-C phone line (MCP Server) to check live flight seats (`@Tool`), read the result, and ask your OTP approval (HITL) before booking.',
    quickExample:
      'User asks "Refund order #901" → LLM emits `checkOrder("901")` → Java executes DB check (`status=DELIVERED, ₹499`) → Agent pauses for Human-in-the-Loop approval before calling `issueRefund("901")`.',
    technicalBridge:
      'ReAct loops alternate LLM reasoning with strict JSON-schema tool execution; MCP collapses `N×M` custom connectors into one discoverable client-server protocol.',
    productionTakeaway:
      'Always set a hard max-step limit (e.g., 6 iterations), validate every tool argument server-side, and require human approval for destructive or financial actions.',
    deepTopicId: 'ai-agents-tools-mcp',
  },
  {
    id: 'topic-ai-transformers-kv-lora',
    match: /transformer|attention|tokeniz|bpe|weight|kv\s*cache|quantiz|gpu|hbm|vllm|lora|qlora|rlhf|dpo|align|fine.?tun|pretrain|inference|chatgpt|gemini|claude/i,
    topicBadge: 'Transformers, Attention, KV-Cache & Alignment',
    plainOneLiner:
      'Transformers link related words with Self-Attention, reuse past math via KV-Cache for fast streaming, and adapt to niche tasks cheaply with LoRA.',
    indianHook:
      'Think of reading a contract. You highlight which earlier clause each pronoun points to (Self-Attention). You keep margin notes open so you never re-read pages 1–9 on page 10 (KV-Cache). You clip on a thin sticky-note sheet for legal terms without reprinting the book (LoRA).',
    quickExample:
      'Without KV-Cache, writing token #500 on a 70B model re-processes all 499 earlier tokens (`O(N²)`). With KV-Cache, FP8 quantization, and vLLM batching, throughput jumps 4–8×.',
    technicalBridge:
      'Scaled dot-product attention scores word links, PagedAttention ends GPU VRAM waste, and DPO or RLHF aligns base models to follow instructions safely.',
    productionTakeaway:
      'LLM decoding is memory-bandwidth bound. Try prompting and RAG before fine-tuning, and turn on prefix caching for shared system prompts.',
    deepTopicId: 'ai-kv-cache-quantization-gpu',
  },

  // ===================== NETWORKING, FULL-STACK & BROWSER =====================
  {
    id: 'topic-net-lan-wan-vpn-routing',
    match: /\blan\b|\bwan\b|\bvlan\b|\bvpn\b|wireguard|ipsec|\bnat\b|cidr|subnet|ospf|bgp|routing|switch|arp|network/i,
    topicBadge: 'LAN, WAN, Subnets, BGP & VPN Tunnels',
    plainOneLiner:
      'LANs link local machines inside one office or VPC, while NAT shares one public IP safely. BGP routes packets across global ISPs, and VPNs encrypt traffic inside a tunnel.',
    indianHook:
      'Map it to everyday life: your office floor intercom (LAN/VLAN), reception sharing one phone line across 200 rooms (NAT), India Post highway hubs between cities (BGP/WAN), and an armored cash van on public roads (WireGuard VPN).',
    quickExample:
      'Private server `10.0.2.15` calls Stripe. The NAT Gateway swaps its IP to `52.66.x.y` and routes the reply back—while keeping your database subnet unreachable from the internet.',
    technicalBridge:
      'L2 switches forward frames by MAC table, and L3 routers use CIDR Longest-Prefix Match plus BGP paths. WireGuard wraps encrypted L3 packets inside UDP.',
    productionTakeaway:
      'Never give production databases a public IPv4 address. Keep them in private VPC subnets reachable only from app servers or a VPN.',
    deepTopicId: 'fs-lan-vlan-nat-vpn',
  },
  {
    id: 'topic-net-internet-dns-http-browser',
    match: /internet|dns|tcp|tls|ssl|http\/?3|quic|browser|crp|render|pixel|search\s*engine|crawler|dom|cssom/i,
    topicBadge: 'DNS, TLS 1.3, HTTP/3 (QUIC) & Browser Rendering',
    plainOneLiner:
      'Opening a page looks up the IP (DNS), builds a fast encrypted pipe (TLS 1.3 / QUIC), and paints HTML and CSS onto your screen step by step.',
    indianHook:
      'Like sending an express parcel: find the PIN code in a phonebook (DNS), seal it with wax (TLS 1.3), receive numbered boxes, and build the room from blueprint to paint (DOM → CSSOM → Layout → Paint).',
    quickExample:
      'On flaky 4G, HTTP/2 over TCP stalls all 6 image downloads if one packet drops. HTTP/3 (QUIC over UDP) pauses only the single affected stream.',
    technicalBridge:
      'DNS resolves in layers and caches by TTL, while TLS 1.3 connects in 1 RTT. Browsers stay smooth at 60fps by animating GPU-composited `transform` and `opacity`.',
    productionTakeaway:
      'Remove render-blocking scripts and preload hero images to keep LCP under `2.5s`. Every `100 ms` saved boosts checkout conversion.',
    deepTopicId: 'fs-internet-dns-quic',
  },
  {
    id: 'topic-web-realtime-websockets-sse',
    match: /websocket|sse|server.?sent|webhook|long\s*poll|real.?time|live\s*stream|push\s*notif/i,
    topicBadge: 'WebSockets, SSE & Webhooks',
    plainOneLiner:
      'Use SSE for one-way live updates (AI streams, cricket scores), WebSockets for two-way chat or games, and signed Webhooks for server-to-server alerts.',
    indianHook:
      'Three everyday signals: a stadium speaker announcing every ball (SSE, one-way), a phone call where both people talk (WebSocket, two-way), and a courier ringing your doorbell on delivery (Webhook).',
    quickExample:
      'AI token streams use plain HTTP SSE (`text/event-stream`) with automatic reconnect. Multiplayer whiteboards use WebSockets for two-way `< 30 ms` cursor updates.',
    technicalBridge:
      'SSE runs over HTTP/2 with zero upgrade fuss. WebSockets hold stateful TCP sockets (needing Redis Pub/Sub across pods), and Webhooks verify HMAC signatures.',
    productionTakeaway:
      'Verify webhook HMAC signatures with constant-time compare, and make handlers idempotent because vendors retry timeouts.',
    deepTopicId: 'web-websockets-sse-webhooks',
  },
  {
    id: 'topic-web-react-frontend',
    match: /react|fiber|hydrat|virtual\s*dom|frontend|ui\s*state|reconcil/i,
    topicBadge: 'React Fiber, Reconciliation & Hydration',
    plainOneLiner:
      'React compares your new UI sketch against the old one in memory and updates only changed DOM elements. It pauses heavy work the moment you type or click.',
    indianHook:
      'A smart painter who repaints only the one scuffed wall instead of rebuilding your whole flat. When the doorbell rings (a click or keystroke), he pauses immediately to answer it first.',
    quickExample:
      'Filter 5,000 rows inside `useTransition`: React updates your input box in `16 ms` so typing stays instant while the heavy list renders in small interruptible slices.',
    technicalBridge:
      'Fiber splits rendering into interruptible priority lanes. SSR sends fast HTML first, and Hydration attaches live event listeners on the client.',
    productionTakeaway:
      'Always use stable unique IDs for list `key`s—never array indices on sortable lists—and compute derived values inline instead of syncing extra `useEffect` state.',
    deepTopicId: 'web-react-fiber-hydration-state',
  },
  {
    id: 'topic-web-security-graphql-grpc',
    match: /cors|csrf|xss|sqli|security|graphql|grpc|protobuf|api\s*design/i,
    topicBadge: 'REST vs. GraphQL vs. gRPC & Web Security',
    plainOneLiner:
      'Use REST for public APIs, GraphQL for flexible mobile screens, and gRPC for fast internal hops. Always sanitize and parameterize untrusted input.',
    indianHook:
      'Ordering food explains all three: a fixed thali combo (REST), a custom buffet plate (GraphQL), and coded kitchen slips between chefs (gRPC Protobuf)—all behind an ID-checking gate guard (XSS, CSRF, SQLi defense).',
    quickExample:
      'An internal Order-to-Inventory call takes `1,400 bytes` and `3 ms` in JSON REST. Over gRPC Protobuf on HTTP/2, it shrinks to `210 bytes` and `0.4 ms` with strict typed contracts.',
    technicalBridge:
      'Parameterized SQL stops SQLi, escaping plus CSP stops XSS, and `SameSite` cookies block CSRF. GraphQL `DataLoader` batches N+1 lookups cleanly.',
    productionTakeaway:
      'Never build SQL strings from user input or render raw HTML with `dangerouslySetInnerHTML`. Always cap depth on public GraphQL endpoints.',
    deepTopicId: 'web-security-graphql-grpc-rest',
  },
  {
    id: 'topic-web-js-event-loop',
    match: /event\s*loop|microtask|macrotask|call\s*stack|promise|async.?await|web\s*api|node\.?js|v8\s*engine|single.?threaded\s*js/i,
    topicBadge: 'JavaScript Event Loop, Microtasks & Async I/O',
    plainOneLiner:
      'JavaScript runs one fast main thread by offloading slow timers and network calls to the browser or OS, then draining urgent Promise microtasks before the next timer or screen paint.',
    indianHook:
      'One nimble South Indian tiffin-counter cashier who takes orders nonstop on the main desk (Call Stack), hands cooking tickets to the kitchen (Web APIs/libuv), and clears VIP urgent pickups (Microtasks) before regular queue slips (Macrotasks).',
    quickExample:
      '`setTimeout(fn, 0)` runs AFTER `Promise.resolve().then(fn)` because the Event Loop empties the entire Microtask Queue before picking the next Macrotask timer.',
    technicalBridge:
      'V8 executes synchronous frames on the Call Stack while libuv/browser threads handle non-blocking I/O; starving the loop with heavy synchronous JSON or crypto loops freezes every request or UI frame.',
    productionTakeaway:
      'Never run heavy CPU loops (image resizing, large bcrypt/JSON transforms) on the Node/browser main thread — offload to Worker Threads or Web Workers.',
    deepTopicId: 'fs-virtual-threads-browser-crp',
  },
  {
    id: 'topic-fs-auth-jwt-oauth',
    match: /oauth|jwt|\bauth\b|access\s*token|refresh\s*token|auth\s*session|session\s*cookie|oidc|sso|rbac|login|cookie/i,
    topicBadge: 'REST Auth, Stateless JWT & OAuth 2.0',
    plainOneLiner:
      'Check a user’s identity once, issue a short-lived signed pass (JWT) or session cookie, and use OAuth 2.0 + PKCE for Google or SSO logins.',
    indianHook:
      'A concert gate checks your Aadhaar once and clips on a tamper-proof hologram wristband (Signed JWT). Every food stall inside verifies that wristband locally without phoning the front gate.',
    quickExample:
      'Access JWTs expire in `15 minutes` and verify locally in `< 0.1 ms` across 50 pods. An `HttpOnly` Refresh Token silently renews them and revokes cleanly on logout.',
    technicalBridge:
      'JWT payloads are readable Base64—never store secrets inside—and cryptographically signed (RS256/ES256). OAuth2 Authorization Code + PKCE stops token theft.',
    productionTakeaway:
      'Keep access JWTs short-lived (5–15 min), prefer `HttpOnly; Secure; SameSite` cookies over `localStorage`, and always reject `alg: none`.',
    deepTopicId: 'fs-rest-jwt-oauth2',
  },
  {
    id: 'topic-fs-frameworks-jpa-pooling',
    match: /spring\s*boot|fastapi|django|flask|nestjs|express|gin|fiber|axum|rails|jpa|hibernate|hikari|postgres|pool|polyglot|storyboard/i,
    topicBadge: 'Backend Frameworks, HikariCP Pools & ORM Queries',
    plainOneLiner:
      'Reuse a small warm pool of database connections (HikariCP) instead of opening a fresh one per request. Fetch related rows in 1 JOIN instead of 100 N+1 queries.',
    indianHook:
      'Keep 20 skilled waiters (HikariCP Pool) carrying full trays per table (`JOIN FETCH`). Never hire a new waiter per dish or walk to the kitchen 100 times for 100 chapatis (N+1 bug).',
    quickExample:
      'Loading 50 orders with customer names lazily runs `1 + 50 = 51` SQL queries (`180 ms`). Adding `JOIN FETCH o.customer` runs `1` clean SQL query in `4 ms`.',
    technicalBridge:
      'Each Postgres connection takes ~10 MB RAM plus process overhead. HikariCP keeps pool size near `(CPU cores × 2) + disk spindles` while queuing brief bursts smoothly.',
    productionTakeaway:
      'Add SQL query-count checks in tests to catch N+1 bugs before deploy, and size DB pools carefully instead of setting `maxPoolSize=500`.',
    deepTopicId: 'fs-postgres-indexes-pooling',
  },
];

function inferEnrichmentDomain(deepTopicId: string): DesiDomainId {
  if (deepTopicId.startsWith('dsa-')) return 'dsa';
  if (deepTopicId.startsWith('os-') || deepTopicId.startsWith('db-')) return 'os-db-core';
  if (deepTopicId.startsWith('ood-')) return 'ood-microservices';
  if (deepTopicId.startsWith('devops-')) return 'devops';
  if (deepTopicId.startsWith('cloud-')) return 'cloud-system-design';
  if (deepTopicId.startsWith('ai-')) return 'ai-llm';
  return 'fullstack-network';
}

export function resolveTopicDesiEnrichment(
  contextHint?: string,
  subjectLabel?: string,
  preferredDomain?: DesiDomainId
): TopicDesiEnrichment | null {
  const label = (subjectLabel ?? '').trim();
  const hint = (contextHint ?? '').trim();
  if (!label && !hint) return null;

  let best: TopicDesiEnrichment | null = null;
  let bestScore = 0;

  for (const item of TOPIC_DESI_ENRICHMENTS) {
    const globalRe = new RegExp(item.match.source, 'gi');
    const labelMatches = label ? Array.from(label.matchAll(globalRe)) : [];
    const hintMatches = hint ? Array.from(hint.matchAll(globalRe)) : [];
    if (labelMatches.length === 0 && hintMatches.length === 0) continue;

    let score = 0;
    if (labelMatches.length > 0) {
      const longestLabel = Math.max(...labelMatches.map((m) => m[0].length));
      score += 60 + Math.min(20, longestLabel) + Math.min(48, (labelMatches.length - 1) * 28);
    }
    if (hintMatches.length > 0) {
      const longestHint = Math.max(...hintMatches.map((m) => m[0].length));
      score += 15 + Math.min(12, longestHint) + Math.min(10, (hintMatches.length - 1) * 5);
    }
    if (preferredDomain && inferEnrichmentDomain(item.deepTopicId) === preferredDomain) {
      score += 38;
    }

    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return best;
}
