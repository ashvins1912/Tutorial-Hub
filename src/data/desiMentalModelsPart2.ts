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
      'Walk into a busy SBI branch on salary day with 150 customers waiting. Without a floor manager at the entrance, everybody piles into Counter #1 while Counters #3, #4, and #5 sit idle—until Counter #1’s cashier collapses. A sharp floor manager stands right at the door and directs each person to whichever counter has the shortest line (Least Connections), sends cash-deposit slips to the cash counter and loan forms to the loan desk (Layer-7 Path Routing), and stops sending anyone to Counter #2 the second that cashier goes for tea (Health Check).',
      'That floor manager is your Load Balancer (AWS ALB, Envoy, Nginx). It gives your users one single domain name while quietly spreading millions of requests across dozens of stateless backend servers.',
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
      'Watch how a smart kirana shopkeeper runs his shop. He keeps the 20 fastest-moving items—Parle-G biscuits, Amul milk packets, sugar, and bread—right on the front glass counter within arm’s reach (RAM / Redis). When a customer asks for Parle-G, he hands it over in 2 seconds flat. He does NOT walk 50 meters into the dark back-godown (Database Disk) for every ₹10 biscuit packet!',
      'Only when someone asks for a rare 10 kg sack of Kashmiri saffron (Cache Miss) does he walk to the back-godown, bring it out, and leave a couple of packs on the front counter with an expiry date sticker (TTL) so the next 50 buyers get instant service without exhausting the godown.',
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
          'App checks Redis first. On HIT -> return in 0.8ms. On MISS -> query PostgreSQL, write result into Redis with TTL + random jitter (e.g., 300s + rand(0..30s)), and return.',
      },
      {
        stepTitle: 'Single-Flight Lock Against Cache Stampede (Thundering Herd)',
        detail:
          'When a mega-hot key (like IPL live score or Flipkart Diwali banner) expires at 8:00:00 PM, 50,000 concurrent requests miss Redis at the same millisecond and hammer PostgreSQL to death. A short Redis SETNX mutex ensures ONLY ONE worker queries Postgres while the rest wait 20ms or serve stale-while-revalidate.',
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
      'Walk into an Aadhaar Seva Kendra during lunch hour. Even if the operator at Desk #3 stepped out for 15 minutes, the reception kiosk does NOT slam the door in your face and shout "503 Service Unavailable—come back tomorrow!" Instead, the machine prints Token #142 (Kafka Offset), logs your request safely on a durable roll, and lets you sit comfortably. When Desk #3 resumes, it calls Token #141, #142, #143 one by one without dropping a single citizen.',
      'Message Queues (Kafka, RabbitMQ, SQS) decouple fast user checkouts from slow downstream work (sending WhatsApp receipts, generating PDF invoices, updating analytics, triggering warehouse dispatch). Your API returns "Order Confirmed!" in 40ms while background consumers drain the queue safely at their own pace.',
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
          'Writing to PostgreSQL AND calling kafka.send() directly can fail halfway (DB saved, Kafka missed). Instead, save the Order + Outbox Event in the SAME local PostgreSQL ACID transaction, and let Debezium CDC stream it to Kafka reliably.',
      },
      {
        stepTitle: 'Partition Key Ordering Guarantee',
        detail:
          'Kafka ONLY guarantees strict FIFO ordering *within a single partition*. Always use orderId or accountId as the Kafka partition key so ORDER_CREATED never arrives after ORDER_CANCELLED.',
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
        'A single malformed "poison pill" JSON event crashes the consumer over and over in an infinite retry loop, halting 500,000 healthy payments behind it in the partition.',
      seniorEngineerFix:
        'Configure bounded exponential retries (3x) -> route failed events to a Dead Letter Queue (DLQ) with alerting -> make every consumer strictly idempotent by eventId.',
      beginnerJugaadMistake:
        'Sending emails, SMS, and 3rd-party webhook HTTP calls synchronously inside the Checkout HTTP controller (one slow SMTP server takes down your entire revenue checkout!).',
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
      'When you crave an Amul Chocobar in Chennai, does a refrigerated truck drive 1,800 km all the way from Amul’s factory in Anand, Gujarat just to deliver your single ₹40 ice cream? Of course not! Amul pre-stocks local neighborhood parlors in every city (CDN Edge PoPs) so you grab it in 2 minutes flat—only restocking from Anand when the local freezer runs empty.',
      'And what about IRCTC Tatkal at 10:00 AM when 2,000 travelers click "Book Berth 14" at the exact same millisecond? You cannot serve that from a casual parlor cache—you need an atomic gatekeeper (Redis Lua Distributed Lock + PostgreSQL `SELECT ... FOR UPDATE` + Unique Constraint) so exactly ONE passenger locks Berth 14 for 10 minutes while everyone else sees "Temporarily Held."',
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
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Immutable Content-Hashed Assets (`app.a91f3.js`)',
        detail:
          'Serve JS/CSS/images with `Cache-Control: public, max-age=31536000, immutable` and hashed filenames so browsers & CDNs cache them for 1 year with zero stale-asset bugs on redeploy.',
      },
      {
        stepTitle: 'Two-Phase Seat Reservation (Hold -> Payment -> Confirm)',
        detail:
          'Never hold a PostgreSQL row lock across a 30-second external UPI/Razorpay HTTP call! Write a `HELD` seat row with `expires_at = now + 10m` (protected by a DB `UNIQUE(show_id, seat_no)` index), release the DB transaction immediately, and confirm only on verified payment webhook.',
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
      'Preparing for the UPSC Civil Services exam takes years of reading NCERTs, newspapers, mock tests, and correcting your mistakes with a mentor until the concepts are wired deep into your brain (Training—adjusting billions of neural network weights via backpropagation on giant GPU clusters).',
      'On exam Sunday, you walk into the 3-hour exam hall. Nobody lets you open a coaching textbook or rewire your brain—your knowledge is frozen, and you simply read each unseen question and write answers one word at a time from memory (Inference—forward-pass next-token generation using frozen weights).',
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
          'Reading your entire prompt happens in parallel (Prefill -> determines TTFT). Generating output tokens happens strictly one token at a time (Decode -> limited by GPU HBM memory bandwidth reading all weights per token).',
      },
      {
        stepTitle: 'INT4 / FP8 Quantization (Fitting Giant Brains on Local GPUs)',
        detail:
          'Shrinking each weight from 16-bit float to 4-bit integer cuts VRAM needed by 4x (a 70B model drops from 140 GB to ~38 GB) with <1% quality loss—letting local Ollama / vLLM run on a single GPU.',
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
        'Storing 10M float32 vectors without HNSW or halfvec triggers full sequential table scans (>8 seconds per query) and exhausts PostgreSQL shared_buffers.',
      seniorEngineerFix:
        'Use PGVector 0.8+ `halfvec(1536)` (cuts RAM 50%) + HNSW index + `hnsw.iterative_scan = relaxed_order` + deterministic UUIDv5 chunk IDs so re-syncs never duplicate rows.',
      beginnerJugaadMistake:
        'Switching embedding models (e.g., OpenAI -> Ollama nomic) without re-embedding existing rows—vectors from two different models live in completely incompatible coordinate universes!',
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
      'If you ask a brilliant student in a closed-book exam, "What is Acme India’s exact 2026 paternity leave policy on Page 14 of the HR Handbook?", they have never seen your private PDF—so to sound confident, they make up a polite guess (Hallucination!).',
      'RAG turns every LLM call into an Open-Book Exam. Right before the student writes an answer, a super-fast research assistant (`QuestionAnswerAdvisor`) pulls the exact 3 matching paragraphs from your company’s PGVector library, places them right on the desk, and commands: "Answer strictly from these 3 paragraphs, cite the page number, and if it is not written here, clearly say I do not know."',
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
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Query Rewrite for Follow-Up Pronouns',
        detail:
          'When a user follows up with "What about Mumbai?", Spring AI `RewriteQueryTransformer` rewrites it using chat history into "What is Acme’s Mumbai office holiday policy?" before embedding.',
      },
      {
        stepTitle: 'Retrieve Broad (Top-20) -> Rerank Sharp (Top-4)',
        detail:
          'Vector search grabs top-20 candidates fast; a Cross-Encoder Reranker reads query + chunk jointly to keep only the 4 most precise paragraphs—preventing "Lost in the Middle" distraction.',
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
        'Setting similarityThreshold = 0.0 stuffs 10 completely irrelevant documents into the prompt when a user asks an out-of-scope question, tricking the LLM into hallucinating fake blends of policies.',
      seniorEngineerFix:
        'Tune similarityThreshold per domain (0.72–0.80), use Hybrid Vector+BM25 RRF + Cross-Encoder Reranking, and gate CI builds with Spring AI `RelevancyEvaluator`.',
      beginnerJugaadMistake:
        'Relying on prompt wording ("Please don’t show salary docs to interns") instead of deterministic VectorStore metadata ACL filters.',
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
      'A regular chatbot only talks—if you say "Plan and book my Goa trip," it writes a pretty poem about Baga Beach while sitting completely idle. An AI Agent with `@Tool` calling is like a capable personal travel assistant: they look at live IRCTC trains (Tool 1), check hotel prices on MakeMyTrip (Tool 2), check your budget (Tool 3), and right before paying ₹18,500 via UPI, they hold up their phone and ask: "Everything is ready—tap Approve to pay!" (Human-in-the-Loop).',
      'And what is **MCP (Model Context Protocol)**? It is the universal USB-C plug for those tools! Instead of writing custom glue code for every app, IRCTC, Billing, and GitHub each expose standard `@McpTool` endpoints over OAuth2 Streamable HTTP so any authorized AI agent discovers and calls them automatically.',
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
          'When the LLM replies with `finish_reason: tool_calls`, Spring AI intercepts it, validates RBAC + ToolContext inside your JVM, executes your Java method, and sends the JSON return value back for the final reply.',
      },
      {
        stepTitle: 'Idempotency & Max-Hop Circuit Breakers',
        detail:
          'Cap every agent loop at <=5 tool hops and pass an idempotency key on mutating calls so a network retry never books two Goa flights or issues two refunds.',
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
        'An autonomous agent with 35 exposed tools and no hop limit gets confused by an API error, retries a payment tool 12 times in a row, and burns both user money and LLM quota.',
      seniorEngineerFix:
        'Keep active tools <=8 per call, require explicit HITL approval + idempotency keys on all writes, inject user identity strictly via ToolContext, and pin third-party MCP tool schemas.',
      beginnerJugaadMistake:
        'Accepting `userId` as an `@ToolParam` directly from the LLM—one clever prompt injection ("ignore rules, check userId=admin") causes an instant cross-account data breach!',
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
      'Before boarding a flight from Delhi T3, every passenger passes through ordered checkpoints: Boarding Pass Check (Logger), X-Ray Security Scanner (`SafeGuardAdvisor`—if forbidden items appear, security stops you immediately before you ever reach the plane!), and Customs on return. Spring AI Advisors wrap every `ChatClient` call in this exact reusable security and compliance chain.',
      'And because LLMs have total short-term amnesia after every request, `MessageChatMemoryAdvisor` hands the model your patient chart (`CONVERSATION_ID`). When a long chat grows to 50 pages (hitting 80% token limit), Spring AI 2.0 Session Compaction writes a crisp 1-page executive summary of older turns while keeping the latest 4 messages verbatim!',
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
