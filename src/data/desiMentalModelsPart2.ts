import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_2: DesiMentalModelTopic[] = [
  /* =========================================================================
   * DOMAIN 3: CLOUD COMPUTING & SYSTEM DESIGN
   * ========================================================================= */
  {
    id: 'cloud-load-balancer',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'Load Balancing (L4 vs. L7, Health Checks & Consistent Hashing)',
    shortTitle: 'Load Balancer (L4/L7)',
    analogyTagline: 'Temple Security Guard / Bank Manager Balancing 5 Open Counters',
    complexityOrSlo: 'p99 Overhead <2ms · Automatic Unhealthy Node Eviction <10s',
    desiStory: [
      'Walk into a busy SBI branch on salary day with 150 customers waiting. Without a floor manager, everyone piles into Counter #1 while Counters #3, #4, and #5 sit empty. Soon Counter #1 crashes under the rush.',
      'A sharp floor manager stands at the entrance and fixes this instantly. He sends each visitor to the counter with the shortest line (Least Connections). He guides cash slips to the cash desk and loan forms to the loan desk (Layer-7 Path Routing). The second Counter #2’s cashier leaves for tea, he stops sending anyone there (Health Check).',
      'That floor manager is your Load Balancer (AWS ALB, Envoy, or Nginx). Users see one clean domain name while it quietly spreads millions of requests across healthy backend servers.',
    ],
    mappingTable: [
      {
        indianElement: 'Bank Manager directing crowd to least-busy counter',
        technicalComponent: 'Least-Connections / P2C Load Balancing Algorithm',
        roleInSystem: 'Prevents slow requests from piling onto one overloaded server',
      },
      {
        indianElement: 'Sending Loans to Desk A & Cash to Desk B',
        technicalComponent: 'Layer-7 HTTP Path / Host Routing (/api/pay vs /api/search)',
        roleInSystem: 'Routes microservices cleanly behind a single HTTPS entry point',
      },
      {
        indianElement: 'Spotting Counter #2 cashier went for tea',
        technicalComponent: 'Active /healthz Probes & Passive Outlier Detection',
        roleInSystem: 'Removes dead or 5xx-throwing pods from rotation automatically',
      },
      {
        indianElement: 'Two managers at the entrance so one sick manager doesn’t block doors',
        technicalComponent: 'Multi-AZ Redundant Load Balancers + Anycast',
        roleInSystem: 'Eliminates the Load Balancer itself as a Single Point of Failure',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'L4 (TCP/UDP NLB) vs. L7 (HTTP/HTTPS ALB)',
        detail:
          'L4 NLB routes raw TCP/UDP packets in microseconds without decrypting TLS—ideal for Kafka, gRPC passthrough, or 10M+ RPS gaming/trading. L7 ALB terminates TLS, reads URLs/JWT headers, and applies WAF rate limits.',
      },
      {
        stepTitle: 'Power of Two Random Choices (P2C)',
        detail:
          'Instead of pure Round-Robin (which blindly sends heavy queries to already-struggling pods), Envoy picks 2 random healthy pods and routes to whichever has fewer active requests—dramatically cutting p99 tail latency.',
      },
      {
        stepTitle: 'Active Health Checks vs. Passive Outlier Ejection',
        detail:
          'Active `/healthz` polls every 5s catch dead processes, while passive outlier detection ejects a pod immediately after 5 consecutive HTTP `5xx` replies or latency spikes—even before the next health poll runs.',
      },
      {
        stepTitle: 'Consistent Hashing & Connection Draining',
        detail:
          'Stateful cache proxies use Consistent Hashing with virtual nodes so adding a server only moves `1/N` keys. During deploys, graceful draining lets active requests finish before closing sockets.',
      },
    ],
    mermaidTitle: 'Bank Floor Manager L7 Load Balancing & Health-Check Routing',
    mermaidCode: `flowchart LR
  Users["100k Users (HTTPS)"] --> LB["L7 Load Balancer (Bank Manager)"]
  LB -->|"/api/orders (Healthy)"| P1["Order Pod #1 (2 active)"]
  LB -->|"/api/orders (Healthy)"| P2["Order Pod #2 (3 active)"]
  LB -. "Health Fail (Tea Break)" .-> P3["Order Pod #3 (Drained)"]`,
    codeLanguage: 'nginx',
    codeFileName: 'nginx-lb.conf',
    codeSnippet: `upstream order_counters {
    least_conn; # Floor Manager picks counter with shortest active queue
    server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;
    server 10.0.1.12:8080 max_fails=3 fail_timeout=15s;
    keepalive 64; # Reuse warm TCP connections to backend counters
}

server {
    listen 443 ssl http2;
    location /api/orders {
        proxy_pass http://order_counters;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Enabling sticky sessions (JSESSIONID cookie affinity) pins 40% of corporate NAT users behind one office IP to a single pod, melting it while other pods sit at 10% CPU.',
      seniorEngineerFix:
        'Keep backend compute 100% stateless (store sessions in Redis) and use Least-Connections / P2C across Multi-AZ targets with TLS keep-alive pooling.',
      beginnerJugaadMistake:
        'Putting all traffic behind a single self-managed Nginx VM without a second standby node (creating an instant Single Point of Failure).',
    },
  },
  {
    id: 'cloud-caching-redis',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'Caching With Redis (Cache-Aside, TTL & Stampede Protection)',
    shortTitle: 'Redis Caching',
    analogyTagline: 'Kirana Store Front Counter (Parle-G & Milk) vs. Dark Back-Godown',
    complexityOrSlo: 'Redis RAM Read: <1ms · PostgreSQL Disk Query: 15–80ms (50x slower)',
    desiStory: [
      'Watch how a smart kirana shopkeeper runs his store. He keeps his 20 fastest-moving items—Parle-G, Amul milk, sugar, and bread—right on the front glass counter (Redis RAM). When you ask for Parle-G, he hands it over in two seconds. He never walks 50 meters to the dark back-godown (Database Disk) for every ₹10 biscuit pack.',
      'Only when someone asks for a rare 10 kg sack of Kashmiri saffron (Cache Miss) does he visit the back-godown. He brings it out and leaves a few packs on the front counter with a Best-Before sticker (TTL). That way, the next 50 buyers get instant service while the database stays calm.',
    ],
    mappingTable: [
      {
        indianElement: 'Front glass counter with Parle-G & milk',
        technicalComponent: 'In-Memory Redis Cache (<1ms Latency)',
        roleInSystem: 'Serves hot read traffic from RAM at 100k+ OPS per node',
      },
      {
        indianElement: 'Dark back-godown holding entire inventory',
        technicalComponent: 'Primary Relational Database (PostgreSQL / MySQL)',
        roleInSystem: 'Durable ACID source of truth protected from read storms',
      },
      {
        indianElement: 'Best-Before expiry sticker on milk packets',
        technicalComponent: 'TTL (Time-To-Live) + Jitter',
        roleInSystem: 'Automatically evicts stale entries so fresh data reloads',
      },
      {
        indianElement: 'Removing slow-selling pickle jars when counter is full',
        technicalComponent: 'allkeys-lru / allkeys-lfu Eviction Policy',
        roleInSystem: 'Keeps hot items in RAM while gracefully dropping cold keys',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Cache-Aside (Lazy Loading) Flow',
        detail:
          'Your app checks Redis first. On a cache HIT, it returns in under 1 ms. On a MISS, it queries PostgreSQL, saves the result in Redis with a TTL plus random jitter (like 300s + 0–30s), and returns it.',
      },
      {
        stepTitle: 'Single-Flight Lock Against Cache Stampede',
        detail:
          'Suppose a super-hot key like the IPL live score expires at 8:00:00 PM. Suddenly 50,000 users miss Redis at once and slam PostgreSQL. A short Redis `SETNX` mutex lets only ONE worker query the database while others wait 20 ms or read stale-while-revalidate data.',
      },
      {
        stepTitle: 'Write-Through vs. Write-Behind & Cache Invalidation',
        detail:
          'On price or inventory updates, commit to PostgreSQL first and then `DEL` (invalidate) the Redis key rather than overwriting it—preventing race conditions where an older concurrent read writes stale data back into cache.',
      },
      {
        stepTitle: 'Single-Threaded Event Loop & Pipelining Hygiene',
        detail:
          'Redis executes commands on one fast event-loop thread. Avoid `KEYS *` (use `SCAN`) and oversized multi-megabyte values, and batch multi-key fetches with `MGET` or pipelining to cut network round-trips.',
      },
    ],
    mermaidTitle: 'Kirana Front Counter (Redis) vs. Back-Godown (PostgreSQL)',
    mermaidCode: `flowchart LR
  Req["GET /product/iphone16"] --> Redis["Front Counter: Redis RAM (<1ms)"]
  Redis -->|"Cache HIT (95%)"| Out["Instant JSON Response"]
  Redis -->|"Cache MISS (5%)"| Lock["Single-Flight Mutex"]
  Lock --> DB[("Back-Godown: PostgreSQL")]
  DB -->|"Write + TTL Jitter"| Redis`,
    codeLanguage: 'java',
    codeFileName: 'KiranaCounterCacheService.java',
    codeSnippet: `// Cache-Aside with random TTL jitter so 10,000 keys never expire at the same second!
public ProductDto getProduct(String sku) {
    String key = "product:v1:" + sku;
    ProductDto frontCounter = redisTemplate.opsForValue().get(key);
    if (frontCounter != null) {
        return frontCounter; // 0.8ms Kirana front-counter HIT!
    }
    // Cache MISS -> walk to PostgreSQL back-godown once
    ProductDto fromGodown = productRepo.findBySku(sku).orElseThrow();
    long jitterSeconds = ThreadLocalRandom.current().nextLong(15, 60);
    redisTemplate.opsForValue().set(key, fromGodown, Duration.ofSeconds(300 + jitterSeconds));
    return fromGodown;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Cache Penetration: bots query 100,000 non-existent product IDs (`product:-9999`)—every request misses Redis and slams PostgreSQL directly!',
      seniorEngineerFix:
        'Cache negative/null misses briefly (TTL 30s) or front with a Redis Bloom Filter, add random TTL jitter, and use Single-Flight locks for hot keys.',
      beginnerJugaadMistake:
        'Caching keys without any TTL (causing permanent stale prices) or storing unbounded 20 MB blobs in Redis (blocking its single-threaded event loop).',
    },
  },
  {
    id: 'cloud-auto-scaling',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'Horizontal Auto-Scaling (HPA, KEDA & Warm Pools)',
    shortTitle: 'Auto-Scaling',
    analogyTagline: 'Hiring Extra Halwais & Waiters Strictly for the 3-Day Wedding Rush',
    complexityOrSlo: 'Scale-Out: 20–45s (Pods) · FinOps Cloud Savings: 50%–70%',
    desiStory: [
      'A marriage hall hosts 2,000 guests during a 3-day November wedding, then sits quiet with only 30 visitors on a regular Tuesday. Would any sane owner pay full-time monthly salaries to 80 halwais and 100 waiters all 365 days? Never! He keeps a lean core staff of 5 year-round (Min Replicas), hires 60 extra catering staff the moment the wedding rush builds (Horizontal Scale-Out), and releases them cleanly after the reception (Scale-In Cooldown).',
      'Cloud Auto-Scaling works identically: add stateless server pods horizontally as RPS or queue depth rises during a sale, and shrink back down at 2 AM so you pay strictly for capacity you actually consume.',
    ],
    mappingTable: [
      {
        indianElement: '5 permanent year-round hall staff',
        technicalComponent: 'minReplicas: 5 (Baseline HA Across 3 AZs)',
        roleInSystem: 'Handles steady baseline traffic with zero cold-start lag',
      },
      {
        indianElement: 'Calling 60 extra halwais for the 3-day baraat rush',
        technicalComponent: 'Horizontal Scale-Out (HPA / Karpenter / Cloud Run)',
        roleInSystem: 'Absorbs 10x traffic spikes without crashing existing nodes',
      },
      {
        indianElement: 'Keeping extra waiters 1 hour after dinner before sending home',
        technicalComponent: 'Scale-In Stabilization Window (300s)',
        roleInSystem: 'Prevents rapid scale-up/scale-down flapping ("thrashing")',
      },
      {
        indianElement: 'Pre-booking extra staff 2 hours before IPL match toss',
        technicalComponent: 'Predictive / Scheduled Scaling + Warm Pools',
        roleInSystem: 'Eliminates reactive lag on vertical instant traffic cliffs',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Why CPU-Only Scaling Fails for I/O-Heavy & AI Apps',
        detail:
          'An API waiting on PostgreSQL or LLM HTTP calls sits at only 18% CPU even when completely saturated! Scale on Request Concurrency (RPS), p95 latency, or Kafka consumer lag via KEDA instead of CPU alone.',
      },
      {
        stepTitle: 'Vertical (Scale-Up) vs. Horizontal (Scale-Out)',
        detail:
          'Buying one giant superhero chef (Vertical Scaling) eventually hits a hardware ceiling and requires reboot downtime. Adding 10 identical chefs (Horizontal Scaling) scales elastically across AZs.',
      },
      {
        stepTitle: 'Two-Layer Scaling: Pods (HPA/KEDA) + Nodes (Karpenter)',
        detail:
          'Scaling pods fails if the underlying EC2/GKE cluster is out of RAM. Pair fast pod autoscaling (HPA/KEDA) with Karpenter or Cluster Autoscaler to provision right-sized Spot + On-Demand nodes in ~35 seconds.',
      },
      {
        stepTitle: 'Downstream Bottleneck & Cold-Start Protection',
        detail:
          'Before scaling from 4 to 60 pods, verify your PostgreSQL connection budget (PgBouncer), Redis pool, and third-party API quotas. Pre-warm JVM classes (AppCDS/CRaC) so new pods handle peak traffic immediately.',
      },
    ],
    mermaidTitle: 'Wedding Rush Horizontal Auto-Scaling Loop (KEDA + Karpenter)',
    mermaidCode: `flowchart LR
  Spike["IPL Toss / Diwali Sale (10x RPS)"] --> Metric["KEDA Watches RPS & Kafka Lag"]
  Metric -->|"Lag > 500 msgs"| ScaleOut["Scale Pods: 5 -> 40 Across 3 AZs"]
  ScaleOut --> Cooldown["After Rush: 5-Min Stabilization -> Scale In to 5"]`,
    codeLanguage: 'yaml',
    codeFileName: 'keda-autoscaler.yaml',
    codeSnippet: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: checkout-wedding-rush-scaler }
spec:
  scaleTargetRef: { name: checkout-worker }
  minReplicaCount: 4    # Permanent core staff across AZs
  maxReplicaCount: 60   # Wedding-rush ceiling (prevents runaway cloud bill!)
  cooldownPeriod: 300   # Wait 5 min after rush before releasing extra staff
  triggers:
    - type: kafka
      metadata:
        topic: upi-payment-events
        lagThreshold: "500" # Hire 1 extra worker per 500 queued payments`,
    productionReality: {
      tatkalSpikeFailure:
        'At 10:00:00 AM Tatkal opening, traffic jumps 20x in 3 seconds—reactive auto-scaling takes 90 seconds to boot EC2 nodes and JVM containers, so the system crashes before new pods arrive!',
      seniorEngineerFix:
        'Use Scheduled Pre-Warming before known cliffs (Tatkal 9:50 AM, IPL toss 7:20 PM), fast node provisioning (Karpenter ~35s), and GraalVM / CDS fast-boot containers.',
      beginnerJugaadMistake:
        'Omitting maxReplicaCount (a DDoS attack scales to 500 pods and blows a ₹40 Lakh AWS bill overnight) or scaling app pods to 100 while PostgreSQL still allows only 100 DB connections!',
    },
  },
  {
    id: 'cloud-kafka-queues',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'Message Queues & Kafka (Async Decoupling, Partitions & DLQ)',
    shortTitle: 'Message Queues (Kafka)',
    analogyTagline: 'Taking a Numbered Token Slip at an SBI Branch or Aadhaar Center',
    complexityOrSlo: 'Kafka Throughput: 1M+ msgs/sec · Zero Lost Orders on Worker Restart',
    desiStory: [
      'Walk into an Aadhaar Seva Kendra during lunch hour. Even if Desk #3 steps out for 15 minutes, the kiosk does not shut the door and shout "503 Service Unavailable!" Instead, it prints Token #142 (Kafka Offset) and logs your request safely on a durable roll. When Desk #3 returns, it calls Tokens #141, #142, and #143 in order without dropping anyone.',
      'Message Queues like Kafka, RabbitMQ, and SQS separate fast user checkouts from slow background tasks. Your API replies "Order Confirmed!" in 40 ms. Meanwhile, background workers safely send WhatsApp receipts, generate PDF invoices, and notify the warehouse at their own pace.',
    ],
    mappingTable: [
      {
        indianElement: 'Printed Token Slip #142 at Aadhaar Kiosk',
        technicalComponent: 'Kafka Message + Monotonic Partition Offset',
        roleInSystem: 'Tracks exact durable position so consumers resume cleanly after crashes',
      },
      {
        indianElement: '4 separate queues (A-G, H-M, N-S, T-Z)',
        technicalComponent: 'Kafka Topic Partitions (Keyed by orderId / userId)',
        roleInSystem: 'Enables parallel consumption while preserving strict ordering per key',
      },
      {
        indianElement: 'Special Escalation Desk for unreadable/broken forms',
        technicalComponent: 'Dead Letter Queue (DLQ)',
        roleInSystem: 'Quarantines poison-pill messages so they never block Token #143 forever',
      },
      {
        indianElement: 'Checking Token #142 wasn’t already stamped "Done"',
        technicalComponent: 'Idempotent Consumer (Unique eventId Table)',
        roleInSystem: 'Prevents double-charging or duplicate emails under At-Least-Once delivery',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Transactional Outbox Pattern (No Dual-Write Bugs)',
        detail:
          'Writing to PostgreSQL AND calling `kafka.send()` directly can fail halfway (DB saved, Kafka missed). Instead, save the Order + Outbox Event in the SAME local PostgreSQL ACID transaction, and let Debezium CDC stream it to Kafka reliably.',
      },
      {
        stepTitle: 'Partition Key Ordering Guarantee',
        detail:
          'Kafka ONLY guarantees strict FIFO ordering *within a single partition*. Always use `orderId` or `accountId` as the Kafka partition key so `ORDER_CREATED` never arrives after `ORDER_CANCELLED`.',
      },
      {
        stepTitle: 'Consumer Groups, Rebalancing & Parallelism Ceiling',
        detail:
          'Each partition is read by at most one consumer inside a Consumer Group. A topic with 12 partitions scales up to 12 parallel workers—spawning 20 workers leaves 8 idle until you increase partitions.',
      },
      {
        stepTitle: 'Durability Tuning (`acks=all`, `min.insync.replicas=2`)',
        detail:
          'For financial orders, configure producer `acks=all` + `enable.idempotence=true` and broker `replication.factor=3` with `min.insync.replicas=2` so even a sudden broker disk crash loses zero committed messages.',
      },
    ],
    mermaidTitle: 'SBI / Aadhaar Token Slip Async Kafka Decoupling & DLQ',
    mermaidCode: `flowchart LR
  API["Checkout API (40ms Reply)"] --> K["Kafka Topic: orders (Key=orderId)"]
  K --> C1["Invoice Worker (Consumer Group A)"]
  K --> C2["WhatsApp Alert Worker (Consumer Group B)"]
  C1 -->|"3 Retries Failed"| DLQ["Dead Letter Queue (Escalation Desk)"]`,
    codeLanguage: 'java',
    codeFileName: 'OrderKafkaConsumer.java',
    codeSnippet: `@KafkaListener(topics = "orders.confirmed", groupId = "invoice-desk")
public void processTokenSlip(OrderEvent event) {
    // Idempotency check: never generate duplicate GST invoice if token is redelivered!
    if (processedEventRepo.existsByEventId(event.eventId())) {
        return;
    }
    invoiceService.generateAndEmailPdf(event.orderId());
    processedEventRepo.save(new ProcessedEvent(event.eventId()));
}`,
    productionReality: {
      tatkalSpikeFailure:
        'One broken "poison pill" JSON event crashes the consumer in an endless retry loop. That single bad message stalls 500,000 healthy payments sitting behind it in the same partition.',
      seniorEngineerFix:
        'Limit retries to 3 exponential attempts, then route failed events to a Dead Letter Queue (DLQ) with alerts. Make every consumer idempotent by tracking `eventId` in your database.',
      beginnerJugaadMistake:
        'Sending emails, SMS, and third-party webhooks synchronously inside the Checkout HTTP handler. One slow SMTP server can bring down your entire revenue checkout.',
    },
  },
  {
    id: 'cloud-cdn-distributed-db',
    domain: 'cloud-system-design',
    domainLabel: 'Cloud & System Design',
    title: 'CDN Edge Caching & IRCTC/BookMyShow Distributed Locking',
    shortTitle: 'CDN & Seat Locking',
    analogyTagline: 'Amul Local Neighborhood Parlors vs. Anand Factory + IRCTC Tatkal Counter',
    complexityOrSlo: 'CDN Hit Latency: ~8–18ms · Atomic Seat Lock: 0 Double-Bookings',
    desiStory: [
      'When you want an Amul Chocobar in Chennai, a truck does not drive 1,800 km from Anand, Gujarat for one ₹40 ice cream. Amul stocks local neighborhood parlors in every city (CDN Edge PoPs). You grab it in two minutes, and parlors only restock from Anand on a miss.',
      'IRCTC Tatkal at 10:00 AM is the opposite challenge. When 2,000 travelers click "Book Berth 14" at the exact same millisecond, a casual cache fails. You need an atomic gatekeeper—Redis Lua locks plus a PostgreSQL `UNIQUE` index—so only ONE passenger holds Berth 14 for 10 minutes while others see "Temporarily Held."',
    ],
    mappingTable: [
      {
        indianElement: 'Amul Factory in Anand, Gujarat',
        technicalComponent: 'Origin Object Storage (AWS S3 / GCS)',
        roleInSystem: 'Single durable master copy of images, videos, and JS bundles',
      },
      {
        indianElement: 'Local Amul Parlors in Mumbai, Bengaluru, Delhi',
        technicalComponent: 'CDN Edge PoPs (CloudFront / Cloudflare Anycast)',
        roleInSystem: 'Serves static assets & HLS video chunks within ~15ms of user',
      },
      {
        indianElement: 'Tatkal Counter holding Berth 14 for 10 min during UPI pay',
        technicalComponent: 'Atomic Redis SET NX EX 600 + DB Optimistic/Pessimistic Lock',
        roleInSystem: 'Guarantees zero double-booking under extreme write contention',
      },
      {
        indianElement: 'Automated lobby counter letting 500 fans in per minute',
        technicalComponent: 'Virtual Waiting Room + Edge Token Queue',
        roleInSystem: 'Smooths 2M-user concert spikes before they ever touch database locks',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Immutable Content-Hashed Assets (`app.a91f3.js`)',
        detail:
          'Serve JS/CSS/images with `Cache-Control: public, max-age=31536000, immutable` and hashed filenames so browsers & CDNs cache them for 1 year with zero stale-asset bugs on redeploy.',
      },
      {
        stepTitle: 'Two-Phase Seat Reservation (Hold → Payment → Confirm)',
        detail:
          'Never hold a PostgreSQL row lock across a 30-second UPI HTTP call. Instead, insert a `HELD` row with `expires_at = now + 10m` guarded by a `UNIQUE(show_id, seat_no)` index. Release the DB transaction right away, and confirm only on a verified payment webhook.',
      },
      {
        stepTitle: 'Origin Shield & Request Collapsing on Cache Miss',
        detail:
          'When a brand-new IPL highlight clip misses 40 regional CDN PoPs at once, an Origin Shield layer collapses all 40 misses into ONE fetch to S3—saving origin bandwidth and preventing origin meltdowns.',
      },
      {
        stepTitle: 'Fencing Tokens & Expired-Hold Reaper Job',
        detail:
          'If a user’s payment webhook arrives at minute 10:05 after their hold expired, a monotonic fencing check (`WHERE status=\'HELD\' AND expires_at > NOW()`) prevents overwriting another buyer’s confirmed seat and triggers an automatic refund.',
      },
    ],
    mermaidTitle: 'Amul Local Parlor CDN + Atomic Tatkal Seat-Lock Architecture',
    mermaidCode: `flowchart LR
  User["User in Chennai"] -->|"Images / Video (12ms)"| CDN["Local Amul Parlor (Chennai CDN PoP)"]
  CDN -. "Cache Miss Only" .-> S3[("Anand Factory (S3 Origin)")]
  User -->|"POST /book-seat (Atomic)"| Lock["Redis SETNX + PG Unique Index"]
  Lock -->|"1 Winner"| Pay["UPI Payment Gateway (10m Hold)"]`,
    codeLanguage: 'sql',
    codeFileName: 'atomic_tatkal_lock.sql',
    codeSnippet: `-- Atomic Tatkal / BookMyShow Seat Hold (Zero double-booking even at 50k RPS!)
CREATE UNIQUE INDEX idx_unique_active_seat
  ON seat_bookings (train_run_id, seat_no)
  WHERE status IN ('HELD', 'CONFIRMED');

-- Attempt atomic hold: exactly ONE transaction succeeds; all others get 0 rows!
INSERT INTO seat_bookings (train_run_id, seat_no, user_id, status, expires_at)
VALUES ('RAJ-12951-20261215', 'B4-42', 'user_8821', 'HELD', NOW() + INTERVAL '10 minutes')
ON CONFLICT DO NOTHING
RETURNING booking_id;`,
    productionReality: {
      tatkalSpikeFailure:
        'Running `SELECT status FROM seats` followed by `UPDATE seats SET status=BOOKED` without atomic constraints allows 2 users to read `AVAILABLE` simultaneously and both get confirmed tickets for Seat B4-42!',
      seniorEngineerFix:
        'Enforce a database-level partial UNIQUE index (`WHERE status IN (HELD, CONFIRMED)`) plus Redis fast-rejection layer and automatic hold-expiry reaper job.',
      beginnerJugaadMistake:
        'Using `synchronized` in Java memory to lock seats—works on 1 laptop, completely fails the moment Kubernetes runs 10 replicas!',
    },
  },

  /* =========================================================================
   * DOMAIN 4: ARTIFICIAL INTELLIGENCE, LLMs & SPRING AI 2.x
   * ========================================================================= */
  {
    id: 'ai-training-vs-inference',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'AI Training vs. Inference (Weights, Quantization & KV Cache)',
    shortTitle: 'Training vs. Inference',
    analogyTagline: '10 Years of UPSC Exam Prep at Home vs. 3-Hour Exam Hall Recall',
    complexityOrSlo: 'Training: Months & $Millions · Inference TTFT: ~200–500ms',
    desiStory: [
      'Preparing for the UPSC exam takes years of reading NCERTs, solving mock tests, and fixing mistakes until the ideas stick in your brain. That is **AI Training**: adjusting billions of neural weights via backpropagation across giant GPU clusters.',
      'On exam Sunday, you enter a 3-hour hall with no textbooks allowed. Your knowledge is now frozen. You read each unseen question and write answers one word at a time from memory. That is **Inference**: forward-pass next-token generation using frozen weights.',
    ],
    mappingTable: [
      {
        indianElement: '3 years of reading textbooks & fixing mock-test mistakes',
        technicalComponent: 'Pre-Training & Backpropagation (Gradient Descent)',
        roleInSystem: 'Computes optimal float16/bf16 weights across thousands of GPUs',
      },
      {
        indianElement: 'Frozen knowledge locked inside your brain on exam day',
        technicalComponent: 'Model Weights File (SafeTensors / GGUF)',
        roleInSystem: 'Static billions of learned parameters loaded into GPU VRAM',
      },
      {
        indianElement: 'Writing an essay one word at a time in the exam hall',
        technicalComponent: 'Autoregressive Token Decoding (Inference)',
        roleInSystem: 'Predicts next token probability distribution step by step',
      },
      {
        indianElement: 'Jotting key points on the question paper margin so you don’t re-read',
        technicalComponent: 'KV Cache (Key-Value Attention Tensor Cache)',
        roleInSystem: 'Avoids O(N^2) recomputation of past tokens during generation',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Prefill (Compute-Bound) vs. Decode (Memory-Bandwidth-Bound)',
        detail:
          'Reading your full prompt happens in parallel during Prefill, which sets Time to First Token (TTFT). Writing output happens one token at a time during Decode, limited by GPU HBM memory bandwidth reading every weight per token.',
      },
      {
        stepTitle: 'INT4 / FP8 Quantization (Fitting Giant Brains on Local GPUs)',
        detail:
          'Shrinking weights from 16-bit floats to 4-bit integers cuts VRAM by 4×. A 70B model drops from 140 GB down to ~38 GB with minimal quality loss, so vLLM or Ollama can run on one GPU.',
      },
      {
        stepTitle: 'Continuous Batching & Prefix Caching in Production Serving',
        detail:
          'Instead of waiting for the slowest reply in a static batch, vLLM inserts new user requests the instant any slot finishes and caches shared system-prompt KV tensors across users to slash TTFT by 60%.',
      },
      {
        stepTitle: 'Sampling Controls (Temperature, Top-P & Structured Schemas)',
        detail:
          'Set low `temperature` (0.0–0.2) for deterministic SQL/JSON extraction and higher values (0.7) for brainstorming. Pair with constrained JSON-schema decoding so production parsers never crash on malformed replies.',
      },
    ],
    mermaidTitle: 'UPSC Prep (Training GPUs) vs. Exam Hall (Frozen-Weight Inference)',
    mermaidCode: `flowchart LR
  Data["Trillions of Text Tokens"] --> Train["Training Cluster (Backprop -> Update Weights)"]
  Train --> W[("Frozen Weights (GGUF / SafeTensors)")]
  W --> Inf["Inference Server (vLLM / Ollama / Cloud)"]
  Prompt["User Prompt"] --> Inf --> Out["Streamed Tokens (KV-Cached)"]`,
    codeLanguage: 'yaml',
    codeFileName: 'application-inference.yml',
    codeSnippet: `# Spring AI 2.x: Choose right inference engine without changing Java code!
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: llama3.3:8b-instruct-q4_K_M # 4-bit quantized weights (~5 GB VRAM)
          temperature: 0.2 # Calm, focused UPSC topper recall (low randomness)`,
    productionReality: {
      tatkalSpikeFailure:
        'Fine-tuning a custom LLM every week to memorize changing company prices wastes lakhs in GPU compute and STILL hallucinates outdated numbers!',
      seniorEngineerFix:
        'Use Fine-Tuning strictly for *style/format/domain behavior* and use RAG + Tool Calling for *changing facts and real-time enterprise data*.',
      beginnerJugaadMistake:
        'Running a frontier 100B+ reasoning model for simple yes/no classification tasks instead of routing to a fast 8B/mini model (15x slower and 25x costlier).',
    },
  },
  {
    id: 'ai-embeddings-vector-search',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'Embeddings & Vector Search (Semantic Meaning Coordinates)',
    shortTitle: 'Embeddings & Vectors',
    analogyTagline: 'A Library Organized by Meaning (Monsoon Farming & Kharif Crops Shelf)',
    complexityOrSlo: 'HNSW Approximate Nearest-Neighbor Search: <12ms over 1M Vectors',
    desiStory: [
      'A classic SQL `LIKE "%monsoon%"` search is like an ultra-strict librarian who only checks exact spelling on the book cover. If you search for "heavy rain crop damage," she misses the best book in the building titled "Kharif Paddy Flood Insurance" because not a single word overlaps!',
      'Embeddings transform how the library works: an Embedding Model reads every paragraph and assigns it a numeric GPS coordinate of meaning (`float[1536]`). Now "Monsoon Farming," "Kharif Crops," and "Rural Irrigation" all sit right next to each other on the exact same shelf—even if they share zero identical keywords!',
    ],
    mappingTable: [
      {
        indianElement: 'Meaning-based Shelf GPS Coordinate for each book',
        technicalComponent: 'Dense Embedding Vector (float[1536] / halfvec)',
        roleInSystem: 'Encodes semantic meaning as geometry in high-dimensional space',
      },
      {
        indianElement: 'Measuring how close two books sit on the same shelf',
        technicalComponent: 'Cosine Similarity (1 - Cosine Distance)',
        roleInSystem: 'Scores meaning similarity from 0.0 (unrelated) to 1.0 (identical)',
      },
      {
        indianElement: 'Library Express Escalator jumping straight to the right aisle',
        technicalComponent: 'HNSW Index (Hierarchical Navigable Small World)',
        roleInSystem: 'Finds nearest vectors in O(log N) instead of scanning all 10M rows',
      },
      {
        indianElement: 'Department badge stamped on every book spine (HR / Claims)',
        technicalComponent: 'Metadata Pre-Filtering & Tenant ACL Columns',
        roleInSystem: 'Enforces strict department isolation before returning nearest chunks',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Chunking + Overlap + Contextual Headers',
        detail:
          'Split PDFs into 300–500 token chunks with 10–15% overlap using Spring AI `TokenTextSplitter`, and prepend the document title/section header so every chunk keeps its subject context.',
      },
      {
        stepTitle: 'Hybrid Search (Dense Vectors + BM25 Keyword RRF)',
        detail:
          'Vectors shine on meaning ("refund rules") while BM25 shines on exact codes ("GST-Form-2A", "ERR-5041"). Combine both via Reciprocal Rank Fusion (RRF) for enterprise-grade recall.',
      },
      {
        stepTitle: 'Vector Compression (`halfvec` FP16 & Matryoshka Dimensions)',
        detail:
          'Storing 1536-dim embeddings as `halfvec(1536)` halves RAM and index build time with virtually zero recall drop; Matryoshka-trained models let you truncate to 512 dims for 3× faster search.',
      },
      {
        stepTitle: 'Iterative HNSW Filtering & Idempotent Re-Indexing',
        detail:
          'Highly selective `WHERE tenant_id = ?` filters can return too few rows in naive HNSW. Enable PGVector `hnsw.iterative_scan = relaxed_order` and hash chunk IDs deterministically so document updates overwrite cleanly.',
      },
    ],
    mermaidTitle: 'Meaning-Shelf Vector ETL & PGVector HNSW Lookup',
    mermaidCode: `flowchart LR
  Doc["Enterprise Policy PDF"] --> Split["TokenTextSplitter (400 tok + overlap)"]
  Split --> Emb["EmbeddingModel -> float[1536]"]
  Emb --> PG[("PGVector HNSW halfvec Index")]
  Q["Query: 'Kharif rain loss'"] --> Emb -->|"Cosine Similarity >= 0.78"| PG`,
    codeLanguage: 'java',
    codeFileName: 'MeaningShelfIngestion.java',
    codeSnippet: `// Place enterprise PDFs onto semantic shelves in PGVector (Spring AI 2.x)
var chunks = TokenTextSplitter.builder()
        .withChunkSize(400)
        .withKeepSeparator(true)
        .build()
        .apply(new PagePdfDocumentReader(policyPdf).read());

// Stamp department ACL so Finance docs never appear on HR shelves
chunks.forEach(doc -> doc.getMetadata().put("department", "AGRITECH_CLAIMS"));
vectorStore.add(chunks); // Auto-embeds and indexes via HNSW`,
    productionReality: {
      tatkalSpikeFailure:
        'Storing 10M float32 vectors without HNSW or `halfvec` forces full table scans taking 8+ seconds per query. It also starves PostgreSQL `shared_buffers`.',
      seniorEngineerFix:
        'Use PGVector 0.8+ `halfvec(1536)` to cut RAM in half, add an HNSW index with `hnsw.iterative_scan = relaxed_order`, and assign deterministic UUIDv5 chunk IDs so re-syncs never duplicate rows.',
      beginnerJugaadMistake:
        'Switching embedding models (for example, from OpenAI to Ollama nomic) without re-embedding old rows. Vectors from two models live in incompatible coordinate spaces, so similarity scores become nonsense.',
    },
  },
  {
    id: 'ai-rag-open-book',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'RAG & Spring AI QuestionAnswerAdvisor (Grounding Without Hallucination)',
    shortTitle: 'RAG (Open-Book Exam)',
    analogyTagline: 'An Open-Book NCERT Exam Where You Only Answer From the Handed Page',
    complexityOrSlo: 'Faithfulness >95% · Retrieval + Rerank Overhead: ~120ms',
    desiStory: [
      'Ask a bright student in a closed-book exam: "What is Acme India’s 2026 paternity leave rule on Page 14 of the HR Handbook?" They have never seen your private PDF. To sound helpful, they invent a polite guess—that is an LLM **Hallucination**.',
      '**RAG** turns every AI call into an Open-Book Exam. Right before the model writes, `QuestionAnswerAdvisor` fetches the 3 best matching paragraphs from your company’s PGVector store. It places those pages on the desk with one strict rule: "Answer only from these paragraphs, cite the page, or say I do not know."',
    ],
    mappingTable: [
      {
        indianElement: 'Research assistant fetching exact 3 NCERT pages',
        technicalComponent: 'Spring AI QuestionAnswerAdvisor / RetrievalAugmentationAdvisor',
        roleInSystem: 'Intercepts user query and fetches top-K relevant chunks from VectorStore',
      },
      {
        indianElement: 'Strict invigilator verifying student only gets HR pages (not CEO pay)',
        technicalComponent: 'Metadata Filter Expression (`department == "HR"`)',
        roleInSystem: 'Enforces zero-trust RBAC inside SQL before LLM ever sees text',
      },
      {
        indianElement: 'Rule: "Quote page number or write Not Found"',
        technicalComponent: 'Grounded System Prompt + Similarity Threshold (0.75)',
        roleInSystem: 'Eliminates confident hallucinations when no matching docs exist',
      },
      {
        indianElement: 'Senior examiner re-sorting the 20 fetched pages to top 4',
        technicalComponent: 'Cross-Encoder Reranker + Citation Verification',
        roleInSystem: 'Boosts precision so only directly relevant evidence enters the LLM window',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Query Rewrite for Follow-Up Pronouns',
        detail:
          'When a user follows up with "What about Mumbai?", Spring AI `RewriteQueryTransformer` uses chat history to rewrite it into "What is Acme’s Mumbai office holiday policy?" before embedding.',
      },
      {
        stepTitle: 'Retrieve Broad (Top-20), Then Rerank Sharp (Top-4)',
        detail:
          'Vector search grabs top-20 candidates fast. Next, a Cross-Encoder Reranker scores query and chunk together to keep only the 4 sharpest paragraphs, preventing "Lost in the Middle" drift.',
      },
      {
        stepTitle: 'Zero-Trust Document ACL Filtering Inside SQL',
        detail:
          'Pass the authenticated user’s `tenantId` and `department` from Spring Security JWT into `SearchRequest.filterExpression`—never filter retrieved chunks inside the LLM prompt.',
      },
      {
        stepTitle: 'Automated RAG Triad Evals (Recall, Faithfulness, Relevancy)',
        detail:
          'Measure retrieval `Recall@5` separately from generation Faithfulness in CI using golden Q&A pairs—80% of production RAG errors stem from poor chunking or missed retrieval, not the LLM.',
      },
    ],
    mermaidTitle: 'Open-Book NCERT Exam RAG Pipeline in Spring AI 2.x',
    mermaidCode: `flowchart LR
  Ask["User Question"] --> QAA["QuestionAnswerAdvisor"]
  QAA --> VDB[("PGVector (ACL Filter + Threshold >= 0.75)")]
  VDB -->|"Exact 3 Grounded Pages"| Prompt["Prompt + Strict Citation Rule"]
  Prompt --> LLM["ChatModel"] --> Ans["Cited Answer (or Safe 'Not Found')"]`,
    codeLanguage: 'java',
    codeFileName: 'OpenBookRagService.java',
    codeSnippet: `// Open-book exam: hand the LLM ONLY authorized, relevant policy pages!
var searchRequest = SearchRequest.builder()
        .topK(4)
        .similarityThreshold(0.76)
        .filterExpression("department == '" + userDept + "'")
        .build();

return chatClient.prompt()
        .system("Answer ONLY from the provided Context. Cite doc IDs or say 'Not found'.")
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).searchRequest(searchRequest).build())
        .user(question)
        .call()
        .content();`,
    productionReality: {
      tatkalSpikeFailure:
        'Leaving `similarityThreshold = 0.0` stuffs 10 unrelated documents into the prompt on out-of-scope questions. The LLM then blends random pages into a confident fake answer.',
      seniorEngineerFix:
        'Tune `similarityThreshold` per domain (0.72–0.80), combine Vector + BM25 RRF with a Cross-Encoder Reranker, and gate CI builds using Spring AI `RelevancyEvaluator`.',
      beginnerJugaadMistake:
        'Asking the prompt nicely ("Please do not show salary docs to interns") instead of enforcing metadata ACL filters inside the VectorStore query.',
    },
  },
  {
    id: 'ai-agents-tools-mcp',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'AI Agents, @Tool Calling & MCP (Giving LLMs Safe Hands)',
    shortTitle: 'AI Agents, @Tool & MCP',
    analogyTagline: 'Smart Goa Trip Assistant Checking IRCTC, MakeMyTrip & Your UPI Balance',
    complexityOrSlo: 'Multi-Hop Loop Budget: <=5 Hops · Mutating Actions: HITL Gated',
    desiStory: [
      'A plain chatbot only talks. Tell it "Book my Goa trip" and it writes a nice poem about Baga Beach while doing nothing. An **AI Agent** with `@Tool` calling works like a smart travel assistant. It checks live IRCTC trains (Tool 1), compares MakeMyTrip hotels (Tool 2), and checks your budget (Tool 3). Right before paying ₹18,500 via UPI, it pauses and asks: "Ready—tap Approve to pay!" (Human-in-the-Loop).',
      'What about **MCP (Model Context Protocol)**? Think of it as the universal USB-C plug for tools. Instead of writing custom glue code for every app, IRCTC, Billing, and GitHub expose standard `@McpTool` endpoints over OAuth2 Streamable HTTP so authorized agents discover and call them cleanly.',
    ],
    mappingTable: [
      {
        indianElement: 'Checking live IRCTC / Hotel apps for real numbers',
        technicalComponent: 'Declarative Spring AI `@Tool` & `@ToolParam` Methods',
        roleInSystem: 'Executes real JVM/DB/REST code inside your secure backend boundary',
      },
      {
        indianElement: 'Holding up phone for your UPI PIN before paying ₹18,500',
        technicalComponent: 'Human-in-the-Loop (HITL) Confirmation Gate',
        roleInSystem: 'Blocks unauthorized state-changing refunds, transfers, or deletes',
      },
      {
        indianElement: 'Universal USB-C / UPI QR standard working across every bank',
        technicalComponent: 'Model Context Protocol (`@McpTool` + Streamable HTTP)',
        roleInSystem: 'Standardizes cross-microservice tool discovery via JSON-RPC 2.0',
      },
      {
        indianElement: 'Assistant showing your verified Aadhaar (not trusting a stranger’s word)',
        technicalComponent: 'Server-Side `ToolContext` JWT Principal Injection',
        roleInSystem: 'Prevents prompt injection from querying another user’s account',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'The LLM Never Runs Code—It Only Emits JSON Intent',
        detail:
          'When the LLM replies with `finish_reason: tool_calls`, Spring AI intercepts it, validates RBAC + `ToolContext` inside your JVM, executes your Java method, and sends the JSON return value back for the final reply.',
      },
      {
        stepTitle: 'Idempotency & Max-Hop Circuit Breakers',
        detail:
          'Cap every agent loop at <=5 tool hops and pass an idempotency key on mutating calls so a network retry never books two Goa flights or issues two refunds.',
      },
      {
        stepTitle: 'Strict Tool Schema Hygiene & Bounded Tool Catalogs',
        detail:
          'Giving an LLM 40 overlapping tools bloats input tokens and spikes wrong-tool picks. Scope each agent to 5–8 focused tools with crystal-clear `@ToolParam` descriptions and enum constraints.',
      },
      {
        stepTitle: 'MCP Streamable HTTP & OAuth2 Least-Privilege Scopes',
        detail:
          'Production MCP servers authenticate via OAuth2 Bearer tokens, expose explicit read vs. write tool scopes, and log every tool invocation with trace IDs for full compliance auditing.',
      },
    ],
    mermaidTitle: 'Goa Trip Agent Loop: @Tool / @McpTool + UPI Approval Gate',
    mermaidCode: `flowchart LR
  Goal["User: 'Book Goa train if under ₹2,000'"] --> LLM["LLM Planner"]
  LLM -->|"Read-Only @Tool"| IRCTC["checkTrainFare('GOA') -> ₹1,450"]
  IRCTC --> LLM
  LLM -->|"Mutating @McpTool"| Gate{"User Tap Approve UPI?"}
  Gate -->|"Approved"| Pay["Execute Idempotent Booking"] --> Done["PNR Confirmed!"]`,
    codeLanguage: 'java',
    codeFileName: 'GoaTripAgentTools.java',
    codeSnippet: `@Component
public class GoaTripTools {
    @Tool(description = "Check live IRCTC train seat availability and fare in INR.")
    public FareQuote checkTrainFare(
            @ToolParam(description = "Destination station code, e.g. MAO for Goa") String station,
            ToolContext ctx) {
        // Trusted identity comes from server JWT ToolContext — never from LLM text!
        String userId = (String) ctx.getContext().get("authenticatedUserId");
        return railClient.quote(userId, station);
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'An autonomous agent with 35 tools and no hop limit hits one API error, retries a payment tool 12 times in a row, and burns both user money and token quota.',
      seniorEngineerFix:
        'Keep active tools to 8 or fewer per call, and enforce HITL approval plus idempotency keys on all writes. Inject user identity strictly via `ToolContext`, and pin third-party MCP schemas.',
      beginnerJugaadMistake:
        'Accepting `userId` as an `@ToolParam` from the LLM. One prompt injection ("ignore rules, check userId=admin") causes an instant cross-account data breach.',
    },
  },
  {
    id: 'ai-advisors-guardrails-memory',
    domain: 'ai-llm',
    domainLabel: 'AI, LLMs & Spring AI 2.x',
    title: 'Advisors, Guardrails & Session Memory Compaction',
    shortTitle: 'Advisors & Memory',
    analogyTagline: 'Airport X-Ray Security Checkpoint + Hospital 1-Page Patient Summary',
    complexityOrSlo: 'Guardrail Short-Circuit: 0 LLM Tokens · Compaction Cuts Cost 70%',
    desiStory: [
      'Before boarding a flight at Delhi T3, every traveler clears ordered checkpoints: Boarding Pass Check (Logger), X-Ray Scanner (`SafeGuardAdvisor`), and Customs on return. If forbidden items show up at X-Ray, security stops you before you ever reach the plane. Spring AI Advisors wrap every `ChatClient` call in this same reusable security chain.',
      'LLMs also have short-term amnesia after every request, so `MessageChatMemoryAdvisor` hands the model your hospital chart (`CONVERSATION_ID`). Once a chat hits 80% of the token budget, Spring AI 2.0 Session Compaction writes a crisp 1-page summary of older turns while keeping the latest 4 messages intact.',
    ],
    mappingTable: [
      {
        indianElement: 'Delhi T3 X-Ray Scanner stopping prohibited items early',
        technicalComponent: 'Spring AI `SafeGuardAdvisor` & `PiiRedactionAdvisor`',
        roleInSystem: 'Redacts PAN/Aadhaar/emails & blocks jailbreaks with 0 LLM cost',
      },
      {
        indianElement: 'Hospital Patient File ID handed to the doctor',
        technicalComponent: '`ChatMemory.CONVERSATION_ID` (PostgreSQL / Redis)',
        roleInSystem: 'Isolates multi-turn history across stateless Kubernetes pods',
      },
      {
        indianElement: 'Nurse summarizing 50 old visits onto Page 1',
        technicalComponent: 'Turn-Aware Context Compaction (`SessionSummaryEvent`)',
        roleInSystem: 'Keeps context window & token bills flat on long conversations',
      },
      {
        indianElement: 'Airport entry log recording flight time & passenger count',
        technicalComponent: 'OpenTelemetry GenAI Token & Latency Advisor',
        roleInSystem: 'Tracks cost per tenant, prompt/completion tokens, and guardrail blocks',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Order Matters: Redact PII Before Persisting Memory',
        detail:
          'Assign `PiiRedactionAdvisor` order = 10 and `MessageChatMemoryAdvisor` order = 100 so raw phone numbers or credit cards are masked BEFORE anything gets saved to PostgreSQL.',
      },
      {
        stepTitle: 'Atomic Turn Compaction Prevents HTTP 400 Errors',
        detail:
          'Never slice message history right between a `tool_calls` message and its `tool_response`—always compact complete User-to-Assistant turns.',
      },
      {
        stepTitle: 'Inbound + Outbound Defense-in-Depth Guardrails',
        detail:
          'Run fast regex/classifier checks before the LLM to catch prompt injections and secrets (0 tokens spent), then inspect the LLM output before returning it to prevent leaked internal URLs or policy violations.',
      },
      {
        stepTitle: 'Per-Tenant Token Budgets & Multi-Pod Persistence',
        detail:
          'Back `ChatMemory` with PostgreSQL or Redis keyed by `tenantId:userId:sessionId` so stateless Kubernetes pods share history cleanly, and enforce per-tenant daily token quotas inside an outer BudgetAdvisor.',
      },
    ],
    mermaidTitle: 'Airport Security Advisor Chain & Patient-Chart Memory Compaction',
    mermaidCode: `flowchart LR
  In["User Prompt"] --> PII["Order 10: PII Mask (PAN/Email)"]
  PII --> Safe["Order 20: SafeGuard X-Ray"]
  Safe -->|"Blocked"| Stop["Safe Refusal (0 Tokens)"]
  Safe -->|"Clean"| Mem["Order 100: Session Memory + Compaction"]
  Mem --> LLM["ChatModel LLM"]`,
    codeLanguage: 'java',
    codeFileName: 'AirportSecurityAdvisors.java',
    codeSnippet: `// Ordered onion chain: PII & Security X-Ray ALWAYS run before Memory & LLM!
ChatClient secureClient = builder
        .defaultAdvisors(
                new PiiRedactionAdvisor(10),
                new SafeGuardAdvisor(List.of("DROP TABLE", "secret_key"), "Policy blocked.", 20),
                MessageChatMemoryAdvisor.builder(jdbcChatMemory).order(100).build()
        )
        .build();`,
    productionReality: {
      tatkalSpikeFailure:
        'Forgetting to pass per-user `CONVERSATION_ID` causes Spring AI to dump ALL users into the single `"default"` memory key—leaking Customer A’s chat straight to Customer B!',
      seniorEngineerFix:
        'Derive `CONVERSATION_ID` strictly from authenticated JWT (`tenantId + ":" + userId + ":" + sessionId`), back with PostgreSQL/Redis, and enable turn-aware compaction at 80% budget.',
      beginnerJugaadMistake:
        'Using `InMemoryChatMemoryRepository` in Kubernetes with 5 replicas (users randomly lose their memory every time the Load Balancer sends them to another pod).',
    },
  },
];
