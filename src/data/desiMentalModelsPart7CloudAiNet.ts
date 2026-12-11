import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_7_CLOUD_AI_NET: DesiMentalModelTopic[] = [
  // ── CLOUD COMPUTING, SYSTEM DESIGN & INDIAN FINTECH (4 TOPICS) ──────────────
  {
    id: 'cloud-consistent-hashing-rate-limiting',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'Consistent Hashing & Distributed Rate Limiting (Token Bucket)',
    shortTitle: 'Consistent Hashing & Rate Limiting',
    analogyTagline: 'Circular Wedding Buffet Counters & Temple Prasad Token Quota Box',
    complexityOrSlo: 'Only K/N keys move on scale · Sub-ms Redis Lua rate check',
    desiStory: [
      'Suppose you distribute 10 million cached profiles across 4 Redis servers using `hash(userId) % 4`. The day Server #4 crashes and N becomes 3, `hash % 3` changes for almost EVERY user—causing 75%+ cache misses simultaneously and melting your database! **Consistent Hashing** places servers on a circular clock dial (like 4 buffet tables around a round wedding lawn): each guest walks clockwise to the nearest table. If Table #4 closes, ONLY guests between Table #3 and Table #4 walk over to Table #1—75% of guests never move!',
      '**Token Bucket Rate Limiting** is a Tirupati temple prasad box that refills with 10 tokens every second up to a maximum bucket size of 20. Every incoming API request grabs 1 token. Normal users see short bursts absorbed smoothly (up to 20), while a scalper bot firing 500 requests/second empties the bucket instantly and gets `HTTP 429 Too Many Requests`.',
    ],
    mappingTable: [
      {
        indianElement: 'Circular wedding lawn clock dial (0° to 360°)',
        technicalComponent: 'Consistent Hash Ring (0 to 2³² − 1)',
        roleInSystem: 'Maps both cache keys and servers onto the same circular ring',
      },
      {
        indianElement: 'Giving each big buffet table 150 mini serving points around the ring',
        technicalComponent: 'Virtual Nodes (vnodes)',
        roleInSystem: 'Prevents uneven load skew when only 3–10 physical nodes exist',
      },
      {
        indianElement: 'Prasad box refilling 10 tokens/sec with max cap 20',
        technicalComponent: 'Token Bucket Rate Limiter (Redis Lua)',
        roleInSystem: 'Allows healthy short bursts while capping sustained abuse per user/IP',
      },
      {
        indianElement: 'Polite "Please wait 30 seconds" signboard at gate',
        technicalComponent: 'HTTP 429 + Retry-After Header',
        roleInSystem: 'Tells well-behaved clients exactly when to back off',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Virtual Nodes Solve Uneven Ring Partitions',
        detail:
          'With just 3 servers on a hash ring, random hash positions might give Server A 60% of the ring and Server B 15%. Placing 150–200 virtual nodes per physical server reduces standard deviation to <5% and lets beefier machines take more vnodes.',
      },
      {
        stepTitle: 'Atomic Redis Lua Script Prevents Rate-Limit Race Conditions',
        detail:
          'Doing `GET count` then `INCR count` across two network calls lets 50 parallel bot threads slip past a limit of 10. Execute Token Bucket / Sliding Window Log inside a single atomic Redis Lua script.',
      },
      {
        stepTitle: 'Token Bucket vs. Leaky Bucket vs. Sliding Window Counter',
        detail:
          'Token Bucket allows controlled bursts (best for user APIs); Leaky Bucket outputs at a strictly constant drip rate (best for protecting fragile legacy bank mainframes); Sliding Window Counter avoids fixed-window boundary double-burst spikes.',
      },
      {
        stepTitle: 'Fail-Open vs. Fail-Closed When Redis Goes Down',
        detail:
          'If your Rate Limiter Redis cluster hiccups, should you block all paying customers (Fail-Closed—used for OTP/Login brute-force protection) or fall back to local in-memory per-pod limits (Fail-Open—used for browsing catalogs)?',
      },
    ],
    mermaidTitle: 'Consistent Hash Ring (with Virtual Nodes) & Token Bucket Gate',
    mermaidCode: `flowchart LR
  Req[Incoming API Request] --> RL{Redis Lua Token Bucket}
  RL -->|0 Tokens Left| R429[HTTP 429 Too Many Requests]
  RL -->|Token Consumed| Ring[Consistent Hash Ring 0..2^32]
  Ring -->|Clockwise Walk| V1[Node A - vnode 42]
  Ring -->|Clockwise Walk| V2[Node B - vnode 17]
  Ring -->|Node C Down -> Only C's Arc Shifts| V1`,
    codeLanguage: 'lua',
    codeFileName: 'redis_token_bucket.lua',
    codeSnippet: `-- Atomic Redis Lua Token Bucket Rate Limiter (Zero Race Conditions under Tatkal Rush)
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_per_sec = tonumber(ARGV[2])
local now_ms = tonumber(ARGV[3])

local bucket = redis.call("HMGET", key, "tokens", "last_ts")
local tokens = tonumber(bucket[1]) or capacity
local last_ts = tonumber(bucket[2]) or now_ms

local elapsed_sec = math.max(0, (now_ms - last_ts) / 1000.0)
tokens = math.min(capacity, tokens + elapsed_sec * refill_per_sec)

if tokens < 1 then
  return {0, math.floor(tokens)} -- Rejected: HTTP 429!
end

tokens = tokens - 1
redis.call("HMSET", key, "tokens", tokens, "last_ts", now_ms)
redis.call("PEXPIRE", key, 60000)
return {1, math.floor(tokens)}   -- Allowed!`,
    productionReality: {
      tatkalSpikeFailure:
        'A Fixed-Window rate limiter (`100 req/min`) lets a scraper fire 100 requests at `10:00:59` and 100 more at `10:01:01`—sneaking 200 requests in 2 seconds and overloading the origin.',
      seniorEngineerFix:
        'Use Sliding Window Counter or Token Bucket in Redis Lua at the API Gateway (Envoy/Kong), partition keys by `(tenantId, route)` so one noisy tenant never starves others, and add consistent hashing with vnodes on caches.',
      beginnerJugaadMistake:
        'Storing rate-limit counters in a local Node/Java `Map` when running 20 Kubernetes pods behind a load balancer—letting every user silently get 20× the intended quota.',
    },
  },
  {
    id: 'cloud-upi-idempotency-payments',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'UPI Real-Time Payment Architecture & Idempotency Keys',
    shortTitle: 'UPI Payments & Idempotency',
    analogyTagline: 'Double-Tap "Pay ₹500" PhonePe Guard & NPCI Traffic Clearing House',
    complexityOrSlo: '500M+ daily txns · Zero double-debit · End-to-end < 2s',
    desiStory: [
      'You are standing at a chai tapri with weak 4G signal. You enter your UPI PIN and tap **Pay ₹20**. The spinner hangs—did the bank debit you or did the packet drop in the air? If you tap Pay again, you must NEVER pay ₹40! **Idempotency Keys** work like writing a unique cheque number (`TXN-8812`) on your payment slip: if the bank receives `TXN-8812` three times due to shaky 4G retries, it executes the first one, saves the receipt under `TXN-8812`, and simply replays the exact same receipt for attempts #2 and #3.',
      'And how does GPay (HDFC) send money to PhonePe (SBI) in 1.2 seconds without every bank building 500 private cables to every other bank? **NPCI UPI Switch** acts as the central hub-and-spoke clearing house translating `ashvin@okhdfcbank` → encrypted account routing, coordinating Payer Bank Debit → Payee Bank Credit → Async Reconciliation.',
    ],
    mappingTable: [
      {
        indianElement: 'Unique cheque number preventing double encashment',
        technicalComponent: 'Idempotency-Key Header + Unique DB Constraint',
        roleInSystem: 'Makes network retries 100% safe—charges customer at most once',
      },
      {
        indianElement: 'NPCI Switch routing between 500+ Indian banks',
        technicalComponent: 'Hub-and-Spoke Payment Switch (ISO 20022 / XML-JSON)',
        roleInSystem: 'Turns O(N²) bank-to-bank integrations into O(N) hub connections',
      },
      {
        indianElement: 'Money stuck in "Pending" when bank reply times out',
        technicalComponent: 'Async Reconciliation & Auto-Reversal Job (T+0/T+1)',
        roleInSystem: 'Queries NPCI `ReqChkTxn` status API to settle or refund ambiguous timeouts',
      },
      {
        indianElement: 'Encrypted MPIN keypad that app never sees',
        technicalComponent: 'NPCI Common Library (CL) + HSM Hardware Module',
        roleInSystem: 'Encrypts PIN on device with issuer bank public key; verified inside HSM',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'State Machine Enforces Strictly Legal Payment Transitions',
        detail:
          'Payments move through an irreversible DAG: `INITIATED → DEBIT_PENDING → DEBITED → CREDIT_PENDING → SUCCESS` (or `FAILED` / `REVERSED`). Never allow a `SUCCESS` row to transition back to `FAILED` on a late webhook!',
      },
      {
        stepTitle: 'Handling Ambiguous Network Timeouts (The Two Generals Problem)',
        detail:
          'If SBI does not reply within 15s, you do NOT know whether the debit succeeded. Mark transaction `PENDING`, never mark it `FAILED` blindly—poll `CheckTransactionStatus` asynchronously before refunding or retrying.',
      },
      {
        stepTitle: 'Idempotency Storage Must Be Inside the Same ACID Transaction',
        detail:
          'Check & insert `(merchant_id, idempotency_key)` with a `UNIQUE` index in the same PostgreSQL transaction as the wallet debit—never rely solely on a volatile Redis key that could evict under memory pressure.',
      },
      {
        stepTitle: 'Webhook Signature Verification & Replay Protection',
        detail:
          'Verify HMAC-SHA256 signature + timestamp freshness (reject webhooks older than 5 minutes) before crediting orders so attackers cannot forge "Payment Success" callbacks.',
      },
    ],
    mermaidTitle: 'End-to-End UPI Payment Flow with Idempotency & Reconciliation',
    mermaidCode: `sequenceDiagram
  participant U as Payer App (Idempotency-Key)
  participant PSP as Payer PSP
  participant NPCI as NPCI UPI Switch
  participant Rem as Remitter Bank (Debit)
  participant Ben as Beneficiary Bank (Credit)
  U->>PSP: ReqPay + Idempotency-Key + Enc MPIN
  PSP->>NPCI: Route Signed Payment Request
  NPCI->>Rem: Verify MPIN (HSM) & Atomic Debit
  Rem-->>NPCI: Debit Confirmed (RRN)
  NPCI->>Ben: Atomic Credit Payee Account
  Ben-->>NPCI: Credit Confirmed
  NPCI-->>PSP: Final Settlement Ack
  PSP-->>U: Paid Green Tick (Cached Under Key)`,
    codeLanguage: 'java',
    codeFileName: 'IdempotentUpiPaymentService.java',
    codeSnippet: `// Idempotent Payment Handler: Safe against flaky 4G double-taps & client retries
@Transactional
public PaymentResponse initiatePayment(String idempotencyKey, PaymentRequest req) {
    // 1. Fast check: did we already process this exact cheque number?
    Optional<IdempotencyRecord> existing = idempotencyRepo.findByKey(idempotencyKey);
    if (existing.isPresent()) {
        if (!existing.get().requestHash().equals(req.sha256())) {
            throw new ConflictException("Idempotency key reused with different payload!");
        }
        return existing.get().cachedResponse();
    }

    // 2. Atomic DB insert (UNIQUE constraint guards concurrent millisecond races!)
    PaymentEntity tx = paymentRepo.save(PaymentEntity.initiated(idempotencyKey, req));
    PaymentResponse resp = PaymentResponse.pending(tx.getId(), tx.getRrn());
    idempotencyRepo.save(new IdempotencyRecord(idempotencyKey, req.sha256(), resp));
    // 3. Emit outbox event -> async NPCI switch call -> reconciliation on timeout
    outboxRepo.enqueue("UPI_DEBIT_REQUESTED", tx.getId());
    return resp;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'A merchant’s app retries timed-out `POST /pay` calls generating a fresh UUID each time instead of reusing the same `Idempotency-Key`, double-debiting 8,000 Diwali shoppers.',
      seniorEngineerFix:
        'Generate the `Idempotency-Key` once on the client per checkout intent, enforce a `UNIQUE` PostgreSQL constraint on it, verify payload hashes, and run automated T+10s reconciliation jobs for `PENDING` states.',
      beginnerJugaadMistake:
        'Disabling the "Pay" button in React UI and assuming double-payments are now impossible—forgetting network proxies, retry libraries, and shaky mobile connections still duplicate requests.',
    },
  },
  {
    id: 'cloud-nse-bse-matching-engine',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'NSE/BSE Low-Latency Stock Exchange Order Matching Engine',
    shortTitle: 'NSE/BSE Matching Engine',
    analogyTagline: 'Sabzi Mandi Auction Ring with Strict Price-Time Priority & Single Caller',
    complexityOrSlo: 'Single-threaded deterministic loop · p99 < 100 µs',
    desiStory: [
      'Walk into Delhi’s Azadpur Sabzi Mandi: buyers shout the highest price they’ll pay (**Bids**), sellers shout the lowest price they’ll accept (**Asks**). Whenever the highest Bid >= lowest Ask, a deal strikes immediately! If two buyers bid the exact same ₹2,500 for Reliance shares, whoever shouted FIRST gets filled first (**Price-Time Priority**).',
      'Here is the plot twist that shocks most software engineers: NSE/BSE’s core Matching Engine does NOT use 100 threads or PostgreSQL row locks! Locks and context switches take microseconds—way too slow! Instead, each stock partition runs on **ONE pinned CPU core** using an in-memory **LMAX Disruptor Ring Buffer**, processing 1,000,000+ orders/second with zero locks, zero Garbage Collection, and 100% deterministic replay!',
    ],
    mappingTable: [
      {
        indianElement: 'Highest buyer bids & lowest seller asks board',
        technicalComponent: 'Limit Order Book (TreeMap + Doubly Linked List FIFO)',
        roleInSystem: 'O(1) best bid/ask lookup, O(1) cancel by orderId, strict price-time FIFO',
      },
      {
        indianElement: 'Single auctioneer calling one deal at a time without shouting over anyone',
        technicalComponent: 'Single-Threaded Pinned Core + LMAX Disruptor Ring Buffer',
        roleInSystem: 'Zero mutex contention, zero cache-line bouncing, mechanical sympathy',
      },
      {
        indianElement: 'Ticker screen outside the mandi broadcasting every trade',
        technicalComponent: 'UDP Multicast Market Data Feed (ITCH/FIX)',
        roleInSystem: 'Pushes sub-millisecond order-book updates to all brokers simultaneously',
      },
      {
        indianElement: 'Cassette recording of every order shouted today',
        technicalComponent: 'Append-Only Sequenced Journal (Aeron / Raft)',
        roleInSystem: 'Rebuilds exact in-memory order book on standby failover deterministically',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Data Structure Behind an O(1) Order Book',
        detail:
          'Bids (max-price first) and Asks (min-price first) map each Price Level to a Doubly Linked List of orders (FIFO queue), paired with a HashMap `orderId → Node` so cancellations remove any order in O(1) without scanning.',
      },
      {
        stepTitle: 'Zero-GC Allocation & Pre-Allocated Object Pools',
        detail:
          'In Java/C++ matching engines, a 5ms Garbage Collection pause is an eternity! Pre-allocate all `Order` slots inside a flat Ring Buffer at startup so the hot matching loop allocates 0 bytes on the heap.',
      },
      {
        stepTitle: 'Deterministic State Machine Replication',
        detail:
          'A Sequencer stamps every incoming order with a strictly monotonic sequence ID and replicates the raw input stream to Hot Standby. Because the single-threaded engine is 100% deterministic, Primary and Standby produce bit-for-bit identical trades!',
      },
      {
        stepTitle: 'Risk Engine Gate Runs Pre-Trade in Microseconds',
        detail:
          'Before an order enters the matching ring, an in-memory Risk Gateway validates margin, circuit-breaker price bands (±10%/±20%), and fat-finger quantity caps so a buggy algo cannot crash Nifty.',
      },
    ],
    mermaidTitle: 'Zero-Lock Single-Threaded Matching Engine Pipeline (LMAX Style)',
    mermaidCode: `flowchart LR
  Broker[FIX / Binary Gateway] --> Risk[Pre-Trade Risk & Margin Check]
  Risk --> Seq[Sequencer + Replicated Journal]
  Seq --> Ring[Lock-Free Ring Buffer]
  Ring --> ME[Single-Core Matching Engine: Price-Time Book]
  ME --> MD[UDP Multicast Market Data Feed]
  ME --> Clear[Async Clearing & Settlement DB]`,
    codeLanguage: 'typescript',
    codeFileName: 'priceTimeOrderBook.ts',
    codeSnippet: `// Core Price-Time Priority Matching Step (Zero DB I/O inside hot loop!)
interface LimitOrder { id: string; side: 'BUY' | 'SELL'; pricePaise: number; qty: number; }
interface Trade { buyId: string; sellId: string; pricePaise: number; qty: number; }

export function matchIncomingBuy(
  buy: LimitOrder,
  asksByPrice: Map<number, LimitOrder[]>, // Sorted ascending in production TreeMap/Array
  sortedAskPrices: number[]
): Trade[] {
  const trades: Trade[] = [];
  while (buy.qty > 0 && sortedAskPrices.length > 0 && sortedAskPrices[0] <= buy.pricePaise) {
    const bestAskPrice = sortedAskPrices[0];
    const queue = asksByPrice.get(bestAskPrice)!;
    const restingSell = queue[0]; // FIFO Time priority at this price level
    const fillQty = Math.min(buy.qty, restingSell.qty);

    trades.push({ buyId: buy.id, sellId: restingSell.id, pricePaise: bestAskPrice, qty: fillQty });
    buy.qty -= fillQty;
    restingSell.qty -= fillQty;

    if (restingSell.qty === 0) queue.shift();
    if (queue.length === 0) {
      asksByPrice.delete(bestAskPrice);
      sortedAskPrices.shift();
    }
  }
  return trades;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'At 9:15:00 AM market open (or Union Budget announcement), 300,000 orders hit in 1 second; a database-backed matching engine hits row-lock deadlocks and queues stall by 45 seconds.',
      seniorEngineerFix:
        'Partition order books by stock symbol across pinned single-threaded CPU cores, persist asynchronously via sequenced journals (Aeron/Raft), and pre-allocate memory to avoid GC pauses.',
      beginnerJugaadMistake:
        'Trying to build an exchange matching engine with PostgreSQL `UPDATE orders SET qty = ...` inside HTTP controllers—capping out at ~500 orders/sec instead of 500,000+.',
    },
  },
  {
    id: 'cloud-bahi-khata-vpc-dr',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'Core Banking Double-Entry Ledger (Event Sourcing), Cloud VPC & Multi-Region DR',
    shortTitle: 'Bahi-Khata Ledger, VPC & DR',
    analogyTagline: 'Red-Cloth Bahi-Khata With Zero Eraser & Bank Vault + Second-City Backup Locker',
    complexityOrSlo: 'Σ(Debits) === Σ(Credits) always · RPO < 5s · RTO < 60s',
    desiStory: [
      'A traditional Indian merchant’s red-cloth **Bahi-Khata** obeys one sacred rule: **NEVER use an eraser!** If you wrote ₹500 by mistake, you never overwrite the old line—you write a fresh reversing entry of −₹500 so every single rupee in history is auditable. That is **Double-Entry Event Sourcing**: every money movement writes TWO immutable rows (Debit Sender + Credit Receiver) summing strictly to ZERO. Current balance is just a cached projection of the immutable ledger!',
      'To protect that ledger in AWS/GCP, **VPC Zero-Trust Networking** puts the bank vault (Databases) inside a windowless **Private Subnet** with zero public IP, behind a **Public Subnet** lobby (ALB + NAT Gateway). And **Multi-Region Disaster Recovery** mirrors the vault from Mumbai (`ap-south-1`) to Hyderabad (`ap-south-2`) so even a cyclone or regional power outage meets strict **RPO** (max data lost) and **RTO** (max recovery time) RBI norms.',
    ],
    mappingTable: [
      {
        indianElement: 'Bahi-Khata ink book where you never erase old lines',
        technicalComponent: 'Append-Only Double-Entry Ledger / Event Sourcing',
        roleInSystem: '100% audit trail; Σ(debits) + Σ(credits) === 0 proves zero money leaked',
      },
      {
        indianElement: 'Windowless inner vault with no street entrance',
        technicalComponent: 'AWS/GCP Private Subnet + Security Groups + IAM Least Privilege',
        roleInSystem: 'Databases & microservices have zero direct public internet exposure',
      },
      {
        indianElement: 'How many minutes of receipts could vanish in a fire',
        technicalComponent: 'RPO (Recovery Point Objective)',
        roleInSystem: 'Driven by sync vs. async cross-region replication frequency',
      },
      {
        indianElement: 'How fast the Hyderabad branch opens to serve customers',
        technicalComponent: 'RTO (Recovery Time Objective)',
        roleInSystem: 'Driven by Warm Standby vs. Active-Active DNS failover (Route 53)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Double-Entry Zero-Sum Invariant Catches Bugs Immediately',
        detail:
          'Every journal transaction creates balanced legs (`SUM(amount) = 0`). Automated nightly (and streaming) audits sum the entire ledger; if the global sum is ever non-zero, an engineering Sev-1 alert fires immediately.',
      },
      {
        stepTitle: 'CQRS Separates Immutable Writes from Fast Balance Reads',
        detail:
          'Summing 50 million historical rows on every UPI balance check is too slow. Use CQRS: append immutable ledger rows on the write path while atomically updating a materialized `account_balances` snapshot table (or TigerBeetle).',
      },
      {
        stepTitle: '3-Tier VPC Architecture & IAM Roles Over Static Keys',
        detail:
          'Public Subnet = ALB + NAT Gateway only; Private App Subnet = EKS/GKE pods; Isolated Data Subnet = RDS/Cloud SQL/Redis. Pods authenticate to S3/GCS via short-lived OIDC IAM Roles (IRSA / Workload Identity)—never hardcoded keys.',
      },
      {
        stepTitle: '4 DR Tiers: Backup-Restore → Pilot Light → Warm Standby → Active-Active',
        detail:
          'Match DR cost to criticality: internal tools use Backup & Restore (RTO hours); FinTech/UPI runs Warm Standby or Multi-Region Active-Active across Mumbai & Hyderabad with continuous failover drills.',
      },
    ],
    mermaidTitle: 'Zero-Trust VPC + Double-Entry Ledger Replicated Mumbai → Hyderabad',
    mermaidCode: `flowchart LR
  User[Internet HTTPS] --> WAF[CloudFront / WAF Edge]
  subgraph Mumbai[AWS ap-south-1 Mumbai VPC]
    WAF --> Pub[Public Subnet: ALB]
    Pub --> App[Private Subnet: Ledger Service]
    App --> DB[(Isolated Subnet: Double-Entry Ledger DB)]
  end
  DB -->|Cross-Region Async/Sync WAL| Hyd[(ap-south-2 Hyderabad DR Standby)]`,
    codeLanguage: 'sql',
    codeFileName: 'double_entry_ledger.sql',
    codeSnippet: `-- Immutable Bahi-Khata Double-Entry Ledger (Zero Erasures, Zero-Sum Enforced!)
CREATE TABLE journal_entries (
    journal_id UUID PRIMARY KEY,
    idempotency_key TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ledger_postings (
    posting_id BIGSERIAL PRIMARY KEY,
    journal_id UUID NOT NULL REFERENCES journal_entries(journal_id),
    account_id BIGINT NOT NULL,
    -- Negative = Debit, Positive = Credit; SUM(amount_paise) per journal_id MUST equal 0!
    amount_paise BIGINT NOT NULL CHECK (amount_paise <> 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Never issue UPDATE or DELETE on ledger_postings; refund by inserting a reversing journal!`,
    productionReality: {
      tatkalSpikeFailure:
        'A bank stores only a mutable `UPDATE accounts SET balance = balance - 500` column with no immutable double-entry ledger; when a buggy retry script runs twice, nobody can reconstruct which ₹12 lakh disappeared during audit.',
      seniorEngineerFix:
        'Make the double-entry append-only journal the single source of truth, lock DBs inside private VPC subnets with zero public IPs, and run automated quarterly Mumbai→Hyderabad DR failover drills.',
      beginnerJugaadMistake:
        'Putting RDS PostgreSQL in a Public Subnet with `0.0.0.0/0` security group "temporarily for debugging" or storing static `AWS_SECRET_ACCESS_KEY` strings in Docker env vars.',
    },
  },

  // ── AI, LLMs & SPRING AI 2.x (4 TOPICS) ────────────────────────────────────
  {
    id: 'ai-transformers-attention-bpe',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'Transformers, Self-Attention (Q/K/V) & BPE Tokenization',
    shortTitle: 'Transformers, Attention & BPE',
    analogyTagline: 'Connecting Pronouns in a Long Hindi-English Sentence & Breaking Words Into Roots',
    complexityOrSlo: 'O(N²·d) standard attention · FlashAttention O(N) HBM memory',
    desiStory: [
      'Read this sentence: *"The cricket ball broke the glass window because **it** was too heavy."* How did your brain instantly know **"it"** means the **ball** and not the **window**? You didn’t read word-by-word like an old RNN forgetting earlier words—your eyes looked back across the ENTIRE sentence at once and drew a bright highlight line from "it" to "ball" because of "heavy"! That dynamic cross-word highlighting is **Self-Attention**.',
      'And before attention runs, **BPE Tokenization** chops text into common sub-word pieces (like root words + suffixes) so the model handles brand-new Hinglish or code identifiers without an infinite dictionary. Inside Attention, every token asks a **Query (Q)** ("who am I looking for?"), every other token advertises a **Key (K)** ("here is my label"), and matching tokens pour their rich meaning (**Value V**) into the final representation!',
    ],
    mappingTable: [
      {
        indianElement: 'Splitting unfamiliar Hinglish words into reusable syllables',
        technicalComponent: 'BPE / SentencePiece Tokenizer',
        roleInSystem: 'Converts raw UTF-8 text into integer token IDs (~0.75 English words/token)',
      },
      {
        indianElement: '"Who am I looking for?" question from pronoun "it"',
        technicalComponent: 'Query Vector (Q = X · Wq)',
        roleInSystem: 'Probes every preceding token for semantic relevance',
      },
      {
        indianElement: 'Name tag worn by every word ("ball", "window")',
        technicalComponent: 'Key Vector (K = X · Wk)',
        roleInSystem: 'Dot-product Q·Kᵀ / √d_k produces attention weight scores via Softmax',
      },
      {
        indianElement: 'Actual context meaning blended from matching words',
        technicalComponent: 'Value Vector (V = X · Wv)',
        roleInSystem: 'Weighted sum of Values builds context-aware embeddings across Multi-Head Attention',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Scaled Dot-Product Attention Math',
        detail:
          '`Attention(Q,K,V) = softmax((Q · Kᵀ) / √d_k) · V`. Dividing by `√d_k` prevents dot products from growing huge and pushing Softmax into flat zero-gradient saturation zones.',
      },
      {
        stepTitle: 'Causal Masking Stops Cheating During Generation',
        detail:
          'Decoder-only LLMs (GPT, Gemini, Claude, Llama) apply an upper-triangular `−∞` mask before Softmax so Token #5 can ONLY attend to Tokens #1..#5 and never peek at future Token #6.',
      },
      {
        stepTitle: 'RoPE (Rotary Positional Embeddings) Gives Words Order',
        detail:
          'Self-Attention processes all tokens in parallel so by itself it is order-blind ("Dog bit man" === "Man bit dog"). Modern LLMs rotate Q and K vectors by token position angles (RoPE) so relative distances survive even 1M-token contexts.',
      },
      {
        stepTitle: 'FlashAttention Solves the O(N²) HBM Bottleneck',
        detail:
          'Materializing an N×N attention matrix in slow GPU HBM crashes at long contexts. FlashAttention tiles Q/K/V inside ultra-fast on-chip SRAM using online softmax—cutting memory from O(N²) to O(N) with exact identical math.',
      },
    ],
    mermaidTitle: 'Transformer Block: BPE → RoPE → Multi-Head Self-Attention → FFN',
    mermaidCode: `flowchart LR
  Txt[Raw Text] --> BPE[BPE Tokenizer -> Token IDs]
  BPE --> Emb[Embeddings + RoPE Positions]
  Emb --> QKV[Project Q, K, V Matrices]
  QKV --> Att[Scaled Dot-Product + Causal Mask + FlashAttention]
  Att --> Add1[Residual + RMSNorm]
  Add1 --> FFN[SwiGLU Feed-Forward / MoE Experts]
  FFN --> Logits[Next-Token Softmax Probability]`,
    codeLanguage: 'python',
    codeFileName: 'scaled_dot_product_attention.py',
    codeSnippet: `# Pure NumPy Scaled Dot-Product Self-Attention (Causal Decoder Style)
import numpy as np

def causal_self_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:
    seq_len, d_k = Q.shape
    # 1. Compare every token's Query against every token's Key
    scores = (Q @ K.T) / np.sqrt(d_k)

    # 2. Causal mask: prevent token i from peeking at future tokens j > i
    mask = np.triu(np.ones((seq_len, seq_len), dtype=bool), k=1)
    scores = np.where(mask, -1e9, scores)

    # 3. Softmax turns scores into attention spotlight weights summing to 1.0
    exp_scores = np.exp(scores - np.max(scores, axis=-1, keepdims=True))
    weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    return weights @ V  # Weighted blend of Value meanings`,
    productionReality: {
      tatkalSpikeFailure:
        'Indian regional languages (Hindi/Tamil/Telugu) can consume 2–4× more tokens per sentence on English-centric tokenizers, silently blowing 4× your LLM API bill and hitting context-window limits early.',
      seniorEngineerFix:
        'Benchmark exact token counts with the provider’s tokenizer on real Indian/Hinglish payloads before launch, pick multilingual tokenizers (Gemini/modern BPE), and cap `maxOutputTokens`.',
      beginnerJugaadMistake:
        'Estimating prompt costs by `text.length / 4` for Devanagari or JSON payloads—underestimating real token consumption by 300% and triggering unexpected 429/context-length crashes.',
    },
  },
  {
    id: 'ai-kv-cache-quantization-gpu',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'KV Cache, PagedAttention (vLLM), Quantization (FP8/INT4) & GPU HBM',
    shortTitle: 'KV Cache, Quantization & GPU',
    analogyTagline: 'Keeping Exam Rough-Work Formula Sheet on Desk & Packing Heavy Suitcases Efficiently',
    complexityOrSlo: 'Prefill = Compute-bound · Decode = HBM Memory-Bandwidth-bound',
    desiStory: [
      'When an LLM writes a 500-word essay one token at a time, without a **KV Cache** it would have to re-read and recompute Key & Value matrices for all 499 previous words just to generate word #500! A **KV Cache** is your exam rough-work sheet taped to the desk: compute K and V for each past word ONCE, save them in GPU HBM VRAM, and only compute the single newest token at each step!',
      'Why does a 70B model need 140 GB of VRAM at FP16 (2 bytes/weight) when your GPU only has 80 GB? **Quantization (FP8 / INT4)** is like vacuum-packing winter blankets for a train journey: instead of storing 16-bit precision for every weight (`0.1428571`), you round cleanly to 4-bit or 8-bit buckets—shrinking the 70B model from 140 GB down to ~38 GB so it fits on a single GPU and streams 3× faster from HBM memory!',
    ],
    mappingTable: [
      {
        indianElement: 'Reading the entire 10-page question paper once at start',
        technicalComponent: 'Prefill Phase (TTFT — Time to First Token)',
        roleInSystem: 'Processes all prompt tokens in parallel; Compute (FLOPS)-bound',
      },
      {
        indianElement: 'Writing the answer one word at a time',
        technicalComponent: 'Decode Phase (TPOT — Time Per Output Token)',
        roleInSystem: 'Reads all model weights per token; GPU HBM Memory-Bandwidth-bound',
      },
      {
        indianElement: 'Rough-work sheet holding already-solved steps',
        technicalComponent: 'KV Cache + vLLM PagedAttention',
        roleInSystem: 'Eliminates redundant past-token compute; pages VRAM like OS virtual memory',
      },
      {
        indianElement: 'Vacuum-packing blankets to fit inside one suitcase',
        technicalComponent: 'Weight Quantization (FP16 → FP8 / AWQ INT4)',
        roleInSystem: 'Cuts VRAM footprint 2×–4× and speeds up memory-bound token generation',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'PagedAttention Eliminates 60% VRAM Fragmentation',
        detail:
          'Legacy inference pre-allocated contiguous max-length KV Cache blocks per user, wasting 60–80% of expensive H100 VRAM. vLLM’s PagedAttention splits KV Cache into small non-contiguous blocks (just like OS memory paging!), tripling concurrent user throughput.',
      },
      {
        stepTitle: 'Continuous Batching Replaces Static Wait-for-Slowest Batches',
        detail:
          'In static batching, if User A finishes in 20 tokens while User B writes 500 tokens, User A’s GPU slot sits idle for 480 steps. Continuous (iteration-level) batching immediately injects User C into the freed slot on the very next token step.',
      },
      {
        stepTitle: 'Prefix / Context Caching Cuts System-Prompt Cost by 75–90%',
        detail:
          'When 10,000 support chats share the same 8,000-token system prompt + policy handbook, Prefix Caching reuses the precomputed KV Cache blocks across requests—slashing TTFT and API bills dramatically.',
      },
      {
        stepTitle: 'Speculative Decoding Uses a Fast Draft Model',
        detail:
          'A tiny fast draft model guesses 5 upcoming tokens in 2ms, and the giant target model verifies all 5 in ONE parallel forward pass—achieving 2×–3× faster decoding with 100% mathematically identical output quality.',
      },
    ],
    mermaidTitle: 'LLM Serving Engine: Continuous Batching + PagedAttention KV Cache',
    mermaidCode: `flowchart LR
  Reqs[Concurrent User Prompts] --> CB[Continuous Batch Scheduler]
  CB --> Pre[Prefill Phase: Compute-Bound TTFT]
  Pre --> KV[(PagedAttention Non-Contiguous KV Blocks in HBM)]
  KV --> Dec[Decode Phase: Memory-Bandwidth-Bound Stream]
  Dec -->|FP8/INT4 Weights| Out[SSE Streaming Tokens to Users]`,
    codeLanguage: 'bash',
    codeFileName: 'vllm-production-serve.sh',
    codeSnippet: `# Production vLLM Serving: PagedAttention + Prefix Caching + FP8 Quantization
vllm serve Qwen/Qwen2.5-32B-Instruct \\
  --quantization fp8 \\
  --enable-prefix-caching \\           # Reuse KV cache for shared system prompts!
  --gpu-memory-utilization 0.90 \\     # Reserve 90% HBM cleanly for weights + KV pages
  --max-model-len 32768 \\
  --max-num-seqs 128 \\                # Continuous batching concurrency ceiling
  --port 8000`,
    productionReality: {
      tatkalSpikeFailure:
        'A team deploys a 70B FP16 model using naive HuggingFace `.generate()` in FastAPI with no batching; 8 concurrent users trigger `CUDA Out of Memory` and p99 latency climbs to 28 seconds.',
      seniorEngineerFix:
        'Serve open-weights models strictly via vLLM, SGLang, or TensorRT-LLM with PagedAttention, Continuous Batching, Prefix Caching, and FP8/AWQ quantization—and monitor TTFT + KV-cache utilization.',
      beginnerJugaadMistake:
        'Putting a dynamic timestamp (`Current time: 14:22:09`) at the very TOP of a 6,000-token system prompt—invalidating Prefix Caching on every single request and losing 80% cost savings!',
    },
  },
  {
    id: 'ai-lora-rlhf-dpo-alignment',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'Fine-Tuning (LoRA/QLoRA), RLHF & DPO Alignment',
    shortTitle: 'LoRA Fine-Tuning & RLHF/DPO',
    analogyTagline: 'MBBS General Doctor Taking a 6-Month Cardiology Fellowship + Senior Feedback',
    complexityOrSlo: 'LoRA trains <1% weights · Always try Prompt → RAG → Fine-Tune',
    desiStory: [
      'A pre-trained foundation LLM is like a brilliant MBBS graduate who has read every medical textbook in the library—vast general knowledge, but not yet trained in your hospital’s exact discharge-summary format. Retraining all 70 billion weights from scratch (**Full Fine-Tuning**) is like sending the doctor back to Class 1 (costs crores and risks **Catastrophic Forgetting**!). Instead, **LoRA (Low-Rank Adaptation)** freezes the doctor’s existing brain and attaches a tiny 0.5% specialty notebook (low-rank matrices A × B) to learn your cardiology style cheaply on 1 GPU!',
      'Finally, **RLHF / DPO Alignment** is senior-doctor bedside mentoring: when the junior drafts two answers (one polite & accurate, one rude or hallucinated), the senior marks *Chosen vs. Rejected*. DPO directly nudges the model’s probabilities toward Chosen answers without needing a fragile separate Reward Model.',
    ],
    mappingTable: [
      {
        indianElement: '5.5-year MBBS general medical education',
        technicalComponent: 'Pre-Training (Next-Token Prediction on Trillions of Tokens)',
        roleInSystem: 'Builds broad world knowledge, reasoning, and language fluency',
      },
      {
        indianElement: 'Thin pocket specialty handbook clipped to frozen textbook',
        technicalComponent: 'LoRA / QLoRA Adapters (Rank r = 8–64)',
        roleInSystem: 'Fine-tunes <1% parameters for style/format/domain without catastrophic forgetting',
      },
      {
        indianElement: 'Senior doctor circling "Good Answer" vs. "Bad Answer"',
        technicalComponent: 'Preference Tuning (RLHF / DPO / GRPO)',
        roleInSystem: 'Aligns tone, safety, tool-use discipline, and multi-step reasoning',
      },
      {
        indianElement: 'Giving the doctor your latest clinic PDF during consultation',
        technicalComponent: 'RAG (Retrieval-Augmented Generation)',
        roleInSystem: 'Injects fresh, changing facts—never fine-tune just to memorize daily prices!',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'The Golden Ladder: Prompting → RAG → Fine-Tuning',
        detail:
          '90% of teams fine-tune too early! Use **Prompting** for task instructions, **RAG** for fresh/private knowledge that changes daily, and **Fine-Tuning (LoRA)** ONLY when you need strict custom tone, domain jargon, smaller-model distillation (70B → 8B cost savings), or complex JSON schemas.',
      },
      {
        stepTitle: 'How LoRA Math Saves 99% of Trainable Parameters',
        detail:
          'Instead of updating a huge `4096 × 4096` weight matrix `W` (16.7M params), LoRA freezes `W` and learns `ΔW = A × B` where `A` is `4096 × 16` and `B` is `16 × 4096` (only 131K params!). At inference, merge `W + A·B` for ZERO extra latency.',
      },
      {
        stepTitle: 'DPO vs. PPO (RLHF) vs. Verifiable-Reward RL (GRPO)',
        detail:
          'Classic RLHF trained a separate Reward Model + unstable PPO loop. DPO simplifies alignment into a single supervised-style loss over `(prompt, chosen, rejected)` pairs. For math & coding reasoning models, GRPO uses automated unit-test/math verifiers as exact rewards!',
      },
      {
        stepTitle: 'Data Quality Beats Data Volume Every Single Time',
        detail:
          '1,000 clean, diverse, human-verified examples consistently outperform 100,000 noisy scraped examples. Deduplicate, balance edge cases, and keep a held-out golden eval set untouched.',
      },
    ],
    mermaidTitle: 'LLM Post-Training Pipeline: Base Model → SFT (LoRA) → DPO/GRPO → Eval',
    mermaidCode: `flowchart LR
  Base[Pre-Trained Base Model] --> SFT[Supervised Fine-Tuning: Frozen W + LoRA A*B]
  SFT --> Align[Preference / Verifier Alignment: DPO / GRPO]
  Align --> Eval{Golden Eval Suite Pass?}
  Eval -->|Pass| Merge[Merge W + AB -> Zero-Overhead Weights]
  Eval -->|Regression| Data[Curate Better Training & Negative Examples]`,
    codeLanguage: 'python',
    codeFileName: 'qlora_peft_config.py',
    codeSnippet: `# Production QLoRA Fine-Tuning Setup (HuggingFace PEFT + 4-bit NF4 Base)
from peft import LoraConfig, get_peft_model

lora_config = LoraConfig(
    r=16,                       # Low-rank bottleneck (pocket specialty notebook size)
    lora_alpha=32,              # Scaling factor (typically 2 * r)
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
    # Target both attention AND MLP projections for strongest domain adaptation
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
)

# Freezes 99.2% of base weights -> trains only ~0.8% adapter params safely!
model = get_peft_model(quantized_base_model, lora_config)
model.print_trainable_parameters()`,
    productionReality: {
      tatkalSpikeFailure:
        'A fintech team fine-tunes a model on 2025 RBI interest rates hoping it will "know" policies—two months later RBI changes repo rates, and the fine-tuned model confidently hallucinates outdated numbers.',
      seniorEngineerFix:
        'Keep dynamic facts in RAG with metadata timestamps; reserve LoRA fine-tuning for distilling expensive frontier prompts onto fast 8B models or enforcing domain tone/formats, gated by automated eval regressions.',
      beginnerJugaadMistake:
        'Evaluating a fine-tuned model on the exact same prompts it was trained on (data leakage), celebrating 99% accuracy while it fails catastrophically on real unseen user queries.',
    },
  },
  {
    id: 'ai-multi-agent-spring-ai-evals',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'Multi-Agent Orchestration, Spring AI 2.x Portability, Structured Output & Evals',
    shortTitle: 'Multi-Agent, Spring AI & Evals',
    analogyTagline: 'Indian Wedding Committee With Father’s Sign-Off & Universal Power Adapter',
    complexityOrSlo: 'Bounded agent loops · Typed Java Records · CI-gated LLM Evals',
    desiStory: [
      'Planning a 600-guest Indian wedding is impossible for one stressed cousin—so you split roles (**Multi-Agent Orchestration**): Catering Chacha handles menus, Decor Mausi handles flowers, and Travel Bhaiya books cabs. Crucially, they can finalize flowers freely, but before signing a ₹5 Lakh caterer cheque, **Father must approve** (**Human-in-the-Loop / HITL interrupt**)!',
      'In Java/Spring Boot 4, **Spring AI 2.x** gives your app a **Universal Travel Adapter** (`ChatClient` over `ChatModel`): swap OpenAI, Gemini, Anthropic, or local Ollama in `application.yml` without rewriting a single Java service. Add `.entity(OrderDecision.class)` (`BeanOutputConverter`) to turn messy LLM prose into strict type-safe Java Records, and run automated **LLM-as-a-Judge Evals** in CI just like JUnit tests before every deploy!',
    ],
    mappingTable: [
      {
        indianElement: 'Catering Chacha + Decor Mausi + Travel Bhaiya',
        technicalComponent: 'Specialized Sub-Agents + Supervisor Graph (LangGraph)',
        roleInSystem: 'Each agent gets a narrow prompt & small toolset (3–5 tools) for high accuracy',
      },
      {
        indianElement: 'Father’s mandatory signature on ₹5 Lakh cheque',
        technicalComponent: 'Human-in-the-Loop (HITL) Approval Gate',
        roleInSystem: 'Pauses autonomous agents before irreversible writes (refunds, deletes, prod deploys)',
      },
      {
        indianElement: 'Universal plug switching OpenAI / Gemini / Ollama via YAML',
        technicalComponent: 'Spring AI 2.x ChatClient + BeanOutputConverter',
        roleInSystem: 'Vendor portability + guaranteed strongly-typed Java Record outputs',
      },
      {
        indianElement: 'Tasting every dish before guests arrive',
        technicalComponent: 'Automated LLM Evals (Faithfulness, Tool Accuracy, Latency)',
        roleInSystem: 'Catches silent prompt regressions in CI before shipping to production',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Workflow Graphs Beat Unconstrained Autonomous Loops',
        detail:
          'Never give one agent 40 tools and an infinite while-loop—it burns ₹500 in tokens getting confused. Prefer deterministic DAG workflows (Routing, Prompt Chaining, Evaluator-Optimizer) with hard `maxSteps=6` and token-budget ceilings.',
      },
      {
        stepTitle: 'Structured Output Schema Enforcement Eliminates JSON Parse Crashes',
        detail:
          'Prompting "please return JSON only" still occasionally outputs markdown fences (` ```json `) that crash parsers. Use Native Structured Outputs (JSON Schema constrained decoding) via Spring AI’s `.entity(MyRecord.class)`.',
      },
      {
        stepTitle: 'OpenTelemetry GenAI Observability Traces Every Agent Hop',
        detail:
          'Spring AI 2.x + Micrometer emits standard GenAI spans (`gen_ai.usage.input_tokens`, latency per tool call, model ID), letting you pinpoint immediately whether slowness came from Vector DB, LLM TTFT, or a flaky `@Tool`.',
      },
      {
        stepTitle: 'Eval-Driven Development (EDD) for AI Features',
        detail:
          'Maintain a golden dataset of 100+ real user queries (including adversarial prompt-injection attempts) and score Faithfulness (grounded in retrieved docs?), Relevance, and Schema Validity on every prompt PR.',
      },
    ],
    mermaidTitle: 'Spring AI 2.x Typed Agent Workflow with HITL Approval & Eval Gate',
    mermaidCode: `flowchart LR
  Req[User Request] --> CC[Spring AI 2.x ChatClient]
  CC --> Router{Supervisor Router}
  Router -->|Read-Only| T1[Search / Order Lookup Tool]
  Router -->|High-Risk Write > Rs 10k| HITL[Pause: Human Approval Queue]
  HITL -->|Approved| T2[Execute Refund Tool]
  T1 --> Out[BeanOutputConverter -> Java Record]
  T2 --> Out
  Out --> OTel[OTel Trace + Faithfulness Eval]`,
    codeLanguage: 'java',
    codeFileName: 'SpringAi2TypedRoutingService.java',
    codeSnippet: `// Spring AI 2.x: Vendor-Portable ChatClient + Type-Safe Java Record Structured Output
public record SupportDecision(String category, boolean requiresHumanApproval, String draftReply) {}

@Service
public class SupportTriageService {
    private final ChatClient chatClient; // Swap Gemini/OpenAI/Ollama purely via application.yml!

    public SupportTriageService(ChatClient.Builder builder, OrderLookupTools tools) {
        this.chatClient = builder
                .defaultSystem("Triage customer tickets. Set requiresHumanApproval=true for refunds > ₹5000.")
                .defaultTools(tools)
                .build();
    }

    public SupportDecision triage(String userMessage) {
        return chatClient.prompt()
                .user(userMessage)
                .call()
                .entity(SupportDecision.class); // Guaranteed typed Record via BeanOutputConverter!
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'An autonomous customer-support agent with no `maxSteps` limit or HITL gate gets tricked by a prompt-injection message into issuing 40 unauthorized ₹10,000 refunds in 2 minutes.',
      seniorEngineerFix:
        'Enforce server-side authorization inside every `@Tool` (never trust LLM arguments blindly), require HITL approval for high-value writes, cap loop iterations, and gate prompt edits with CI evals.',
      beginnerJugaadMistake:
        'Testing a new system prompt on 3 happy-path examples in a chat box and pushing straight to production—breaking 20% of edge cases unnoticed until users complain.',
    },
  },

  // ── FULL-STACK WEB, NETWORKING & SECURITY (4 TOPICS) ───────────────────────
  {
    id: 'net-tcp-tls13-bgp-routing',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'TCP 3-Way Handshake, TLS 1.3 Encryption & BGP Internet Routing',
    shortTitle: 'TCP, TLS 1.3 & BGP Routing',
    analogyTagline: '"Hello–Sunai De Raha Hai–Haan", Sealed Wax Envelope & National Highway Signboards',
    complexityOrSlo: 'TCP = 1 RTT · TLS 1.3 = 1 RTT (0-RTT resume) · BGP = Global AS GPS',
    desiStory: [
      'Before two computers swap data reliably over **TCP**, they run the exact Indian phone-call ritual (**3-Way Handshake**): You say *"Hello?"* (**SYN**), your friend replies *"Haan, sunai de raha hai, meri aawaz aa rahi hai?"* (**SYN-ACK**), and you confirm *"Haan, bolo!"* (**ACK**). Now both know the line works both ways!',
      'Next, **TLS 1.3** stops anyone on café Wi-Fi from eavesdropping: the server shows its government-stamped ID card (**X.509 Certificate** signed by a trusted CA), and both sides mix secret colors via Diffie-Hellman (**ECDHE**) to create a shared AES-256 symmetric session key in just ONE round trip! Meanwhile across the planet, **BGP (Border Gateway Protocol)** is the National Highway Authority board between ISPs (Jio, Airtel, AWS, Cloudflare) advertising *"To reach 142.250.0.0/15, take the Mumbai subsea cable!"*',
    ],
    mappingTable: [
      {
        indianElement: '"Hello?" → "Haan, sunai de raha hai?" → "Haan bolo!"',
        technicalComponent: 'TCP 3-Way Handshake (SYN → SYN-ACK → ACK)',
        roleInSystem: 'Synchronizes sequence numbers and confirms full-duplex reachability',
      },
      {
        indianElement: 'Passport verified by Embassy + shared secret locker key',
        technicalComponent: 'TLS 1.3 (CA Cert + ECDHE Key Exchange + AES-GCM)',
        roleInSystem: 'Guarantees Identity (Auth), Confidentiality (Encryption) & Integrity',
      },
      {
        indianElement: 'Slowly speeding up car on a new road until you spot traffic',
        technicalComponent: 'TCP Congestion Control (CUBIC / Google BBR)',
        roleInSystem: 'Prevents network collapse by adapting send window to real link bandwidth',
      },
      {
        indianElement: 'Highway signboards shared between Jio, Airtel & Cloudflare',
        technicalComponent: 'BGP (Border Gateway Protocol) + Anycast',
        roleInSystem: 'Exchanges IP prefix routes between Autonomous Systems (AS) worldwide',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Why TLS Uses Asymmetric Crypto First, Then Symmetric Crypto',
        detail:
          'Asymmetric crypto (RSA/ECDSA/ECDHE) solves key sharing over an untrusted wire, but is 100× slower than symmetric AES-256-GCM. So TLS uses asymmetric handshake ONCE at connection start, then encrypts all megabytes of HTTP payload with blazing-fast symmetric AES-GCM.',
      },
      {
        stepTitle: 'Perfect Forward Secrecy (PFS) Protects Past Traffic',
        detail:
          'TLS 1.3 mandates ephemeral Diffie-Hellman (ECDHE) keys discarded after every session. Even if an attacker steals your server’s private SSL key next year, they STILL cannot decrypt traffic they recorded today!',
      },
      {
        stepTitle: 'BGP Anycast Powers Sub-20ms Global CDNs',
        detail:
          'Cloudflare and Google DNS (`8.8.8.8`) announce the exact same IP prefix via BGP from 300+ cities worldwide. Routers automatically steer a Pune user to Mumbai PoP and a Chennai user to Chennai PoP—and auto-reroute in seconds if one PoP dies.',
      },
      {
        stepTitle: 'TLS 1.3 + HTTP/3 (QUIC) Cuts Handshake Latency in Half',
        detail:
          'Classic TCP + TLS 1.2 needed 3 full RTTs (~240ms on mobile!) before sending the first byte of HTML. QUIC combines transport + TLS 1.3 into 1 RTT (0 RTT on repeat visits) and eliminates TCP Head-of-Line blocking.',
      },
    ],
    mermaidTitle: 'TCP + TLS 1.3 Connection Setup Over BGP-Routed Internet',
    mermaidCode: `sequenceDiagram
  participant C as Client (Jio 5G)
  participant S as Edge Server (Cloudflare / AWS)
  C->>S: 1. TCP SYN
  S-->>C: 2. TCP SYN-ACK
  C->>S: 3. TCP ACK + TLS 1.3 ClientHello (Key Share)
  S-->>C: 4. ServerHello + X.509 Cert + Key Share (1 RTT!)
  Note over C,S: Both derive identical AES-256-GCM session key (PFS)
  C->>S: Encrypted HTTP Request`,
    codeLanguage: 'bash',
    codeFileName: 'inspect_tls_and_bgp.sh',
    codeSnippet: `# Inspect exact TCP + TLS 1.3 timings & certificate chain from terminal
curl -sS -o /dev/null -w \\
  "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s\\n" \\
  https://api.example.in/health

# Verify TLS 1.3 + Forward Secrecy cipher & cert expiry
openssl s_client -connect api.example.in:443 -tls1_3 -servername api.example.in </dev/null 2>/dev/null \\
  | openssl x509 -noout -dates -subject -issuer`,
    productionReality: {
      tatkalSpikeFailure:
        'An expired TLS certificate on `api.bank.in` at 2:00 AM instantly breaks every mobile app and webhook worldwide—and a misconfigured BGP route leak (like historic global outages) can vanish an entire company from the internet.',
      seniorEngineerFix:
        'Automate TLS cert rotation via ACME / cert-manager / AWS ACM with 30-day expiry alerts, enable TLS 1.3 + HTTP/3 + BBR congestion control, and sign BGP routes with RPKI (ROA).',
      beginnerJugaadMistake:
        'Disabling certificate verification (`NODE_TLS_REJECT_UNAUTHORIZED=0` or trusting all certs in Java) to "fix" a dev SSL error and accidentally shipping it to production—opening wide Man-in-the-Middle attacks.',
    },
  },
  {
    id: 'web-websockets-sse-webhooks',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'Real-Time Push: WebSockets vs. SSE vs. Webhooks vs. Long Polling',
    shortTitle: 'WebSockets, SSE & Webhooks',
    analogyTagline: 'Two-Way Walkie-Talkie vs. Radio Cricket Commentary vs. Doorbell Courier',
    complexityOrSlo: 'Choose simplest push protocol · SSE for LLM streaming · WS for chat',
    desiStory: [
      'Imagine waiting for your Swiggy order! Calling the delivery guy every 5 seconds asking *"Aaya kya? Aaya kya?"* is **Short Polling**—huge wasted network load. Keeping him on hold until he rings your gate is **Long Polling**.',
      'Now meet the 3 real-time champions: **SSE (Server-Sent Events)** is All India Radio cricket commentary—one-way live stream over standard HTTP, auto-reconnecting cleanly (perfect for ChatGPT/Gemini token streaming & live IPL scorecards!). **WebSockets** is a two-way police walkie-talkie staying permanently open so both sides talk simultaneously (WhatsApp chat, multiplayer games, stock trading). **Webhooks** is server-to-server courier delivery: instead of polling Razorpay every second, give Razorpay your home address (`POST /webhooks/razorpay`) and they ring your doorbell the moment payment succeeds!',
    ],
    mappingTable: [
      {
        indianElement: 'All India Radio live commentary (one-way stream)',
        technicalComponent: 'SSE (text/event-stream over HTTP/2)',
        roleInSystem: 'Server → Client real-time push; auto-reconnects with `Last-Event-ID`; ideal for LLM streaming',
      },
      {
        indianElement: 'Two-way police walkie-talkie (full duplex)',
        technicalComponent: 'WebSockets (ws:// / wss:// Upgrade)',
        roleInSystem: 'Low-overhead bidirectional binary/text frames for chat, gaming & live collab',
      },
      {
        indianElement: 'Courier ringing your server doorbell on delivery',
        technicalComponent: 'Webhooks (Signed Async HTTP POST)',
        roleInSystem: 'Server-to-server event notifications (Razorpay, Stripe, GitHub, Twilio)',
      },
      {
        indianElement: 'Central radio relay tower connecting 50 walkie-talkie pods',
        technicalComponent: 'Redis Pub/Sub / NATS / Kafka Backplane',
        roleInSystem: 'Routes WebSocket messages when User A is on Pod 1 and User B is on Pod 14',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Why SSE Beats WebSockets for AI Streaming & Notifications',
        detail:
          'SSE runs over plain HTTP/2 (multiplexed, firewall-friendly, built-in `EventSource` auto-reconnect + resume ID) without custom heartbeat ping/pong code or sticky-session headaches.',
      },
      {
        stepTitle: 'Scaling Stateful WebSockets Horizontally Requires a Pub/Sub Backplane',
        detail:
          'If Ramesh’s WebSocket is connected to Pod #1 and Priya’s is on Pod #2, Pod #1 cannot send directly to Priya’s socket! Pod #1 publishes to Redis Pub/Sub channel `room:42`, and Pod #2 forwards it down Priya’s socket.',
      },
      {
        stepTitle: 'Heartbeat Ping/Pong Detects Silent Half-Open Mobile Sockets',
        detail:
          'When a user enters a basement elevator on 4G, their phone never sends a TCP FIN packet—leaving ghost sockets leaking RAM on your server. Send 25-second ping/pong heartbeats and evict silent connections.',
      },
      {
        stepTitle: 'Webhook Receiver Golden Rules: Verify → Ack 200 Fast → Process Async',
        detail:
          'Always verify the HMAC signature using constant-time comparison, push the raw payload into a queue/DB immediately, and return `HTTP 200` within <2 seconds—slow handlers trigger vendor retries and duplicate processing.',
      },
    ],
    mermaidTitle: 'Horizontal WebSocket Fan-Out Across Pods + SSE LLM Stream',
    mermaidCode: `flowchart LR
  U1[User A] <-->|WSS| P1[WS Gateway Pod 1]
  U2[User B] <-->|WSS| P2[WS Gateway Pod 2]
  P1 <-->|Publish/Subscribe room:42| Red[(Redis Pub/Sub Backplane)]
  P2 <-->|Publish/Subscribe room:42| Red
  LLM[Spring AI / LLM API] -->|HTTP/2 SSE text/event-stream| Browser[Browser EventSource]`,
    codeLanguage: 'typescript',
    codeFileName: 'sseAndWebhookHandler.ts',
    codeSnippet: `// 1. Express Server-Sent Events (SSE) endpoint for live LLM / Score streaming
import crypto from 'node:crypto';
import type { Request, Response } from 'express';

export function streamLiveTokens(req: Request, res: Response) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const timer = setInterval(() => {
    res.write(\`id: \${Date.now()}\\ndata: \${JSON.stringify({ runs: 184, overs: '18.2' })}\\n\\n\`);
  }, 1000);

  req.on('close', () => clearInterval(timer)); // Crucial: clean up when user closes tab!
}

// 2. Constant-time HMAC Webhook Signature Verification (Razorpay / Stripe pattern)
export function verifyWebhookSignature(rawBody: Buffer, headerSig: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(headerSig || '', 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`,
    productionReality: {
      tatkalSpikeFailure:
        'During an IPL super-over, a reconnect storm hits after a 3-second proxy blip: 2 million clients reconnect at the exact same millisecond (Thundering Herd), crashing all WebSocket servers.',
      seniorEngineerFix:
        'Add randomized exponential backoff + jitter on client reconnects, offload WebSockets to a dedicated stateless-backplane gateway (Go/Node + Redis/NATS), and default to SSE when push is strictly server-to-client.',
      beginnerJugaadMistake:
        'Using `setInterval(fetch, 1000)` short polling on 100,000 open browser tabs—generating 100,000 wasted HTTP requests/second even when nothing changed.',
    },
  },
  {
    id: 'web-react-fiber-hydration-state',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'React Virtual DOM, Fiber Reconciliation, SSR Hydration & State Architecture',
    shortTitle: 'React Fiber, Hydration & State',
    analogyTagline: 'Interior Designer Comparing Tracing-Paper Blueprints Before Touching Real Bricks',
    complexityOrSlo: '60fps = 16.6ms frame budget · Zero unnecessary DOM reflows',
    desiStory: [
      'Touching the real browser DOM is like breaking and rebuilding actual brick walls in your house—slow and expensive (triggers Layout Reflow & Repaint)! **React’s Virtual DOM** is an interior designer sketching changes on lightweight tracing paper first, diffing old vs. new blueprint (**Reconciliation**), and sending masons to update ONLY the 1 brick that actually changed.',
      '**React Fiber** breaks big blueprint work into interruptible 5ms chunks—so if you type in a search box while a 2,000-row table is rendering, React pauses the heavy table (`startTransition`), handles your keystroke instantly at 60fps, and resumes the table afterward! And **SSR + Hydration** hands the user a fully-printed newspaper immediately on arrival (fast FCP/SEO), then quietly wires up interactive event listeners behind the scenes.',
    ],
    mappingTable: [
      {
        indianElement: 'Lightweight tracing-paper sketch vs. real brick house',
        technicalComponent: 'Virtual DOM (React Elements) vs. Real Browser DOM',
        roleInSystem: 'Batches updates and computes minimal real DOM mutations',
      },
      {
        indianElement: 'Pausing heavy furniture move to answer the doorbell immediately',
        technicalComponent: 'React Fiber + Concurrent Transitions (`useTransition`)',
        roleInSystem: 'Keeps typing & clicks silky-smooth (INP < 100ms) during heavy renders',
      },
      {
        indianElement: 'Handing printed newspaper immediately, then attaching buttons',
        technicalComponent: 'SSR (Server-Side Rendering) + Hydration',
        roleInSystem: 'Fast First Contentful Paint + SEO + full client interactivity',
      },
      {
        indianElement: 'Unique roll number on every student so chairs don’t get mixed up',
        technicalComponent: 'Stable React `key={item.id}` (Never Array Index!)',
        roleInSystem: 'Lets Reconciliation match moved/deleted items accurately in O(n)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Why `key={index}` Silently Corrupts Form Inputs on Reorder',
        detail:
          'When you delete row 0 from a list keyed by array index, React thinks row 0 stayed put and just changed text—preserving row 0’s old unchecked checkbox or typed input state on the wrong row! Always use stable unique IDs.',
      },
      {
        stepTitle: 'Separate Server Cache State from Local UI State',
        detail:
          'Don’t shove fetched API tables into Redux/Zustand manually with `isLoading`/`error` booleans everywhere. Use TanStack Query / SWR for server cache (deduping, stale-while-revalidate, background refetch) and lightweight Zustand/Context for pure UI state.',
      },
      {
        stepTitle: 'Avoid Hydration Mismatches in SSR Apps',
        detail:
          'Rendering `new Date().toLocaleTimeString()` or `window.innerWidth` directly during initial render produces different HTML on the server vs. client—causing React to discard the SSR tree and repaint from scratch.',
      },
      {
        stepTitle: 'Code-Splitting + Virtualization Protect Bundle & INP Budgets',
        detail:
          'Lazy-load heavy charts/editors via `React.lazy()`, and virtualize lists >500 items (TanStack Virtual) so the browser only mounts the ~20 visible rows instead of 10,000 DOM nodes.',
      },
    ],
    mermaidTitle: 'React Fiber Render Phase (Interruptible) → Commit Phase (DOM Patch)',
    mermaidCode: `flowchart LR
  Evt[User Types / State Update] --> Pri{Priority Lane}
  Pri -->|Urgent: Input/Click| Sync[Immediate Fiber Render]
  Pri -->|Transition: Filter 5k Rows| Conc[Interruptible Time-Sliced Render]
  Sync --> Diff[Reconcile Old vs New Fiber Tree]
  Conc --> Diff
  Diff --> Commit[Single Atomic DOM Commit + Paint < 16ms]`,
    codeLanguage: 'tsx',
    codeFileName: 'concurrentSearchList.tsx',
    codeSnippet: `// React 19 Concurrent useTransition: Keeps typing instant while filtering 10,000 SKUs!
import { useMemo, useState, useTransition } from 'react';

export function FastCatalogFilter({ products }: { products: { id: string; name: string }[] }) {
  const [inputValue, setInputValue] = useState('');
  const [deferredQuery, setDeferredQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;
  }, [products, deferredQuery]);

  return (
    <div>
      <input
        value={inputValue}
        onChange={(e) => {
          const next = e.target.value;
          setInputValue(next); // Urgent lane: updates keystroke in <4ms!
          startTransition(() => setDeferredQuery(next)); // Interruptible background render
        }}
        placeholder="Search catalog..."
      />
      {isPending && <span>Updating results...</span>}
      <ul>
        {filtered.slice(0, 50).map((p) => (
          <li key={p.id}>{p.name}</li> // Stable ID key, never array index!
        ))}
      </ul>
    </div>
  );
}`,
    productionReality: {
      tatkalSpikeFailure:
        'A dashboard mounts 12,000 real-time order rows into the DOM and puts a rapidly ticking clock in top-level React Context—re-rendering all 12,000 rows every second and freezing low-end Android phones completely.',
      seniorEngineerFix:
        'Colocate fast-changing state close to leaves, use Zustand atomic selectors (`useStore(s => s.count)`), virtualize long lists, and use `startTransition` for expensive UI filters.',
      beginnerJugaadMistake:
        'Using `useEffect` to sync derived state (`useEffect(() => setFullName(first + last), [first, last])`)—causing double renders and stale UI flickers instead of simply computing `const fullName = first + last;` inline.',
    },
  },
  {
    id: 'web-security-graphql-grpc-rest',
    domain: 'fullstack-network',
    domainLabel: 'Full-Stack & Networking',
    title: 'Web Security (CORS, CSRF, XSS, SQLi) & API Protocols (REST vs. GraphQL vs. gRPC)',
    shortTitle: 'Web Security & REST/GraphQL/gRPC',
    analogyTagline: 'Society Gate Pass Against Forged Cheques & Fixed Thali vs. Buffet vs. Coded Tiffin',
    complexityOrSlo: 'Defense-in-depth headers · Binary gRPC 5–10× smaller than JSON',
    desiStory: [
      'Security attacks map cleanly to real-world scams: **XSS** is a trickster sneaking a fake instruction sticker onto your bank’s noticeboard so every visitor’s browser executes his JS; **CSRF** is a scammer handing you a hidden form that silently uses your already-logged-in bank cookie to transfer money (**SameSite=Lax/Strict** + CSRF tokens block it!); **CORS** is your apartment security checking the Approved Visitor Register (`Access-Control-Allow-Origin`) before letting an outside website read your private API; and **SQL Injection** is writing `"1 OR 1=1"` into a form so the clerk mistakes your name for a command!',
      'Meanwhile, choosing an API protocol is like ordering food: **REST** is a fixed North Indian Thali (simple, cacheable HTTP verbs, great for public APIs); **GraphQL** is an open buffet where your mobile app picks *exact* fields with zero over-fetching; and **gRPC (Protobuf over HTTP/2)** is the Mumbai Dabbawala’s compact binary code—5–10× faster and smaller for internal microservice-to-microservice calls!',
    ],
    mappingTable: [
      {
        indianElement: 'Scammer injecting fake JS onto your trusted noticeboard',
        technicalComponent: 'XSS (Cross-Site Scripting)',
        roleInSystem: 'Prevented by framework auto-escaping, HttpOnly cookies & strict CSP headers',
      },
      {
        indianElement: 'Evil site tricking your browser into mailing your bank cookie',
        technicalComponent: 'CSRF (Cross-Site Request Forgery)',
        roleInSystem: 'Prevented by `SameSite=Lax/Strict` cookies + anti-CSRF token validation',
      },
      {
        indianElement: 'Writing a command inside the "Name" blank on a bank form',
        technicalComponent: 'SQL Injection (SQLi)',
        roleInSystem: '100% eliminated by Parameterized Queries / Prepared Statements (`$1, $2`)',
      },
      {
        indianElement: 'Fixed Thali vs. Custom Buffet vs. Coded Dabbawala Tiffin',
        technicalComponent: 'REST (HTTP) vs. GraphQL (Schema) vs. gRPC (Protobuf/HTTP2)',
        roleInSystem: 'Match protocol: Public/CDN → REST; Mobile aggregation → GraphQL; Internal RPC → gRPC',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Parameterized Queries Separate Code from Untrusted Data',
        detail:
          'Never concatenate strings into SQL (`"SELECT * FROM users WHERE email = \'" + input + "\'"`). Parameterized queries send the SQL AST and the raw parameter values separately to PostgreSQL so user text can NEVER become executable SQL.',
      },
      {
        stepTitle: 'HttpOnly + Secure + SameSite Cookies Beat `localStorage` for Auth',
        detail:
          'Any third-party npm analytics script or XSS bug can read `localStorage.getItem("jwt")` and steal user sessions. Storing session/refresh tokens in `HttpOnly; Secure; SameSite=Lax` cookies makes them unreadable from JavaScript.',
      },
      {
        stepTitle: 'GraphQL N+1 Query Trap Solved by DataLoader',
        detail:
          'Fetching 50 Orders with nested `customer { name }` in naive GraphQL triggers 1 + 50 SQL queries! Batch per-request lookups with DataLoader (`WHERE id IN (...)`) and enforce query-depth/cost limits to prevent DoS.',
      },
      {
        stepTitle: 'Why gRPC + Protobuf Dominates Internal Microservices',
        detail:
          'Protobuf encodes fields as compact binary tag-value pairs (no repeated JSON field-name strings!), multiplexes streams over HTTP/2, and auto-generates strongly typed Java/Go/Python/TS clients from one `.proto` contract.',
      },
    ],
    mermaidTitle: 'Defense-in-Depth Security Perimeter & Protocol Selection Architecture',
    mermaidCode: `flowchart LR
  Web[Browser: CSP + HttpOnly Cookie] -->|REST / GraphQL over HTTPS| Edge[API Gateway: CORS + WAF + Auth]
  Edge -->|gRPC Binary Protobuf / HTTP2| SvcA[Order Microservice]
  SvcA -->|gRPC| SvcB[Inventory Microservice]
  SvcA -->|Parameterized SQL $1,$2| DB[(PostgreSQL)]`,
    codeLanguage: 'protobuf',
    codeFileName: 'inventory_service.proto',
    codeSnippet: `// gRPC + Protobuf Contract: Strongly Typed, 5-10x Smaller Binary Microservice RPC
syntax = "proto3";
package acme.inventory.v1;

service InventoryService {
  rpc ReserveStock (ReserveStockRequest) returns (ReserveStockResponse);
}

message ReserveStockRequest {
  string idempotency_key = 1; // Field tags replace verbose JSON keys on the wire!
  string sku_id = 2;
  int32 quantity = 3;
}

message ReserveStockResponse {
  bool reserved = 1;
  string reservation_id = 2;
  int32 remaining_stock = 3;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Setting `Access-Control-Allow-Origin: *` together with `credentials: true` (or reflecting arbitrary `Origin` headers dynamically) lets any malicious website read authenticated users’ private account JSON directly.',
      seniorEngineerFix:
        'Allowlist exact trusted origins in CORS, use parameterized SQL exclusively, store auth tokens in `HttpOnly; Secure; SameSite` cookies, enforce GraphQL query-depth limits, and use gRPC for chatty internal service calls.',
      beginnerJugaadMistake:
        'Using `dangerouslySetInnerHTML` on un-sanitized user markdown/HTML or building dynamic `ORDER BY ${req.query.sort}` strings without a strict allowlist.',
    },
  },
];
