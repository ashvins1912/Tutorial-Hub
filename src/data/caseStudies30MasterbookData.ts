export const CASE_STUDIES_PDF_URL =
  '/assets/aistudio/System_Design_Masterbook_9a1c22b0.pdf';

export type CaseStudyDomainId =
  | 'payments-fintech'
  | 'streaming-media'
  | 'social-messaging'
  | 'commerce-travel-geo'
  | 'productivity-ai'
  | 'cloud-data-infra';

export interface CaseStudyDomainMeta {
  id: CaseStudyDomainId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ScaleMetricItem {
  label: string;
  value: string;
}

export interface ArchitectureNodeItem {
  name: string;
  role: string;
}

export interface TradeoffComparison {
  decision: string;
  chosen: string;
  alternative: string;
  rationale: string;
}

export interface CaseStudyInterviewQa {
  question: string;
  answer: string;
}

export interface RealWorldCaseStudy30 {
  number: number;
  id: string;
  name: string;
  tagline: string;
  domain: CaseStudyDomainId;
  pdfPages: string;
  summary: string;
  functionalReqs: string[];
  nonFunctionalReqs: string[];
  scaleMetrics: ScaleMetricItem[];
  services: ArchitectureNodeItem[];
  dataStores: ArchitectureNodeItem[];
  designChoices: string[];
  tradeoffs: TradeoffComparison[];
  mermaidHld: string;
  interviewQa: CaseStudyInterviewQa[];
  hasDeepDive?: boolean;
}

export interface CapacityEstimatorPreset {
  id: string;
  label: string;
  sourceNote: string;
  totalUsersM: number;
  dauPercent: number;
  actionsPerUserPerDay: number;
  payloadKb: number;
  peakMultiplier: number;
  replicationFactor: number;
  retentionDays: number;
  actionUnit: string;
}

export const CASE_STUDY_DOMAINS: CaseStudyDomainMeta[] = [
  {
    id: 'payments-fintech',
    label: 'Payments & FinTech',
    shortLabel: 'FinTech',
    description: 'Strong-consistency ledgers, ultra-low-latency order engines, and idempotent payment rails.',
  },
  {
    id: 'streaming-media',
    label: 'Streaming & Media',
    shortLabel: 'Media',
    description: 'Adaptive bitrate pipelines, global CDN edge delivery, and real-time SFU video routing.',
  },
  {
    id: 'social-messaging',
    label: 'Social & Messaging',
    shortLabel: 'Social',
    description: 'Hybrid fan-out timelines, persistent WebSocket delivery, and graph-scale feeds.',
  },
  {
    id: 'commerce-travel-geo',
    label: 'Commerce, Travel & Geo',
    shortLabel: 'Commerce & Geo',
    description: 'Seat-locking concurrency, geohash dispatch, catalog search, and high-volume checkout.',
  },
  {
    id: 'productivity-ai',
    label: 'Productivity, Search & AI',
    shortLabel: 'Search & AI',
    description: 'Distributed GPU inference, OT/CRDT collaborative editing, web-scale indexing, and cloud sync.',
  },
  {
    id: 'cloud-data-infra',
    label: 'Cloud & Data Infrastructure',
    shortLabel: 'Infrastructure',
    description: 'Foundational distributed systems: Anycast edge CDNs, commit logs, in-memory stores, and object storage.',
  },
];

export const SYSTEM_DESIGN_FUNDAMENTALS = {
  definition:
    'System design is the process of defining the architecture, components, data flow, and operational trade-offs of a software system so it remains scalable, reliable, fast, and maintainable under real-world traffic.',
  fiveStepProcess: [
    {
      step: 1,
      title: 'Clarify Requirements',
      detail: 'Separate core Functional Requirements (what it does) from Non-Functional Requirements (latency, availability, consistency, durability).',
    },
    {
      step: 2,
      title: 'Estimate Scale',
      detail: 'Compute DAU, read/write QPS, peak surge QPS, daily/annual storage, and network bandwidth using back-of-the-envelope math.',
    },
    {
      step: 3,
      title: 'High-Level Design (HLD)',
      detail: 'Draw the end-to-end architecture: clients, edge/API gateway, stateless microservices, caches, message queues, and primary data stores.',
    },
    {
      step: 4,
      title: 'Detailed Design',
      detail: 'Deep-dive into bottlenecks: database schemas, sharding keys, API contracts, caching eviction, concurrency locks, and async pipelines.',
    },
    {
      step: 5,
      title: 'Trade-offs & Failure Handling',
      detail: 'Defend every architectural decision, compare alternatives, and trace failover, idempotency, backpressure, and observability.',
    },
  ],
  sixStepInterview: [
    {
      step: 1,
      title: 'Clarify Requirements',
      duration: '5 min',
      focus: 'Pin down core features, explicit out-of-scope boundaries, read vs. write ratio, and SLA targets before drawing anything.',
    },
    {
      step: 2,
      title: 'Estimate Scale',
      duration: '5 min',
      focus: 'Derive QPS (daily requests / 86,400), peak multipliers (3x–10x), storage growth over 1–5 years, and egress bandwidth.',
    },
    {
      step: 3,
      title: 'High-Level Design',
      duration: '10 min',
      focus: 'Connect Clients -> API Gateway -> Microservices -> Database, Cache, and Queue; verify core user flows end to end.',
    },
    {
      step: 4,
      title: 'Detailed Design',
      duration: '15 min',
      focus: 'Zoom into the hardest 2–3 subsystems (e.g., seat locking, fan-out, geo-indexing, ledger idempotency, GPU batching).',
    },
    {
      step: 5,
      title: 'Trade-offs & Alternatives',
      duration: '7 min',
      focus: 'Compare SQL vs. NoSQL, push vs. pull, strong vs. eventual consistency, and explain how the design degrades under failures.',
    },
    {
      step: 6,
      title: 'Wrap Up',
      duration: '3 min',
      focus: 'Summarize bottleneck mitigations, monitoring KPIs (p95/p99, error budget), and security/compliance guardrails.',
    },
  ],
  eightBuildingBlocks: [
    { name: 'Client', role: 'Web, iOS, Android, Smart TV, or CLI interface initiating requests and rendering state.' },
    { name: 'API Gateway', role: 'Single entry point for auth, TLS termination, request routing, rate limiting, and protocol translation.' },
    { name: 'Load Balancer', role: 'Distributes inbound L4/L7 traffic across healthy stateless instances with active health checks.' },
    { name: 'Microservices', role: 'Independently deployable domain services owning their business logic and data boundaries.' },
    { name: 'Database (SQL / NoSQL)', role: 'Durable source of truth: relational ACID databases for transactions, wide-column/document stores for massive scale.' },
    { name: 'Cache (Redis)', role: 'Sub-millisecond in-memory store for hot reads, sessions, distributed locks, and rate-limit counters.' },
    { name: 'Message Queue (Kafka / RabbitMQ / SQS)', role: 'Decouples services, absorbs traffic spikes, and powers asynchronous event-driven workflows.' },
    { name: 'CDN (Content Delivery Network)', role: 'Caches static assets, images, video chunks, and map tiles at edge PoPs close to end users.' },
  ],
  pillars: [
    {
      name: 'Scalability',
      target: '10x–100x growth',
      detail: 'Ability to handle increasing traffic, users, and data volume cleanly by adding horizontal capacity without architectural rewrites.',
    },
    {
      name: 'Availability',
      target: '99.9% – 99.999%',
      detail: 'Percentage of time the service responds successfully (99.9% ≈ 8.76 hrs/yr downtime; 99.99% ≈ 52.6 min/yr downtime).',
    },
    {
      name: 'Reliability',
      target: 'Zero silent corruption',
      detail: 'System continues performing its intended function accurately even when hardware fails, networks partition, or dependencies slow down.',
    },
  ],
  sixCommonPatterns: [
    {
      name: 'Caching',
      detail: 'Serve hot reads from memory (cache-aside, write-through, CDN edge) to cut p99 latency and shield primary databases.',
    },
    {
      name: 'Replication',
      detail: 'Maintain synchronized or asynchronous copies across AZs/regions for read scaling, durability, and automated failover.',
    },
    {
      name: 'Sharding',
      detail: 'Horizontally partition large tables across nodes using a well-distributed shard key to eliminate single-node write ceilings.',
    },
    {
      name: 'Load Balancing',
      detail: 'Spread requests using round-robin, least-connections, or consistent hashing while evicting unhealthy nodes automatically.',
    },
    {
      name: 'Rate Limiting',
      detail: 'Protect downstream services from abuse and thundering herds via token bucket, leaky bucket, or sliding window counters.',
    },
    {
      name: 'Asynchronous Processing',
      detail: 'Offload non-critical or slow work (notifications, transcoding, analytics, ledger reconciliation) to durable queues and workers.',
    },
  ],
  capTheorem: {
    summary:
      'In any distributed data store, network partitions (P) are inevitable over real-world links. When a partition occurs, a system must choose between Consistency (CP) and Availability (AP).',
    properties: [
      {
        letter: 'C',
        name: 'Consistency',
        detail: 'Every read receives the most recent committed write or returns an error—never stale data.',
        examples: 'UPI ledger, Stripe payments, IRCTC/BookMyShow seat inventory (CP systems).',
      },
      {
        letter: 'A',
        name: 'Availability',
        detail: 'Every non-failing node returns a timely, non-error response even if it cannot verify the latest global state.',
        examples: 'Social timelines, view counters, live driver GPS pings, DNS caches (AP systems).',
      },
      {
        letter: 'P',
        name: 'Partition Tolerance',
        detail: 'The cluster continues operating despite dropped or delayed messages between network segments.',
        examples: 'Mandatory baseline for all multi-node production systems across racks, AZs, or regions.',
      },
    ],
  },
  quickDesignChecklist8: [
    'Requirements & explicit scope boundaries clarified',
    'Scale & capacity estimation (QPS, peak surge, storage, bandwidth)',
    'High-level architecture diagram drawn end to end',
    'Data model, schema, indexing, and sharding strategy defined',
    'Caching layers, TTLs, and invalidation strategy specified',
    'Scalability, replication, and failover paths designed',
    'Trade-offs articulated and failure modes handled gracefully',
    'Security, encryption, rate limiting, and monitoring planned',
  ],
  capacityFrameworkRows: [
    { metric: 'Total Users', formula: 'Given / assumed registered base', example: '100M users' },
    { metric: 'DAU (Daily Active Users)', formula: '% of Total Users active daily', example: '30% of 100M = 30M DAU' },
    { metric: 'Average QPS', formula: 'Total Requests per Day / 86,400', example: '1B txns / 86,400 ≈ 11,574 (~12K QPS)' },
    { metric: 'Peak QPS', formula: 'Average QPS × Peak Factor (3x–10x)', example: '12K × 10 = 120K peak QPS' },
    { metric: 'Daily / Annual Storage', formula: 'Events/Day × Avg Payload Size (× 365 × RF)', example: '90M × 2 MB = 180 TB/day; 197 PB/yr (3x RF)' },
    { metric: 'Bandwidth', formula: 'Data per Request × QPS', example: '2 MB × 1,042 uploads/s ≈ 2.1 GB/s ingress' },
    { metric: 'Growth Horizon', formula: '2x – 10x headroom over 1–3 years', example: 'Plan shard count and storage tiers for 3–5x' },
  ],
  dataStorageQuickReference: [
    { workload: 'User Profiles & Metadata', calculation: '10M users × 1 KB', result: '~10 GB (fits easily in single SSD / RAM)' },
    { workload: 'Photo & Media Uploads', calculation: '90M photos/day × 2 MB', result: '180 TB/day raw object storage' },
    { workload: 'Application & Audit Logs', calculation: '1K QPS × 1 KB × 86,400 s', result: '~86.4 GB/day compressed stream' },
    { workload: '1-Year Replicated Media', calculation: '180 TB/day × 365 × 3 replicas', result: '~197 PB durable replicated footprint' },
  ],
  commonTradeoffs: [
    {
      decision: 'Database Engine',
      chosen: 'SQL (PostgreSQL / MySQL / Spanner)',
      alternative: 'NoSQL (Cassandra / DynamoDB / MongoDB)',
      rationale: 'Choose SQL for ACID transactions, relational joins, and strong consistency; choose NoSQL for massive write throughput and flexible schemas.',
    },
    {
      decision: 'Caching Layer',
      chosen: 'Redis / CDN Cache',
      alternative: 'Direct Database Reads',
      rationale: 'Caching drops read latency from tens of ms to sub-ms and absorbs spikes, at the cost of cache invalidation complexity and bounded staleness.',
    },
    {
      decision: 'Consistency Model',
      chosen: 'Strong Consistency',
      alternative: 'Eventual Consistency',
      rationale: 'Strong consistency prevents double-debits and double-bookings; eventual consistency maximizes availability and write latency for feeds and telemetry.',
    },
    {
      decision: 'Scaling Strategy',
      chosen: 'Horizontal Scaling (Scale-Out)',
      alternative: 'Vertical Scaling (Scale-Up)',
      rationale: 'Vertical scaling is simpler early on but hits hardware ceilings and SPOF risk; horizontal scaling unlocks elastic growth via stateless tiers and sharding.',
    },
    {
      decision: 'Communication Pattern',
      chosen: 'Asynchronous Queues (Kafka / SQS)',
      alternative: 'Synchronous RPC (REST / gRPC)',
      rationale: 'Sync calls simplify request-response flows; async queues isolate failures, smooth burst loads, and guarantee at-least-once delivery for background work.',
    },
  ] as TradeoffComparison[],
};

export const CAPACITY_ESTIMATOR_PRESETS: CapacityEstimatorPreset[] = [
  {
    id: 'instagram-p4',
    label: 'Instagram Photo Sharing (PDF p. 4)',
    sourceNote: 'Worked back-of-the-envelope example: 100M users, 30% DAU, 3 photos/day at 2 MB each.',
    totalUsersM: 100,
    dauPercent: 30,
    actionsPerUserPerDay: 3,
    payloadKb: 2048,
    peakMultiplier: 3,
    replicationFactor: 3,
    retentionDays: 365,
    actionUnit: 'photos',
  },
  {
    id: 'upi-p5',
    label: 'UPI Real-Time Payments (PDF p. 5)',
    sourceNote: '500M users (50 Cr), 40% DAU (200M), 5 txns/day = 1B txns/day (~11.6K avg QPS, 10x festival peak = ~116K–120K QPS).',
    totalUsersM: 500,
    dauPercent: 40,
    actionsPerUserPerDay: 5,
    payloadKb: 1,
    peakMultiplier: 10,
    replicationFactor: 3,
    retentionDays: 365,
    actionUnit: 'transactions',
  },
  {
    id: 'whatsapp-p9',
    label: 'WhatsApp Messaging (PDF p. 9)',
    sourceNote: '3B users, 50% DAU (1.5B), ~67 msgs/user/day ≈ 100B messages/day at ~1 KB text metadata.',
    totalUsersM: 3000,
    dauPercent: 50,
    actionsPerUserPerDay: 67,
    payloadKb: 1,
    peakMultiplier: 10,
    replicationFactor: 3,
    retentionDays: 30,
    actionUnit: 'messages',
  },
  {
    id: 'amazon-p11',
    label: 'Amazon E-Commerce Orders (PDF p. 11)',
    sourceNote: '500M users, 20% DAU (100M), 1 order/day = 100M orders/day at 5 KB order payload.',
    totalUsersM: 500,
    dauPercent: 20,
    actionsPerUserPerDay: 1,
    payloadKb: 5,
    peakMultiplier: 8,
    replicationFactor: 3,
    retentionDays: 365,
    actionUnit: 'orders',
  },
];

export const UPI_DEEP_DIVE = {
  engineeringProblem:
    'Design a national-scale, real-time inter-bank payment switch capable of settling 1 billion+ instant P2P and P2M transfers per day across hundreds of independent bank core systems with sub-2-second end-to-end latency, 99.99% availability, and zero double-debits.',
  inScope: [
    'Instant P2P (person-to-person) and P2M (merchant QR) transfers',
    'User onboarding, virtual payment address (UPI ID) mapping, and bank account linking',
    'Real-time transaction status queries, payment receipts, and transaction history',
    'Idempotent orchestration, bank timeout reconciliation, and fraud screening',
  ],
  outOfScope: [
    'Internal core banking ledger software inside individual commercial banks',
    'International cross-border FX rails and SWIFT clearing',
    'Consumer credit underwriting, Buy-Now-Pay-Later, and cashback marketing engines',
  ],
  capacityNotes: [
    { label: 'Registered Users', value: '500M (50 Cr)' },
    { label: 'Daily Active Users', value: '200M (40% DAU)' },
    { label: 'Daily Transactions', value: '1B txns / day (5/user)' },
    { label: 'Average QPS', value: '11,574 (~12K QPS)' },
    { label: 'Festival Peak QPS (10x)', value: '~120K QPS' },
    { label: 'Ledger Growth (~1 KB/txn)', value: '1 TB/day · 365 TB/yr' },
  ],
  p2pSteps: [
    { step: 1, actor: 'Payer UPI App', action: 'User scans QR or enters receiver UPI ID, enters amount, and signs request with encrypted UPI PIN + device token.' },
    { step: 2, actor: 'API Gateway -> NPCI Switch', action: 'Gateway authenticates PSP app, enforces rate limits, checks Redis idempotency key (txn_id), and forwards to Payment Orchestrator.' },
    { step: 3, actor: 'Validation & Routing', action: 'Orchestrator resolves receiver VPA to destination bank IFSC/account, runs real-time fraud rules, and writes a PENDING ledger record.' },
    { step: 4, actor: 'Sender (Remitter) Bank', action: 'Switch sends signed debit request to Sender Bank; bank verifies MPIN/balance and atomically debits sender account.' },
    { step: 5, actor: 'Receiver (Beneficiary) Bank', action: 'Upon debit confirmation, Switch routes credit instruction to Receiver Bank to credit merchant or recipient account.' },
    { step: 6, actor: 'Ledger Commit & Confirmation', action: 'Switch transitions transaction status to SUCCESS in ACID SQL database and publishes completion event to Kafka.' },
    { step: 7, actor: 'Real-Time Notifications', action: 'Async notification workers push instant confirmation SMS/app alerts to both sender and receiver within 2 seconds.' },
  ],
  dbTables: [
    {
      table: 'users',
      columns: 'user_id (PK), full_name, mobile_number (UNIQUE), upi_id (UNIQUE), device_fingerprint, kyc_status, created_at',
      notes: 'Sharded by user_id; upi_id -> account mapping aggressively cached in Redis.',
    },
    {
      table: 'accounts',
      columns: 'account_id (PK), user_id (FK), bank_id (FK), masked_account_no, ifsc_code, status, is_primary',
      notes: 'Links a user VPA to one or more verified bank accounts without storing bank balances locally.',
    },
    {
      table: 'transactions',
      columns: 'txn_id (PK / Idempotency Key), sender_acc_id, receiver_acc_id, amount_paise, currency, status, bank_rrn, created_at, updated_at',
      notes: 'Append-friendly ACID ledger partitioned by date + sharded by user_id/bank_id; stores exact integer minor units (paise).',
    },
    {
      table: 'banks',
      columns: 'bank_id (PK), bank_name, ifsc_prefix, switch_endpoint, circuit_state, status, avg_latency_ms',
      notes: 'Registry of connected issuer/acquirer banks with live health status for circuit breaking.',
    },
  ],
  apiEndpoints: [
    {
      method: 'POST',
      path: '/api/v1/pay',
      purpose: 'Initiate an idempotent P2P or P2M payment transfer',
      sample: '{ "txn_id": "UPI20261210991", "payer_vpa": "asha@okaxis", "payee_vpa": "chai@ybl", "amount_paise": 25000, "pin_block": "<enc>" }',
    },
    {
      method: 'GET',
      path: '/api/v1/txn/{id}',
      purpose: 'Check real-time settlement status (PENDING, SUCCESS, FAILED, REVERSED)',
      sample: '{ "txn_id": "UPI20261210991", "status": "SUCCESS", "rrn": "634410982311", "settled_at": "2026-12-10T10:02:14Z" }',
    },
    {
      method: 'POST',
      path: '/api/v1/accounts/link',
      purpose: 'Bind mobile device SIM + bank account and mint virtual payment address',
      sample: '{ "user_id": "u_88412", "bank_id": "HDFC", "device_hash": "sha256:9f2c...", "upi_id": "asha@okhdfc" }',
    },
    {
      method: 'GET',
      path: '/api/v1/txns?user_id={id}&cursor={ts}',
      purpose: 'Paginated transaction history feed served from read replicas',
      sample: '{ "items": [ ... ], "next_cursor": "2026-12-09T18:30:00Z" }',
    },
  ],
  techStack: [
    { layer: 'Core Switch Services', tools: 'Java (Spring Boot) / Go for predictable GC and high concurrency' },
    { layer: 'Transactional Ledger', tools: 'PostgreSQL / MySQL with ACID isolation & multi-AZ synchronous replication' },
    { layer: 'Low-Latency Cache & Idempotency', tools: 'Redis Cluster (VPA resolution, rate limits, txn_id deduplication)' },
    { layer: 'Event Backbone', tools: 'Apache Kafka (async alerts, fraud scoring stream, reconciliation pipeline)' },
    { layer: 'Orchestration & Observability', tools: 'Kubernetes, Prometheus, Grafana, OpenTelemetry, ELK/Loki' },
  ],
  securityCompliance: [
    'Two-Factor Authentication: Hardware-bound device SIM binding + encrypted UPI MPIN per transaction',
    'Transport & Storage Encryption: TLS 1.3 in transit (mutual TLS between PSPs, NPCI, and banks) + AES-256 at rest',
    'Real-Time Fraud & Risk Engine: Velocity checks, abnormal amount/geo anomalies, and receiver blacklist scoring in <40ms',
    'RBI & NPCI Regulatory Compliance: Data localization within India, immutable audit trails, and strict token/PII masking',
  ],
  failureScenarios: [
    {
      failure: 'Microservice Node Crash',
      mitigation: 'Stateless pods behind L7 load balancer auto-restart on Kubernetes; in-flight requests safely retried with same txn_id.',
    },
    {
      failure: 'Primary Database Outage',
      mitigation: 'Multi-region active-active zones (Zone A / Zone B) with synchronous replica promotion and automated DNS/LB failover.',
    },
    {
      failure: 'Bank / NPCI Timeout (Debit succeeded, Credit timed out)',
      mitigation: 'Mark transaction PENDING, trigger exponential backoff status-check job, and run automated T+0 / T+1 settlement reconciliation to credit or auto-reverse.',
    },
    {
      failure: 'Duplicate User Tap / Network Retry',
      mitigation: 'Enforce unique txn_id idempotency lock in Redis + UNIQUE constraint on transactions.txn_id so a transfer can never debit twice.',
    },
    {
      failure: 'Partial Network Partition to a Bank',
      mitigation: 'Per-bank circuit breaker trips quickly to avoid thread starvation, queues deferred status probes in Kafka, and surfaces clear degraded-bank warnings.',
    },
  ],
  monitoringReconciliation: [
    'Golden Signals: Per-bank QPS, p95/p99 latency (<2s SLO), debit/credit success ratio, and pending-txn backlog',
    'Distributed Tracing: OpenTelemetry correlation IDs stitched from PSP app -> Gateway -> Orchestrator -> Bank adapter',
    'Automated Reconciliation: Continuous 15-minute and end-of-day 3-way ledger diff between NPCI switch, Remitter Bank, and Beneficiary Bank',
    'Alerting & Incident Guardrails: Pager alerts on SLA burn rate, bank circuit-open events, or unreconciled variance > 0',
  ],
};

export const THIRTY_CASE_STUDIES: RealWorldCaseStudy30[] = [
  {
    number: 1,
    id: 'upi',
    name: 'UPI — Real-Time Payment System',
    tagline: 'Instant inter-bank P2P & P2M switch at 1B+ transactions/day',
    domain: 'payments-fintech',
    pdfPages: 'pp. 5–7',
    hasDeepDive: true,
    summary:
      'National-scale payment orchestration platform connecting PSP apps and hundreds of banks with strict ACID guarantees, sub-2s settlement, and idempotent retry safety.',
    functionalReqs: [
      'Register users, bind SIM/device, and link bank accounts to a UPI ID (VPA)',
      'Execute instant P2P and merchant QR (P2M) transfers 24×7',
      'Check live account balance and view paginated transaction history',
      'Track PENDING/SUCCESS/FAILED status with automated bank reconciliation',
    ],
    nonFunctionalReqs: [
      '≥99.99% availability with zero planned downtime during festival peaks',
      '≤2 seconds end-to-end p95 transaction latency',
      'Strong consistency (CP): zero double-debits or lost funds',
      'E2E encryption (TLS 1.3 + AES-256), 2FA UPI PIN, and RBI/NPCI compliance',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '500M (50 Cr)' },
      { label: 'Daily Active Users', value: '200M (40%)' },
      { label: 'Daily Txns', value: '1B / day' },
      { label: 'Avg / Peak QPS', value: '~12K / 120K' },
      { label: 'Storage Growth', value: '1 TB/day · 365 TB/yr' },
    ],
    services: [
      { name: 'API Gateway', role: 'mTLS auth, PSP rate limiting, and routing' },
      { name: 'Payment Orchestration Service', role: 'Coordinates debit -> credit state machine and idempotency' },
      { name: 'User & Account Service', role: 'Resolves UPI ID (VPA) to bank account and IFSC' },
      { name: 'Transaction & Recon Service', role: 'Writes ACID ledger entries and resolves bank timeouts' },
      { name: 'Fraud & Notification Workers', role: 'Real-time velocity scoring + async SMS/push alerts' },
    ],
    dataStores: [
      { name: 'PostgreSQL / MySQL (Sharded)', role: 'ACID source of truth for transactions, accounts, and banks' },
      { name: 'Redis Cluster', role: 'Idempotency locks (txn_id), VPA cache, and rate-limit buckets' },
      { name: 'Apache Kafka', role: 'Async notifications, fraud stream, and T+0 reconciliation jobs' },
    ],
    designChoices: [
      'Enforce global idempotency using client-generated txn_id in Redis + DB UNIQUE constraint.',
      'Persist every payment as PENDING before invoking Remitter Bank so crashes never leave untracked money.',
      'Isolate slow commercial banks with per-bank circuit breakers and bounded timeouts.',
      'Run automated 3-way reconciliation (Switch vs. Sender Bank vs. Receiver Bank) to auto-reverse stuck debits.',
    ],
    tradeoffs: [
      {
        decision: 'Ledger Consistency',
        chosen: 'Strong ACID Consistency (SQL)',
        alternative: 'Eventual Consistency (NoSQL)',
        rationale: 'Financial transfers cannot tolerate stale balances or duplicate debits; slight latency overhead is mandatory.',
      },
      {
        decision: 'Settlement vs. Notifications',
        chosen: 'Sync Debit/Credit + Async Kafka Alerts',
        alternative: 'Fully Synchronous End-to-End',
        rationale: 'Keeps core payment path under 2s while SMS, analytics, and audit logs scale independently.',
      },
      {
        decision: 'Bank Timeout Handling',
        chosen: 'PENDING + Async Recon / Reversal',
        alternative: 'Immediate Blind Retry',
        rationale: 'Blind retries risk double debits when a bank commits internally but drops the HTTP response.',
      },
    ],
    mermaidHld: `flowchart LR
  App["UPI App (GPay / PhonePe)"] --> GW["API Gateway + Rate Limiter"]
  GW --> Orch["Payment Orchestrator"]
  Orch --> Redis["Redis (Idempotency & VPA)"]
  Orch --> DB["Sharded ACID SQL Ledger"]
  Orch --> SBank["Sender Bank (Debit)"]
  Orch --> RBank["Receiver Bank (Credit)"]
  Orch --> Kafka["Kafka Event Bus"]
  Kafka --> Recon["Reconciliation & Alerts"]`,
    interviewQa: [
      {
        question: 'How do you guarantee a user is never debited twice if they tap Pay twice on flaky mobile data?',
        answer:
          'Every payment attempt carries a unique idempotency key (txn_id). Before routing to the bank, the Payment Orchestrator atomically claims txn_id in Redis and enforces a UNIQUE primary key in the SQL transactions table. Duplicate requests return the existing transaction status instead of initiating a second debit.',
      },
      {
        question: 'What happens if the Sender Bank debits the money, then times out before the Receiver Bank credits?',
        answer:
          'The transaction stays in PENDING state—never immediately marked FAILED. A background status-inquiry worker polls the Sender Bank with exponential backoff; if debit is confirmed, it either completes the Receiver Bank credit or issues an automated reversal during T+0 reconciliation.',
      },
      {
        question: 'How do you absorb a 10x festival surge (120K QPS) without collapsing?',
        answer:
          'Keep orchestration services stateless behind active-active multi-region load balancers, cache VPA-to-bank mappings in Redis, shard the SQL ledger by user_id/bank_id, decouple notifications/analytics via Kafka, and isolate degraded banks using per-bank circuit breakers.',
      },
      {
        question: 'Why does UPI use SQL instead of an eventually consistent NoSQL store for the core transaction ledger?',
        answer:
          'Payments require strict ACID transactions, unique key constraints, and deterministic state transitions (PENDING -> SUCCESS/FAILED) across audit and reconciliation workflows. Horizontal sharding + read replicas give SQL the required throughput without sacrificing correctness.',
      },
    ],
  },
  {
    number: 2,
    id: 'netflix',
    name: 'Netflix — Video Streaming Platform',
    tagline: 'Global adaptive-bitrate VOD streaming serving ~200 PB/day',
    domain: 'streaming-media',
    pdfPages: 'p. 8',
    summary:
      'Separates the AWS control plane (auth, catalog, personalization) from the Open Connect CDN data plane to stream smooth adaptive-bitrate video globally.',
    functionalReqs: [
      'Ingest studio masters and transcode into multi-resolution adaptive formats',
      'Stream playback seamlessly across TV, web, and mobile devices',
      'Manage user profiles, watchlists, and cross-device resume position',
      'Deliver personalized home rows and genre recommendations',
    ],
    nonFunctionalReqs: [
      'Minimal start-up delay and near-zero rebuffering globally',
      '99.99% playback availability even during regional cloud outages',
      'Massive read-heavy bandwidth efficiency (~200 PB served daily)',
      'DRM content protection and regional licensing enforcement',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '250M+' },
      { label: 'Daily Active Users', value: '100M (40%)' },
      { label: 'Avg HD Video Size', value: '~2 GB' },
      { label: 'Daily Data Served', value: '~200 PB / day' },
    ],
    services: [
      { name: 'Video Ingestion & Transcoder', role: 'Splits masters into GOP chunks and encodes 240p–4K HLS/DASH ladders' },
      { name: 'Playback & Steering Service', role: 'Selects optimal Open Connect CDN edge server per client ISP' },
      { name: 'User & Profile Service', role: 'Handles auth, subscriptions, watch history, and bookmarks' },
      { name: 'Recommendation Service', role: 'Combines offline ML models with real-time session signals' },
    ],
    dataStores: [
      { name: 'Object Storage (Amazon S3)', role: 'Durable master storage for all encoded video/audio/subtitle segments' },
      { name: 'Metadata DB (SQL / Cassandra)', role: 'Catalog metadata, user profiles, and watch-position bookmarks' },
      { name: 'Global CDN (Open Connect)', role: 'ISP-embedded edge appliances caching popular titles overnight' },
    ],
    designChoices: [
      'Use adaptive bitrate streaming (HLS/DASH) so players dynamically switch quality between 240p and 4K based on live bandwidth.',
      'Pre-position popular titles onto ISP edge servers during off-peak hours to slash transit costs and latency.',
      'Split control plane (AWS microservices) from data plane (CDN video byte delivery) so playback survives control-plane hiccups.',
      'Run chunk-level parallel encoding pipelines so a 2-hour 4K title encodes in minutes rather than hours.',
    ],
    tradeoffs: [
      {
        decision: 'Video Master Storage',
        chosen: 'Object Storage (Amazon S3)',
        alternative: 'Self-Managed HDFS',
        rationale: 'S3 provides 11 9s durability, infinite elastic scale, and lower ops overhead than running giant HDFS clusters.',
      },
      {
        decision: 'Streaming Protocol',
        chosen: 'HLS / DASH Adaptive Bitrate',
        alternative: 'Custom TCP/UDP Protocol',
        rationale: 'Standard HTTP chunk delivery works seamlessly through firewalls, CDNs, and every TV/mobile player.',
      },
      {
        decision: 'Recommendations',
        chosen: 'Hybrid Batch + Real-Time ML',
        alternative: 'Pure Batch Overnight Only',
        rationale: 'Batch models handle heavy collaborative filtering cheaply while lightweight real-time signals react to current session clicks.',
      },
    ],
    mermaidHld: `flowchart LR
  Client["TV / Web / Mobile"] --> GW["API Gateway"]
  GW --> UserSvc["User & Profile Service"]
  GW --> RecSvc["ML Recommender"]
  GW --> PlaySvc["Playback Steering"]
  UserSvc --> MetaDB["Catalog & User DB"]
  PlaySvc --> CDN["Global Open Connect CDN"]
  Client -. "HLS/DASH Chunks" .-> CDN
  Ingest["Transcode Pipeline"] --> S3["S3 Master Storage"]
  S3 --> CDN`,
    interviewQa: [
      {
        question: 'How does Netflix avoid buffering when a user moves from Wi-Fi to congested 4G mid-movie?',
        answer:
          'Videos are pre-encoded into 2–6 second segments across multiple bitrates (240p to 4K) via HLS/DASH. The client player continuously measures throughput and buffer health, seamlessly requesting the next segment at a lower bitrate without interrupting playback.',
      },
      {
        question: 'Why does Netflix place Open Connect appliances directly inside ISP data centers?',
        answer:
          'Serving ~200 PB/day over backbone internet transit is prohibitively expensive and congested. Pre-filling ISP-local caches during off-peak hours keeps video traffic one hop away from viewers and cuts transit cost dramatically.',
      },
      {
        question: 'How do you speed up transcoding a newly uploaded 4K film across dozens of device codecs?',
        answer:
          'Split the video at scene/GOP boundaries into independent chunks and fan them out to a distributed worker pool in parallel, then assemble the manifest files once all chunks finish encoding.',
      },
      {
        question: 'How is watch-progress ("Continue Watching") synced without overwhelming the database?',
        answer:
          'Clients send periodic heartbeat checkpoints (e.g., every 30–60 seconds or on pause) to a write-optimized store like Cassandra/DynamoDB, backed by an in-memory cache for fast home-screen hydration.',
      },
    ],
  },
  {
    number: 3,
    id: 'irctc',
    name: 'IRCTC — Railway Ticket Booking System',
    tagline: 'Extreme-burst Tatkal seat locking for 1–2M concurrent users',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 8',
    summary:
      'High-concurrency railway reservation platform that separates read-heavy train search from strongly consistent seat-allocation and payment-verified PNR generation.',
    functionalReqs: [
      'Search trains by origin, destination, date, class, and real-time seat availability',
      'Temporarily lock seats during passenger entry and checkout',
      'Process payments via UPI, cards, and net banking and generate confirmed/waitlist PNR',
      'Support cancellations, automatic RAC/waitlist promotion, and refunds',
    ],
    nonFunctionalReqs: [
      'Handle extreme 10:00 AM / 11:00 AM Tatkal bursts (1–2M concurrent users)',
      'Zero double-allocation of the same berth on the same train segment',
      'Fast train search (<300ms) even when checkout queues are saturated',
      'Graceful payment retry and reconciliation without stranding seats',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '100M+' },
      { label: 'Tatkal Peak Concurrent', value: '1–2M users' },
      { label: 'Daily Bookings', value: '2–5M / day' },
      { label: 'Storage Growth', value: '~5 KB/txn · ~25 GB/day' },
    ],
    services: [
      { name: 'Train Search Service', role: 'Serves schedules, routes, fares, and cached seat counts' },
      { name: 'Booking & Seat-Lock Service', role: 'Acquires TTL seat locks, assigns berths, and generates PNRs' },
      { name: 'Payment Orchestrator', role: 'Interfaces with UPI/card gateways and handles async callbacks' },
      { name: 'Waitlist Promotion Worker', role: 'Recomputes RAC/WL confirmations on cancellations' },
    ],
    dataStores: [
      { name: 'Distributed SQL (PostgreSQL)', role: 'ACID source of truth for bookings, PNR, and berth allocations' },
      { name: 'Redis Cluster', role: '5–10 minute seat locks, virtual waiting queue, and cached availability' },
      { name: 'Message Queue (Kafka)', role: 'Async ticket PDF/SMS generation and payment reconciliation' },
    ],
    designChoices: [
      'Use a virtual waiting room / token queue at the API Gateway during Tatkal window opening to shed excess load.',
      'Hold seats with a strict 5–10 minute TTL lock (Redis + DB pessimistic/optimistic check) so abandoned checkouts release berths automatically.',
      'Model seat inventory per route-segment (station A -> B -> C) so non-overlapping passengers can reuse the same physical berth.',
      'Isolate read-heavy train search on Redis + read replicas so search spikes never starve checkout database connections.',
    ],
    tradeoffs: [
      {
        decision: 'Seat Locking Mechanism',
        chosen: 'Redis TTL Lock + DB Conditional Commit',
        alternative: 'Long-Held DB Row Locks Only',
        rationale: 'Holding DB row locks across slow user payment flows exhausts connection pools; TTL leases + final DB version check scale cleanly.',
      },
      {
        decision: 'Inventory Storage',
        chosen: 'ACID Relational SQL',
        alternative: 'Eventually Consistent NoSQL',
        rationale: 'Strict transactional isolation is essential to prevent assigning two passengers to the exact same berth.',
      },
      {
        decision: 'Availability Search',
        chosen: 'Redis Cache (Short TTL / Event-Updated)',
        alternative: 'Direct Primary DB Query',
        rationale: 'Millions of repeated Tatkal refreshes would melt the primary DB; slightly cached counts verified at lock time keep search fast.',
      },
    ],
    mermaidHld: `flowchart LR
  User["Web / App"] --> GW["API Gateway + Tatkal Queue"]
  GW --> Search["Search Service"]
  GW --> Book["Booking Service"]
  Search --> Redis["Redis Cache & Seat Locks"]
  Book --> Redis
  Book --> SQL["Distributed ACID SQL"]
  Book --> Pay["Payment Gateway Service"]
  Pay --> Kafka["Kafka Recon & PNR Alerts"]`,
    interviewQa: [
      {
        question: 'How do you prevent double-booking when 50,000 users click "Book" on the last 10 Tatkal seats simultaneously?',
        answer:
          'Use an atomic inventory decrement or Redis lock with a 5–10 minute TTL backed by a conditional SQL UPDATE (or SELECT FOR UPDATE / optimistic version check) inside an ACID transaction. Only the first 10 transactions acquire a valid lease; the rest immediately fall into RAC/Waitlist.',
      },
      {
        question: 'What happens if a user pays via UPI, money is debited, but the browser closes before the redirect completes?',
        answer:
          'Never rely solely on browser redirects. The Payment Service listens to server-to-server webhooks and runs a polling reconciliation job against the payment gateway. If the seat lock is still valid, it confirms the PNR; if expired, it initiates an automatic refund.',
      },
      {
        question: 'How do you represent berth availability across intermediate stations (e.g., Delhi -> Agra -> Bhopal -> Mumbai)?',
        answer:
          'Represent each train-date-berth as a segment bitmask (1 bit per leg between consecutive stations). Checking availability for legs i..j is a fast bitwise AND check against 0, and booking sets those bits atomically.',
      },
      {
        question: 'Why does search remain fast even when 1.5M users hammer the site at 10:00 AM sharp?',
        answer:
          'Train routes, fares, and seat counts are served from Redis caches and read replicas completely decoupled from the transactional booking cluster, while rate limiters and bot-mitigation filters block automated scraping bursts.',
      },
    ],
  },
  {
    number: 4,
    id: 'whatsapp',
    name: 'WhatsApp — Real-Time Messaging System',
    tagline: 'End-to-end encrypted chat at 100B+ messages/day',
    domain: 'social-messaging',
    pdfPages: 'p. 9',
    summary:
      'Ultra-efficient persistent WebSocket messaging architecture supporting 1:1 and group chats, delivery receipts, presence heartbeats, and encrypted media via CDN.',
    functionalReqs: [
      'Real-time 1:1 and group messaging with sent/delivered/read receipts',
      'Online presence and "last seen" status updates',
      'Encrypted media sharing (photos, voice notes, video, documents)',
      'Offline message buffering and instant delivery upon reconnect',
    ],
    nonFunctionalReqs: [
      'Sub-100ms real-time message delivery latency',
      '99.99% availability for 1.5B daily active users',
      'End-to-end encryption (Signal protocol) so servers cannot read plaintext',
      'Strict message ordering per conversation and minimal battery/network usage',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '3B+' },
      { label: 'Daily Active Users', value: '1.5B (50%)' },
      { label: 'Daily Messages', value: '100B+ / day' },
      { label: 'Peak Throughput', value: '10–15M msg/sec' },
      { label: 'Media Footprint', value: '10–20 PB+' },
    ],
    services: [
      { name: 'WebSocket Connection Gateway', role: 'Maintains millions of persistent TCP/WS sockets per node' },
      { name: 'Messaging & Routing Service', role: 'Routes envelopes to recipient gateway or offline inbox' },
      { name: 'Presence Service', role: 'Tracks active heartbeats and broadcasts last-seen lazily' },
      { name: 'Media & Notification Services', role: 'Pre-signed S3/CDN encrypted blobs + APNs/FCM push wakeups' },
    ],
    dataStores: [
      { name: 'Cassandra / ScyllaDB', role: 'High-write-throughput partitioned message store & offline queues' },
      { name: 'Redis Cluster', role: 'User-to-gateway session registry and live presence TTL keys' },
      { name: 'S3 / GCS + CDN', role: 'Encrypted media objects served via edge CDN' },
      { name: 'Kafka / RabbitMQ', role: 'Fan-out for group chats and push-notification dispatch' },
    ],
    designChoices: [
      'Maintain persistent bidirectional WebSockets (or MQTT) rather than HTTP polling for minimal latency and battery drain.',
      'Look up recipient gateway node in Redis (`user_id -> ws_server_id`); if offline, persist to Cassandra inbox and send push notification.',
      'Upload encrypted media blobs out-of-band to S3/CDN and transmit only the media URL + decryption key inside the lightweight chat payload.',
      'Use fan-out on write for bounded group sizes (e.g., up to 1,024 members) via async group workers.',
    ],
    tradeoffs: [
      {
        decision: 'Transport Protocol',
        chosen: 'Persistent WebSocket / MQTT',
        alternative: 'HTTP Long Polling',
        rationale: 'Eliminates repeated TCP/TLS handshakes and HTTP header overhead at 10–15M msg/sec.',
      },
      {
        decision: 'Message Storage',
        chosen: 'Wide-Column NoSQL (Cassandra / ScyllaDB)',
        alternative: 'Traditional RDBMS',
        rationale: 'LSM-tree append writes sustain tens of millions of inserts/sec partitioned by conversation_id.',
      },
      {
        decision: 'Presence Storage',
        chosen: 'In-Memory Redis with Heartbeat TTL',
        alternative: 'Disk-Backed Database',
        rationale: 'Presence is ephemeral and changes constantly; Redis TTL keys auto-expire offline users with zero disk thrash.',
      },
    ],
    mermaidHld: `flowchart LR
  Sender["Sender Mobile"] <--> WS1["WS Gateway A"]
  WS1 --> MsgSvc["Messaging Router"]
  MsgSvc --> Redis["Redis Session & Presence"]
  MsgSvc --> Cass["Cassandra Offline Inbox"]
  MsgSvc --> WS2["WS Gateway B"]
  WS2 <--> Recv["Receiver Mobile"]
  Sender -. "Encrypted Blob" .-> S3["S3 + Edge CDN"]
  MsgSvc --> Push["APNs / FCM Push"]`,
    interviewQa: [
      {
        question: 'How does WhatsApp route a message when User A is on Gateway Server 12 and User B is on Gateway Server 847?',
        answer:
          'When a user connects, the gateway registers `user_id -> gateway_id` in Redis. Gateway 12 queries Redis for User B, forwards the message over an internal RPC mesh directly to Gateway 847, and Gateway 847 pushes it down User B’s live socket.',
      },
      {
        question: 'How are sent (1 tick), delivered (2 ticks), and read (blue ticks) receipts implemented?',
        answer:
          'Tick 1 fires when the server persists/accepts the message. Tick 2 fires when the recipient device sends a delivery ACK back to the server. Blue ticks fire when the recipient opens the chat thread and emits a read ACK.',
      },
      {
        question: 'How do you handle a 500-person group chat without blocking the sender?',
        answer:
          'The sender uploads one message to the Group Service, which persists it and publishes a fan-out task to Kafka. Worker pools fetch the member list from cache, route directly to online members’ gateways, and queue offline members’ inboxes in parallel.',
      },
      {
        question: 'Why does WhatsApp keep media separate from text message streams?',
        answer:
          'Sending multi-megabyte videos over WebSocket chat connections causes head-of-line blocking and spikes gateway memory. Uploading encrypted media over HTTP to S3/CDN keeps chat packets tiny (<1 KB) and ultra-fast.',
      },
    ],
  },
  {
    number: 5,
    id: 'uber',
    name: 'Uber — On-Demand Ride Booking System',
    tagline: 'Real-time geospatial matching at 5–10M GPS pings/sec',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 9',
    summary:
      'Geospatially indexed dispatch engine connecting riders and drivers in real time using in-memory geo-grids, ETA routing, dynamic surge pricing, and live trip telemetry.',
    functionalReqs: [
      'Ingest continuous driver GPS locations every 3–5 seconds',
      'Match rider pickup requests to the closest available driver',
      'Compute dynamic ETA, upfront fare estimate, and surge multiplier',
      'Stream live driver route tracking, trip lifecycle, and post-ride payments',
    ],
    nonFunctionalReqs: [
      'Low-latency matching (<1–2s to dispatch offer)',
      'Ingest 5–10M GPS location updates per second globally',
      'Regional isolation so one city outage never impacts other cities',
      'Exact trip billing consistency while allowing eventual consistency on map pins',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '150M+' },
      { label: 'Daily Active Users', value: '30–50M' },
      { label: 'Daily Rides', value: '15–25M / day' },
      { label: 'Peak Requests', value: '1–2M req/min' },
      { label: 'GPS Ingestion', value: '5–10M pings/sec' },
    ],
    services: [
      { name: 'Location Ingestion Service', role: 'Processes high-frequency driver GPS pings into geo-index' },
      { name: 'Dispatch & Matching Service', role: 'Queries nearby hex cells, ranks by road ETA, and locks driver offer' },
      { name: 'Trip & Pricing Service', role: 'Manages trip state machine, surge zones, and fare calculation' },
      { name: 'Payment & Notification Services', role: 'Settles rider charges, driver payouts, and push alerts' },
    ],
    dataStores: [
      { name: 'Geo Store (Redis Geo / H3 Index)', role: 'In-memory spatial index of active drivers partitioned by city/cell' },
      { name: 'PostgreSQL / MySQL', role: 'Durable ACID records for trips, receipts, and driver/rider accounts' },
      { name: 'Apache Kafka', role: 'Streams GPS telemetry to surge analytics, ETA models, and trip audit logs' },
    ],
    designChoices: [
      'Partition driver locations using hexagonal spatial grids (H3) or Geohash cells in Redis for O(1) cell lookups.',
      'Filter top-K candidates by straight-line radius first, then refine top 10 with road-network ETA routing.',
      'Acquire a short 15-second distributed lock on a driver while an offer rings so two riders never get assigned the same car.',
      'Shard dispatch clusters geographically by city/region to keep matching latency local and blast radius small.',
    ],
    tradeoffs: [
      {
        decision: 'Spatial Index Engine',
        chosen: 'In-Memory Redis Geo / H3 Grid',
        alternative: 'Disk-Backed RDBMS PostGIS',
        rationale: '5–10M ephemeral GPS overwrites/sec would overwhelm relational disk indexes; in-memory spatial cells handle high churn effortlessly.',
      },
      {
        decision: 'Driver Matching Cadence',
        chosen: 'Real-Time + Micro-Batch (1–2s Window)',
        alternative: 'Pure Greedy Instant Match',
        rationale: 'A 1–2 second micro-batch lets the dispatcher solve global bipartite matching across nearby riders/drivers, cutting average wait time.',
      },
      {
        decision: 'Consistency Model',
        chosen: 'Eventual for GPS · Strong for Trip Assignment',
        alternative: 'Strong Consistency Everywhere',
        rationale: 'A 2-second-old map pin is harmless, whereas double-assigning one driver to two riders breaks the ride.',
      },
    ],
    mermaidHld: `flowchart LR
  Driver["Driver App (GPS 3s)"] --> GW["API Gateway"]
  Rider["Rider App"] --> GW
  GW --> Loc["Location Service"]
  Loc --> Geo["Redis Geo / H3 Index"]
  GW --> Match["Matching & Dispatch"]
  Match --> Geo
  Match --> Trip["Trip & Surge Service"]
  Trip --> SQL["Trip ACID DB"]
  Trip --> Kafka["Kafka Telemetry & Billing"]`,
    interviewQa: [
      {
        question: 'Why does Uber prefer H3 hexagonal grids over square Geohashes for matching and surge pricing?',
        answer:
          'Every hexagon has 6 equidistant neighbors, avoiding the diagonal distortion and corner-distance mismatch of square grids. This makes k-ring neighbor searches and smooth surge-pricing heatmaps much more accurate.',
      },
      {
        question: 'How do you prevent two nearby riders from matching with the exact same driver at the same millisecond?',
        answer:
          'Before sending an offer to a driver, the Matching Service acquires an atomic Redis lock (`driver_offer:{driver_id}`, TTL 15s). If the driver accepts, the trip commits atomically in SQL; if they decline or time out, the lock expires and the next driver is tried.',
      },
      {
        question: 'How does the system handle 5–10M GPS updates/sec without blowing up database write IOPS?',
        answer:
          'Live driver locations overwrite in-memory spatial shards (Redis/in-memory ring buffers) without hitting disk on every ping. Sampled telemetry is streamed asynchronously via Kafka to cold storage for billing verification and traffic modeling.',
      },
      {
        question: 'How do you compute surge pricing in real time?',
        answer:
          'Aggregate rider search requests (demand) and available driver pings (supply) per H3 cell over sliding 1–2 minute Kafka/Flink windows to compute a smooth, bounded multiplier per neighborhood.',
      },
    ],
  },
  {
    number: 6,
    id: 'instagram',
    name: 'Instagram — Photo Sharing & Social Media',
    tagline: 'Hybrid fan-out feed & 1B+ daily media uploads',
    domain: 'social-messaging',
    pdfPages: 'p. 10',
    summary:
      'Read-heavy visual social network combining object-storage media pipelines, global edge CDNs, and hybrid fan-out timeline assembly for regular and celebrity accounts.',
    functionalReqs: [
      'Upload photos, reels, and stories with filters and captions',
      'Follow/unfollow accounts and browse a personalized ranked home feed',
      'Like, comment, bookmark, and receive real-time activity notifications',
      'Explore trending posts and search users/hashtags',
    ],
    nonFunctionalReqs: [
      'Sub-200ms home feed load with fast progressive image rendering',
      'High availability (AP for feeds/likes) with durable media storage (no lost photos)',
      'Handle celebrity accounts with 100M+ followers without fan-out storms',
      'Scale to 50–100 PB of daily/cumulative media traffic',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '2B+' },
      { label: 'Daily Active Users', value: '500M+' },
      { label: 'Daily Uploads', value: '~1B+ (5MB img / 50MB vid)' },
      { label: 'Storage Scale', value: '50–100 PB+' },
    ],
    services: [
      { name: 'Media Upload & Transcode Service', role: 'Generates thumbnails, WebP/AVIF variants, and adaptive video' },
      { name: 'Social Graph & User Service', role: 'Manages profiles, follows, blocks, and privacy settings' },
      { name: 'Feed Generation & Ranking Service', role: 'Combines precomputed Redis timelines with celebrity pull posts' },
      { name: 'Engagement & Notification Service', role: 'Tracks likes/comments via buffered counters and push alerts' },
    ],
    dataStores: [
      { name: 'Object Storage (S3 / GCS) + CDN', role: 'Immutable photo/video blobs delivered from global edge PoPs' },
      { name: 'PostgreSQL / Cassandra', role: 'Sharded user profiles, posts metadata, and follow edges' },
      { name: 'Redis Cluster', role: 'Precomputed per-user home feed post IDs and hot like counters' },
      { name: 'Apache Kafka', role: 'Async fan-out workers, transcoding jobs, and ranking signals' },
    ],
    designChoices: [
      'Adopt Hybrid Fan-out: push post IDs to followers’ Redis feeds on write for normal users, but pull on read for celebrities (>100K followers).',
      'Store only compact post IDs in Redis feed lists and hydrate post metadata/media URLs in parallel batch reads.',
      'Pre-generate multiple image aspect ratios/resolutions asynchronously on upload so mobile clients fetch exact viewport sizes from CDN.',
      'Batch high-velocity like counters in Redis and flush periodically to persistent DB to avoid hot-row lock contention.',
    ],
    tradeoffs: [
      {
        decision: 'Timeline Assembly',
        chosen: 'Hybrid Fan-out (Push + Celebrity Pull)',
        alternative: 'Pure Fan-out on Write',
        rationale: 'Pure push stalls queues when a 200M-follower celebrity posts; hybrid keeps reads fast while capping write amplification.',
      },
      {
        decision: 'Media Delivery',
        chosen: 'S3/GCS + Multi-Region CDN',
        alternative: 'Self-Hosted App Server Streaming',
        rationale: 'Offloading static image/video bytes to edge CDN cuts origin bandwidth by >90% and speeds up global loads.',
      },
      {
        decision: 'Feed Consistency',
        chosen: 'Eventual Consistency',
        alternative: 'Strong Global Consistency',
        rationale: 'A 1–2 second delay before a friend sees a new post is invisible to users and unlocks massive horizontal availability.',
      },
    ],
    mermaidHld: `flowchart LR
  Client["Mobile / Web"] --> GW["API Gateway"]
  GW --> Media["Media Service"]
  GW --> Feed["Feed Service"]
  Media --> S3["S3 + Global CDN"]
  Media --> Kafka["Kafka Fan-out Bus"]
  Kafka --> Workers["Fan-out Workers"]
  Workers --> Redis["Redis Home Feeds"]
  Feed --> Redis
  Feed --> DB["Sharded Post & Graph DB"]`,
    interviewQa: [
      {
        question: 'Explain the celebrity ("hot key") problem in Instagram feeds and how Hybrid Fan-out solves it.',
        answer:
          'If a celebrity with 100M followers posts a photo, pure fan-out on write would issue 100M Redis updates and lag the entire platform. With Hybrid Fan-out, normal users push post IDs to followers’ caches on write, while celebrity posts are skipped during fan-out and merged dynamically at read time.',
      },
      {
        question: 'How do you generate globally unique, time-sortable post IDs across thousands of shards?',
        answer:
          'Use 64-bit Snowflake-style IDs (41 bits timestamp + shard/machine ID + 12-bit sequence). They are collision-free without central DB coordination and naturally sort chronologically by primary key.',
      },
      {
        question: 'How do you prevent a viral post getting 50,000 likes/second from locking the PostgreSQL posts row?',
        answer:
          'Increment likes in sharded Redis counters (or append to Kafka) and flush aggregated deltas to the persistent database every few seconds, while storing individual `(user_id, post_id)` edges in a partitioned engagement table.',
      },
      {
        question: 'How does Instagram optimize mobile photo load times on slow networks?',
        answer:
          'On upload, workers generate progressive JPEGs/WebP/AVIF at multiple sizes plus tiny base64 blur placeholders. Clients pick the resolution matching their DPR and network speed from the nearest CDN edge.',
      },
    ],
  },
  {
    number: 7,
    id: 'youtube',
    name: 'YouTube — Video Sharing & Streaming',
    tagline: 'User-generated video ingestion & 1–3 EB daily streaming',
    domain: 'streaming-media',
    pdfPages: 'p. 10',
    summary:
      'Massive user-generated video platform supporting resumable multi-GB uploads, distributed DAG transcoding, global edge CDN playback, and ML-driven discovery.',
    functionalReqs: [
      'Resumable chunked video uploads up to tens of GB with progress tracking',
      'Automated transcoding (240p–4K, AV1/VP9/H.264), thumbnails, and closed captions',
      'Adaptive playback, comments, subscriptions, and live view counters',
      'Full-text search and personalized home/up-next recommendations',
    ],
    nonFunctionalReqs: [
      'Serve 1–3 Exabytes of video traffic per day with low startup latency',
      'Zero data loss on uploaded creator videos',
      'Graceful handling of viral videos (extreme read skew)',
      'Fast time-to-publish (low-res 360p ready quickly while 4K finishes async)',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '2.7B+' },
      { label: 'Daily Active Users', value: '1.5B+' },
      { label: 'Daily Uploads', value: '500K–1M (0.5–5 GB avg)' },
      { label: 'Daily Data Served', value: '1–3 EB / day' },
    ],
    services: [
      { name: 'Chunked Upload Service', role: 'Handles resumable uploads directly to raw object storage' },
      { name: 'DAG Transcoding Pipeline', role: 'Splits video by GOP, encodes codecs/resolutions, runs copyright/safety checks' },
      { name: 'Video Playback Service', role: 'Issues signed CDN URLs and adaptive DASH/HLS manifests' },
      { name: 'Recommendation & Search', role: 'Two-stage retrieval + deep ranking ML for feed & Up Next' },
    ],
    dataStores: [
      { name: 'Object Storage (GCS / S3)', role: 'Raw uploads and encoded multi-bitrate video segments' },
      { name: 'MySQL / Vitess / Spanner', role: 'Sharded video metadata, channels, comments, and subscriptions' },
      { name: 'Redis + Global Multi-CDN', role: 'Hot video metadata, view buffers, and edge-cached video chunks' },
    ],
    designChoices: [
      'Use resumable chunked uploads so a dropped Wi-Fi connection at 85% resumes from the last committed chunk.',
      'Build a DAG-based parallel transcoding workflow: publish 360p/720p first so creators can share immediately while 4K encodes in background.',
      'Tier caching aggressively: top 5% viral videos sit in ISP edge RAM/SSD; long-tail videos serve from regional origin storage.',
      'Use two-stage ML recommendation (candidate generation -> deep ranking) to score billions of videos in <100ms.',
    ],
    tradeoffs: [
      {
        decision: 'Transcoding Strategy',
        chosen: 'Async Parallel Batch DAG',
        alternative: 'Real-Time On-the-Fly Transcode',
        rationale: 'On-the-fly transcoding is far too CPU-expensive at 1.5B DAU; pre-encoding popular ladders once amortizes compute across millions of views.',
      },
      {
        decision: 'CDN Strategy',
        chosen: 'Multi-CDN + Edge ISP Peering',
        alternative: 'Single CDN Provider',
        rationale: 'Multi-CDN guarantees regional performance, eliminates single-vendor outages, and improves bandwidth economics.',
      },
      {
        decision: 'View Counter Accuracy',
        chosen: 'Buffered Event Stream + Fraud Dedup',
        alternative: 'Synchronous DB Increment per View',
        rationale: 'Synchronous DB updates bottleneck viral uploads; Kafka + Flink aggregation deduplicates bot views accurately.',
      },
    ],
    mermaidHld: `flowchart LR
  Creator["Creator Client"] --> Up["Resumable Upload Service"]
  Up --> Raw["Raw Object Store"]
  Raw --> DAG["Parallel DAG Transcoder"]
  DAG --> Enc["Encoded Segments Store"]
  Enc --> CDN["Global Edge CDN"]
  Viewer["Viewer Client"] --> GW["API Gateway"]
  GW --> Meta["Vitess / Spanner Metadata"]
  Viewer -. "ABR Video Chunks" .-> CDN`,
    interviewQa: [
      {
        question: 'How does YouTube let a user resume a 4 GB upload after losing internet at 70%?',
        answer:
          'The Upload Service issues a resumable upload session token and splits the file into 5–10 MB chunks with checksums. On reconnect, the client queries the last committed byte offset and resumes uploading only the remaining chunks.',
      },
      {
        question: 'Why are video segments cached differently for a viral music video vs. a 10-view family clip?',
        answer:
          'Video popularity follows a sharp Zipf distribution. Hot videos are replicated to edge CDN PoPs close to users, while cold long-tail videos remain in cheaper origin object storage and are pulled on demand.',
      },
      {
        question: 'How do you keep view counts accurate when a premiere gets 1M concurrent viewers?',
        answer:
          'View heartbeats stream into Kafka rather than hitting the metadata DB. Stream processors deduplicate bot/repeat traffic and write batched count increments to the database every few seconds.',
      },
      {
        question: 'How does the DAG transcoding pipeline minimize time-to-publish?',
        answer:
          'It splits the source video into short GOP chunks, encodes them in parallel across worker nodes, prioritizes low/mid resolutions first so playback goes live fast, and runs audio normalization, thumbnails, and Content ID checks concurrently.',
      },
    ],
  },
  {
    number: 8,
    id: 'amazon',
    name: 'Amazon — E-Commerce Platform',
    tagline: 'Catalog search, atomic inventory, and 50–100M orders/day',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 11',
    summary:
      'End-to-end retail architecture uniting high-speed Elasticsearch product discovery, resilient shopping carts, strong-consistency inventory reservation, and event-driven fulfillment.',
    functionalReqs: [
      'Full-text product search with faceted filters, pricing, and reviews',
      'Persistent shopping cart across guest and logged-in devices',
      'Checkout, inventory reservation, payment capture, and invoice generation',
      'Warehouse fulfillment, shipment tracking, returns, and order notifications',
    ],
    nonFunctionalReqs: [
      'Sub-200ms search & product detail pages at 500K–1M peak QPS',
      'Strong consistency on inventory deduction during flash sales (no overselling)',
      'High availability on browsing & add-to-cart even if downstream billing slows',
      'Global multi-region catalog with 100M+ SKUs',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '500M+' },
      { label: 'Daily Active Users', value: '100M+' },
      { label: 'Daily Orders', value: '50–100M / day' },
      { label: 'Peak QPS', value: '500K–1M QPS' },
      { label: 'Catalog Size', value: '100M+ items · 10–20 PB' },
    ],
    services: [
      { name: 'Search & Catalog Service', role: 'Serves faceted search, SKU specs, seller offers, and media URLs' },
      { name: 'Cart & Checkout Service', role: 'Manages active baskets, promo validation, and Saga orchestration' },
      { name: 'Inventory & Order Service', role: 'Reserves warehouse stock atomically and persists order records' },
      { name: 'Payment & Fulfillment Services', role: 'Captures payments and dispatches warehouse/carrier workflows' },
    ],
    dataStores: [
      { name: 'Elasticsearch', role: 'Inverted full-text index for product titles, filters, and relevance ranking' },
      { name: 'PostgreSQL / MySQL', role: 'ACID source of truth for orders, payments, and warehouse inventory' },
      { name: 'Redis + S3 + Kafka', role: 'Hot SKU/cart cache, product imagery via CDN, and order lifecycle events' },
    ],
    designChoices: [
      'Decouple Search (Elasticsearch synced via CDC/Kafka) from transactional Catalog/Order databases.',
      'Use a Saga pattern (Order Created -> Reserve Inventory -> Charge Payment -> Confirm) with compensating rollbacks if payment fails.',
      'Keep Add-to-Cart highly available (AP) and perform strict inventory reservation at Checkout (CP).',
      'Cache hot product detail pages in Redis/CDN while fetching volatile stock/price snippets asynchronously.',
    ],
    tradeoffs: [
      {
        decision: 'Product Search',
        chosen: 'Elasticsearch Inverted Index',
        alternative: 'SQL LIKE Queries',
        rationale: 'SQL full-table scans collapse on 100M SKUs; Elasticsearch provides sub-50ms tokenized search, typo tolerance, and facet counts.',
      },
      {
        decision: 'Order Fulfillment Flow',
        chosen: 'Sync Checkout + Async Kafka Fulfillment',
        alternative: 'Fully Synchronous Order Pipeline',
        rationale: 'Users get fast checkout confirmation while invoicing, emails, warehouse picking, and analytics run resiliently via Kafka.',
      },
      {
        decision: 'Inventory Consistency',
        chosen: 'Strong Consistency at Checkout',
        alternative: 'Eventual Consistency Only',
        rationale: 'Overselling limited-stock or flash-sale items destroys customer trust and creates costly manual cancellations.',
      },
    ],
    mermaidHld: `flowchart LR
  Buyer["Web / Mobile"] --> GW["API Gateway"]
  GW --> Search["Search Service"] --> ES["Elasticsearch"]
  GW --> Cart["Cart & Order Service"]
  Cart --> Redis["Redis Hot Carts & SKUs"]
  Cart --> SQL["ACID Order & Inventory DB"]
  Cart --> Pay["Payment Service"]
  Cart --> Kafka["Kafka Order Events"]
  Kafka --> Fulfill["Warehouse & Delivery"]`,
    interviewQa: [
      {
        question: 'When should Amazon reserve inventory: on Add-to-Cart or on Checkout?',
        answer:
          'Reserve at Checkout (not Add-to-Cart) with a short TTL hold. Reserving on Add-to-Cart lets bots or window-shoppers lock up entire warehouse inventory without ever paying.',
      },
      {
        question: 'How do you keep Elasticsearch synchronized with updates to product prices and stock in the primary DB?',
        answer:
          'Use Change Data Capture (Debezium -> Kafka) from the Catalog/Inventory DB to stream updates into an indexing worker that batches writes into Elasticsearch within seconds.',
      },
      {
        question: 'How do you prevent flash-sale stock for a single hot SKU from causing database lock contention?',
        answer:
          'Use Redis atomic Lua decrement (`DECR` if > 0) as a fast gatekeeper for flash-sale inventory, or shard inventory buckets across multiple rows/partitions and reconcile asynchronously with the SQL ledger.',
      },
      {
        question: 'What happens in the checkout Saga if inventory is reserved, payment succeeds, but the order-confirm step crashes?',
        answer:
          'Use the Transactional Outbox pattern with idempotent order IDs. A recovery worker replays the pending Saga state machine so the order transitions cleanly to CONFIRMED without charging the customer twice.',
      },
    ],
  },
  {
    number: 9,
    id: 'zomato',
    name: 'Zomato — Food Delivery Platform',
    tagline: 'Hyperlocal restaurant discovery, dispatch & live courier tracking',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 11',
    summary:
      'Three-sided hyperlocal marketplace synchronizing diners, restaurants, and delivery partners with geohash discovery, prep-time-aware rider dispatch, and live order tracking.',
    functionalReqs: [
      'Discover nearby open restaurants, menus, ratings, and dynamic delivery ETAs',
      'Place food orders, send KOT to restaurant tablets, and process payments',
      'Assign nearby delivery partners timed to restaurant preparation completion',
      'Stream live courier location on map and collect post-delivery reviews',
    ],
    nonFunctionalReqs: [
      'Absorb sharp lunch (1 PM) and dinner (8 PM) traffic spikes (100K–300K peak QPS)',
      'Sub-300ms restaurant & menu browsing',
      'Real-time courier tracking updates every 3–5 seconds',
      'Strong consistency on order placement and payment capture',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '100M+' },
      { label: 'Daily Active Users', value: '20–30M' },
      { label: 'Daily Orders', value: '5–10M / day' },
      { label: 'Peak QPS', value: '100K–300K QPS' },
      { label: 'Restaurants', value: '1–2M · 2–5 PB data' },
    ],
    services: [
      { name: 'Restaurant & Menu Service', role: 'Serves geo-filtered outlets, live item availability, and prep times' },
      { name: 'Order Orchestration Service', role: 'Coordinates diner checkout, restaurant acceptance, and status updates' },
      { name: 'Delivery Dispatch Service', role: 'Matches couriers by proximity, batching eligibility, and food prep ETA' },
      { name: 'Tracking & Review Services', role: 'Pushes live courier GPS via WebSocket/SSE and stores diner reviews' },
    ],
    dataStores: [
      { name: 'PostgreSQL / MySQL', role: 'ACID order ledger, menus, restaurant onboarding, and settlements' },
      { name: 'Redis Geo (Geohash / H3)', role: 'Live courier coordinates and cached nearby restaurant lists' },
      { name: 'Kafka + S3', role: 'Order state events, courier GPS stream, and food photography via CDN' },
    ],
    designChoices: [
      'Index both restaurants and active couriers by Geohash/H3 cells in Redis for sub-10ms hyperlocal radius queries.',
      'Time rider assignment using ML-predicted kitchen preparation time so couriers arrive right as food is packed (not 15 min early).',
      'Use WebSockets or Server-Sent Events (SSE) for smooth live order tracking instead of heavy client polling.',
      'Cache read-heavy restaurant menus in Redis with event-driven invalidation whenever a merchant toggles an item out of stock.',
    ],
    tradeoffs: [
      {
        decision: 'Geospatial Querying',
        chosen: 'Redis Geohash / H3 Index',
        alternative: 'Relational DB Bounding-Box Queries',
        rationale: 'Redis handles high-frequency courier moves and lunch/dinner burst lookups orders of magnitude faster than SQL.',
      },
      {
        decision: 'Live Tracking Transport',
        chosen: 'WebSocket / SSE Push',
        alternative: 'Repeated HTTP Polling',
        rationale: 'Push streaming eliminates wasted empty polls across millions of active orders and saves mobile battery.',
      },
      {
        decision: 'Reviews & Catalog Flexibility',
        chosen: 'Document Store / Postgres JSONB',
        alternative: 'Rigid Normalized Schema Only',
        rationale: 'Customizable menu add-ons (toppings, crust, spice levels) and rich reviews map cleanly to flexible document/JSON structures.',
      },
    ],
    mermaidHld: `flowchart LR
  Diner["Diner App"] --> GW["API Gateway"]
  Rider["Courier App"] --> GW
  Rest["Restaurant Tablet"] --> GW
  GW --> RestSvc["Restaurant & Menu"] --> Redis["Redis Geo & Menu Cache"]
  GW --> Order["Order Service"] --> SQL["ACID Orders DB"]
  Order --> Kafka["Kafka Order Events"]
  Kafka --> Dispatch["Delivery Dispatch"] --> Redis
  Dispatch --> Track["WS / SSE Live Tracking"] --> Diner`,
    interviewQa: [
      {
        question: 'How does Zomato calculate an accurate delivery ETA before the user even places the order?',
        answer:
          'ETA = predicted kitchen prep time (based on current active order queue at that restaurant and dish complexity) + courier assignment wait + road travel time from restaurant to diner, adjusted for live rain/traffic conditions.',
      },
      {
        question: 'How do you handle a restaurant marking "Paneer Tikka" out of stock during peak dinner rush?',
        answer:
          'The merchant tablet calls the Menu Service, which updates PostgreSQL and immediately publishes an invalidation event to evict/update the Redis menu cache key. Checkout also re-validates item availability before capturing payment.',
      },
      {
        question: 'How do you safely batch two nearby orders onto one delivery partner?',
        answer:
          'The Dispatch Service scores candidate order pairs within the same H3 neighborhood whose kitchen ready times and drop-off vectors overlap within a strict SLA penalty threshold (e.g., <6 min extra delay).',
      },
      {
        question: 'What happens if a restaurant fails to accept an order within 3 minutes?',
        answer:
          'A delayed timeout event in Kafka/Redis triggers automated escalation (phone IVR call to restaurant); if still unanswered, the Order Service cancels the order and automatically triggers an idempotent refund.',
      },
    ],
  },
  {
    number: 10,
    id: 'google-maps',
    name: 'Google Maps — Maps, Navigation & Location',
    tagline: 'Vector map tiles, shortest-path routing & 5–10M traffic pings/sec',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 12',
    summary:
      'Planet-scale geospatial engine combining pre-rendered/vector tile pyramids on CDN, hierarchical road-graph routing (Contraction Hierarchies), and streaming traffic ETA updates.',
    functionalReqs: [
      'Pan and zoom smoothly across global map tiles (2D, satellite, street labels)',
      'Search places, addresses (geocoding), and nearby points of interest (POI)',
      'Compute optimal turn-by-turn routes (car, transit, walk) with live traffic ETAs',
      'Ingest anonymized crowd-sourced GPS pings to detect congestion and reroute',
    ],
    nonFunctionalReqs: [
      'Sub-100ms map tile rendering across 200–300M DAU',
      'Route calculation under 500ms even across continental distances',
      'Ingest 5–10M real-time location/speed updates per second',
      '99.99% global availability with offline tile caching support',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '1B+' },
      { label: 'Daily Active Users', value: '200–300M' },
      { label: 'Route Requests', value: '5–10B / day' },
      { label: 'Map Tiles Footprint', value: '10–50 PB' },
      { label: 'Traffic Telemetry', value: '5–10M pings/sec' },
    ],
    services: [
      { name: 'Map Tile Service', role: 'Serves hierarchical zoom-level vector/raster tiles via global CDN' },
      { name: 'Routing & ETA Engine', role: 'Runs A* / Contraction Hierarchies over partitioned road graphs' },
      { name: 'Search & Geocoding Service', role: 'Resolves POIs, addresses, and spatial radius queries' },
      { name: 'Traffic Ingestion Pipeline', role: 'Map-matches live GPS streams onto road segments to update edge weights' },
    ],
    dataStores: [
      { name: 'Object Storage (S3/GCS) + CDN', role: 'Immutable zoom-level vector/satellite tiles cached at edge PoPs' },
      { name: 'Partitioned Road Graph Store', role: 'In-memory directed weighted road tiles with shortcut edges' },
      { name: 'Spatial POI Index (S2 / H3 / QuadTree)', role: 'Indexed businesses, addresses, and opening hours' },
      { name: 'Kafka + Stream Processor', role: 'Continuous speed/incident aggregation per road segment' },
    ],
    designChoices: [
      'Serve vector tiles instead of heavy PNG raster tiles for sharp zooming, dynamic labels, dark mode, and 70%+ smaller bandwidth.',
      'Precompute road-graph shortcuts (Contraction Hierarchies / Transit Node Routing) so cross-country routing avoids visiting millions of local streets.',
      'Partition the planet into hierarchical spatial cells (S2/H3/Geohash) so traffic updates only refresh affected regional tiles.',
      'Snapping raw noisy GPS pings to road edges via Hidden Markov Models (map-matching) prevents false congestion from parallel frontage roads.',
    ],
    tradeoffs: [
      {
        decision: 'Map Tile Format',
        chosen: 'Vector Tiles (Client-Side WebGL Render)',
        alternative: 'Pre-Rendered Raster PNG Tiles',
        rationale: 'Vector tiles drastically shrink payload size, rotate cleanly during navigation, and allow dynamic styling without re-rendering petabytes.',
      },
      {
        decision: 'Spatial Indexing',
        chosen: 'Hierarchical S2 / H3 Cells',
        alternative: 'Flat Geohash Strings',
        rationale: 'S2/H3 preserve area and neighbor uniformity near poles and edges, simplifying geofencing and routing tiles.',
      },
      {
        decision: 'Traffic Weight Updates',
        chosen: 'Real-Time Stream + Historical Baseline',
        alternative: 'Batch Updates Only',
        rationale: 'Combining live streaming speeds with historical time-of-day priors keeps ETAs accurate even on quiet roads.',
      },
    ],
    mermaidHld: `flowchart LR
  App["Mobile / Web Client"] --> CDN["Edge CDN (Vector Tiles)"]
  App --> GW["API Gateway"]
  GW --> Search["POI & Geocoding"] --> POI["S2 / H3 Places Index"]
  GW --> Route["Routing Engine (A* / CH)"] --> Graph["Partitioned Road Graph"]
  App -. "GPS Pings" .-> Kafka["Kafka Traffic Stream"]
  Kafka --> Traffic["Map-Matching & Speed Agg"] --> Graph`,
    interviewQa: [
      {
        question: 'Why can’t you run plain Dijkstra’s algorithm directly on the global road graph for every route request?',
        answer:
          'A continental road graph has hundreds of millions of vertices and edges; plain Dijkstra would explore millions of nodes and take seconds. Maps partition the graph into hierarchical routing tiles with precomputed highway shortcuts (Contraction Hierarchies), cutting route latency to tens of milliseconds.',
      },
      {
        question: 'How does Google Maps know a road has a sudden traffic jam within 2 minutes?',
        answer:
          'Anonymized GPS pings stream through Kafka into a map-matching engine that snaps points to road segments, compares current average segment speed against historical free-flow speed, and pushes updated edge weights to the Routing Engine.',
      },
      {
        question: 'How do map tiles work when zooming from world view (zoom 0) down to street level (zoom 20)?',
        answer:
          'Each zoom level quadruples the tile grid (4^z tiles). Tiles are addressed deterministically by `(z, x, y)` coordinates, making them trivially cacheable on edge CDNs and client local storage.',
      },
      {
        question: 'How does ETA stay accurate if an upcoming road has no live drivers right now?',
        answer:
          'The ETA model blends live telemetry with historical speed profiles indexed by road segment, day of week, and 15-minute time bucket, plus ML adjustments for weather and events.',
      },
    ],
  },
  {
    number: 11,
    id: 'spotify',
    name: 'Spotify — Music Streaming Platform',
    tagline: 'Instant audio playback, playlists & ML discovery at 600M+ MAU',
    domain: 'streaming-media',
    pdfPages: 'p. 12',
    summary:
      'Low-latency audio streaming platform engineered for instant song start (<200ms), adaptive 96–320 kbps audio delivery via CDN, offline encryption, and hybrid ML discovery playlists.',
    functionalReqs: [
      'Stream 100M+ tracks and podcasts with instant play and seek',
      'Create, share, and collaboratively edit playlists',
      'Search songs, artists, albums, and lyrics quickly',
      'Generate personalized recommendations (Discover Weekly, Daily Mix) and track royalties',
    ],
    nonFunctionalReqs: [
      'Playback start latency under 200ms',
      'Smooth playback across spotty mobile networks via adaptive bitrates & prefetching',
      '99.99% streaming availability for 200M DAU (10–50B streams/day)',
      'Accurate play-event logging (>30s threshold) for artist royalty payouts',
    ],
    scaleMetrics: [
      { label: 'Total Users (MAU)', value: '600M+' },
      { label: 'Daily Active Users', value: '200M' },
      { label: 'Daily Streams', value: '10–50B+ / day' },
      { label: 'Track Catalog', value: '100M+ tracks' },
      { label: 'Audio Storage', value: '50–100 PB' },
    ],
    services: [
      { name: 'Audio Streaming & CDN Router', role: 'Issues signed edge URLs and adaptive bitrate manifests' },
      { name: 'Playlist & Library Service', role: 'Manages user likes, queues, and collaborative playlists' },
      { name: 'Search Service', role: 'Typo-tolerant prefix & fuzzy search across tracks/artists' },
      { name: 'Recommendation & Royalty Pipeline', role: 'Collaborative + audio-embedding ML and 30s stream accounting' },
    ],
    dataStores: [
      { name: 'S3 / GCS + Global CDN', role: 'Encoded Ogg Vorbis / AAC chunks (96, 160, 320 kbps) at edge' },
      { name: 'PostgreSQL / Cassandra', role: 'User accounts, playlists, and artist metadata' },
      { name: 'Elasticsearch + Kafka', role: 'Track search index and immutable play-event royalty streams' },
    ],
    designChoices: [
      'Prefetch the first 10 seconds of the next queued song in the client buffer so track transitions feel instantaneous.',
      'Encode every track into multiple bitrates (96–320 kbps) and chunked segments so seeking and network switches never stall.',
      'Serve audio bytes exclusively from edge CDNs while keeping control APIs (playlists, playback state) lightweight.',
      'Stream playback events through Kafka to decouple real-time listening from batch royalty settlement and ML retraining.',
    ],
    tradeoffs: [
      {
        decision: 'Audio Quality Delivery',
        chosen: 'Adaptive Bitrate (96–320 kbps HLS/DASH)',
        alternative: 'Fixed 320 kbps Only',
        rationale: 'Adaptive bitrates prevent dropouts on 3G/commute networks while delivering high fidelity on Wi-Fi.',
      },
      {
        decision: 'Recommendation Engine',
        chosen: 'Hybrid Collaborative + Content/Audio ML',
        alternative: 'Collaborative Filtering Only',
        rationale: 'Audio/NLP embeddings solve the cold-start problem for brand-new tracks with zero listener history.',
      },
      {
        decision: 'Catalog Search',
        chosen: 'Elasticsearch with Edge-N-Grams',
        alternative: 'Relational DB LIKE Search',
        rationale: 'Sub-50ms instant-as-you-type search with fuzzy typo handling requires an inverted search index.',
      },
    ],
    mermaidHld: `flowchart LR
  App["Mobile / Desktop / Web"] --> GW["API Gateway"]
  GW --> Play["Playback & Playlist Svc"] --> DB["User & Playlist DB"]
  GW --> Search["Search Service"] --> ES["Elasticsearch"]
  GW --> Rec["Hybrid ML Recommender"]
  App -. "Audio Chunks (96-320k)" .-> CDN["Global Edge CDN"]
  S3["S3 Audio Storage"] --> CDN
  Play --> Kafka["Kafka Play & Royalty Events"]`,
    interviewQa: [
      {
        question: 'How does Spotify achieve near-instant (<200ms) song start when you tap Play?',
        answer:
          'Tracks are split into small chunks cached at ISP-close CDN PoPs, clients aggressively prefetch the opening chunk of upcoming queue items, and playback begins as soon as the first ~200 KB buffer arrives rather than downloading the whole file.',
      },
      {
        question: 'How do you handle artist royalty accounting accurately at billions of streams per day?',
        answer:
          'Clients emit signed playback telemetry events when a track crosses the 30-second threshold. Events land in Kafka with idempotent event IDs, pass through fraud-filtering Flink/Spark jobs, and aggregate into an auditable billing ledger.',
      },
      {
        question: 'How does offline mode work securely without letting users copy raw MP3 files?',
        answer:
          'Downloaded chunks are stored in encrypted local cache bound to a device key with a periodic license lease (e.g., must reconnect once every 30 days to verify active subscription).',
      },
      {
        question: 'How do you sync "Spotify Connect" playback state seamlessly between phone and laptop?',
        answer:
          'Maintain a lightweight per-user active session state (current track, timestamp, active device ID) in Redis and push control commands over persistent WebSocket channels to all signed-in devices.',
      },
    ],
  },
  {
    number: 12,
    id: 'google-drive',
    name: 'Google Drive — Cloud File Storage & Sync',
    tagline: 'Chunked delta sync & 20–50 EB durable cloud storage',
    domain: 'productivity-ai',
    pdfPages: 'p. 13',
    summary:
      'Cross-device cloud file system featuring content-addressed block chunking, delta sync, deduplication, fine-grained ACL sharing, and global metadata consistency.',
    functionalReqs: [
      'Upload, download, organize, and version arbitrary files across web, mobile, and desktop',
      'Automatic delta sync across all linked user devices in near real time',
      'Share files/folders via fine-grained ACLs (Viewer, Commenter, Editor) and links',
      'Offline access with conflict detection and resolution on reconnect',
    ],
    nonFunctionalReqs: [
      'Eleven 9s (99.999999999%) file durability — never lose user data',
      'Strong metadata consistency so folder listings and permissions never drift',
      'Bandwidth efficiency via chunk-level deduplication and delta uploads',
      'Scale to 2B users and 20–50 EB total storage',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '2B+' },
      { label: 'Daily Active Users', value: '500M' },
      { label: 'Files / User', value: '100–300 (~10 MB avg)' },
      { label: 'Total Storage', value: '20–50 EB' },
      { label: 'Daily Uploads', value: '1–5 PB / day' },
    ],
    services: [
      { name: 'Block / Chunk Service', role: 'Splits files into 4 MB hashed chunks, deduplicates, and compresses' },
      { name: 'Metadata Service', role: 'Stores folder hierarchy, file revisions, and chunk manifests' },
      { name: 'Sync & Change-Feed Service', role: 'Tracks revision cursors and notifies linked devices immediately' },
      { name: 'Sharing & ACL Service', role: 'Evaluates inherited folder permissions and link tokens' },
    ],
    dataStores: [
      { name: 'Object Storage (GCS / S3)', role: 'Immutable content-addressed 4 MB file blocks with erasure coding' },
      { name: 'Spanner / Sharded Postgres', role: 'Strongly consistent file tree, revision history, and ACLs' },
      { name: 'Redis + Kafka / PubSub', role: 'Hot metadata/ACL cache and real-time device sync notifications' },
    ],
    designChoices: [
      'Split files into fixed/rolling 4 MB blocks hashed with SHA-256: editing 1 KB of a 500 MB file uploads only 1 changed block (delta sync).',
      'Deduplicate identical content blocks across versions (and securely within tenant boundaries) to save petabytes of storage.',
      'Separate Metadata Service (strongly consistent SQL/Spanner) from Block Storage (direct client-to-GCS pre-signed uploads).',
      'Maintain a per-user monotonic change log cursor so offline desktop clients catch up cleanly on reconnect.',
    ],
    tradeoffs: [
      {
        decision: 'Metadata Database',
        chosen: 'Spanner / Strongly Consistent SQL',
        alternative: 'Eventually Consistent NoSQL',
        rationale: 'Directory moves, version pointers, and ACL revocations require strict transactional consistency to prevent orphaned files or permission leaks.',
      },
      {
        decision: 'Device Sync Trigger',
        chosen: 'Real-Time Push + Change Cursor',
        alternative: 'Periodic Client Polling',
        rationale: 'Push notifications cut sync latency to seconds while eliminating billions of empty poll requests.',
      },
      {
        decision: 'Binary Conflict Handling',
        chosen: 'Fork Conflicted Copy + Version History',
        alternative: 'Last-Write-Wins Overwrite',
        rationale: 'For arbitrary binary files (PDFs, PSDs), silently overwriting another user’s edits causes data loss; preserving both versions is safer.',
      },
    ],
    mermaidHld: `flowchart LR
  Client["Desktop / Web / Mobile"] --> GW["API Gateway"]
  GW --> Meta["Metadata & ACL Service"] --> Spanner["Spanner / Postgres"]
  GW --> Block["Block Chunk Service"] --> GCS["GCS / S3 Block Store"]
  Meta --> PubSub["Pub/Sub / Kafka Change Feed"]
  PubSub --> Sync["Sync Notification Service"] --> Client`,
    interviewQa: [
      {
        question: 'How does delta sync avoid re-uploading an entire 1 GB video when only the metadata header changes?',
        answer:
          'The client splits files into ~4 MB chunks (often using rolling hashes like Rabin fingerprinting) and computes SHA-256 digests. It sends only the digest list to the server, which responds with which chunks are missing; only new chunks are uploaded.',
      },
      {
        question: 'How do you handle two users editing the same offline Word file simultaneously?',
        answer:
          'Each file revision carries an optimistic version number (`etag`/`rev`). The first uploader advances `v1 -> v2`; the second uploader’s `v1` write detects a conflict and saves their upload as a separate conflicted copy while keeping both in version history.',
      },
      {
        question: 'How do you check folder-inherited ACL permissions quickly when a folder is nested 10 levels deep?',
        answer:
          'Use a dedicated authorization graph service (like Google Zanzibar) that precomputes/caches materialized permission tuples in Redis and invalidates affected subtrees asynchronously on ACL changes.',
      },
      {
        question: 'Why are file bytes uploaded directly to GCS/S3 via pre-signed URLs instead of proxying through the Metadata API?',
        answer:
          'Streaming 1–5 PB/day through stateless metadata servers would saturate API memory and network NICs. Pre-signed URLs let clients transfer heavy blocks directly to object storage while metadata servers only coordinate small JSON manifests.',
      },
    ],
  },
  {
    number: 13,
    id: 'bookmyshow',
    name: 'BookMyShow — Movie & Event Ticket Booking',
    tagline: 'Interactive seat-map locking at 1–5M blockbuster surge',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 13',
    summary:
      'Event and cinema ticketing platform combining fast geo-aware showtime discovery with atomic 2–5 minute distributed seat holds and zero double-booking guarantees.',
    functionalReqs: [
      'Browse movies, concerts, venues, and showtimes by city and filters',
      'Display interactive hall seat layouts with real-time available/locked/booked states',
      'Hold selected seats for 2–5 minutes during payment checkout',
      'Confirm booking, issue QR e-ticket, and handle failed-payment seat release',
    ],
    nonFunctionalReqs: [
      'Handle blockbuster release spikes (1–5M concurrent fans)',
      'Strict strong consistency on seat assignment (zero double-booked seats)',
      'Fast showtime catalog search (<200ms)',
      'Automatic lock expiry so abandoned carts never block seats permanently',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '150M+' },
      { label: 'Daily Active Users', value: '10–20M' },
      { label: 'Peak Concurrent', value: '1–5M users' },
      { label: 'Daily Bookings', value: '5–10M / day' },
      { label: 'Venues / Events', value: '5K+ venues · 100K+ events' },
    ],
    services: [
      { name: 'Search & Catalog Service', role: 'City-filtered movie/event discovery and showtime listings' },
      { name: 'Seat-Lock & Booking Service', role: 'Acquires atomic Redis/DB seat locks and commits bookings' },
      { name: 'Payment Service', role: 'Integrates Razorpay/Stripe/UPI with webhook verification' },
      { name: 'Notification & Ticket Service', role: 'Generates QR tickets and sends SMS/email/WhatsApp passes' },
    ],
    dataStores: [
      { name: 'Strong-Consistency SQL DB', role: 'Source of truth for shows, seat_status, and bookings' },
      { name: 'Redis Cluster', role: 'Atomic TTL seat locks (`SET NX PX`), showtime cache, and rate limits' },
      { name: 'Elasticsearch + Kafka', role: 'City/event search index and async ticketing/refund workflows' },
    ],
    designChoices: [
      'Combine Redis `SET NX EX 300` distributed locks for fast contention filtering with a final SQL `UPDATE ... WHERE status = AVAILABLE` version check.',
      'Push live seat-map diffs over WebSockets/SSE for high-demand concerts instead of forcing millions of clients to poll.',
      'Isolate blockbuster events into dedicated virtual waiting queues at the API Gateway.',
      'Always reconcile payment webhooks idempotently before confirming or releasing seats.',
    ],
    tradeoffs: [
      {
        decision: 'Seat Hold Mechanism',
        chosen: 'Redis TTL Lock + SQL Optimistic Commit',
        alternative: 'DB Row Lock Held During Payment',
        rationale: 'Redis TTL handles automatic expiry cleanly and avoids holding open SQL transactions across multi-minute user checkouts.',
      },
      {
        decision: 'Payment Processing',
        chosen: 'Third-Party Gateways (Razorpay / Stripe)',
        alternative: 'In-House Card Acquiring Stack',
        rationale: 'External gateways absorb PCI-DSS compliance, bank integrations, and fraud tooling so engineering focuses on booking scale.',
      },
      {
        decision: 'Search Engine',
        chosen: 'Elasticsearch',
        alternative: 'SQL LIKE Queries',
        rationale: 'Supports instant city, genre, language, and venue filtering under high read loads.',
      },
    ],
    mermaidHld: `flowchart LR
  Fan["Web / Mobile App"] --> GW["API Gateway + Virtual Queue"]
  GW --> Search["Search Service"] --> ES["Elasticsearch"]
  GW --> Book["Booking Service"]
  Book --> Redis["Redis Seat Locks (TTL)"]
  Book --> SQL["Strong-Consistency Seat DB"]
  Book --> Pay["Razorpay / Stripe Gateway"]
  Book --> Kafka["Kafka Ticket & Alerts"]`,
    interviewQa: [
      {
        question: 'How do you guarantee two fans never buy seat G12 for the same showtime?',
        answer:
          'When Fan A selects G12, Booking Service atomically sets a Redis lock with a 5-minute TTL and writes a `LOCKED` reservation row with `lock_expires_at` in SQL using optimistic locking (`version`). Fan B’s attempt sees the lock immediately and is rejected.',
      },
      {
        question: 'What happens if Redis crashes while 50,000 seats are temporarily locked?',
        answer:
          'Because the authoritative reservation state (`status = LOCKED, lock_expires_at`) is also persisted in SQL, the Booking Service falls back to SQL conditional updates and a sweeper job cleans up expired holds—never double-selling seats.',
      },
      {
        question: 'What if a user’s payment succeeds 5 seconds AFTER their 5-minute seat lock expired?',
        answer:
          'The payment callback checks whether the seat is still unclaimed. If unclaimed, it converts the booking to CONFIRMED; if another fan already bought it, the system automatically triggers an idempotent full refund and notifies the user.',
      },
      {
        question: 'How do you prevent scalper bots from locking an entire concert hall?',
        answer:
          'Enforce per-user/account max seat limits (e.g., 6 seats), CAPTCHA/bot challenges at queue entry, IP/device rate limiting at the API Gateway, and require authenticated phone verification before locking.',
      },
    ],
  },
  {
    number: 14,
    id: 'twitter-x',
    name: 'Twitter / X — Real-Time Social Media',
    tagline: '5–10M peak QPS microblogging, fan-out & real-time trends',
    domain: 'social-messaging',
    pdfPages: 'p. 14',
    summary:
      'Ultra-read-heavy real-time broadcasting platform pairing hybrid home-timeline fan-out with streaming trend detection (Kafka + Flink/Spark) and global media CDN.',
    functionalReqs: [
      'Post short tweets with images/videos, replies, reposts, and hashtags',
      'Follow accounts and read chronological or ML-ranked home timelines',
      'Detect and display real-time regional and global trending topics',
      'Search recent tweets and receive instant mention/reply notifications',
    ],
    nonFunctionalReqs: [
      '100:1+ read-to-write ratio (100B+ reads/day vs. 500M–1B tweets/day)',
      'Sub-200ms timeline load at 5–10M peak QPS',
      'Real-time trend freshness within 1–2 minutes of breaking news',
      'Eventual consistency acceptable for timelines and counts',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '500M+' },
      { label: 'Daily Active Users', value: '200–300M' },
      { label: 'Daily Tweets', value: '500M–1B / day' },
      { label: 'Daily Reads', value: '100B+ / day' },
      { label: 'Peak QPS', value: '5–10M QPS' },
    ],
    services: [
      { name: 'Tweet Ingestion Service', role: 'Validates posts, stores tweet records, and emits Kafka events' },
      { name: 'Timeline Fan-out Service', role: 'Pushes normal-user tweets into Redis feeds; merges celebrity pulls' },
      { name: 'Trend Detection Pipeline', role: 'Computes sliding-window hashtag/entity velocity via Kafka + Flink' },
      { name: 'Search & Graph Services', role: 'Earlybird-style inverted tweet search and follower graph' },
    ],
    dataStores: [
      { name: 'Redis Cluster', role: 'In-memory home timeline IDs (top ~800 tweets per active user)' },
      { name: 'Sharded SQL / Manhattan KV', role: 'Tweets, user profiles, and social graph edges' },
      { name: 'S3/GCS + CDN + Kafka', role: 'Media blobs, fan-out queues, and real-time trend stream' },
    ],
    designChoices: [
      'Cache precomputed home timelines in Redis only for active users (logged in within last 30 days) to save massive RAM.',
      'Route celebrity accounts (>50K–100K followers) through pull-on-read and merge with the cached push timeline at request time.',
      'Use Kafka + Flink tumbling/sliding windows with Count-Min Sketch / heavy-hitter algorithms to compute trends without storing every hashtag count in RAM.',
      'Index tweets in an in-memory real-time inverted search index partitioned by time so breaking-news queries return in milliseconds.',
    ],
    tradeoffs: [
      {
        decision: 'Timeline Architecture',
        chosen: 'Hybrid Fan-out (Push + Celebrity Pull)',
        alternative: 'Pure Pull on Every Refresh',
        rationale: 'Pure pull requires querying hundreds of followed accounts on every refresh at 5–10M QPS; hybrid keeps read latency flat.',
      },
      {
        decision: 'Social Graph Storage',
        chosen: 'Sharded KV / Cassandra (Adjacency Lists)',
        alternative: 'Single Graph DB Cluster',
        rationale: 'Simple 1-hop follower/following lookups scale far more predictably in horizontally sharded key-value stores.',
      },
      {
        decision: 'Trend Computation',
        chosen: 'Real-Time Stream (Kafka + Flink)',
        alternative: 'Hourly Batch Spark Job',
        rationale: 'Breaking events define X’s value; hourly batches miss live surges.',
      },
    ],
    mermaidHld: `flowchart LR
  User["Web / Mobile"] --> GW["API Gateway"]
  GW --> Tweet["Tweet Service"] --> DB["Sharded Tweet & Graph DB"]
  Tweet --> Kafka["Kafka Stream"]
  Kafka --> Fanout["Hybrid Fan-out Workers"] --> Redis["Redis Home Timelines"]
  Kafka --> Trend["Flink Trend Engine"] --> TrendCache["Redis Trends"]
  GW --> Feed["Feed Mixer"] --> Redis`,
    interviewQa: [
      {
        question: 'How do you avoid wasting Redis RAM storing precomputed timelines for 250M inactive users?',
        answer:
          'Only maintain active Redis home timelines for users who logged in recently (e.g., within 14–30 days). If a dormant user returns, rebuild their initial timeline lazily via pull-on-read and then promote them back into active fan-out.',
      },
      {
        question: 'How does Twitter detect "Trending Now" topics instead of just listing the most frequent everyday words?',
        answer:
          'Trending measures velocity and anomaly—not raw volume. A Flink stream compares a hashtag’s current 5-minute frequency against its historical moving baseline (z-score/spike ratio) per country/city.',
      },
      {
        question: 'What happens if a user with 50M followers deletes a tweet?',
        answer:
          'Mark the tweet tombstoned in the Tweet Store and cache. When any client hydrates post IDs from their timeline cache, tombstoned IDs are filtered out immediately without needing 50M fan-out deletes.',
      },
      {
        question: 'How does real-time search find a tweet published 2 seconds ago?',
        answer:
          'Every new tweet flows from Kafka into a memory-first inverted index partitioned by recent time buckets, allowing immediate keyword lookup while older partitions compact onto SSDs.',
      },
    ],
  },
  {
    number: 15,
    id: 'chatgpt',
    name: 'ChatGPT — LLM-Based Conversational Platform',
    tagline: 'Token-streaming GPU inference at 50K–200K QPS',
    domain: 'productivity-ai',
    pdfPages: 'p. 14',
    summary:
      'Large-scale LLM serving platform combining SSE token streaming, continuous-batching GPU clusters (vLLM/Triton), KV-cache management, context truncation, and inline safety guardrails.',
    functionalReqs: [
      'Multi-turn conversational sessions with persistent chat history and context memory',
      'Low-latency token-by-token streaming responses (SSE / WebSocket)',
      'Multimodal file/image attachments, code execution, and tool calling',
      'Prompt/response safety moderation, rate limiting, and subscription tier routing',
    ],
    nonFunctionalReqs: [
      'Fast Time-to-First-Token (TTFT <500–800ms) and smooth tokens/sec',
      'Maximize expensive GPU utilization via continuous batching & PagedAttention',
      'Graceful queue shedding and tier-based priority during peak surges',
      'Strict tenant data isolation and compliance logging',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '200M+' },
      { label: 'Daily Active Users', value: '50–100M' },
      { label: 'Daily Requests', value: '1–5B / day' },
      { label: 'Inference QPS', value: '50K–200K QPS' },
      { label: 'Total Storage', value: '100–500 PB' },
    ],
    services: [
      { name: 'API Gateway & Tier Router', role: 'Enforces token-bucket quotas, auth, and model-tier routing' },
      { name: 'Conversation & Context Service', role: 'Loads thread history, trims/summarizes context window, formats prompt' },
      { name: 'Inference Serving Cluster', role: 'vLLM / TensorRT-LLM / Triton GPU pools with continuous batching' },
      { name: 'Safety & Moderation Service', role: 'Pre-checks prompts and streams output guardrail classifiers' },
    ],
    dataStores: [
      { name: 'PostgreSQL / Document Store', role: 'Users, conversation threads, message trees, and billing quotas' },
      { name: 'Redis Cluster', role: 'Active session context cache, token rate limits, and semantic cache' },
      { name: 'S3 / GCS + Kafka', role: 'Uploaded attachments/images and async telemetry/eval pipelines' },
    ],
    designChoices: [
      'Stream generated tokens immediately over Server-Sent Events (SSE) so users read output in <1s rather than waiting 15s for full completion.',
      'Use continuous batching + PagedAttention (vLLM) and KV-cache prefix caching to boost GPU throughput 5–10x.',
      'Separate prefill-heavy GPU pools (compute-bound prompt processing) from decode-heavy pools (memory-bandwidth-bound token generation).',
      'Enforce per-tier token-per-minute (TPM) and request-per-minute (RPM) rate limiters in Redis to prevent noisy neighbors.',
    ],
    tradeoffs: [
      {
        decision: 'Model Serving Infra',
        chosen: 'Self-Hosted GPU Cluster (vLLM / Triton)',
        alternative: 'Third-Party Model API',
        rationale: 'At 50K–200K QPS, dedicated GPU serving yields dramatically lower unit cost, full privacy control, and custom routing.',
      },
      {
        decision: 'Response Delivery',
        chosen: 'Server-Sent Events (SSE) Token Streaming',
        alternative: 'Blocking Full-Response JSON',
        rationale: 'Streaming slashes perceived latency from 10+ seconds to sub-second TTFT and supports mid-generation user cancellation.',
      },
      {
        decision: 'Moderation Pipeline',
        chosen: 'Lightweight Inline Classifiers + Async Audit',
        alternative: 'Heavy Synchronous LLM-as-Judge Only',
        rationale: 'Small distilled classifiers keep guardrail overhead under 20ms while deeper evaluations run asynchronously.',
      },
    ],
    mermaidHld: `flowchart LR
  User["Web / Mobile"] <--> |"SSE Token Stream"| GW["API Gateway + TPM Limiter"]
  GW --> Conv["Conversation & Context Svc"]
  Conv --> DB["Chat History DB"]
  Conv --> Safety["Prompt / Output Guardrails"]
  Safety --> Router["Model & KV-Aware Router"]
  Router --> GPU["GPU Inference Pool (vLLM/Triton)"]
  Conv --> S3["S3 Attachments"]`,
    interviewQa: [
      {
        question: 'How does continuous batching differ from static batching on LLM GPUs?',
        answer:
          'Static batching waits for the longest response in a batch to finish before freeing GPU slots, leaving GPUs idle. Continuous (iteration-level) batching injects new prompts into freed slots after every single decode step, multiplying GPU utilization.',
      },
      {
        question: 'How do you handle a conversation that grows past the model’s context window?',
        answer:
          'The Context Service applies a hybrid policy: keep the system prompt and most recent N turns verbatim, compress older turns into rolling summaries (or retrieve relevant historical turns via vector search), and enforce exact token counting before dispatch.',
      },
      {
        question: 'Why do LLM routers prefer KV-cache-aware (sticky) routing over plain round-robin?',
        answer:
          'Multi-turn chats share an identical long prefix (system prompt + prior messages). Routing follow-up turns to the GPU replica that already holds that prefix in its KV cache skips redundant prefill compute and cuts TTFT sharply.',
      },
      {
        question: 'How do you bill and rate-limit users fairly when one prompt uses 100 tokens and another uses 30,000 tokens?',
        answer:
          'Rate-limit on estimated input tokens before dispatch using a Redis token bucket, then reconcile actual prompt + completion tokens upon stream finish to deduct exact usage.',
      },
    ],
  },
  {
    number: 16,
    id: 'slack',
    name: 'Slack — Team Communication & Collaboration',
    tagline: 'Multi-tenant workspaces, channels & 5–10B msgs/day',
    domain: 'social-messaging',
    pdfPages: 'p. 15',
    summary:
      'Enterprise multi-tenant messaging platform delivering real-time channel & thread broadcasts over WebSockets, full-text message search, file sharing, and webhook/bot integrations.',
    functionalReqs: [
      'Multi-tenant workspaces with public/private channels, DMs, and threaded replies',
      'Real-time message delivery, typing indicators, emoji reactions, and unread badges',
      'Instant full-text search across messages, channels, and uploaded files',
      'Third-party app integrations via OAuth, slash commands, and webhooks',
    ],
    nonFunctionalReqs: [
      'Sub-150ms intra-workspace message fan-out',
      'Strict tenant isolation across enterprise organizations',
      'Durable searchable archive (compliance & eDiscovery retention)',
      '99.99% uptime for distributed global teams',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '50M+' },
      { label: 'Daily Active Users', value: '10–20M' },
      { label: 'Daily Messages', value: '5–10B / day (1–5 KB)' },
      { label: 'File Uploads', value: '10–50M / day' },
      { label: 'Total Storage', value: '100–500 PB' },
    ],
    services: [
      { name: 'Real-Time Gateway (WebSocket)', role: 'Maintains persistent client sockets routed by workspace/channel' },
      { name: 'Channel & Messaging Service', role: 'Persists channel/thread messages and emits fan-out events' },
      { name: 'Search Indexing Service', role: 'Maintains tenant-scoped Elasticsearch indexes for instant search' },
      { name: 'File & Integration Services', role: 'Pre-signed S3 uploads + async webhook/bot event dispatchers' },
    ],
    dataStores: [
      { name: 'Cassandra / Vitess (Sharded by workspace_id)', role: 'High-volume channel messages and thread timelines' },
      { name: 'PostgreSQL', role: 'Workspaces, channel membership, roles, and OAuth app configs' },
      { name: 'Elasticsearch + S3 + Kafka', role: 'Full-text search, file blobs, and webhook/notification pipelines' },
    ],
    designChoices: [
      'Shard message storage and channel servers by `workspace_id` (with special partitioning for giant Enterprise Grid orgs).',
      'Use a channel-pubsub layer so a message sent to `#announcements` fans out efficiently to all subscribed WebSocket gateways.',
      'Track unread counts with per-user `(channel_id -> last_read_ts)` watermarks rather than mutating per-message read flags.',
      'Dispatch third-party webhooks asynchronously through Kafka with dead-letter queues and exponential retries so slow external bots never block chat.',
    ],
    tradeoffs: [
      {
        decision: 'Message Persistence',
        chosen: 'Sharded Cassandra / Vitess',
        alternative: 'Single Postgres Instance',
        rationale: '5–10B daily messages require horizontal write partitioning by `(workspace_id, channel_id, ts)`.',
      },
      {
        decision: 'Webhook Integrations',
        chosen: 'Event-Driven Kafka Workers',
        alternative: 'Synchronous HTTP Calls on Send',
        rationale: 'External third-party webhooks often time out; async queues isolate core messaging from slow customer endpoints.',
      },
      {
        decision: 'Message Search',
        chosen: 'Tenant-Scoped Elasticsearch',
        alternative: 'Database Full-Text LIKE',
        rationale: 'Supports fast filters (`in:#eng from:@sam has:link`) with strict workspace/channel ACL enforcement.',
      },
    ],
    mermaidHld: `flowchart LR
  Client["Desktop / Web / Mobile"] <--> WS["WebSocket Edge Gateway"]
  WS --> ChSvc["Channel & Messaging Svc"]
  ChSvc --> MsgDB["Sharded Message Store"]
  ChSvc --> Kafka["Kafka Event Bus"]
  Kafka --> Fanout["Channel Pub/Sub Router"] --> WS
  Kafka --> ES["Elasticsearch Index"]
  Kafka --> Hooks["Webhook / Bot Workers"]`,
    interviewQa: [
      {
        question: 'How does Slack avoid fan-out meltdowns when someone posts in an #all-company channel with 100,000 employees?',
        answer:
          'Channel gateways use pub/sub fan-out grouped by gateway server rather than per-user RPCs: the Channel Router sends one copy to each WebSocket server hosting members of that channel, and each gateway locally writes to its connected sockets.',
      },
      {
        question: 'How are unread badges computed efficiently without updating 100,000 rows per message?',
        answer:
          'Store only `last_read_ts` per `(user_id, channel_id)` and `latest_msg_ts` per `channel_id`. A channel is unread whenever `latest_msg_ts > last_read_ts`, making badge calculation O(1).',
      },
      {
        question: 'How do you guarantee search results never leak messages from a private channel the user doesn’t belong to?',
        answer:
          'At query time, fetch the user’s authorized `channel_id` list from the cached membership service and attach it as a mandatory filter clause in Elasticsearch before returning hits.',
      },
      {
        question: 'How do you handle a workspace that grows 100x larger than average (hot shard)?',
        answer:
          'Split giant Enterprise Grid workspaces by `(workspace_id, channel_id)` or migrate them onto dedicated isolated database/gateway shards.',
      },
    ],
  },
  {
    number: 17,
    id: 'zoom',
    name: 'Zoom — Video Conferencing Platform',
    tagline: 'Ultra-low-latency WebRTC / SFU media at 400M+ meetings/day',
    domain: 'streaming-media',
    pdfPages: 'p. 15',
    summary:
      'Real-time audio/video communication architecture separating lightweight control signaling from geo-distributed Selective Forwarding Unit (SFU) media servers over UDP/WebRTC.',
    functionalReqs: [
      'Schedule, join, and host 1:1 and multi-party video meetings with screen sharing',
      'Real-time in-meeting chat, reactions, breakout rooms, and host moderation',
      'Adaptive video resolution switching (simulcast/SVC) per participant bandwidth',
      'Cloud meeting recording, transcription, and post-call playback links',
    ],
    nonFunctionalReqs: [
      'End-to-end audio/video glass-to-glass latency <150ms',
      '30–50M peak concurrent participants globally',
      'Resilient to packet loss and jitter (prefer UDP over TCP)',
      'End-to-end or transit DTLS-SRTP media encryption',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '300M+' },
      { label: 'Daily Active Users', value: '50–100M' },
      { label: 'Daily Meetings', value: '400M+ / day' },
      { label: 'Peak Concurrent', value: '30–50M users' },
      { label: 'Bandwidth / User', value: '0.5–3 Mbps · 5–20 PB rec' },
    ],
    services: [
      { name: 'Meeting Signaling Service', role: 'Handles join auth, SDP/ICE negotiation, and optimal zone routing' },
      { name: 'Geo-Distributed Media SFU', role: 'Receives simulcast streams and selectively forwards right layers per viewer' },
      { name: 'Chat & Control Service', role: 'Manages in-call chat, mute controls, and active-speaker metadata' },
      { name: 'Cloud Recording Pipeline', role: 'Composites/encodes streams into MP4 and stores to S3/GCS' },
    ],
    dataStores: [
      { name: 'PostgreSQL / MySQL', role: 'Meeting schedules, users, org policies, and recording metadata' },
      { name: 'Redis Cluster', role: 'Live meeting rosters, SFU zone mapping, and host permissions' },
      { name: 'S3 / GCS + Kafka', role: 'Cloud recordings/transcripts and QoS telemetry/chat event streams' },
    ],
    designChoices: [
      'Use Selective Forwarding Units (SFUs) with Simulcast/SVC instead of heavy MCU server-side transcoding to cut CPU cost and latency.',
      'Transport real-time audio/video over UDP (WebRTC / SRTP) with forward error correction (FEC) and jitter buffers—avoiding TCP head-of-line blocking.',
      'Cascade SFU servers across regions for global meetings so attendees connect to their nearest regional media edge.',
      'Only forward video streams for the visible gallery page and active speakers (pagination) so a 500-person call doesn’t melt client CPUs.',
    ],
    tradeoffs: [
      {
        decision: 'Media Server Topology',
        chosen: 'SFU (Selective Forwarding Unit)',
        alternative: 'MCU (Multipoint Control Unit)',
        rationale: 'MCU decodes and re-encodes every video stream on servers (huge CPU + latency); SFU inspects headers and forwards adaptive layers cheaply.',
      },
      {
        decision: 'Media Transport',
        chosen: 'WebRTC / UDP (with TCP/TURN fallback)',
        alternative: 'TCP / RTMP Only',
        rationale: 'In live calls, a dropped 20ms frame should be skipped immediately; TCP retransmission freezes the entire conversation.',
      },
      {
        decision: 'Regional Deployment',
        chosen: 'Multi-Region Cascaded Media Zones',
        alternative: 'Single Central Region',
        rationale: 'Local edge SFUs minimize RTT and route cross-continent streams over optimized private backbone links.',
      },
    ],
    mermaidHld: `flowchart LR
  P1["Participant A (US)"] <--> |"UDP/WebRTC"| SFU1["US Edge SFU"]
  P2["Participant B (EU)"] <--> |"UDP/WebRTC"| SFU2["EU Edge SFU"]
  SFU1 <--> |"Private Backbone"| SFU2
  P1 --> Sig["Signaling & Auth Svc"]
  Sig --> Redis["Redis Live Roster"]
  Sig --> SQL["Meetings DB"]
  SFU1 --> Rec["Recording Worker"] --> S3["S3 Recordings"]`,
    interviewQa: [
      {
        question: 'Why does Zoom use SFUs instead of peer-to-peer mesh or MCUs for group calls?',
        answer:
          'P2P mesh fails above ~4 participants because each client must upload N-1 streams. MCUs decode and composite all streams centrally, requiring massive server CPU and adding latency. SFUs forward simulcast layers directly with minimal CPU and sub-150ms latency.',
      },
      {
        question: 'How does Simulcast let one participant watch in 1080p while another on weak 4G watches in 240p?',
        answer:
          'Each sender encodes and uploads 2–3 layered resolutions (e.g., 180p, 360p, 720p) to the SFU. The SFU dynamically forwards only the layer each receiver’s bandwidth and thumbnail size needs.',
      },
      {
        question: 'Why is UDP strictly better than TCP for live video conferencing?',
        answer:
          'TCP enforces strict ordered retransmission: a single lost packet stalls all newer audio/video frames behind it (head-of-line blocking). UDP lets the client conceal minor frame loss via FEC/PLC and keep real-time speech flowing.',
      },
      {
        question: 'How does a 1,000-person webinar avoid overwhelming every attendee’s download link?',
        answer:
          'Only active speakers and the ~9–25 thumbnails currently visible on a participant’s screen are subscribed from the SFU; muted off-screen participants send zero video packets.',
      },
    ],
  },
  {
    number: 18,
    id: 'github',
    name: 'GitHub — Code Hosting & Collaboration',
    tagline: '400M+ Git repositories, PR reviews & CI/CD runners',
    domain: 'productivity-ai',
    pdfPages: 'p. 16',
    summary:
      'Developer platform combining content-addressed Git object storage, transactional collaboration workflows (PRs, issues, code reviews), fast code search, and ephemeral CI/CD runner fleets.',
    functionalReqs: [
      'Git clone, push, pull, branch protection, and packfile transfer over SSH/HTTPS',
      'Pull requests, inline code diffs, review approvals, and issue tracking',
      'Event-driven CI/CD pipelines (GitHub Actions) on isolated runners',
      'Fast cross-repository code search and binary release artifact hosting',
    ],
    nonFunctionalReqs: [
      'Zero repository data corruption or lost commits',
      'Fast `git push` / `git clone` at 1–5B Git actions/day',
      'Strict sandbox isolation for untrusted CI/CD code execution',
      'High availability across 100M+ developers and 400M+ repos',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '100M+' },
      { label: 'Daily Active Users', value: '20–30M' },
      { label: 'Repositories', value: '400M+' },
      { label: 'Daily Git Actions', value: '1–5B / day' },
      { label: 'Code Storage', value: '10–50 PB (+5–10 PB/yr)' },
    ],
    services: [
      { name: 'Git Protocol & Storage Service', role: 'Handles SSH/HTTPS packfile negotiation, refs, and fork deduplication' },
      { name: 'Collaboration Service', role: 'Manages pull requests, diffs, issues, and branch protection rules' },
      { name: 'CI/CD Orchestrator (Actions)', role: 'Schedules ephemeral Firecracker/VM runners on push/PR events' },
      { name: 'Code Search & Release Services', role: 'Trigram/Elasticsearch code indexing and CDN release downloads' },
    ],
    dataStores: [
      { name: 'Distributed Git Storage (Replicated SSD + S3/GCS)', role: 'Content-addressed Git blobs/trees/packfiles + cold archive' },
      { name: 'Sharded MySQL / PostgreSQL', role: 'Users, orgs, permissions, PRs, issues, and commit metadata' },
      { name: 'Elasticsearch + Kafka', role: 'Code search index and webhook / CI workflow event bus' },
    ],
    designChoices: [
      'Share immutable Git objects across forks (alternates / object pools) so 10,000 forks of Linux don’t store 10,000 duplicate copies.',
      'Replicate active Git repositories with quorum consensus (e.g., 3 replicas using Raft/Spokes) so pushes survive disk failures with zero lost commits.',
      'Run CI/CD jobs inside single-use ephemeral microVMs (Firecracker) destroyed immediately after each workflow run.',
      'Use trigram-based inverted indexes for sub-second regex and symbol code search across billions of files.',
    ],
    tradeoffs: [
      {
        decision: 'Git Storage Tiering',
        chosen: 'Replicated Local SSD + Object Storage Archive',
        alternative: 'Pure Block Storage Only',
        rationale: 'Local replicated NVMe gives fast packfile generation for active repos while S3/GCS stores LFS binaries and cold backups cheaply.',
      },
      {
        decision: 'CI/CD Runner Isolation',
        chosen: 'Ephemeral MicroVMs (Fresh Per Job)',
        alternative: 'Shared Long-Lived Containers',
        rationale: 'Running untrusted public PR code in shared containers risks kernel escapes and secret leakage across repos.',
      },
      {
        decision: 'Event Bus',
        chosen: 'Apache Kafka',
        alternative: 'Simple In-Memory Broker',
        rationale: 'Push events fan out to CI triggers, webhooks, security scanners, and code indexers with durable replayability.',
      },
    ],
    mermaidHld: `flowchart LR
  Dev["Git CLI / Web"] --> GW["SSH & HTTPS Gateway"]
  GW --> GitSvc["Git Storage Cluster (3x Quorum)"]
  GW --> Collab["PR & Issue Service"] --> SQL["Sharded SQL Metadata"]
  GitSvc --> S3["S3 LFS & Cold Archive"]
  GitSvc --> Kafka["Kafka Push & PR Events"]
  Kafka --> CI["Actions Ephemeral Runners"]
  Kafka --> Search["Code Search Index"]`,
    interviewQa: [
      {
        question: 'How does GitHub avoid storing 50,000 full copies of a 2 GB repository when developers fork it?',
        answer:
          'Because Git objects (blobs, trees, commits) are content-addressed by SHA hash, forks share a common read-only parent object pool (`alternates`). Each fork stores only its unique new commits and branch pointers.',
      },
      {
        question: 'How do you prevent two concurrent `git push` commands to `main` from overwriting each other?',
        answer:
          'Git reference updates use atomic compare-and-swap (CAS) on the branch ref (`old_sha -> new_sha`) replicated across a consensus quorum. If `old_sha` moved, the second push is rejected with a non-fast-forward error.',
      },
      {
        question: 'How do you keep GitHub Actions secure when anyone can open a PR modifying CI scripts?',
        answer:
          'Execute every workflow inside a fresh, network-restricted microVM destroyed right after completion, block untrusted fork PRs from accessing repository secrets, and enforce approval gates for first-time contributors.',
      },
      {
        question: 'Why does standard word-tokenized search struggle on source code, and how do you fix it?',
        answer:
          'Code contains symbols, camelCase identifiers, and regex patterns (`foo_bar->baz()`). Splitting tokens into 3-character trigrams and AST symbols lets the search engine intersect posting lists rapidly for substring and regex queries.',
      },
    ],
  },
  {
    number: 19,
    id: 'google-search',
    name: 'Google Search — Web Search & Retrieval',
    tagline: '100B+ indexed pages & 8–10B sub-second queries/day',
    domain: 'productivity-ai',
    pdfPages: 'p. 16',
    summary:
      'Planet-scale information retrieval pipeline spanning polite distributed web crawling, content deduplication, sharded inverted indexing, and multi-stage PageRank + ML query ranking.',
    functionalReqs: [
      'Continuously crawl, parse, and refresh 100B+ web pages respectfully (robots.txt)',
      'Build and incrementally update a massive sharded inverted index',
      'Return top ranked web results, snippets, and spelling suggestions in <300ms',
      'Provide instant prefix autocomplete as users type',
    ],
    nonFunctionalReqs: [
      'Handle 8–10B queries/day (~100K+ avg QPS) with sub-300ms p95 latency',
      'Index freshness within minutes for breaking news sites',
      'Polite per-domain crawl throttling and spam/duplicate suppression',
      '10–50 PB distributed index with high availability',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '1B+' },
      { label: 'Daily Active Users', value: '500M+' },
      { label: 'Daily Queries', value: '8–10B / day' },
      { label: 'Indexed Pages', value: '100B+ pages' },
      { label: 'Index / Crawl', value: '10–50 PB · 50–200 TB/day' },
    ],
    services: [
      { name: 'Distributed Web Crawler', role: 'URL frontier priority queues, DNS cache, politeness & robots.txt' },
      { name: 'Parser & Deduplicator', role: 'Extracts clean text/links and skips duplicates via SimHash/Bloom filters' },
      { name: 'Inverted Indexing Pipeline', role: 'Maps terms -> document posting lists partitioned across thousands of shards' },
      { name: 'Query & Ranking Engine', role: 'Scatter-gather retrieval + BM25, PageRank, and neural re-ranking' },
    ],
    dataStores: [
      { name: 'Object Storage / Colossus', role: 'Raw crawled HTML pages and snippet caches' },
      { name: 'Sharded Inverted Index (RAM/SSD)', role: 'Document-partitioned posting lists for millisecond lookup' },
      { name: 'Bigtable / Spanner + Trie Cache', role: 'Crawl metadata/PageRank graph and top-K autocomplete tries' },
    ],
    designChoices: [
      'Partition the inverted index by Document ID (rather than Term ID) so every query scatters evenly and stays resilient if one shard slows down.',
      'Use multi-stage ranking: fast BM25 + static PageRank retrieves top ~1,000 candidates per shard, then deep ML models re-rank the final top 50.',
      'Detect near-duplicate scraped pages with SimHash / MinHash so index storage isn’t wasted on mirror sites.',
      'Serve autocomplete from in-memory prefix Tries pre-populated with top-K weighted queries per prefix.',
    ],
    tradeoffs: [
      {
        decision: 'Index Partitioning',
        chosen: 'Document-Partitioned Shards (Scatter-Gather)',
        alternative: 'Term-Partitioned Shards',
        rationale: 'Term partitioning creates hot shards on common words and expensive cross-network posting-list intersections.',
      },
      {
        decision: 'Ranking Pipeline',
        chosen: 'Hybrid Lexical (BM25) + PageRank + ML Re-Ranker',
        alternative: 'Pure BM25 Keyword Matching',
        rationale: 'BM25 alone is easily gamed by keyword stuffing; PageRank authority and neural semantic models surface trustworthy answers.',
      },
      {
        decision: 'Crawl Scheduling',
        chosen: 'Priority Frontier by Change Frequency',
        alternative: 'Uniform Round-Robin Crawl',
        rationale: 'News homepages change every minute while archival PDFs rarely change; adaptive scheduling maximizes freshness per crawl byte.',
      },
    ],
    mermaidHld: `flowchart LR
  Web["World Wide Web"] --> Crawl["Distributed Crawler"]
  Crawl --> Raw["Raw Page Store"]
  Raw --> Parse["Parse & SimHash Dedup"]
  Parse --> Index["Sharded Inverted Index"]
  User["Search Client"] --> GW["Query Aggregator"]
  GW --> Cache["Query & Trie Cache"]
  GW --> |"Scatter-Gather"| Index
  Index --> Rank["PageRank + ML Re-Ranker"] --> GW`,
    interviewQa: [
      {
        question: 'Why does a web search engine shard its inverted index by Document ID instead of Term ID?',
        answer:
          'With document-based sharding, each shard holds a complete mini-index for a slice of web pages. Multi-word intersections happen locally inside each shard with zero cross-shard posting transfers, and every query balances load evenly across the fleet.',
      },
      {
        question: 'How does the crawler avoid accidentally DDoSing a small blog or getting stuck in an infinite calendar trap?',
        answer:
          'The URL Frontier groups URLs into per-host politeness queues with strict minimum delays, respects `robots.txt`, caps URL depth/patterns to detect traps, and deduplicates seen URLs via Bloom filters.',
      },
      {
        question: 'How does Search return answers in <200ms across 100B+ pages?',
        answer:
          'Hot queries hit an edge result cache (~30–40% hit rate). Cache misses scatter-gather across document shards in parallel, scanning high-authority ("tier 1") index partitions in RAM first and cutting off tail shards if enough top results are found.',
      },
      {
        question: 'How is Google Autocomplete designed to suggest completions on every keystroke?',
        answer:
          'Build an in-memory distributed Trie (prefix tree) where each node caches its top 5–10 most popular completions aggregated offline from query logs, refreshed periodically via streaming frequency counts.',
      },
    ],
  },
  {
    number: 20,
    id: 'linkedin',
    name: 'LinkedIn — Professional Networking',
    tagline: '1B+ member graph, 1st/2nd/3rd degree connections & jobs',
    domain: 'social-messaging',
    pdfPages: 'p. 17',
    summary:
      'Professional identity and career network combining multi-hop social-graph traversal, ML-ranked professional feeds, job marketplace matching, and recruiter search.',
    functionalReqs: [
      'Create rich professional profiles (experience, skills, endorsements, recommendations)',
      'Connect with peers and compute 1st, 2nd, and 3rd degree connection badges + mutual counts',
      'Publish posts/articles and browse an ML-ranked professional feed',
      'Search and apply to jobs with personalized candidate-to-role matching',
    ],
    nonFunctionalReqs: [
      'Sub-100ms degree-of-separation and mutual-connection lookup across 1B members',
      'Fast faceted people and job search (50–100M job searches/day)',
      'High availability globally with strong consistency on connection invitations',
      '100–500 PB cumulative profile, media, and analytics footprint',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '1B+' },
      { label: 'Daily Active Users', value: '100–200M' },
      { label: 'Daily Posts', value: '10–30M / day' },
      { label: 'Job Searches', value: '50–100M / day' },
      { label: 'Storage Scale', value: '100–500 PB' },
    ],
    services: [
      { name: 'Profile & Identity Service', role: 'Serves member resumes, skills, company pages, and edits' },
      { name: 'Economic Graph Service', role: 'Computes 1st/2nd/3rd degree distance and mutual connections' },
      { name: 'Feed & Ranking Service', role: 'Blends connection updates, viral likes, and creator posts' },
      { name: 'Jobs & Recruiter Search', role: 'Matches candidates to openings using Elasticsearch + ML embeddings' },
    ],
    dataStores: [
      { name: 'In-Memory Graph Engine (LIQUID / Neo4j)', role: 'Fast adjacency-set intersections for multi-hop connection degrees' },
      { name: 'PostgreSQL / Espresso', role: 'Sharded member profiles, job listings, and application records' },
      { name: 'Elasticsearch + Kafka + S3', role: 'People/job search, activity pipelines, and media assets' },
    ],
    designChoices: [
      'Use bidirectional BFS (intersecting User A’s 1-hop set with User B’s 1-hop set in RAM) to compute 2nd-degree and mutual connections in milliseconds.',
      'Combine hybrid feed fan-out with ML engagement ranking (unlike pure chronological feeds, LinkedIn heavily ranks "Alice commented on Bob’s post").',
      'Index member skills, titles, locations, and job descriptions in Elasticsearch + vector embeddings for semantic job recommendations.',
      'Use Kafka (originally invented at LinkedIn!) as the unified backbone for feed updates, profile views, search indexing, and analytics.',
    ],
    tradeoffs: [
      {
        decision: 'Connection Graph Store',
        chosen: 'Dedicated Graph / In-Memory Adjacency Store',
        alternative: 'Self-Joining Relational SQL Tables',
        rationale: '2-hop and 3-hop SQL self-joins explode exponentially at 1B nodes; specialized compressed adjacency sets in RAM execute in single-digit ms.',
      },
      {
        decision: 'Feed Generation',
        chosen: 'Hybrid Fan-out + ML Relevance Ranker',
        alternative: 'Pure Chronological Fan-out',
        rationale: 'Professional networks have sparse posting frequency; ML ranking surfaces relevant 2nd-degree career insights.',
      },
      {
        decision: 'Job & People Search',
        chosen: 'Elasticsearch + Vector Matching',
        alternative: 'Relational LIKE Queries',
        rationale: 'Supports complex boolean recruiter filters, skill synonyms, and instant autocomplete.',
      },
    ],
    mermaidHld: `flowchart LR
  Member["Web / Mobile"] --> GW["API Gateway"]
  GW --> Prof["Profile & Jobs Svc"] --> DB["Sharded Profile & Job DB"]
  GW --> Graph["Graph Service (1st/2nd/3rd)"] --> GraphDB["In-Memory Graph Store"]
  GW --> Search["People & Job Search"] --> ES["Elasticsearch"]
  Prof --> Kafka["Kafka Event Backbone"]
  Kafka --> Feed["ML Feed & Notification Workers"]`,
    interviewQa: [
      {
        question: 'How does LinkedIn instantly show "2nd degree · 14 mutual connections" on every profile card?',
        answer:
          'Each member’s sorted 1st-degree connection list is stored in compressed in-memory graph shards. To check 2nd-degree and mutual counts between A and B, the Graph Service fetches both sorted arrays and runs a fast O(N+M) set intersection in RAM.',
      },
      {
        question: 'Why did LinkedIn invent Apache Kafka, and what role does it play in this architecture?',
        answer:
          'LinkedIn needed a single durable, high-throughput pub/sub log to feed search indexing, "Who Viewed Your Profile", feed updates, job alerts, and offline Hadoop/ML pipelines without fragile point-to-point integrations.',
      },
      {
        question: 'How do you generate "People You May Know" (PYMK) for 1B members without blowing up online latency?',
        answer:
          'Compute PYMK candidates offline via batch graph jobs (triangles/common neighbors, shared employer/school, imported contacts), score them with ML, and cache top candidates in a fast key-value store for online reads.',
      },
      {
        question: 'How does job search handle synonyms like "SWE" matching "Software Engineer"?',
        answer:
          'Maintain a curated taxonomy/skills graph and dense text embeddings alongside Elasticsearch so queries expand canonical titles and skills automatically.',
      },
    ],
  },
  {
    number: 21,
    id: 'airbnb',
    name: 'Airbnb — Home Rental & Travel',
    tagline: 'Geo + date availability search & zero double-bookings',
    domain: 'commerce-travel-geo',
    pdfPages: 'p. 17',
    summary:
      'Global two-sided hospitality marketplace pairing complex geo + date-range + amenity search with strongly consistent calendar-night locking and escrow payment settlements.',
    functionalReqs: [
      'Hosts publish listings with photos, dynamic nightly pricing, and availability calendars',
      'Guests search by map bounding box, check-in/check-out dates, guests, and amenities',
      'Book listings instantly (or via host approval) with zero overlapping stays',
      'In-app host-guest messaging, escrow payments, payouts, and two-way reviews',
    ],
    nonFunctionalReqs: [
      'Sub-300ms geo + date availability search across 10M+ listings',
      'Strong ACID consistency on calendar bookings (never double-book a home)',
      'High availability for browsing (50–200M searches/day vs. 1–5M bookings/day)',
      'Global multi-currency payments and fraud/trust verification',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '500M+' },
      { label: 'Daily Active Users', value: '50–100M' },
      { label: 'Active Listings', value: '10M+' },
      { label: 'Daily Bookings', value: '1–5M / day' },
      { label: 'Daily Searches', value: '50–200M · 50–200 PB' },
    ],
    services: [
      { name: 'Search & Geo-Ranking Service', role: 'Queries Elasticsearch by map bbox, open dates, price, and ML rank' },
      { name: 'Listing & Calendar Service', role: 'Owns listing specs, nightly rates, and blocked-date bitmasks' },
      { name: 'Booking & Escrow Service', role: 'Atomically locks date ranges and orchestrates payment holds' },
      { name: 'Messaging & Review Services', role: 'Real-time host-guest chat and blind double-review publication' },
    ],
    dataStores: [
      { name: 'PostgreSQL / MySQL (Sharded)', role: 'ACID source of truth for bookings, calendar nights, and payouts' },
      { name: 'Elasticsearch (Geo + Dates)', role: 'Spatial bounding-box + date-availability search index' },
      { name: 'Redis + S3 + Kafka', role: 'Hot listing cache, high-res property photos via CDN, and CDC sync' },
    ],
    designChoices: [
      'Represent each listing’s 365-day availability as compact rows (`listing_id, date, status`) in ACID SQL with a UNIQUE constraint on `(listing_id, date)` to make double-booking impossible at the DB layer.',
      'Sync booked/unblocked dates asynchronously via CDC + Kafka into Elasticsearch so search filters out unavailable homes quickly.',
      'Hold guest funds in escrow until 24 hours after check-in before releasing host payouts to protect against listing fraud.',
      'Re-verify exact date availability and total price against the ACID SQL database at final checkout (never trust cached search results).',
    ],
    tradeoffs: [
      {
        decision: 'Booking Consistency',
        chosen: 'Strong ACID SQL (`UNIQUE(listing_id, date)`)',
        alternative: 'Eventual Consistency NoSQL',
        rationale: 'Double-booking a family’s vacation home is catastrophic; read-heavy search can tolerate 2-second eventual freshness, checkout cannot.',
      },
      {
        decision: 'Geo + Date Search',
        chosen: 'Elasticsearch Geo-Bounding-Box Index',
        alternative: 'SQL Range + Spatial Joins',
        rationale: 'Elasticsearch combines polygon filtering, open-date masks, amenities, and ML relevance scoring in <150ms.',
      },
      {
        decision: 'Payment Rails',
        chosen: 'Multi-PSP (Stripe / Adyen / Razorpay) + Internal Ledger',
        alternative: 'Single Payment Processor',
        rationale: 'Global travel spans 200+ regions and currencies; multi-PSP routing raises auth rates and covers local payment methods.',
      },
    ],
    mermaidHld: `flowchart LR
  Guest["Guest App / Web"] --> GW["API Gateway"]
  GW --> Search["Geo + Date Search"] --> ES["Elasticsearch"]
  GW --> Book["Booking Service"] --> SQL["ACID Booking & Nightly Calendar DB"]
  Book --> Pay["Escrow Payment & Payouts"]
  SQL --> |"CDC"| Kafka["Kafka Availability Events"]
  Kafka --> ES
  Kafka --> Notify["Chat & Alerts"]`,
    interviewQa: [
      {
        question: 'How do you guarantee two guests cannot book overlapping ranges (e.g., May 10–14 and May 12–16) for the same home?',
        answer:
          'Store one row per `(listing_id, date)` with a composite UNIQUE key (or a PostgreSQL `EXCLUDE USING gist` date-range constraint). Inside a single SQL transaction, lock/insert all requested dates; if even one night conflicts, the entire transaction rolls back atomically.',
      },
      {
        question: 'How does Elasticsearch filter out homes that are booked on any night between July 1 and July 7?',
        answer:
          'Index each listing’s booked dates array (or rolling 365-bit availability mask) in Elasticsearch. Queries apply a `must_not` terms filter against the requested date list, keeping searches under 150ms; final booking still verifies against SQL.',
      },
      {
        question: 'What happens when a guest searches a popular city map and drags the map pan handle rapidly?',
        answer:
          'Debounce map-move events on the client (~300ms), snap bounding boxes to quantized geohash tiles for high Redis/edge cache hit rates, and return lightweight pin summaries first before loading full photo carousels.',
      },
      {
        question: 'How do you handle refunds and payouts across different currencies without accounting drift?',
        answer:
          'Record every payment, platform fee, tax, and payout in an immutable double-entry ledger storing integer minor units plus locked FX exchange rates at booking time.',
      },
    ],
  },
  {
    number: 22,
    id: 'zerodha-kite',
    name: 'Zerodha Kite — Stock Trading & Investment',
    tagline: 'Sub-100ms order execution & 1–5M live market ticks/sec',
    domain: 'payments-fintech',
    pdfPages: 'p. 18',
    summary:
      'Ultra-low-latency retail brokerage architecture combining binary WebSocket market-data fan-out, real-time margin/risk checks, ACID order management, and SEBI-compliant audit trails.',
    functionalReqs: [
      'Stream live stock quotes, order-book depth, and candlestick charts in real time',
      'Place, modify, and cancel market/limit/stop-loss orders to NSE/BSE exchanges',
      'Validate user margin, exposure limits, and holdings before routing orders',
      'Track live portfolio positions, realized/unrealized P&L, and contract notes',
    ],
    nonFunctionalReqs: [
      '<100ms order placement and acknowledgment latency',
      'Fan out 1–5M market price ticks/sec to 1–3M concurrent traders',
      'Strict zero-duplicate order submission and ACID ledger integrity',
      '99.99% uptime during market hours (9:15 AM – 3:30 PM) with SEBI auditability',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '30M+' },
      { label: 'Concurrent Traders', value: '1–3M live' },
      { label: 'Market Ticks', value: '1–5M ticks/sec' },
      { label: 'Daily Orders', value: '10–50M / day' },
      { label: 'Order Latency', value: '<100 ms avg · 50–200 TB' },
    ],
    services: [
      { name: 'Market Data Ticker Fan-out', role: 'Consumes NSE/BSE binary feeds and broadcasts compact packets via WebSocket' },
      { name: 'OMS (Order Management System)', role: 'Validates orders, enforces idempotency, and routes to exchange FIX gateways' },
      { name: 'RMS (Risk & Margin Engine)', role: 'In-memory sub-ms checks on cash balance, collateral, and circuit limits' },
      { name: 'Portfolio & Settlement Service', role: 'Computes live MTM P&L, holdings, and end-of-day clearing files' },
    ],
    dataStores: [
      { name: 'ClickHouse / InfluxDB (Time-Series)', role: 'Historical OHLCV ticks and intraday candlestick charts' },
      { name: 'PostgreSQL (ACID Trading Ledger)', role: 'Orders, trade executions, funds, and regulatory audit logs' },
      { name: 'Redis / Local In-Memory Cache + Kafka', role: 'Live margin balances, tick fan-out, and async trade notifications' },
    ],
    designChoices: [
      'Encode live market ticks as compact binary frames (not bulky JSON) over WebSockets to cut bandwidth by >70% across 3M concurrent traders.',
      'Run Risk & Margin (RMS) validation in memory (Redis / in-process cache backed by WAL) so every order clears risk checks in <5ms.',
      'Use a lean, low-hop order execution path (modular monolith / tightly coupled OMS+RMS) rather than chatty microservice hops during market open.',
      'Separate high-frequency tick ingestion & charting (ClickHouse/Timescale) completely from transactional order routing.',
    ],
    tradeoffs: [
      {
        decision: 'Time-Series Store',
        chosen: 'ClickHouse',
        alternative: 'InfluxDB / Plain SQL',
        rationale: 'ClickHouse columnar compression delivers blazing OHLC candlestick aggregations over billions of historical ticks with minimal disk.',
      },
      {
        decision: 'Order Execution Path',
        chosen: 'Lean Modular Core (Minimal Network Hops)',
        alternative: '10-Hop Distributed Microservices',
        rationale: 'Every extra serialization/RPC hop adds tail latency when traders race at 9:15 AM market open.',
      },
      {
        decision: 'Risk Check State',
        chosen: 'In-Memory Cache + Async Durable WAL',
        alternative: 'Disk SQL Query per Order',
        rationale: 'In-memory margin reservation guarantees sub-10ms risk checks while preventing negative-balance race conditions.',
      },
    ],
    mermaidHld: `flowchart LR
  Exch["NSE / BSE Exchange"] --> |"Binary Feed"| Ticker["Ticker Fan-out Cluster"]
  Ticker --> |"Binary WS"| Trader["Kite Web / Mobile"]
  Ticker --> TSDB["ClickHouse Time-Series"]
  Trader --> GW["API Gateway"]
  GW --> OMS["OMS + In-Memory RMS"]
  OMS --> |"FIX Protocol"| Exch
  OMS --> SQL["ACID Trading DB"]
  OMS --> Kafka["Kafka Trade Fills & P&L"]`,
    interviewQa: [
      {
        question: 'How does Kite push live prices to 2 million concurrent traders at 9:15 AM without melting servers?',
        answer:
          'Exchange feeds enter a pub/sub fan-out hierarchy of stateless Go/C++ WebSocket edge servers. Clients subscribe only to the ~50 instruments on their active watchlist, and ticks ship as tiny binary structs (~44 bytes) rather than verbose JSON.',
      },
      {
        question: 'How do you prevent a user with ₹1,00,000 margin from placing two simultaneous ₹1,00,000 buy orders?',
        answer:
          'Margin deductions execute atomically per user account (single-threaded actor/partition or Redis Lua atomic check-and-deduct) before the order leaves for the exchange, releasing unused margin immediately if the order is rejected or cancelled.',
      },
      {
        question: 'Why does Zerodha keep the core OMS/RMS path lean instead of splitting it into 15 microservices?',
        answer:
          'At market open, p99 latency and deterministic throughput matter most. Minimizing network hops and serialization between risk check, order validation, and exchange routing keeps end-to-end latency comfortably under 100ms.',
      },
      {
        question: 'How are intraday 1-minute, 5-minute, and daily candlestick charts generated efficiently?',
        answer:
          'Stream incoming ticks through an in-memory aggregator that builds rolling 1-minute OHLC bars in real time, caches active candles in Redis, and flushes finalized bars in bulk into ClickHouse for historical queries.',
      },
    ],
  },
  {
    number: 23,
    id: 'stripe',
    name: 'Stripe — Online Payments & Billing',
    tagline: 'Idempotent payment APIs, double-entry ledger & 50K peak TPS',
    domain: 'payments-fintech',
    pdfPages: 'p. 18',
    summary:
      'Developer-first global payment infrastructure built on strict API idempotency, immutable double-entry accounting ledgers, ML fraud scoring (Radar), and reliable merchant webhooks.',
    functionalReqs: [
      'Authorize, capture, void, and refund payments across cards, wallets, and bank rails',
      'Manage recurring SaaS subscriptions, metered billing, and automated invoicing',
      'Score every transaction in real time for card fraud and chargeback risk',
      'Settle merchant payouts across 40+ countries and deliver signed webhooks',
    ],
    nonFunctionalReqs: [
      '99.999% API availability (every minute down costs merchants real revenue)',
      'Zero double-charges via strict Idempotency-Key semantics',
      'Immutable, auditable double-entry financial ledger (PCI-DSS Level 1)',
      'Handle 100–500M daily transactions and 10K–50K peak TPS',
    ],
    scaleMetrics: [
      { label: 'Merchants', value: '10M+' },
      { label: 'Daily Transactions', value: '100–500M / day' },
      { label: 'Peak Throughput', value: '10K–50K TPS' },
      { label: 'Global Footprint', value: '40+ countries' },
      { label: 'Storage Scale', value: '100–500 TB' },
    ],
    services: [
      { name: 'Payment Orchestrator', role: 'State machine coordinating auth, 3DS, capture, and card-network routing' },
      { name: 'Double-Entry Ledger Service', role: 'Records balanced debit/credit journal entries immutably' },
      { name: 'Fraud Detection (Radar)', role: 'Combines deterministic rules and real-time ML risk models (<50ms)' },
      { name: 'Billing, Payout & Webhook Services', role: 'Subscription scheduler, bank settlement batches, and signed webhook retries' },
    ],
    dataStores: [
      { name: 'PostgreSQL (Sharded ACID)', role: 'Payment intents, customer tokens, and merchant balances' },
      { name: 'Immutable Append-Only Ledger DB', role: 'Double-entry accounting journal (sum of debits === credits)' },
      { name: 'Redis + Kafka', role: 'Idempotency-Key locks/response cache and async webhook/reconciliation streams' },
    ],
    designChoices: [
      'Enforce client-supplied `Idempotency-Key` headers backed by atomic state checkpoints so network retries replay the exact original outcome without double-charging.',
      'Model all money movement as an immutable append-only double-entry ledger (never mutate a balance column directly; reversals append offsetting entries).',
      'Isolate cardholder PAN numbers inside a dedicated PCI-vault service that returns opaque tokens (`pm_...`) to all downstream services.',
      'Deliver merchant webhooks asynchronously via Kafka with HMAC signatures, exponential backoff over 72 hours, and circuit breakers for broken merchant servers.',
    ],
    tradeoffs: [
      {
        decision: 'Accounting Ledger',
        chosen: 'Append-Only Double-Entry Postgres Ledger',
        alternative: 'Mutable Balance Column Updates',
        rationale: 'Immutable journals make reconciliation, dispute audits, and multi-currency payouts provably consistent.',
      },
      {
        decision: 'Fraud Scoring',
        chosen: 'Rules Engine + Real-Time ML',
        alternative: 'Static Rules Only',
        rationale: 'ML captures subtle cross-merchant card-testing rings while rules let merchants enforce custom blocklists instantly.',
      },
      {
        decision: 'High Availability',
        chosen: 'Multi-Region Active-Active API + Strict Primary Routing',
        alternative: 'Single-Region Deployment',
        rationale: 'Achieves five-9s uptime and low regional latency while preserving strong consistency per payment intent.',
      },
    ],
    mermaidHld: `flowchart LR
  SDK["Merchant SDK / API"] --> GW["API Gateway + Idempotency"]
  GW --> Redis["Redis Idempotency Cache"]
  GW --> Pay["Payment Orchestrator"]
  Pay --> Radar["ML + Rules Fraud Engine"]
  Pay --> Nets["Card Networks / Banks"]
  Pay --> Ledger["Immutable Double-Entry Ledger"]
  Pay --> Kafka["Kafka Settlement & Webhooks"]
  Kafka --> Hook["Signed Webhook Dispatcher"]`,
    interviewQa: [
      {
        question: 'How does Stripe implement API idempotency end to end when a payment fails halfway through?',
        answer:
          'Each mutating request passes an `Idempotency-Key`. Stripe stores the key with a recovery point in its ACID DB inside atomic phases (validate -> call card network -> commit ledger). A retry resumes from the last committed checkpoint or replays the cached final response, never issuing a duplicate charge.',
      },
      {
        question: 'Why does Stripe use an append-only double-entry ledger instead of simply doing `UPDATE accounts SET balance = balance + 100`?',
        answer:
          'Mutable balance updates hide how a balance reached its value and break auditability. In a double-entry ledger, every payment creates balanced debit and credit postings (customer -> merchant + stripe_fee) that sum to zero, making continuous financial reconciliation trivial.',
      },
      {
        question: 'How do you handle a merchant’s webhook endpoint going down for 6 hours during Black Friday?',
        answer:
          'Webhook events live in durable Kafka/retry queues decoupled from payment processing. Delivery workers retry with exponential backoff + jitter for up to 72 hours, sign payloads with HMAC-SHA256, and isolate slow endpoints into separate queues so one broken merchant never delays others.',
      },
      {
        question: 'How does Stripe limit the scope of PCI-DSS compliance across hundreds of internal engineers?',
        answer:
          'Raw credit card numbers enter a locked-down tokenization vault (`Stripe.js` -> Vault) and are immediately swapped for non-sensitive tokens (`tok_`/`pm_`). None of the core billing, analytics, or ledger services ever touch raw card numbers.',
      },
    ],
  },
  {
    number: 24,
    id: 'cloudflare-cdn',
    name: 'Cloudflare CDN — Edge Network & Security',
    tagline: 'Anycast routing, 300+ global PoPs, WAF/DDoS & edge compute',
    domain: 'cloud-data-infra',
    pdfPages: 'p. 19',
    summary:
      'Globally distributed reverse-proxy edge network combining BGP Anycast routing, tiered edge caching, inline L3/L7 DDoS & WAF mitigation, and sub-ms V8 Isolate serverless compute.',
    functionalReqs: [
      'Route global client traffic automatically to the nearest healthy edge PoP',
      'Cache static/dynamic HTTP assets at the edge with programmable TTLs and instant purge',
      'Inspect and block L3/L4/L7 DDoS floods, bots, and OWASP attacks via edge WAF',
      'Execute lightweight customer JavaScript/Wasm code at the edge (Workers)',
    ],
    nonFunctionalReqs: [
      'Sub-20ms TLS termination and edge cache hit latency globally',
      'Absorb multi-terabit DDoS attacks without impacting legitimate tenants',
      'Propagate global DNS/WAF config changes and cache purges in <5 seconds',
      'Operate across 300+ edge PoPs with automatic failover if a PoP goes offline',
    ],
    scaleMetrics: [
      { label: 'Global Edge PoPs', value: '300+ cities' },
      { label: 'Cache / Edge PoP', value: '10–100 TB' },
      { label: 'Total Cached Scale', value: '100 PB+' },
      { label: 'Protected Users', value: '200M+ · billions req/day' },
    ],
    services: [
      { name: 'BGP Anycast & Edge Proxy', role: 'Terminates TLS 1.3 and proxies HTTP/3 requests at nearest PoP' },
      { name: 'Tiered Edge Cache', role: 'Serves RAM/NVMe cached assets with origin shield collapse' },
      { name: 'WAF & DDoS Scrubbing Engine', role: 'Drops volumetric floods in eBPF/XDP and evaluates WAF rules inline' },
      { name: 'Edge Compute & Config Sync', role: 'Runs V8 Isolates (Workers) and distributes rules globally via Quicksilver' },
    ],
    dataStores: [
      { name: 'Local PoP RAM + NVMe Cache', role: 'Ultra-fast tiered object cache with consistent hashing across PoP servers' },
      { name: 'Distributed KV Config Store', role: 'Globally replicated DNS records, TLS certs, and WAF rules' },
      { name: 'ClickHouse / BigQuery + Kafka', role: 'Aggregated global access logs, attack telemetry, and analytics' },
    ],
    designChoices: [
      'Advertise identical IP prefixes from 300+ PoPs via BGP Anycast so every user automatically hits the topologically closest PoP and DDoS floods disperse locally.',
      'Drop L3/L4 volumetric packets in the Linux kernel via eBPF/XDP before they ever consume user-space CPU.',
      'Use tiered caching (Origin Shield) and request collapsing so 10,000 simultaneous cache misses for one URL send only 1 request to the customer origin.',
      'Run Edge Workers inside V8 Isolates (sub-millisecond cold start, tiny RAM footprint) rather than heavyweight containers.',
    ],
    tradeoffs: [
      {
        decision: 'Edge Topology',
        chosen: '300+ Multi-PoP Anycast Edge',
        alternative: 'Few Centralized Regional Caches',
        rationale: 'Pushing TLS handshakes and cache hits within 10ms of users slashes RTT and absorbs volumetric DDoS locally.',
      },
      {
        decision: 'Cache TTL Policy',
        chosen: 'Long TTL + Instant Event Purge',
        alternative: 'Short Conservative TTL Only',
        rationale: 'Maximizes edge cache hit ratios while letting customers invalidate updated content globally in seconds.',
      },
      {
        decision: 'Edge Compute Runtime',
        chosen: 'V8 Isolates (Serverless Edge Workers)',
        alternative: 'Centralized Containers / VMs',
        rationale: 'Isolates pack thousands of multi-tenant functions per machine with near-zero cold starts.',
      },
    ],
    mermaidHld: `flowchart LR
  User["Global Clients"] --> |"BGP Anycast"| Edge["Nearest Edge PoP (300+)"]
  Edge --> WAF["eBPF DDoS + WAF Filter"]
  WAF --> Cache["RAM/NVMe Edge Cache"]
  WAF --> Worker["Edge Compute (V8 Isolates)"]
  Cache --> |"Cache Miss (Collapsed)"| Origin["Customer Origin Server"]
  Edge -. "Async Telemetry" .-> Kafka["Kafka Log Stream"] --> CH["ClickHouse Analytics"]`,
    interviewQa: [
      {
        question: 'How does BGP Anycast route a user in Tokyo to the Tokyo PoP and automatically fail over if it goes down?',
        answer:
          'Every PoP announces the same IP range via BGP. Internet routers naturally forward packets along the shortest AS path (typically the nearest city). If Tokyo PoP stops announcing routes during an outage, BGP reconverges traffic to Osaka/Seoul automatically.',
      },
      {
        question: 'How does a CDN prevent a "cache stampede" when a viral homepage TTL expires across 300 PoPs?',
        answer:
          'Use Request Collapsing (coalescing) at the edge plus a Tiered Cache / Origin Shield: concurrent misses wait on a single in-flight fetch to the origin, and stale-while-revalidate serves the previous object while refreshing in the background.',
      },
      {
        question: 'How do you propagate a customer’s emergency "Purge Cache" or "Block IP" command to 300+ PoPs in under 5 seconds?',
        answer:
          'Publish the rule/purge message through a hierarchical global fan-out tree (control plane -> regional hubs -> PoP agents) writing into each PoP’s local memory-mapped KV store rather than forcing PoPs to query a central DB.',
      },
      {
        question: 'Why does Cloudflare use eBPF/XDP for DDoS mitigation instead of filtering traffic inside NGINX?',
        answer:
          'By the time a 100M-packet/sec flood reaches user-space HTTP proxies, kernel TCP stacks are already exhausted. eBPF/XDP inspects and drops malicious packets directly at the NIC driver layer at line rate.',
      },
    ],
  },
  {
    number: 25,
    id: 'google-docs',
    name: 'Google Docs — Real-Time Collaborative Editor',
    tagline: 'Conflict-free OT / CRDT sync at 1–5M edit ops/sec',
    domain: 'productivity-ai',
    pdfPages: 'p. 19',
    summary:
      'Collaborative rich-text editor allowing 10–100 simultaneous authors per document to type offline or online and converge deterministically via Operational Transformation (OT) or CRDTs.',
    functionalReqs: [
      'Real-time multi-cursor editing, rich formatting, and presence avatars',
      'Full revision history, named snapshots, visual diffs, and instant rollback',
      'Inline comments, suggesting mode, and role-based sharing (View/Comment/Edit)',
      'Offline editing with automatic merge upon reconnecting',
    ],
    nonFunctionalReqs: [
      'Keystroke propagation latency <100ms across collaborators',
      'Strong Eventual Consistency: all editors converge to identical document state',
      'Handle 1–5M edit operations/sec across 100–300M DAU',
      'Zero lost keystrokes even during browser crashes or server restarts',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '1B+' },
      { label: 'Daily Active Users', value: '100–300M' },
      { label: 'Active Docs / Day', value: '50–100M' },
      { label: 'Concurrent / Doc', value: '10–100 editors' },
      { label: 'Edit Throughput', value: '1–5M ops/sec · 100–500 PB' },
    ],
    services: [
      { name: 'Collaboration Sync Service', role: 'Maintains sticky WebSocket sessions and runs OT/CRDT transform engine' },
      { name: 'Document & Revision Service', role: 'Appends ordered operation logs and compacts periodic snapshots' },
      { name: 'Comment & Suggestion Service', role: 'Anchors discussion threads to moving text ranges' },
      { name: 'Access Control Service', role: 'Enforces real-time document ACLs and link permissions' },
    ],
    dataStores: [
      { name: 'Spanner / CockroachDB', role: 'Document metadata, ACLs, and ordered operation logs' },
      { name: 'GCS / S3', role: 'Compacted document snapshots and embedded images' },
      { name: 'Redis + Pub/Sub / Kafka', role: 'Hot active document state, live cursors, and cross-node op broadcast' },
    ],
    designChoices: [
      'Represent every keystroke as a lightweight operation (`insert(pos, char)` / `delete(pos)`) rather than shipping full document blobs.',
      'Route all active editors of a document to the same sticky Collaboration Server (or partition) so OT transforms serialize cleanly in memory.',
      'Persist an append-only operation log plus periodic snapshots (e.g., every 100 ops) so opening a doc or scrubbing Version History is fast.',
      'Apply optimistic local edits immediately on the client UI so typing always feels 0ms responsive while syncing asynchronously.',
    ],
    tradeoffs: [
      {
        decision: 'Conflict Resolution Algorithm',
        chosen: 'Operational Transformation (OT) vs. CRDT',
        alternative: 'Last-Write-Wins / Pessimistic Locking',
        rationale: 'OT excels with a central authoritative server and minimal memory per character (Google Docs); CRDTs excel for P2P and rich offline-first merging (Figma/Notion).',
      },
      {
        decision: 'Document Persistence',
        chosen: 'Append-Only Op Log + Periodic Snapshots (GCS)',
        alternative: 'Rewrite Full Doc Blob on Every Keystroke',
        rationale: 'Rewriting whole docs on every keystroke wastes I/O and destroys fine-grained version history.',
      },
      {
        decision: 'Metadata & Revisions DB',
        chosen: 'Globally Consistent SQL (Spanner / CockroachDB)',
        alternative: 'Unordered NoSQL Store',
        rationale: 'Strict revision sequence numbers and permission updates require transactional consistency.',
      },
    ],
    mermaidHld: `flowchart LR
  Ed1["Editor A"] <--> |"WebSocket Ops"| Collab["Sticky Collab Server (OT/CRDT)"]
  Ed2["Editor B"] <--> |"WebSocket Ops"| Collab
  Collab --> Redis["Redis Hot Doc & Cursors"]
  Collab --> OpDB["Spanner / CockroachDB Op Log"]
  Collab --> PubSub["Pub/Sub Snapshot Worker"] --> GCS["GCS Compacted Snapshots"]`,
    interviewQa: [
      {
        question: 'Explain the difference between Operational Transformation (OT) and CRDTs in collaborative editors.',
        answer:
          'In OT, a central server orders concurrent operations and mathematically transforms indices (e.g., if User A inserts 1 char at index 2, User B’s concurrent insert at index 5 shifts to index 6). In CRDTs, every character has a unique fractional/causal ID so operations commute in any order without needing a central server, at the cost of extra metadata per character.',
      },
      {
        question: 'How does Google Docs render Version History without replaying 500,000 individual keystrokes from day one?',
        answer:
          'A background compaction worker checkpoints full document snapshots into GCS every N operations (or time window). Viewing revision #42,350 loads the nearest prior snapshot (#42,300) and replays only 50 ops.',
      },
      {
        question: 'What happens if the sticky Collaboration Server holding a live document crashes mid-meeting?',
        answer:
          'Clients keep unacknowledged local ops in an outbound buffer, reconnect to a newly elected Collaboration Server, hydrate the last committed snapshot + op log from Spanner/Redis, and re-submit buffered ops cleanly.',
      },
      {
        question: 'How are live colored cursor positions kept accurate without polluting the permanent revision log?',
        answer:
          'Cursor and selection positions are ephemeral presence messages broadcast over Redis Pub/Sub / WebSockets and transformed against incoming text ops in memory—never persisted to the durable op log.',
      },
    ],
  },
  {
    number: 26,
    id: 'apache-kafka',
    name: 'Apache Kafka — Distributed Event Streaming',
    tagline: 'High-throughput durable commit log, partitions & RF=3 fault tolerance',
    domain: 'cloud-data-infra',
    pdfPages: 'p. 20',
    summary:
      'Distributed append-only commit log built for millions of events/sec, decoupling producers and independent consumer groups via partitioned topics, zero-copy disk I/O, and ISR replication.',
    functionalReqs: [
      'Publish high-volume streams of keyed events into durable topics',
      'Partition topics horizontally for parallel consumer group processing',
      'Retain events for configurable time/size windows with replay from any offset',
      'Guarantee strict message ordering within each partition',
    ],
    nonFunctionalReqs: [
      'Millions of messages/sec throughput with single-digit millisecond latency',
      'Zero data loss for committed events via Replication Factor = 3 + ISR quorum',
      'Horizontally scalable brokers and independent multi-subscriber fan-out',
      'High availability with automated leader election (KRaft consensus)',
    ],
    scaleMetrics: [
      { label: 'Throughput', value: '1M–10M+ msg/sec' },
      { label: 'Publish Latency', value: '2–10 ms p99' },
      { label: 'Durability', value: 'RF=3 + min.insync.replicas=2' },
      { label: 'Delivery Semantics', value: 'At-least / Exactly-once' },
    ],
    services: [
      { name: 'Broker Cluster', role: 'Appends partition segments sequentially and serves zero-copy fetches' },
      { name: 'KRaft Controller Quorum', role: 'Manages cluster metadata, partition ownership, and leader election' },
      { name: 'Producer Clients', role: 'Batches/compresses records and routes by `hash(key) % partitions`' },
      { name: 'Consumer Group Coordinator', role: 'Assigns partitions to consumers and commits read offsets' },
    ],
    dataStores: [
      { name: 'Sequential Disk Log Segments', role: 'Immutable append-only `.log` + sparse `.index` files leveraging OS page cache' },
      { name: 'Internal `__consumer_offsets` Topic', role: 'Compacted durable checkpoint store of consumer group progress' },
      { name: 'Tiered Object Storage (S3/GCS)', role: 'Long-term cold retention offloaded seamlessly from broker SSDs' },
    ],
    designChoices: [
      'Use sequential append-only disk writes + OS page cache + Linux `sendfile()` zero-copy transfers to rival RAM speeds on commodity disks.',
      'Pull-based consumers control their own fetch rate and can replay historical offsets freely without broker per-consumer queue overhead.',
      'Require `acks=all` with `replication.factor=3` and `min.insync.replicas=2` for financial/critical durability.',
      'Key events by entity ID (e.g., `order_id` or `user_id`) so all state transitions for one entity land on the same partition in strict order.',
    ],
    tradeoffs: [
      {
        decision: 'Delivery Model',
        chosen: 'Pull-Based Consumer Groups (Offset Tracking)',
        alternative: 'Push-Based Message Broker (RabbitMQ)',
        rationale: 'Pull prevents slow consumers from being overwhelmed and lets analytics/audit consumers replay past events anytime.',
      },
      {
        decision: 'Durability vs. Latency',
        chosen: 'acks=all (ISR Quorum) for Critical Topics',
        alternative: 'acks=1 (Leader Only)',
        rationale: '`acks=all` prevents data loss if a leader crashes before replication finishes, trading 1–2ms extra write latency.',
      },
      {
        decision: 'Metadata Coordination',
        chosen: 'KRaft (Built-In Raft Quorum)',
        alternative: 'External Apache ZooKeeper',
        rationale: 'KRaft removes a separate distributed dependency, speeds up failover, and scales to millions of partitions.',
      },
    ],
    mermaidHld: `flowchart LR
  Prod["Producers (Batch + Key Hash)"] --> B1["Broker 1 (P0 Leader)"]
  Prod --> B2["Broker 2 (P1 Leader)"]
  B1 <--> |"ISR Replication"| B2
  B2 <--> |"ISR Replication"| B3["Broker 3 (Followers)"]
  B1 --> CG1["Consumer Group A (Analytics)"]
  B2 --> CG2["Consumer Group B (Billing)"]
  B1 -. "Tiered Cold Segments" .-> S3["S3 Object Storage"]`,
    interviewQa: [
      {
        question: 'How is Kafka so fast even though it writes every message to disk?',
        answer:
          'Three hardware-friendly techniques: sequential append-only disk I/O (as fast as memory on modern OSes), heavy reliance on the Linux OS page cache instead of JVM heap, and `sendfile()` zero-copy transfers directly from page cache to the network NIC.',
      },
      {
        question: 'How do you guarantee strict ordering for all events belonging to the same user or order?',
        answer:
          'Kafka guarantees ordering within a single partition. Set the Kafka message key to `user_id` or `order_id` so deterministic hashing routes every event for that entity to the exact same partition, and enable idempotent producers (`enable.idempotence=true`).',
      },
      {
        question: 'What happens if you have 6 partitions in a topic and 8 consumers in the same consumer group?',
        answer:
          'Each partition can be assigned to at most one consumer within a group to preserve order. Therefore, 6 consumers process 1 partition each and 2 consumers remain idle as hot standbys.',
      },
      {
        question: 'How does Kafka achieve zero data loss if a broker suffers a hard disk crash?',
        answer:
          'Configure `replication.factor=3`, `min.insync.replicas=2`, and producer `acks=all`. A write only acknowledges after the leader and at least one in-sync follower persist it, so an immediate leader failure cleanly elects an up-to-date follower.',
      },
    ],
  },
  {
    number: 27,
    id: 'redis',
    name: 'Redis — In-Memory Data Store',
    tagline: 'Sub-millisecond KV store, rich structures & Cluster HA',
    domain: 'cloud-data-infra',
    pdfPages: 'p. 20',
    summary:
      'Single-threaded event-loop in-memory data engine powering sub-millisecond caching, distributed locks, rate limiters, leaderboards, pub/sub, and Streams with persistence and Redis Cluster sharding.',
    functionalReqs: [
      'Sub-millisecond GET/SET caching with configurable TTL expiration',
      'Native rich data structures: Strings, Hashes, Lists, Sets, Sorted Sets, Streams, HyperLogLog',
      'Atomic multi-step mutations via Lua scripts and `SET NX PX` locks',
      'Optional durability (RDB snapshots + AOF log) and automatic HA failover',
    ],
    nonFunctionalReqs: [
      '<1ms p99 latency and 100K+ ops/sec per core',
      'Predictable memory bounds via LRU/LFU eviction policies',
      'Horizontal scaling across 16,384 hash slots in Redis Cluster',
      'High availability via Primary-Replica replication + Sentinel / Cluster failover',
    ],
    scaleMetrics: [
      { label: 'Core Latency', value: '<1 ms p99' },
      { label: 'Throughput / Node', value: '100K–500K ops/sec' },
      { label: 'Cluster Sharding', value: '16,384 hash slots' },
      { label: 'Memory Eviction', value: 'LRU / LFU / TTL' },
    ],
    services: [
      { name: 'Event Loop & Command Engine', role: 'Single-threaded lock-free execution with I/O multiplexing (epoll/kqueue)' },
      { name: 'Persistence Engine', role: 'Background `fork()` RDB snapshots and Append-Only File (AOF) durability' },
      { name: 'Replication & Sentinel', role: 'Async primary-to-replica streaming and quorum-based automatic failover' },
      { name: 'Redis Cluster Router', role: 'Distributes keys via `CRC16(key) mod 16384` across shard primaries' },
    ],
    dataStores: [
      { name: 'In-Memory Data Structures', role: 'Hash tables, skip lists (ZSET), listpacks, bitmaps, and radix trees' },
      { name: 'RDB Snapshot Files', role: 'Compact point-in-time binary dumps for fast cold restart' },
      { name: 'AOF (Append-Only File)', role: 'Command write-ahead log (`appendfsync everysec`) for <1s RPO durability' },
    ],
    designChoices: [
      'Keep command execution single-threaded to eliminate mutex locks and context switching, while offloading network I/O and disk `fsync` to background threads.',
      'Use Sorted Sets (Skip List + Hash Table) for O(log N) real-time gaming leaderboards and sliding-window rate limiters.',
      'Use Lua scripts (`EVALSHA`) to run check-and-set patterns (token bucket, lock release) atomically in one network round trip.',
      'Always set explicit `maxmemory` and eviction policies (`allkeys-lfu` for caches, `noeviction` for queues/locks) to avoid OOM crashes.',
    ],
    tradeoffs: [
      {
        decision: 'Persistence Mode',
        chosen: 'RDB + AOF (`everysec`)',
        alternative: 'Pure Memory (No Persistence)',
        rationale: 'Combining RDB fast restarts with 1-second AOF fsync balances near-memory write speed with minimal crash data loss.',
      },
      {
        decision: 'High Availability Mode',
        chosen: 'Redis Cluster (Sharded Multi-Primary)',
        alternative: 'Single Primary + Sentinel',
        rationale: 'Sentinel handles failover for datasets fitting in one server’s RAM; Redis Cluster shards horizontally across hundreds of GBs.',
      },
      {
        decision: 'Cache Failure Protection',
        chosen: 'Singleflight + Jittered TTL + Null Caching',
        alternative: 'Fixed Uniform TTL Only',
        rationale: 'Prevents cache stampedes (avalanche), penetration (missing-key DB hits), and hot-key breakdowns.',
      },
    ],
    mermaidHld: `flowchart LR
  Apps["Stateless App Fleet"] --> |"CRC16 Slot Routing"| S1["Shard 1 Primary (Slots 0-5460)"]
  Apps --> S2["Shard 2 Primary (Slots 5461-10922)"]
  Apps --> S3["Shard 3 Primary (Slots 10923-16383)"]
  S1 --> R1["Replica 1"]
  S2 --> R2["Replica 2"]
  S3 --> R3["Replica 3"]
  S1 -. "RDB + AOF" .-> Disk["Persistent Disk"]`,
    interviewQa: [
      {
        question: 'Why is Redis so fast even though its core command execution is single-threaded?',
        answer:
          'All data lives in RAM, operations use optimal O(1)/O(log N) structures, epoll/kqueue multiplexes thousands of sockets without thread-per-connection overhead, and single-threaded execution avoids lock contention and CPU cache thrashing.',
      },
      {
        question: 'Explain Cache Penetration, Cache Breakdown (Hot Key), and Cache Avalanche—and how to prevent each.',
        answer:
          'Penetration (queries for nonexistent keys bypass cache): use Bloom filters or cache null markers with short TTL. Breakdown (one viral key expires and 50K requests hit DB): use singleflight mutexes or logical background refresh. Avalanche (millions of keys expire simultaneously): add random jitter to TTLs.',
      },
      {
        question: 'How does Redis expire millions of keys with TTLs without freezing the single thread?',
        answer:
          'Redis combines Lazy Expiration (delete an expired key only when a client tries to read it) with Active Expiration (a background timer samples a small batch of TTL keys 10 times/sec and evicts expired ones).',
      },
      {
        question: 'How do you safely release a Redis distributed lock without accidentally deleting another worker’s lock?',
        answer:
          'Store a unique random owner token as the lock value (`SET key token NX PX 30000`) and release it with a Lua script that checks `if GET(key) == token then DEL(key)` atomically.',
      },
    ],
  },
  {
    number: 28,
    id: 'bitly',
    name: 'Bitly — URL Shortener & Link Management',
    tagline: 'Base62 short-key generation, sub-10ms redirects & click analytics',
    domain: 'cloud-data-infra',
    pdfPages: 'p. 20',
    summary:
      'Classic read-heavy web infrastructure converting long URLs into compact collision-free Base62 keys, serving ultra-fast HTTP 301/302 redirects from Redis/CDN, and streaming click analytics via Kafka.',
    functionalReqs: [
      'Generate unique short aliases (e.g., `bit.ly/3xK9pQ2`) and optional custom vanity slugs',
      'Redirect incoming short links to target URLs in <10ms',
      'Support link expiration, disabling malicious URLs, and QR generation',
      'Track click analytics (total clicks, geography, device, referrer) in near real time',
    ],
    nonFunctionalReqs: [
      'Extreme read-to-write ratio (100:1+ — billions of redirects vs. millions of writes)',
      'Zero key collisions across distributed generators',
      '99.99% availability on the redirect path',
      'Non-predictable short keys to prevent sequential URL scraping',
    ],
    scaleMetrics: [
      { label: 'New URLs / Month', value: '100M+ (~40 writes/s)' },
      { label: 'Redirects / Month', value: '10B+ (~4K–40K peak RPS)' },
      { label: 'Key Space (7-char Base62)', value: '62^7 ≈ 3.5 Trillion URLs' },
      { label: '5-Year Storage', value: '~6B URLs × 500 B ≈ 3 TB' },
    ],
    services: [
      { name: 'Shortening & Key-Gen Service', role: 'Allocates unique IDs via distributed counter/Snowflake or pre-generated KGS' },
      { name: 'Redirect Edge Service', role: 'Resolves short code from Redis/Edge and returns HTTP 301/302' },
      { name: 'Analytics Ingestion Pipeline', role: 'Captures click metadata asynchronously via Kafka without slowing redirects' },
      { name: 'Safety & Malware Scanner', role: 'Blocks phishing/malware destinations before redirect' },
    ],
    dataStores: [
      { name: 'Redis Cluster (LRU Cache)', role: 'Caches top 20% hot short links (~80%+ redirect hits) in RAM' },
      { name: 'Sharded KV / PostgreSQL / DynamoDB', role: 'Durable `short_code -> long_url, user_id, expires_at` mapping' },
      { name: 'Kafka + ClickHouse', role: 'High-volume clickstream aggregation by link, country, and referrer' },
    ],
    designChoices: [
      'Encode 64-bit unique IDs (from pre-allocated counter ranges or Snowflake/KGS) into 7-character Base62 (`0-9, a-z, A-Z`) giving 3.5 trillion unique links with zero collision retries.',
      'Choose HTTP 302 (Temporary) when click analytics are required so browsers hit Bitly on every click; choose HTTP 301 (Permanent) only when caching at the browser/CDN is prioritized over analytics.',
      'Emit click events asynchronously to Kafka so analytics database hiccups never add latency to the user redirect.',
      'Protect the database against random 404 brute-force scans with a Bloom filter or negative-result short-TTL cache.',
    ],
    tradeoffs: [
      {
        decision: 'Redirect Status Code',
        chosen: 'HTTP 302 (Found / Temporary)',
        alternative: 'HTTP 301 (Moved Permanently)',
        rationale: '301 tells browsers to bypass Bitly on repeat clicks (saving server load but breaking click analytics); 302 preserves accurate analytics and link editing.',
      },
      {
        decision: 'Short Key Strategy',
        chosen: 'Pre-Allocated ID Ranges + Base62 (+ Obfuscation)',
        alternative: 'MD5 Hash Truncation',
        rationale: 'Hash truncation suffers birthday-paradox collisions requiring DB check-and-retry loops; counter ranges guarantee 0 collisions.',
      },
      {
        decision: 'Click Analytics Write Path',
        chosen: 'Async Kafka -> ClickHouse',
        alternative: 'Synchronous SQL `UPDATE clicks = clicks + 1`',
        rationale: 'Synchronous DB increments on a viral link cause massive row lock contention and slow down redirects.',
      },
    ],
    mermaidHld: `flowchart LR
  User["Browser Click"] --> GW["Edge Load Balancer"]
  GW --> Redir["Redirect Service"]
  Redir --> Redis["Redis Hot Link Cache"]
  Redir --> DB["Sharded KV / SQL Store"]
  Redir -. "Async Click Event" .-> Kafka["Kafka Clickstream"]
  Kafka --> CH["ClickHouse Analytics"]
  Creator["API / Web"] --> Gen["Key-Gen & Shorten Svc"] --> DB`,
    interviewQa: [
      {
        question: 'Should a URL shortener return HTTP 301 or HTTP 302, and what is the trade-off?',
        answer:
          'Return HTTP 301 if you want browsers and CDNs to cache the redirect and minimize server load (at the cost of losing click analytics and link mutability). Return HTTP 302 if you need accurate click tracking, A/B routing, or the ability to update/disable the target URL later.',
      },
      {
        question: 'How do you generate billions of unique 7-character short keys across 100 servers without DB bottlenecks or collisions?',
        answer:
          'Use a Key Generation Service (or ZooKeeper/etcd/DB range allocator) that hands each app server a non-overlapping block of 1 million sequential IDs in memory. Servers Base62-encode (and optionally Feistel-shuffle) IDs locally with zero cross-node coordination.',
      },
      {
        question: 'How do you stop attackers from scraping every shortened URL by incrementing `a000001`, `a000002`, `a000003`?',
        answer:
          'Apply a bijective permutation (like a 42-bit Feistel cipher or XOR/bit-shuffle) to the sequential counter before Base62 encoding, making keys look completely random while remaining 100% collision-free.',
      },
      {
        question: 'How do you handle a celebrity tweeting a Bitly link that suddenly gets 100,000 clicks per second?',
        answer:
          'The short key stays pinned in Redis (and optionally edge CDN / local app-server L1 cache) serving sub-millisecond redirects, while click events buffer in Kafka and batch-insert into ClickHouse.',
      },
    ],
  },
  {
    number: 29,
    id: 'gmail',
    name: 'Gmail — Large-Scale Email Service',
    tagline: 'Global SMTP/IMAP delivery, ML spam filtering & petabyte search',
    domain: 'productivity-ai',
    pdfPages: 'p. 20',
    summary:
      'Planet-scale asynchronous messaging and personal archive platform combining SMTP/IMAP gateways, multi-stage ML spam & phishing defense, per-user inverted search indexes, and globally replicated storage.',
    functionalReqs: [
      'Send, receive, thread, and organize emails with labels (Inbox, Sent, Archive, Custom)',
      'Support standard SMTP/IMAP/POP3 protocols alongside modern Web/Mobile APIs',
      'Filter spam, malware, and phishing links automatically at massive scale',
      'Instant full-text search across years of personal emails and attachments',
    ],
    nonFunctionalReqs: [
      'Zero lost emails once accepted (`250 OK` SMTP durability guarantee)',
      '99.99% global availability across 1.8B+ mailboxes',
      'Sub-300ms inbox load and personal full-text search',
      'Strict privacy, TLS encryption, SPF/DKIM/DMARC sender authentication',
    ],
    scaleMetrics: [
      { label: 'Total Users', value: '1.8B+ mailboxes' },
      { label: 'Daily Emails', value: '300B+ global (~100B+ Gmail)' },
      { label: 'Avg Mailbox Quota', value: '15 GB+ free tier' },
      { label: 'Total Storage', value: 'Multi-Exabyte (Colossus/S3)' },
    ],
    services: [
      { name: 'SMTP / IMAP Edge Gateways', role: 'Handles external MTA mail transfer, TLS, SPF/DKIM/DMARC checks' },
      { name: 'Spam & Phishing Pipeline', role: 'Scores sender reputation, attachments, and ML NLP classifiers' },
      { name: 'Mailbox & Threading Service', role: 'Persists immutable MIME messages, conversation threads, and labels' },
      { name: 'Personal Search Indexer', role: 'Maintains user-sharded inverted indexes for fast `from:/has:` search' },
    ],
    dataStores: [
      { name: 'Spanner / Sharded Bigtable', role: 'User-sharded message metadata, thread IDs, and label bitmasks' },
      { name: 'Distributed Blob Store (Colossus / S3)', role: 'Deduplicated immutable email bodies and attachments' },
      { name: 'User-Partitioned Search Index + Kafka', role: 'Per-mailbox full-text indexes and async delivery/retry queues' },
    ],
    designChoices: [
      'Store email bodies/attachments once in content-addressed blob storage: a company-wide email sent to 50,000 recipients stores 1 attachment copy + 50,000 lightweight metadata pointers.',
      'Model folders as lightweight Labels (many-to-many tags on a single message) rather than duplicating emails across directories.',
      'Shard mailboxes, metadata, and search indexes strictly by `user_id` so inbox queries and personal searches never scatter across the whole fleet.',
      'Use durable outbound retry queues with exponential backoff (up to 48–72 hours) whenever an external recipient mail server is temporarily unreachable.',
    ],
    tradeoffs: [
      {
        decision: 'Attachment Storage',
        chosen: 'Content-Addressed Deduplicated Blob Store',
        alternative: 'Duplicate Attachment per Recipient Row',
        rationale: 'Deduplication eliminates enormous redundant storage for mass newsletters and enterprise distribution lists.',
      },
      {
        decision: 'Search Sharding',
        chosen: 'Sharded by `user_id` (Personal Index)',
        alternative: 'Global Shared Search Index',
        rationale: 'Every Gmail search targets one user’s mailbox; co-locating a user’s index on one shard guarantees single-shard speed and tenant isolation.',
      },
      {
        decision: 'Outbound SMTP Delivery',
        chosen: 'Async Queue + Exponential Backoff',
        alternative: 'Synchronous Delivery on Click Send',
        rationale: 'External MX servers frequently throttle or go down; async queues give instant "Sent" UX and reliable delivery retries.',
      },
    ],
    mermaidHld: `flowchart LR
  ExtMTA["External SMTP Servers"] <--> Edge["SMTP / SPF / DKIM Edge"]
  Edge --> Spam["ML Spam & Malware Pipeline"]
  Spam --> Queue["Durable Delivery Queue"]
  Queue --> MailSvc["Mailbox & Threading Svc"]
  MailSvc --> Meta["User-Sharded Bigtable / SQL"]
  MailSvc --> Blob["Deduplicated Blob Store"]
  MailSvc --> Search["Per-User Search Index"]
  Client["Web / Mobile / IMAP"] --> MailSvc`,
    interviewQa: [
      {
        question: 'How does Gmail guarantee an email is never lost once it responds `250 OK` to an external SMTP server?',
        answer:
          'Before sending `250 OK`, the inbound SMTP gateway writes the raw MIME payload synchronously to a multi-AZ replicated durable queue/log. Only after quorum persistence succeeds does it acknowledge receipt and hand off to spam/delivery workers.',
      },
      {
        question: 'How does Gmail avoid storing 100,000 copies of a 10 MB PDF attachment sent to a mailing list?',
        answer:
          'Attachments are hashed (SHA-256) and stored once in content-addressed blob storage. Each recipient’s mailbox metadata record simply stores a reference pointer to that immutable blob, with reference counting/garbage collection on permanent delete.',
      },
      {
        question: 'How does Gmail search across 10 years of your emails in under 200ms?',
        answer:
          'Because email search is strictly single-user, each user’s inverted index is co-located on their home shard (with recent emails kept hot in RAM/SSD). Queries hit a single shard directly without global scatter-gather.',
      },
      {
        question: 'How do SPF, DKIM, and DMARC work together with ML to stop phishing?',
        answer:
          'SPF verifies the sending IP is authorized by the domain’s DNS; DKIM cryptographically signs headers/body against tampering; DMARC defines the reject/quarantine policy on failure. Emails passing auth still undergo real-time ML link, sender-reputation, and content scoring.',
      },
    ],
  },
  {
    number: 30,
    id: 'amazon-s3',
    name: 'Amazon S3 — Durable Object Storage',
    tagline: '11 9s (99.999999999%) durability via erasure coding & multi-AZ storage',
    domain: 'cloud-data-infra',
    pdfPages: 'p. 20',
    summary:
      'Internet-scale cloud object storage delivering eleven 9s durability, strong read-after-write consistency, multi-part uploads, erasure coding across Availability Zones, lifecycle tiering, and fine-grained IAM security.',
    functionalReqs: [
      'PUT, GET, DELETE, and LIST arbitrary objects (0 bytes up to 5 TB via multipart upload)',
      'Bucket-level versioning, object lock (WORM), and automated lifecycle tiering (Standard -> Glacier)',
      'Fine-grained IAM, bucket policies, ACLs, and time-limited pre-signed URLs',
      'Cross-region replication (CRR) and event notifications on object mutations',
    ],
    nonFunctionalReqs: [
      '99.999999999% (11 9s) annual durability across >=3 Availability Zones',
      '99.99% availability with strong read-after-write consistency on PUT/DELETE',
      'virtually infinite horizontal storage and millions of requests/sec per bucket',
      'Automated silent bit-rot detection and background self-healing',
    ],
    scaleMetrics: [
      { label: 'Durability SLA', value: '99.999999999% (11 9s)' },
      { label: 'Max Object Size', value: '5 TB (Multipart)' },
      { label: 'Throughput / Prefix', value: '3.5K PUT · 5.5K GET/s' },
      { label: 'Scale', value: 'Hundreds of Trillions of Objects' },
    ],
    services: [
      { name: 'Front-End API & Auth Fleet', role: 'Terminates TLS, evaluates IAM/bucket policies, and routes requests' },
      { name: 'Partitioned Index / Metadata Service', role: 'Maps `(bucket, key, version)` -> physical chunk placement with auto-splitting' },
      { name: 'Storage Node Fleet', role: 'Stores erasure-coded data/parity shards across >=3 independent AZs' },
      { name: 'Repair & Lifecycle Daemons', role: 'Scrubs checksums continuously, rebuilds lost drives, and tiers cold objects' },
    ],
    dataStores: [
      { name: 'Distributed LSM Metadata Partitions', role: 'Lexicographically range-partitioned key index supporting fast LIST queries' },
      { name: 'Erasure-Coded Extent Store (Multi-AZ)', role: 'Splits objects into `k` data + `m` parity chunks (e.g., Reed-Solomon) across AZs' },
      { name: 'Glacier / Cold Archive Tiers', role: 'High-density low-cost storage for infrequently accessed compliance data' },
    ],
    designChoices: [
      'Use Reed-Solomon Erasure Coding (e.g., 8 data + 4 parity = 1.5x overhead) across >=3 AZs instead of naive 3x replication (3.0x overhead) to achieve 11 9s durability at half the storage cost.',
      'Separate the Metadata Index plane from the Byte Storage plane so LIST/HEAD operations never touch heavy object disks.',
      'Continuously scrub stored chunks against stored CRC/MD5 checksums and auto-reconstruct degraded shards before multiple disks fail.',
      'Auto-split hot lexicographical metadata partitions dynamically so high-QPS key prefixes scale elastically.',
    ],
    tradeoffs: [
      {
        decision: 'Redundancy Scheme',
        chosen: 'Erasure Coding (Large Objects) + 3x Replication (Tiny Objects)',
        alternative: '3x Full Replication Everywhere',
        rationale: 'Erasure coding cuts storage overhead from 200% down to ~33–50% while surviving multiple simultaneous drive/AZ failures.',
      },
      {
        decision: 'Consistency Model',
        chosen: 'Strong Read-After-Write Consistency',
        alternative: 'Eventual Consistency on Overwrites',
        rationale: 'Strong consistency eliminates stale reads in data lakes (Spark/Presto) without forcing customers to build external lock layers.',
      },
      {
        decision: 'Large Uploads (>100 MB)',
        chosen: 'Parallel Multipart Upload + Server-Side Assembly',
        alternative: 'Single Monolithic HTTP PUT',
        rationale: 'Multipart enables parallel throughput, pause/resume on network drops, and retrying only individual failed 5–100 MB parts.',
      },
    ],
    mermaidHld: `flowchart LR
  Client["SDK / Pre-Signed Client"] --> FE["API Front-End + IAM Auth"]
  FE --> Meta["Auto-Sharded Key Index"]
  FE --> EC["Erasure Coding Router"]
  EC --> AZ1["AZ-1 Storage Shards"]
  EC --> AZ2["AZ-2 Storage Shards"]
  EC --> AZ3["AZ-3 Parity Shards"]
  Repair["Bit-Rot Scrubber & Lifecycle"] --> AZ1
  Repair --> AZ2
  Repair --> AZ3`,
    interviewQa: [
      {
        question: 'How does Amazon S3 achieve 99.999999999% (eleven 9s) durability without tripling storage costs?',
        answer:
          'S3 splits objects into data chunks plus Reed-Solomon parity chunks (erasure coding) spread across disks in at least 3 physically isolated Availability Zones. Even if an entire AZ plus additional drives fail simultaneously, data is reconstructed—and background scrubbers repair degraded shards proactively.',
      },
      {
        question: 'How does S3 support `LIST objects` by prefix efficiently across billions of keys in a single bucket?',
        answer:
          'Object metadata is stored in lexicographically sorted key-range partitions (similar to LSM-tree B-trees). A prefix `LIST` scans a contiguous key range, and hot prefixes automatically split into additional partitions to scale throughput.',
      },
      {
        question: 'How do pre-signed URLs let mobile clients upload directly to S3 without exposing AWS credentials?',
        answer:
          'Your backend authenticates the user and signs a time-limited URL (HMAC-SHA256) scoped strictly to one HTTP method (`PUT`), bucket, object key, content-type, and max size. S3 validates the signature and expiry directly without touching your app servers.',
      },
      {
        question: 'How does S3 prevent silent data corruption ("bit rot") on archival files untouched for 5 years?',
        answer:
          'Every chunk stores end-to-end cryptographic checksums verified on PUT, GET, and continuous background disk scrubbing. If a checksum mismatch is detected, the repair daemon reconstructs the clean chunk from surviving parity shards.',
      },
    ],
  },
];

export interface FinalRevisionChecklistItem {
  id: string;
  area: string;
  detail: string;
}

export const FINAL_REVISION_CHECKLIST_9: FinalRevisionChecklistItem[] = [
  {
    id: 'rev-1',
    area: 'Requirements',
    detail: 'Always clarify Functional vs. Non-Functional Requirements and state explicit out-of-scope boundaries before designing.',
  },
  {
    id: 'rev-2',
    area: 'Estimation',
    detail: 'Run back-of-the-envelope math for DAU, average & peak QPS, daily/annual storage (with replication), and bandwidth.',
  },
  {
    id: 'rev-3',
    area: 'Architecture',
    detail: 'Sketch clean HLD: Clients -> Edge/API Gateway -> Stateless Services -> Cache, Queue, and Primary Data Stores.',
  },
  {
    id: 'rev-4',
    area: 'Data Design',
    detail: 'Choose SQL vs. NoSQL deliberately; define primary keys, indexes, sharding keys, and partition strategies.',
  },
  {
    id: 'rev-5',
    area: 'Scalability',
    detail: 'Scale horizontally with load balancers, read replicas, sharding, CDN offloading, and async Kafka decoupling.',
  },
  {
    id: 'rev-6',
    area: 'Reliability',
    detail: 'Eliminate single points of failure with multi-AZ/multi-region failover, idempotency keys, retries, and circuit breakers.',
  },
  {
    id: 'rev-7',
    area: 'Performance',
    detail: 'Optimize tail latency (p95/p99) using Redis caching, adaptive streaming, connection pooling, and edge PoPs.',
  },
  {
    id: 'rev-8',
    area: 'Security',
    detail: 'Enforce AuthN/AuthZ, TLS 1.3 in transit, AES-256 at rest, rate limiting, WAF, and regulatory compliance.',
  },
  {
    id: 'rev-9',
    area: 'Trade-offs',
    detail: 'Never claim a "perfect" architecture—explicitly defend CAP choices, consistency vs. latency, and cost trade-offs.',
  },
];

export const FINAL_KEY_TAKEAWAYS: string[] = [
  'There is no single "right" system design—great engineers justify trade-offs against the specific scale and constraints of the problem.',
  'Start simple and clean (clear HLD first), then evolve into sharding, caching, queues, and multi-region resilience as bottlenecks demand.',
  'Always anchor design decisions in numbers: QPS, read/write ratio, payload size, and peak burst multiplier.',
  'Failure handling (idempotency, timeouts, dead-letter queues, reconciliation) separates senior production designs from textbook diagrams.',
];

export const FINAL_NEXT_STEPS: { id: string; title: string; detail: string }[] = [
  {
    id: 'next-1',
    title: 'Practice 2–3 Case Studies Per Week',
    detail: 'Sketch the HLD on a blank whiteboard in 35 minutes using the 6-step framework before checking the reference design.',
  },
  {
    id: 'next-2',
    title: 'Drill Back-of-the-Envelope Estimation',
    detail: 'Memorize powers of 2, 86,400 seconds/day, and standard latencies (RAM ~100ns, SSD ~100µs, cross-region RTT ~100ms).',
  },
  {
    id: 'next-3',
    title: 'Master Cross-Cutting Primitives',
    detail: 'Go deep on Case Studies 26–30 (Kafka, Redis, Bitly, Gmail, S3) since they appear as building blocks inside almost every other system.',
  },
  {
    id: 'next-4',
    title: 'Simulate Realistic Mock Interviews',
    detail: 'Verbalize trade-offs aloud, proactively call out bottlenecks, and close every session with monitoring & failure recovery.',
  },
];
