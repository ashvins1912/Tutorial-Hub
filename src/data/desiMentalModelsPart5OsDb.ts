import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_5_OS_DB: DesiMentalModelTopic[] = [
  {
    id: 'os-processes-threads-deadlock',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'Processes vs. Threads, Context Switching & Deadlocks',
    shortTitle: 'Processes, Threads & Deadlocks',
    analogyTagline: 'Separate Restaurants vs. Shared Kitchen Chefs & Narrow Village Bridge Jam',
    complexityOrSlo: 'Process switch ~5–50 µs · Thread switch ~1–5 µs',
    desiStory: [
      'A **Process** is an entire independent restaurant with its own kitchen, pantry, cash register, and electricity meter (isolated virtual memory). If Restaurant A catches fire (segfault), Restaurant B across the street keeps serving biryani untouched. **Threads** are 4 chefs working inside the SAME kitchen: they share the same fridge and spice rack (heap memory) so passing paneer takes zero effort—but if two chefs grab the same ladle at the same time without a lock, your dal spills (race condition)!',
      'A **Deadlock** is two autos entering a narrow one-lane bridge in Old Delhi from opposite sides: Auto A holds the left half and waits for the right half; Auto B holds the right half and waits for the left half. Neither backs up (no preemption), so traffic freezes forever.',
    ],
    mappingTable: [
      {
        indianElement: 'Two separate restaurants with separate kitchens',
        technicalComponent: 'OS Processes (Isolated Address Spaces)',
        roleInSystem: 'Crash isolation; requires IPC (pipes, sockets, shared memory) to communicate',
      },
      {
        indianElement: 'Multiple chefs sharing one kitchen & fridge',
        technicalComponent: 'OS Threads (Shared Heap, Private Stack)',
        roleInSystem: 'Fast shared-memory teamwork, but requires mutexes/atomics for thread safety',
      },
      {
        indianElement: 'Kitchen ladle token (only 1 chef holds it)',
        technicalComponent: 'Mutex / ReentrantLock',
        roleInSystem: 'Enforces mutual exclusion on critical sections to prevent race conditions',
      },
      {
        indianElement: 'Two autos stuck nose-to-nose on narrow bridge',
        technicalComponent: 'Circular Wait Deadlock (Coffman Conditions)',
        roleInSystem: 'Permanent freeze broken by consistent lock ordering or lock timeouts',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Context Switch Cost & TLB Flush',
        detail:
          'Switching between Processes swaps page tables and flushes the CPU’s TLB address cache (expensive). Switching Threads within the same process keeps the address space intact, saving only registers and stack pointer.',
      },
      {
        stepTitle: 'The 4 Coffman Deadlock Conditions',
        detail:
          'Deadlock occurs ONLY when all 4 hold simultaneously: (1) Mutual Exclusion, (2) Hold & Wait, (3) No Preemption, (4) Circular Wait. Break just ONE—usually Circular Wait by always locking resources in ascending ID order (`min(idA, idB)` first)—and deadlocks become mathematically impossible.',
      },
      {
        stepTitle: 'Race Condition vs. Atomic CAS',
        detail:
          '`balance = balance - 100` is 3 CPU instructions (LOAD, SUB, STORE). Two threads interleaving lose an update. Use hardware Compare-And-Swap (`AtomicLong`) or database row locks.',
      },
      {
        stepTitle: 'Mutex vs. Semaphore',
        detail:
          'A Mutex is a single bathroom key (ownership: only the locker can unlock). A Semaphore is a parking lot board with N=10 slots (signaling: limits max concurrent DB connections or API calls).',
      },
    ],
    mermaidTitle: 'Deadlock Circular Wait vs. Ordered Lock Prevention',
    mermaidCode: `flowchart LR
  subgraph Deadlock[Deadlock: Circular Wait]
    T1[Thread 1: Holds Acct A] -->|Waits for| B1[Acct B]
    T2[Thread 2: Holds Acct B] -->|Waits for| A1[Acct A]
  end
  subgraph Safe[Senior Fix: Always Lock Lower ID First]
    S1[Both Threads Request Lock min A,B] --> S2[Winner Locks A then B]
    S2 --> S3[Commits & Releases Both]
    S3 --> S4[Next Thread Proceeds Cleanly]
  end`,
    codeLanguage: 'java',
    codeFileName: 'DeadlockFreeTransfer.java',
    codeSnippet: `// Deadlock-free UPI/bank transfer by breaking Circular Wait via strict lock ordering
public class DeadlockFreeTransfer {
    public void transfer(Account from, Account to, long amountPaise) {
        // Always lock lower account ID first — both autos yield in a deterministic order!
        Account firstLock = from.id() < to.id() ? from : to;
        Account secondLock = from.id() < to.id() ? to : from;

        firstLock.lock().lock();
        try {
            secondLock.lock().lock();
            try {
                if (from.balance() < amountPaise) {
                    throw new IllegalStateException("Insufficient balance");
                }
                from.debit(amountPaise);
                to.credit(amountPaise);
            } finally {
                secondLock.lock().unlock();
            }
        } finally {
            firstLock.lock().unlock();
        }
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Two simultaneous mutual UPI transfers (Ravi → Priya and Priya → Ravi) lock rows in opposite orders, freezing both DB connections until `lock_wait_timeout` kills the transaction.',
      seniorEngineerFix:
        'Enforce deterministic lock ordering (`ORDER BY account_id ASC` in `SELECT ... FOR UPDATE`), use lock timeouts (`tryLock(500, MILLISECONDS)`), and capture thread dumps (`jstack`) on hangs.',
      beginnerJugaadMistake:
        'Slapping `synchronized` on an entire service method—eliminating deadlocks by accidentally turning a 32-core server into a single-threaded queue.',
    },
  },
  {
    id: 'os-virtual-memory-paging-gc',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'Virtual Memory, Paging, CPU Caches & Garbage Collection',
    shortTitle: 'Virtual Memory, Paging & GC',
    analogyTagline: 'Hostel Study Table vs. Under-Bed Trunk & Municipal Safaiwala',
    complexityOrSlo: 'L1 Cache ~1 ns · RAM ~100 ns · NVMe Page Fault ~100 µs',
    desiStory: [
      'Your hostel desk can only fit 4 open notebooks at once (Physical RAM), yet you are preparing for 12 subjects stored in a giant steel trunk under your bed (Disk/SSD). **Virtual Memory** lets you believe you have an infinite desk: you keep the 4 active chapters (4KB Pages) on the desk, and when you need Chapter 9 (a **Page Fault**), the OS pauses you, swaps an old notebook into the trunk, and pulls Chapter 9 onto the desk. If you constantly flip between 10 subjects every second, you spend all day opening the trunk and zero time studying (**Thrashing**)!',
      '**Garbage Collection (ZGC / G1GC)** is your hostel’s safaiwala. Generational GC knows most garbage is fresh (chai cups thrown away within 5 minutes = Young Generation), so it cleans your dustbin rapidly every few seconds instead of inspecting your locked steel almirah (Old Generation) every time.',
    ],
    mappingTable: [
      {
        indianElement: 'Open textbook right in front of your eyes',
        technicalComponent: 'CPU L1/L2/L3 Cache (1–15 ns)',
        roleInSystem: 'Ultra-fast SRAM holding hot 64-byte cache lines next to CPU cores',
      },
      {
        indianElement: '4 notebooks fitting on hostel study table',
        technicalComponent: 'Physical RAM Frames + Page Table (MMU)',
        roleInSystem: 'Translates process Virtual Addresses to actual Physical RAM addresses',
      },
      {
        indianElement: 'Walking to steel trunk under bed for a chapter',
        technicalComponent: 'Major Page Fault (Disk Swap I/O)',
        roleInSystem: '1,000× slower than RAM—excessive swapping causes system-wide thrashing',
      },
      {
        indianElement: 'Quick daily dustbin sweep vs. Diwali deep-clean',
        technicalComponent: 'Minor GC (Young Gen) vs. Major/Full GC (Old Gen)',
        roleInSystem: 'Reclaims short-lived request objects in <1ms without long Stop-The-World pauses',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'TLB (Translation Lookaside Buffer) Accelerates Virtual Memory',
        detail:
          'Walking 4-level page tables on every memory read would slow CPUs by 4×. The hardware TLB caches hot Virtual→Physical mappings inside the MMU; HugePages (2MB) reduce TLB misses for databases like PostgreSQL.',
      },
      {
        stepTitle: 'Spatial Locality Explains Why Contiguous Arrays Fly',
        detail:
          'When a CPU reads `arr[0]`, it fetches an entire 64-byte cache line (`arr[0..15]`) automatically. Iterating row-by-row over a matrix is 5–10× faster than column-by-column pointer chasing.',
      },
      {
        stepTitle: 'Generational ZGC in Java 21+ Eliminates STW Spikes',
        detail:
          'Classic Full GC froze all application threads ("Stop-The-World") for seconds on 32GB heaps. Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`) uses colored pointers and load barriers to keep pauses under 0.5ms even on multi-terabyte heaps.',
      },
      {
        stepTitle: 'Memory Leaks in GC Languages Are Unreleased References',
        detail:
          'Even with Garbage Collection, sticking unbounded request objects into a `static HashMap` or forgetting to remove event listeners keeps them strongly reachable from GC roots until `OutOfMemoryError` crashes the pod.',
      },
    ],
    mermaidTitle: 'CPU Memory Hierarchy & Virtual-to-Physical Page Translation',
    mermaidCode: `flowchart LR
  CPU[CPU Core] -->|~1 ns| L1[L1/L2 Cache 64B Lines]
  L1 -->|Miss ~15 ns| L3[Shared L3 Cache]
  L3 -->|Miss ~100 ns| MMU{MMU / TLB Lookup}
  MMU -->|Page In RAM| RAM[Physical RAM Frame]
  MMU -->|Page Fault ~100 us| SSD[NVMe Swap / Disk Page]`,
    codeLanguage: 'bash',
    codeFileName: 'jvm-zgc-production-flags.sh',
    codeSnippet: `# Production Java 21+ / Spring Boot 4 container flags (Low-latency Generational ZGC)
java \\
  -XX:+UseZGC \\
  -XX:+ZGenerational \\
  -XX:MaxRAMPercentage=75.0 \\        # Respect Linux cgroup container RAM limit!
  -XX:+HeapDumpOnOutOfMemoryError \\  # Capture forensic dump before pod dies
  -XX:HeapDumpPath=/tmp/heapdump.hprof \\
  -Xlog:gc*:stdout:time,level,tags \\ # Stream GC pause telemetry to logs
  -jar /app/payments-service.jar`,
    productionReality: {
      tatkalSpikeFailure:
        'A 16GB JVM running default throughput GC hits a 4-second Stop-The-World Full GC pause during peak traffic; Kubernetes liveness probes time out and kill healthy pods, triggering a cascading crash.',
      seniorEngineerFix:
        'Switch latency-sensitive services to Generational ZGC, disable Linux swap on K8s worker nodes (`swapoff -a`), size heap via `MaxRAMPercentage=75%`, and profile allocations with async-profiler.',
      beginnerJugaadMistake:
        'Hardcoding `-Xmx8g` inside a 4GB Docker container (instant cgroup OOMKill 137) or calling `System.gc()` manually inside API handlers.',
    },
  },
  {
    id: 'db-mvcc-isolation-wal',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'Database MVCC, Isolation Levels & Write-Ahead Log (WAL)',
    shortTitle: 'MVCC, Isolation & WAL',
    analogyTagline: 'Passbook Snapshot Copies & Writing in the Diary Before Touching the Cash Box',
    complexityOrSlo: 'Zero reader-writer blocking · Crash-safe durability',
    desiStory: [
      'Imagine a bank clerk printing your annual statement (a slow 5-minute read) while you simultaneously receive a ₹5,000 UPI deposit (a fast write). Without **MVCC (Multi-Version Concurrency Control)**, either the deposit blocks for 5 minutes or your statement shows a half-baked wrong total. With MVCC, PostgreSQL stamps every row version with transaction IDs (`xmin`/`xmax`)—so the clerk reads a clean frozen snapshot from 10:00 AM while your 10:01 AM deposit creates a brand-new row version without blocking each other!',
      '**Write-Ahead Logging (WAL)** is a disciplined cashier’s golden rule: before rearranging cash in 50 drawers (random disk pages), ALWAYS scribble the transaction in one sequential ink diary (append-only WAL) and `fsync()` it to disk. If electricity cuts mid-update, on reboot the cashier replays the ink diary and never loses a single rupee.',
    ],
    mappingTable: [
      {
        indianElement: 'Sequential ink cash diary written before touching drawers',
        technicalComponent: 'Write-Ahead Log (WAL + fsync)',
        roleInSystem: 'Turns slow random writes into fast sequential disk appends + guarantees Durability',
      },
      {
        indianElement: 'Frozen 10:00 AM passbook photocopy for auditor',
        technicalComponent: 'MVCC Snapshot (xmin / xmax row tuples)',
        roleInSystem: 'Readers never block writers, and writers never block readers',
      },
      {
        indianElement: 'Two cashiers withdrawing the same ₹500 concurrently',
        technicalComponent: 'Lost Update / Write Skew Anomaly',
        roleInSystem: 'Prevented by `SELECT ... FOR UPDATE`, optimistic versioning, or SERIALIZABLE',
      },
      {
        indianElement: 'Shredding expired photocopy slips every evening',
        technicalComponent: 'PostgreSQL AUTOVACUUM',
        roleInSystem: 'Reclaims dead MVCC row versions so tables do not bloat endlessly',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Why Append-Only WAL Makes Databases 50× Faster',
        detail:
          'Updating scattered 8KB B-Tree pages on disk requires expensive random I/O. Appending a 120-byte record to the WAL is sequential I/O; dirty pages in RAM (`shared_buffers`) are flushed lazily in batches during Checkpoints.',
      },
      {
        stepTitle: 'Read Committed vs. Repeatable Read vs. Serializable',
        detail:
          'PostgreSQL defaults to `READ COMMITTED` (each statement sees latest committed rows—vulnerable to Lost Updates if you read then write in app code!). Use `REPEATABLE READ` for consistent reports, or `SELECT ... FOR UPDATE` / `UPDATE ... WHERE balance >= amt` for money.',
      },
      {
        stepTitle: 'Write Skew: The Sneaky Bug Snapshot Isolation Misses',
        detail:
          'If 2 on-call doctors both check `SELECT count(*) >= 2` under `REPEATABLE READ` and both go off-call simultaneously, each updates a different row—leaving 0 doctors on call! Only `SERIALIZABLE` (SSI) or locking a parent shift row stops Write Skew.',
      },
      {
        stepTitle: 'VACUUM & Transaction ID Wraparound',
        detail:
          'Because PostgreSQL updates create new tuple versions instead of overwriting in-place, high-churn tables accumulate dead tuples. Aggressive `autovacuum` tuning prevents table bloat and dreaded XID wraparound outages.',
      },
    ],
    mermaidTitle: 'WAL Crash-Safe Commit & MVCC Non-Blocking Snapshot',
    mermaidCode: `flowchart LR
  TxW[Writer Tx 102: Credit +500] --> WAL[1. Append to WAL & fsync Disk]
  WAL --> Buf[2. Create New Row Version xmin=102 in RAM]
  Buf --> Ack[3. Return COMMIT OK to App]
  TxR[Reader Tx 101: Audit Query] -->|Sees Snapshot <= 101| Old[Reads Row Version xmin=80 Unblocked]
  Buf -.->|Async Checkpoint| Disk[(Data Pages on SSD)]`,
    codeLanguage: 'sql',
    codeFileName: 'mvcc_atomic_wallet.sql',
    codeSnippet: `-- Atomic, Lost-Update-Proof Wallet Debit (Never read-modify-write in Java/Node!)
BEGIN;

-- 1. Conditional atomic update acquires a row-level lock & checks balance in 1 step
UPDATE wallets
SET balance_paise = balance_paise - 50000,
    version = version + 1,
    updated_at = now()
WHERE user_id = 'usr_9821'
  AND balance_paise >= 50000
RETURNING balance_paise, version;

-- 2. Record immutable ledger entry inside the exact same WAL transaction
INSERT INTO ledger_entries (tx_id, user_id, delta_paise, reason)
VALUES ('upi_ref_991827', 'usr_9821', -50000, 'MERCHANT_PAY');

COMMIT; -- Single fsync() makes both changes atomic & crash-durable`,
    productionReality: {
      tatkalSpikeFailure:
        'A long-running analytics query left open for 4 hours inside `BEGIN; SELECT ...` prevents PostgreSQL `autovacuum` from cleaning dead rows across a busy payment table, causing 10× disk bloat and severe latency spikes.',
      seniorEngineerFix:
        'Route heavy BI/analytics queries to a dedicated Read Replica, set `idle_in_transaction_session_timeout = 30s`, and use single-statement atomic SQL updates or `SELECT ... FOR UPDATE`.',
      beginnerJugaadMistake:
        'Doing `balance = db.getBalance(); if (balance >= 500) db.setBalance(balance - 500);` in app code—allowing two parallel button taps to double-spend the same ₹500.',
    },
  },
  {
    id: 'db-lsm-btree-sharding',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'B+ Trees vs. LSM-Trees, Sharding & Replication',
    shortTitle: 'B+ Trees, LSM & Sharding',
    analogyTagline: 'Permanent Bound Library Register vs. Daily Slip Box & State-Wise RTO Offices',
    complexityOrSlo: 'B+ Tree: fast reads · LSM-Tree: 10× write throughput',
    desiStory: [
      'A **B+ Tree** (PostgreSQL, MySQL InnoDB) is a neatly bound alphabetical register where you erase and update entries directly on the exact page—super fast to look up any customer in 3 page hops, but writing 100,000 scattered updates per second means flipping pages nonstop. An **LSM-Tree** (Cassandra, RocksDB, ScyllaDB) is a busy courier counter that never edits the big register live: it scribbles every new parcel onto an in-memory notepad (MemTable), flushes sorted pages (SSTables) sequentially to disk, and merges them overnight (Compaction).',
      'When even one mega-database runs out of CPU/disk, **Sharding** opens regional RTO offices (MH-01 Mumbai, KA-01 Bengaluru, DL-01 Delhi): each shard holds only its own state’s vehicles, multiplying write capacity linearly. **Replication** keeps mirror registers in Pune and Hyderabad so if Mumbai floods, reads and failover keep running.',
    ],
    mappingTable: [
      {
        indianElement: 'In-place updated alphabetical register',
        technicalComponent: 'B+ Tree (PostgreSQL / InnoDB)',
        roleInSystem: 'Predictable low-latency point & range reads via linked leaf pages',
      },
      {
        indianElement: 'Fast counter notepad flushed into sorted bundles',
        technicalComponent: 'LSM-Tree (MemTable + Immutable SSTables)',
        roleInSystem: 'Absorbs massive write bursts sequentially; merges files via background compaction',
      },
      {
        indianElement: 'State-wise RTO offices (MH, KA, DL)',
        technicalComponent: 'Horizontal Sharding (Partition Key)',
        roleInSystem: 'Splits data & write load across independent database nodes',
      },
      {
        indianElement: 'Duplicate register synced to backup city',
        technicalComponent: 'Leader-Follower Replication (Sync / Async)',
        roleInSystem: 'Scales read traffic and provides High Availability on primary failure',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'B+ Tree Leaf Links Make Range Scans Effortless',
        detail:
          'Unlike plain B-Trees, B+ Trees store all row pointers only in leaf nodes linked side-by-side. A query like `WHERE created_at BETWEEN t1 AND t2` descends once in O(log n) and glides sideways across sequential leaf pages.',
      },
      {
        stepTitle: 'LSM Read Amplification Solved by Bloom Filters',
        detail:
          'Reading a key in an LSM-Tree might have to check multiple SSTable files. Every SSTable keeps an in-memory Bloom Filter that says "definitely NOT in this file" in nanoseconds, avoiding wasted disk reads.',
      },
      {
        stepTitle: 'Replication Lag & Read-Your-Own-Writes',
        detail:
          'In async replication, a user updates their profile on the Primary and immediately refreshes—hitting a Follower 200ms behind and seeing stale data! Fix by routing that user’s reads to the Primary for 2 seconds after a write.',
      },
      {
        stepTitle: 'Choosing a Shard Key Avoids Celebrity Hotspots',
        detail:
          'Sharding Twitter/Instagram by `country_id` puts 80% of Indian traffic on one overloaded shard. Shard by hashed `user_id` or `tenant_id` (and isolate celebrity accounts) to distribute load evenly.',
      },
    ],
    mermaidTitle: 'LSM-Tree Write Path & Horizontal Sharding Topology',
    mermaidCode: `flowchart LR
  W[100k Writes/sec] --> WAL[Append WAL]
  WAL --> Mem[In-Memory Sorted MemTable]
  Mem -->|Flush Full| L0[Immutable SSTable L0]
  L0 -->|Background Compaction| L1[Merged SSTables L1/L2]
  R[Read Key] --> BF{Bloom Filter Check}
  BF -->|Definitely Absent| Skip[Skip Disk File]
  BF -->|Maybe Present| L1`,
    codeLanguage: 'sql',
    codeFileName: 'postgres_declarative_partitioning.sql',
    codeSnippet: `-- Step before full cross-node sharding: PostgreSQL Range Partitioning by month
-- Keeps hot month's B+ Tree index tiny inside RAM!
CREATE TABLE upi_transactions (
    tx_id UUID NOT NULL,
    user_id BIGINT NOT NULL,
    amount_paise BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (tx_id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE upi_transactions_2026_12
    PARTITION OF upi_transactions
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

CREATE INDEX idx_upi_user_dec
    ON upi_transactions_2026_12 (user_id, created_at DESC);`,
    productionReality: {
      tatkalSpikeFailure:
        'Sharding too early on a bad key (`merchant_id`) causes Zomato/Amazon’s top merchant to melt Shard #3 while Shards #1, #2, and #4 sit at 5% CPU—and cross-shard SQL JOINs become agonizingly slow.',
      seniorEngineerFix:
        'Exhaust vertical scaling, read replicas, caching, and table partitioning FIRST before sharding. When sharding is truly needed, pick a high-cardinality shard key or adopt Vitess / CockroachDB / Citus.',
      beginnerJugaadMistake:
        'Using `shard = userId % 4` hardcoded in application code—forcing a nightmare full-database migration the day you need to expand from 4 shards to 5.',
    },
  },
  {
    id: 'db-nosql-cap-theorem',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'NoSQL Families (Document, KV, Column, Graph) & CAP / PACELC',
    shortTitle: 'NoSQL Types & CAP Theorem',
    analogyTagline: 'Choosing Between a Kirana Ledger, Passport Folder, Timetable & Rishtedar Tree',
    complexityOrSlo: 'Partition (P) is mandatory · Trade-off is CP vs. AP',
    desiStory: [
      'You don’t store every Indian household record in the same format: bank passbooks use strict tables (**Relational SQL**); your family’s wedding folder holds nested documents of different shapes (**Document DB: MongoDB**); a temple shoe counter just maps token → shoes (**Key-Value: Redis/DynamoDB**); a railway timetable logs billions of time-ordered sensor ticks (**Wide-Column/Time-Series: Cassandra/Timescale**); and tracking "who is mama’s friend’s colleague" needs a **Graph DB (Neo4j)**.',
      '**CAP Theorem** happens when the fiber cable between Mumbai and Bengaluru snaps (a **Network Partition P**). Suppose your Paytm wallet has ₹1,000 synced in both cities. When the cable snaps, Bengaluru must choose: refuse withdrawals until Mumbai reconnects (**CP = Consistency**, safe for money!) OR let you spend ₹1,000 anyway and reconcile later (**AP = Availability**, great for Instagram likes or shopping carts). You cannot have both during a split!',
    ],
    mappingTable: [
      {
        indianElement: 'Mumbai–Bengaluru subsea/fiber cable snapping',
        technicalComponent: 'Network Partition (P)',
        roleInSystem: 'Inevitable in real distributed clouds—you cannot "sacrifice P"',
      },
      {
        indianElement: 'ATM refusing withdrawal when bank link is down',
        technicalComponent: 'CP System (Raft/Paxos: Spanner, etcd, Banking)',
        roleInSystem: 'Guarantees zero stale reads or double-spends by rejecting writes on minority side',
      },
      {
        indianElement: 'Swiggy cart still accepting items during brief lag',
        technicalComponent: 'AP System (DynamoDB/Cassandra Eventual Consistency)',
        roleInSystem: 'Stays 100% writable during partitions; merges conflicts via LWW or CRDTs',
      },
      {
        indianElement: 'Even with zero cable cuts, waiting for Mumbai reply adds 25ms',
        technicalComponent: 'PACELC Theorem (Latency vs. Consistency)',
        roleInSystem: 'Explains normal-day trade-off: synchronous replication adds latency (EL vs. EC)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Quorum Math: R + W > N Guarantees Strong Reads',
        detail:
          'In a 3-replica Dynamo/Cassandra cluster (N=3), writing to W=2 nodes and reading from R=2 nodes guarantees at least 1 overlapping node always has the freshest write (`2 + 2 > 3`). Setting W=1, R=1 gives blazing speed with eventual consistency.',
      },
      {
        stepTitle: 'MongoDB Document Embedding vs. Referencing',
        detail:
          'Embed data read together as one unit (Order + Order Line Items) for single-read speed. Reference unbounded growing arrays (a Viral Video’s 10M comments) so you never hit MongoDB’s 16MB document limit.',
      },
      {
        stepTitle: 'Graph DBs Beat SQL Recursive JOINs Beyond 3 Hops',
        detail:
          'Finding "friends of friends of friends" or UPI mule-account fraud rings in SQL requires slow self-JOINs. Graph DBs use index-free adjacency pointers so each hop is O(degree), independent of total graph size.',
      },
      {
        stepTitle: 'PACELC Is More Practical Than CAP Alone',
        detail:
          'Networks are healthy 99.9% of the time. PACELC asks: if Partitioned, choose A or C; Else (normal operation), choose Low Latency (async replication) or Strong Consistency (sync Raft commit).',
      },
    ],
    mermaidTitle: 'CAP & PACELC Decision Tree for Production Systems',
    mermaidCode: `flowchart TD
  Q1{Network Partition Occurred?}
  Q1 -->|Yes| Q2{Money / Inventory Lock?}
  Q2 -->|Yes| CP[Choose CP: Reject Minority Writes]
  Q2 -->|No: Likes/Feeds/Cart| AP[Choose AP: Accept Writes & Reconcile]
  Q1 -->|No - Normal Ops| Q3{Need Sub-5ms Global Speed?}
  Q3 -->|Yes| L[Async Replicas - Lower Latency]
  Q3 -->|No - Strict Ledger| C[Sync Quorum - Strong Consistency]`,
    codeLanguage: 'typescript',
    codeFileName: 'quorumConfigExample.ts',
    codeSnippet: `// Practical Data Store Selector & Quorum Helper
export type ConsistencyProfile = 'strong-cp' | 'quorum-balanced' | 'eventual-ap';

export function quorumSettings(replicas: number, profile: ConsistencyProfile) {
  const majority = Math.floor(replicas / 2) + 1;
  if (profile === 'strong-cp') {
    // Banking / Tatkal Seat Lock: R + W > N AND tolerates minority failure
    return { N: replicas, W: majority, R: majority, linearizable: true };
  }
  if (profile === 'quorum-balanced') {
    // Fast reads, durable writes
    return { N: replicas, W: replicas, R: 1, linearizable: false };
  }
  // Social Likes / View Counts: blazing fast AP, reconciled via CRDT/counters
  return { N: replicas, W: 1, R: 1, linearizable: false };
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Using an AP eventual-consistency store (`W=1, R=1`) for flash-sale coupon redemption lets a bot redeem the same single-use ₹500 coupon 12 times across lagging replicas before sync catches up.',
      seniorEngineerFix:
        'Use CP storage (PostgreSQL/Spanner/DynamoDB TransactWriteItems or Redis Lua atomic script) for money, seats, and coupons; reserve AP stores for feeds, telemetry, and product catalogs.',
      beginnerJugaadMistake:
        'Picking MongoDB for a deeply relational banking ledger "because schemas are annoying", then painfully re-implementing manual joins and transactions in application code.',
    },
  },
  {
    id: 'db-sql-optimizer-joins-explain',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'SQL Query Planner, Join Algorithms & EXPLAIN ANALYZE',
    shortTitle: 'SQL Planner, Joins & EXPLAIN',
    analogyTagline: 'Matching Aadhaar & PAN Lists Using a Hash Register vs. Pairwise Checking',
    complexityOrSlo: 'Nested Loop O(M·N) vs. Hash Join O(M+N) vs. Merge Join',
    desiStory: [
      'Suppose a college registrar has 50,000 Aadhaar cards in Box A and 50,000 PAN cards in Box B and needs to match every student. Checking every Aadhaar against every PAN one by one (**Nested Loop Join**) takes 2.5 billion comparisons—taking months! Instead, a smart clerk drops the smaller box into alphabetical buckets (**Hash Join**) and matches every card from the second box in ONE pass (100,000 steps). If both boxes are already sorted by Roll Number, two clerks simply walk both boxes side-by-side (**Merge Join**).',
      'The **SQL Query Optimizer** acts like Google Maps for your database: you declare WHAT destination you want (SQL), and the planner checks live table statistics (`pg_stats`) to pick the fastest route (Index Scan vs. Hash Join vs. Bitmap Scan). `EXPLAIN ANALYZE` is the dashcam showing where your query actually got stuck in traffic.',
    ],
    mappingTable: [
      {
        indianElement: 'Checking every card against every other card',
        technicalComponent: 'Nested Loop Join',
        roleInSystem: 'Fast ONLY when outer set is tiny AND inner table has an index',
      },
      {
        indianElement: 'Putting smaller box into quick hash buckets',
        technicalComponent: 'Hash Join',
        roleInSystem: 'O(M + N) champion for large unsorted equi-joins in RAM (`work_mem`)',
      },
      {
        indianElement: 'Two clerks walking two pre-sorted lists together',
        technicalComponent: 'Sort-Merge Join',
        roleInSystem: 'Ideal when both inputs are already sorted by B-Tree index',
      },
      {
        indianElement: 'Google Maps live traffic report for SQL',
        technicalComponent: 'EXPLAIN (ANALYZE, BUFFERS)',
        roleInSystem: 'Shows exact row estimates vs. actual rows, index hits, and disk spills',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Covering Indexes Enable Index-Only Scans',
        detail:
          'Adding `INCLUDE (status, total_amount)` to an index lets PostgreSQL answer the entire query straight from the index without ever hopping to the main heap table—cutting I/O by 80%.',
      },
      {
        stepTitle: 'SARGable Predicates Keep Indexes Alive',
        detail:
          'Writing `WHERE LOWER(email) = ...` or `WHERE YEAR(created_at) = 2026` disables a normal B-Tree index and forces a full Seq Scan! Rewrite as range predicates (`created_at >= \'2026-01-01\' AND created_at < \'2027-01-01\'`) or create an expression index.',
      },
      {
        stepTitle: 'Keyset Pagination Beats `OFFSET 100000`',
        detail:
          '`LIMIT 20 OFFSET 100000` forces Postgres to fetch and throw away 100,000 rows on every page click! Use Keyset/Cursor pagination (`WHERE (created_at, id) < ($lastTs, $lastId) LIMIT 20`) for constant O(log n) speed even on page 5,000.',
      },
      {
        stepTitle: 'Stale Statistics Fool the Planner',
        detail:
          'If `EXPLAIN ANALYZE` shows `estimated rows=10` but `actual rows=500,000`, the planner chose a disastrous Nested Loop. Run `ANALYZE table_name;` so histogram statistics stay accurate.',
      },
    ],
    mermaidTitle: 'SQL Query Execution Pipeline: Parse → Cost Planner → Executor',
    mermaidCode: `flowchart LR
  SQL[SQL Query] --> Parse[Parser -> AST]
  Parse --> Plan[Cost-Based Optimizer + pg_stats]
  Plan -->|Small Outer + Index| NL[Nested Loop Join]
  Plan -->|Large Unsorted| HJ[Hash Join in work_mem]
  Plan -->|Pre-Sorted Indexes| MJ[Merge Join]
  NL --> Out[Result Tuples]
  HJ --> Out
  MJ --> Out`,
    codeLanguage: 'sql',
    codeFileName: 'explain_and_keyset_pagination.sql',
    codeSnippet: `-- 1. Always inspect with BUFFERS to see real RAM hits vs Disk reads
EXPLAIN (ANALYZE, BUFFERS)
SELECT o.id, o.total_paise, o.created_at
FROM orders o
WHERE o.user_id = 48291
  AND (o.created_at, o.id) < ('2026-12-10 18:30:00+05:30', 998120) -- Keyset cursor!
ORDER BY o.created_at DESC, o.id DESC
LIMIT 20;

-- 2. Covering Composite Index (Matches WHERE + ORDER BY + SELECT = Index-Only Scan!)
CREATE INDEX CONCURRENTLY idx_orders_user_cursor_cover
  ON orders (user_id, created_at DESC, id DESC)
  INCLUDE (total_paise);`,
    productionReality: {
      tatkalSpikeFailure:
        'A missing `CONCURRENTLY` keyword during `CREATE INDEX` on a 40M-row orders table takes a heavy write lock, blocking every single customer checkout for 8 minutes.',
      seniorEngineerFix:
        'Always build production indexes with `CREATE INDEX CONCURRENTLY`, replace `OFFSET` pagination with cursor/keyset pagination, and review slow queries via `pg_stat_statements`.',
      beginnerJugaadMistake:
        'Running `SELECT *` inside a loop (the N+1 query bug) or slapping single-column indexes on every column instead of one tailored composite index matching `(equality_col, range_col)`.',
    },
  },
  {
    id: 'db-probabilistic-bloom-hll',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'Probabilistic Data Structures: Bloom Filters & HyperLogLog',
    shortTitle: 'Bloom Filters & HyperLogLog',
    analogyTagline: 'Wedding Gate Guest-List Punch Card & Counting Crowd Size by Longest Coin Streak',
    complexityOrSlo: 'Bloom: ~10 bits/item (1% FP) · HLL: 12 KB for 1B uniques',
    desiStory: [
      'Imagine checking if a new username like `@rohit_2026` is already taken out of 1 billion Instagram users. Storing 1 billion strings in RAM needs ~40 GB! Instead, a **Bloom Filter** is like a giant bit-array punch card at a wedding gate: every registered guest passes through 3 rubber stamps (hash functions) that punch 3 specific holes. When a new guy walks up, you check his 3 hole positions. If EVEN ONE hole is unpunched, he is **100% definitely NOT on the list** (zero false negatives!). If all 3 are punched, he is *probably* registered, so you double-check the main register (tiny ~1% false positive rate)—using only ~1.2 GB instead of 40 GB.',
      '**HyperLogLog (HLL)** counts how many unique viewers watched the IPL Final without storing 50 million user IDs! Just like estimating how many coins were flipped by noting the longest streak of consecutive heads (seeing 10 heads in a row means roughly 2¹⁰ ≈ 1,024 tries), HLL tracks the max leading zeros in hashed user IDs across buckets—counting 1 billion uniques accurately (~0.81% error) in just **12 KB of RAM**!',
    ],
    mappingTable: [
      {
        indianElement: 'Giant wedding punch card of 0s and 1s',
        technicalComponent: 'Bloom Filter Bit Array (m bits)',
        roleInSystem: 'Rejects absent keys in O(k) RAM ops before touching slow disk/DB',
      },
      {
        indianElement: '3 different rubber stamps per guest name',
        technicalComponent: 'k Independent Hash Functions (Murmur3 / xxHash)',
        roleInSystem: 'Maps each key to k bit positions; balances false-positive probability',
      },
      {
        indianElement: 'Longest streak of Heads in coin flips',
        technicalComponent: 'HyperLogLog Leading-Zero Registers',
        roleInSystem: 'Estimates unique cardinality up to billions using constant 12 KB RAM',
      },
      {
        indianElement: 'Quick counter tally for trending hashtags',
        technicalComponent: 'Count-Min Sketch',
        roleInSystem: 'Estimates heavy-hitter frequencies in streaming traffic using tiny 2D grid',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Bloom Filters Guarantee Zero False Negatives',
        detail:
          'If a Bloom Filter says NO, the item is 100% absent (skip DB/disk completely!). If it says MAYBE, verify against the source of truth. Used inside RocksDB, Cassandra, Chrome Safe Browsing, and CDN one-hit-wonder filters.',
      },
      {
        stepTitle: 'Why Standard Bloom Filters Cannot Delete Items',
        detail:
          'Flipping a bit from 1 back to 0 might erase bits shared by another key, causing false negatives! If deletions are needed, use a Counting Bloom Filter (4-bit counters) or Cuckoo Filter.',
      },
      {
        stepTitle: 'HyperLogLog Merges Effortlessly Across Shards',
        detail:
          'Want unique IPL viewers across Mumbai + Delhi + Chennai clusters? Simply take the element-wise `MAX` of their 12 KB HLL register arrays (`PFMERGE` in Redis)—zero shuffling of raw user IDs!',
      },
      {
        stepTitle: 'Optimal Sizing Formula',
        detail:
          'For 1% false-positive rate (`p = 0.01`), you need ~9.6 bits per element and `k = 7` hash functions. Overfilling a Bloom Filter beyond capacity turns all bits to 1, degrading it to a useless 100% false-positive filter.',
      },
    ],
    mermaidTitle: 'Bloom Filter Guard Protecting Database from Cache Penetration',
    mermaidCode: `flowchart LR
  Req[Lookup Username @virat_999] --> BF{Bloom Filter in RAM 10 bits/key}
  BF -->|Any Bit = 0| Fast[100% Definitely Free! Return in 0.05ms]
  BF -->|All Bits = 1| DB[(Verify in PostgreSQL / SSTable)]
  DB --> Res[Confirm Exact Existence]`,
    codeLanguage: 'typescript',
    codeFileName: 'bloomFilterAndRedisHll.ts',
    codeSnippet: `// Minimal Bloom Filter protecting DB from Cache Penetration attacks
export class SimpleBloomFilter {
  private bits: Uint8Array;
  constructor(private bitSize = 1024 * 64) {
    this.bits = new Uint8Array(Math.ceil(bitSize / 8));
  }

  private hashes(key: string): [number, number, number] {
    let h1 = 2166136261;
    let h2 = 5381;
    for (let i = 0; i < key.length; i++) {
      const c = key.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = ((h2 << 5) + h2 + c) >>> 0;
    }
    // Kirsch-Mitzenmacher double-hashing trick produces k hashes cheaply
    return [h1 % this.bitSize, h2 % this.bitSize, (h1 + 2 * h2) % this.bitSize];
  }

  add(key: string): void {
    for (const pos of this.hashes(key)) {
      this.bits[pos >> 3] |= 1 << (pos & 7);
    }
  }

  mightContain(key: string): boolean {
    return this.hashes(key).every((pos) => (this.bits[pos >> 3] & (1 << (pos & 7))) !== 0);
  }
}
// Redis HyperLogLog CLI for 50M unique IPL viewers in just 12 KB:
// PFADD ipl:final:viewers user_101 user_202  |  PFCOUNT ipl:final:viewers`,
    productionReality: {
      tatkalSpikeFailure:
        'A bot fires 500,000 requests/sec for random nonexistent product IDs (`Cache Penetration`); every request misses Redis and slams PostgreSQL directly, taking down the database.',
      seniorEngineerFix:
        'Place a Bloom Filter (RedisBloom / in-memory filter) in front of the cache to reject nonexistent IDs in microseconds, and use Redis HyperLogLog (`PFADD`/`PFCOUNT`) for massive unique-count dashboards.',
      beginnerJugaadMistake:
        'Using a Redis `SET` (`SADD` + `SCARD`) to count 40 million daily unique visitors—blowing 3.5 GB of expensive Redis RAM when `PFADD` does it in 12 KB.',
    },
  },
  {
    id: 'os-compilers-ast-jit',
    domain: 'os-db-core',
    domainLabel: 'OS, Databases & Core CS',
    title: 'Compilers, ASTs, Bytecode & JIT (JVM HotSpot / V8)',
    shortTitle: 'Compilers, AST & JIT',
    analogyTagline: 'Cooking from a Written Recipe Once vs. Memorizing Your Bestseller Dish',
    complexityOrSlo: 'Interpreter fast startup · JIT C2 native machine-code peak speed',
    desiStory: [
      'When you write Java, TypeScript, or Python, the CPU cannot read English words like `if` or `for`. First, a **Lexer & Parser** breaks your recipe into ingredients (Tokens) and builds a structured tree (**AST**). A **Static Compiler (AOT like Go/Rust/C++)** translates the entire recipe into native machine code before the restaurant even opens—super fast startup, zero runtime translation.',
      'A **JIT Compiler (JVM HotSpot / V8 TurboFan)** acts like a street-side dosa master: the first few times someone orders a rare dish, he reads the recipe line-by-line (Interpreter—instant start). The moment he notices 10,000 customers ordering Masala Dosa every hour ("hot loop"), he memorizes the exact wrist movements into pure muscle memory (native CPU machine code)—sometimes running even faster than AOT because it optimizes for real live traffic!',
    ],
    mappingTable: [
      {
        indianElement: 'Chopping recipe text into words & grammar tree',
        technicalComponent: 'Lexer → Parser → Abstract Syntax Tree (AST)',
        roleInSystem: 'Validates syntax and produces a structured tree for type-checking & codegen',
      },
      {
        indianElement: 'Universal shorthand recipe card readable in any kitchen',
        technicalComponent: 'Bytecode (.class / V8 Ignition)',
        roleInSystem: 'Platform-independent intermediate instructions ("Write Once, Run Anywhere")',
      },
      {
        indianElement: 'Chef memorizing the bestseller dish into muscle memory',
        technicalComponent: 'Tiered JIT Compilation (C1 / C2 / TurboFan)',
        roleInSystem: 'Profiles hot methods at runtime and compiles them to optimized x86/ARM64',
      },
      {
        indianElement: 'Suddenly receiving a weird custom order',
        technicalComponent: 'Deoptimization (Bailout)',
        roleInSystem: 'Safely falls back to interpreter if runtime type assumptions change',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Tiered Compilation Bridges Startup and Peak Throughput',
        detail:
          'JVM starts in Interpreter (Tier 0), quickly compiles warm code with C1 (Tier 1–3), and unleashes full aggressive inlining + escape analysis with C2 (Tier 4) on methods called >10,000 times.',
      },
      {
        stepTitle: 'Escape Analysis Eliminates Heap Allocations',
        detail:
          'If JIT proves a temporary `new Point(x, y)` never escapes a method, it decomposes fields straight onto CPU registers/stack (Scalar Replacement)—allocating 0 bytes on the GC heap!',
      },
      {
        stepTitle: 'Hidden Classes (Shapes) in JavaScript V8',
        detail:
          'V8 turns dynamic JS objects into fast C-struct-like Hidden Classes. Always initialize object properties in the exact same order and avoid `delete obj.prop`, or V8 deoptimizes into slow dictionary lookups.',
      },
      {
        stepTitle: 'GraalVM Native Image / CRaC for Serverless Cold Starts',
        detail:
          'For AWS Lambda or rapid K8s scale-out where JIT warm-up takes 3–8 seconds, Spring Boot 4 + GraalVM AOT Native Image starts in ~50ms using 4× less RAM.',
      },
    ],
    mermaidTitle: 'Source Code → AST → Bytecode → Tiered JIT Native Code',
    mermaidCode: `flowchart LR
  Src[Java / TS Source] --> Lex[Lexer + Parser -> AST]
  Lex --> BC[Platform-Neutral Bytecode]
  BC --> Int[Interpreter: Instant Startup]
  Int -->|Hot Loop >10k Calls| JIT[JIT Compiler: Inline + Escape Analysis]
  JIT --> CPU[Native x86 / ARM64 Machine Code]
  JIT -.->|Type Assumption Broken| Int`,
    codeLanguage: 'typescript',
    codeFileName: 'v8MonomorphicShape.ts',
    codeSnippet: `// V8 JIT Optimization: Monomorphic (Same Shape) vs Polymorphic Slow Path
interface Order {
  id: number;
  amount: number;
  currency: string;
}

// GOOD: Every object creates the exact same V8 Hidden Class (inline-cached!)
export function createFastOrder(id: number, amount: number): Order {
  return { id, amount, currency: 'INR' };
}

// BAD (Deopt Trap): Dynamically adding properties in different orders or using 'delete'
// forces V8 to bail out of fast machine code into slow hash-table property lookups!`,
    productionReality: {
      tatkalSpikeFailure:
        'Spinning up 20 fresh JVM pods 10 seconds before a flash sale hits causes terrible p99 latency for the first 90 seconds because cold JIT has not compiled hot paths yet.',
      seniorEngineerFix:
        'Pre-warm new pods with synthetic traffic during Kubernetes `startupProbe` / readiness gates, use JVM CDS / Leyden / CRaC, or compile serverless workloads with GraalVM AOT.',
      beginnerJugaadMistake:
        'Benchmarking a Java or JS function by running it once (`console.time`)—measuring cold interpreter speed instead of warmed-up JIT performance (use JMH or warm-up loops).',
    },
  },
];
