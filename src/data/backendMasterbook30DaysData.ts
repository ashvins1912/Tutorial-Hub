export type MasterbookPhaseId =
  | 'fundamentals'
  | 'scaling-data'
  | 'distributed'
  | 'production'
  | 'capstone';

export interface MasterbookPhaseMeta {
  id: MasterbookPhaseId;
  title: string;
  dayRange: string;
  summary: string;
}

export interface MasterbookComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface MasterbookCodeBlock {
  title: string;
  language: string;
  code: string;
  note?: string;
}

export interface MasterbookQaItem {
  question: string;
  answer: string;
}

export interface MasterbookDay {
  day: number;
  title: string;
  phase: MasterbookPhaseId;
  summary: string;
  coreConcepts: string[];
  architectureFlow: string[];
  comparisonTable?: MasterbookComparisonTable;
  codeBlock?: MasterbookCodeBlock;
  bestPractices: string[];
  interviewQa: MasterbookQaItem[];
  mermaidDiagram?: string;
}

export interface OrderPlatformTableSpec {
  name: string;
  columns: string[];
  purpose: string;
  indexes: string;
}

export interface OrderPlatformApiSpec {
  method: 'POST' | 'GET';
  path: string;
  purpose: string;
  guarantee: string;
}

export interface OrderPlatformFailureRow {
  failureScenario: string;
  impact: string;
  mitigation: string;
}

export interface OrderPlatformTradeoffRow {
  decision: string;
  optionA: string;
  optionB: string;
  recommendation: string;
}

export interface RevisionBlock {
  id: string;
  period: string;
  focus: string;
  tasks: string[];
}

export interface OneDayRevisionSlot {
  slot: string;
  duration: string;
  topics: string;
  goal: string;
}

export const MASTERBOOK_PDF_URL =
  '/assets/aistudio/Backend_Engineering___System_Design_Masterbook_91acd8df.pdf';

export const MASTERBOOK_PHASES: MasterbookPhaseMeta[] = [
  {
    id: 'fundamentals',
    title: 'Phase 1: Backend Fundamentals',
    dayRange: 'Days 1–10',
    summary:
      'HTTP lifecycle, REST vs RPC contracts, authentication/authorization, concurrency, SQL/NoSQL modeling, indexing, ACID isolation, connection pooling, caching, and rate limiting.',
  },
  {
    id: 'scaling-data',
    title: 'Phase 2: Scaling & Data Engineering',
    dayRange: 'Days 11–15',
    summary:
      'Load balancing, reverse proxies, API gateways, CDNs, read replicas & failover, horizontal sharding strategies, CAP theorem, and consistency models.',
  },
  {
    id: 'distributed',
    title: 'Phase 3: Distributed Systems',
    dayRange: 'Days 16–23',
    summary:
      'Queues and background workers, Kafka event streaming, Polling/SSE/WebSockets, timeouts/retries with jitter, circuit breakers, idempotency, distributed locks with fencing tokens, and Sagas.',
  },
  {
    id: 'production',
    title: 'Phase 4: Production Engineering',
    dayRange: 'Days 24–29',
    summary:
      'Transactional Outbox & CDC, monolith vs microservices trade-offs, observability SLIs/SLOs/error budgets, zero-downtime migrations, OWASP security & multi-tenancy, and capacity planning.',
  },
  {
    id: 'capstone',
    title: 'Phase 5: End-to-End Case Study',
    dayRange: 'Day 30',
    summary:
      'Scalable Order Platform combining capacity math, relational schema, REST APIs, Kafka events, Saga compensations, failure matrix, and production Kubernetes/observability stack.',
  },
];

export const MASTERBOOK_30_DAYS: MasterbookDay[] = [
  {
    day: 1,
    title: 'HTTP & Request Lifecycle',
    phase: 'fundamentals',
    summary:
      'Understand stateless HTTP transport across HTTP/1.1, HTTP/2 multiplexing, and HTTP/3 (QUIC), RFC method semantics, status codes, and every hop from DNS lookup to response rendering.',
    coreConcepts: [
      'HTTP is stateless: every request carries its own headers, auth credentials, and parameters; servers do not retain implicit session state unless backed by cookies or tokens.',
      'HTTP/1.1 uses persistent TCP connections with head-of-line blocking; HTTP/2 adds binary framing and stream multiplexing over one TCP socket; HTTP/3 runs over QUIC (UDP) to eliminate TCP-level head-of-line blocking.',
      'Safe methods (GET, HEAD, OPTIONS) must not mutate server state. Idempotent methods (GET, PUT, DELETE) produce the same resulting server state whether executed once or retried N times. POST is neither safe nor idempotent by default.',
      'Status code families guide automated retries: 2xx confirms success (200 OK, 201 Created, 204 No Content), 4xx flags client issues (400, 401, 403, 404, 409, 429), and 5xx flags server/upstream faults (500, 502, 503, 504).',
    ],
    architectureFlow: [
      '1. DNS Lookup (Resolve domain -> IP)',
      '2. TCP Handshake + TLS 1.3 Negotiation',
      '3. Load Balancer / Reverse Proxy Routing',
      '4. API Gateway (Auth, Rate Limit, Trace ID)',
      '5. Application Controller & Business Logic',
      '6. Cache / Database Query Execution',
      '7. HTTP Response Serialization + Keep-Alive Reuse',
    ],
    comparisonTable: {
      title: 'HTTP Methods — Safety & Idempotency (RFC 9110 Accurate)',
      headers: ['Method', 'Purpose', 'Safe?', 'Idempotent?', 'Typical Status'],
      rows: [
        ['GET', 'Read resource representation', 'Yes', 'Yes', '200 OK / 404'],
        ['POST', 'Create resource / trigger action', 'No', 'No (use Idempotency-Key)', '201 Created / 202'],
        ['PUT', 'Full replacement of target resource', 'No', 'Yes', '200 OK / 204'],
        ['PATCH', 'Partial resource update', 'No', 'Depends on operation', '200 OK'],
        ['DELETE', 'Remove target resource', 'No', 'Yes', '204 No Content / 200'],
      ],
    },
    bestPractices: [
      'Enable TLS 1.3 and HTTP/2 or HTTP/3 at the edge load balancer to cut handshake RTT and allow multiplexed asset/API fetches.',
      'Return 401 Unauthorized when authentication is missing/expired and 403 Forbidden when an authenticated caller lacks permission.',
      'Always propagate correlation headers (X-Request-Id / traceparent) through proxies and downstream calls for end-to-end debugging.',
    ],
    interviewQa: [
      {
        question: 'Why is DELETE idempotent but NOT safe?',
        answer:
          'DELETE mutates server state by removing a resource, so it is not safe. Calling DELETE /orders/42 multiple times leaves the system in the same state (order 42 does not exist), making it idempotent even if the first call returns 204 and later calls return 404.',
      },
      {
        question: 'How does HTTP/3 improve tail latency on mobile networks?',
        answer:
          'HTTP/3 runs over QUIC (UDP) with per-stream loss recovery and connection migration. A single dropped packet stalls only its own stream rather than stalling every multiplexed stream on the TCP socket.',
      },
    ],
  },
  {
    day: 2,
    title: 'REST, RPC & API Contracts',
    phase: 'fundamentals',
    summary:
      'Choose between resource-oriented REST/JSON APIs and high-throughput binary RPC (gRPC/Protobuf), while enforcing schema-first contracts with OpenAPI and backward-compatible versioning.',
    coreConcepts: [
      'REST models nouns as URIs (/users/{id}/orders) manipulated via standard HTTP verbs, maximizing browser compatibility, CDN cacheability, and discoverability.',
      'RPC (gRPC, Apache Thrift) models remote procedures (CreateOrder, ReserveStock) serialized in compact binary Protobuf over HTTP/2 with strict schemas and native streaming.',
      'Schema-first contracts (OpenAPI YAML for REST, .proto files for gRPC) enable automated client/server code generation, contract testing, and breaking-change detection in CI.',
      'Backward compatibility rules: only add optional fields, never repurpose Protobuf field numbers or remove required JSON properties without version negotiation.',
    ],
    architectureFlow: [
      'External Clients (Web / Mobile / Partners) -> REST + OpenAPI 3.1 (JSON)',
      'API Gateway (Schema Validation + Auth + Rate Limit)',
      'Internal Microservices -> gRPC + Protobuf over HTTP/2 (Deadlines & mTLS)',
      'Schema Registry / CI Linter (Blocks Breaking Contract Diffs)',
    ],
    comparisonTable: {
      title: 'REST vs gRPC Comparison',
      headers: ['Dimension', 'REST (HTTP/JSON)', 'gRPC (HTTP/2 + Protobuf)'],
      rows: [
        ['Design Style', 'Resource-oriented (URIs + HTTP verbs)', 'Action/procedure-oriented service methods'],
        ['Payload Format', 'Human-readable JSON (larger wire size)', 'Compact binary Protobuf (5–10x smaller)'],
        ['Contract Spec', 'OpenAPI 3.x / JSON Schema', 'Strictly typed .proto IDL'],
        ['Streaming', 'Basic / SSE', 'Unary, Server, Client & Bidirectional'],
        ['Best Fit', 'Public APIs, web/mobile BFFs, webhooks', 'Low-latency internal microservice meshes'],
      ],
    },
    codeBlock: {
      title: 'OpenAPI 3.0 Contract Snippet (/users/{id})',
      language: 'yaml',
      code: `openapi: 3.0.3
info:
  title: User Service API
  version: 1.0.0
paths:
  /users/{id}:
    get:
      summary: Fetch user profile by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: User profile returned
          content:
            application/json:
              schema:
                type: object
                required: [id, email, role]
                properties:
                  id: { type: string }
                  email: { type: string, format: email }
                  role: { type: string, enum: [USER, ADMIN] }`,
    },
    bestPractices: [
      'Use cursor-based pagination (next_cursor) instead of OFFSET/LIMIT for large datasets to avoid skipped rows and O(N) scans.',
      'Expose explicit API versioning (/v1/) or header-based negotiation and publish deprecation headers (Sunset) before retiring endpoints.',
      'Return consistent machine-readable error envelopes (code, message, requestId, details) following RFC 9457 Problem Details.',
    ],
    interviewQa: [
      {
        question: 'When would you choose gRPC over REST?',
        answer:
          'Use gRPC for high-throughput internal service-to-service communication where binary serialization speed, strict cross-language contracts, propagated deadlines, or bidirectional streaming matter. Keep REST at public external boundaries for simplicity and caching.',
      },
      {
        question: 'Why does Protobuf forbid reusing deleted field tag numbers?',
        answer:
          'Wire payloads identify fields by integer tag number, not name. Reusing a retired tag number causes older clients or cached messages to misinterpret old bytes as the new field type; mark retired tags with `reserved`.',
      },
    ],
  },
  {
    day: 3,
    title: 'Authentication & Authorization',
    phase: 'fundamentals',
    summary:
      'Separate identity verification (AuthN) from permission enforcement (AuthZ) using short-lived JWTs with refresh token rotation, OAuth 2.0 / OIDC, and RBAC/ABAC/PBAC access models.',
    coreConcepts: [
      'Authentication (AuthN) answers "Who are you?" via passwords (Argon2id/bcrypt), OTP, Passkeys/WebAuthn, OAuth 2.0/OIDC, or mTLS.',
      'Authorization (AuthZ) answers "What may you do?" enforced server-side on every request using RBAC (roles), ABAC (resource/user attributes), or PBAC (policy engines like OPA/Cedar).',
      'JWT Access Tokens (5–15 min TTL) enable stateless verification at API gateways, paired with HttpOnly Secure Refresh Tokens stored hashed in DB/Redis so compromised sessions can be revoked via rotation.',
      'Never trust client-supplied role/tenant claims without verifying the cryptographic signature (RS256/EdDSA) and checking issuer (iss), audience (aud), and expiry (exp).',
    ],
    architectureFlow: [
      '1. Client submits credentials -> Auth Service verifies Argon2id hash',
      '2. Issues short-lived JWT Access Token (15m) + HttpOnly Refresh Token (7d)',
      '3. Client sends Authorization: Bearer <JWT> to API Gateway',
      '4. Gateway validates JWKS signature + exp -> forwards verified sub/roles',
      '5. Service checks RBAC/ABAC resource ownership before DB query',
      '6. On 401 expiry -> Client rotates Refresh Token (reuse detection revokes family)',
    ],
    comparisonTable: {
      title: 'Authentication & Authorization Models',
      headers: ['Mechanism', 'Stateful / Stateless', 'Strength', 'Key Risk / Mitigation'],
      rows: [
        ['Session Cookie', 'Stateful (Redis/DB)', 'Instant server-side revocation', 'CSRF -> use SameSite=Lax/Strict + CSRF token'],
        ['JWT + Refresh', 'Stateless access + stateful refresh', 'Fast gateway verification across services', 'Stolen token -> keep access TTL <= 15m + rotation'],
        ['OAuth 2.0 + OIDC', 'Delegated federated auth', 'SSO & scoped third-party access', 'Redirect hijacking -> PKCE + exact redirect URI'],
        ['RBAC', 'Role -> Permissions', 'Simple enterprise admin model', 'Role explosion -> combine with ABAC ownership'],
        ['ABAC / PBAC', 'Attribute & policy rules (OPA)', 'Fine-grained tenant & context rules', 'Policy latency -> evaluate in local sidecar'],
      ],
    },
    bestPractices: [
      'Store browser tokens in HttpOnly, Secure, SameSite cookies rather than localStorage whenever XSS risk exists.',
      'Implement refresh token rotation with reuse detection: if an already-used refresh token reappears, immediately revoke the entire token family.',
      'Enforce object-level authorization (check resource.ownerId === req.user.id) on every endpoint to eliminate IDOR vulnerabilities.',
    ],
    interviewQa: [
      {
        question: 'How do you immediately log out a user when using stateless JWTs?',
        answer:
          'Keep JWT access lifetimes very short (5–15 min), revoke the refresh token in the database immediately, and optionally maintain a small Redis denylist keyed by JWT `jti` with TTL equal to the remaining access token lifetime.',
      },
      {
        question: 'When should a team upgrade from RBAC to ABAC or PBAC?',
        answer:
          'Move to ABAC/PBAC when access depends on dynamic context beyond static roles—such as tenant ID, document ownership, approval thresholds, geo-location, or time-of-day restrictions.',
      },
    ],
  },
  {
    day: 4,
    title: 'Concurrency, Async & Background Workers',
    phase: 'fundamentals',
    summary:
      'Match concurrency primitives (processes, OS threads, event loops, goroutines/virtual threads) to CPU-bound vs I/O-bound workloads and offload slow tasks to durable worker queues.',
    coreConcepts: [
      'Processes have isolated virtual memory (crash safety, heavier context switch, IPC needed). Threads share heap memory (fast communication, requires mutexes/atomics to prevent race conditions).',
      'Non-blocking Event Loops (Node.js, Nginx, Netty) multiplex tens of thousands of concurrent I/O connections on a single thread via epoll/kqueue, but stall immediately if blocked by synchronous CPU work.',
      'Async API + Worker pattern keeps user-facing endpoints fast (<100ms): API validates and writes a job to Redis/RabbitMQ/Kafka, returns 202 Accepted, and background workers process PDF generation, emails, or webhooks asynchronously.',
      'Bound every concurrency boundary with max worker pools, bounded queues, and backpressure to prevent OOM crashes under traffic spikes.',
    ],
    architectureFlow: [
      'Client Request -> Stateless API Server (Fast Validation)',
      'API enqueues job payload -> Durable Broker (Redis / RabbitMQ / Kafka)',
      'API returns 202 Accepted + job_id immediately (<40ms)',
      'Autoscaled Worker Pool pulls jobs at DB-safe concurrency',
      'Worker updates job status & emits completion notification / webhook',
    ],
    comparisonTable: {
      title: 'Concurrency Execution Models',
      headers: ['Model', 'Memory', 'Best Workload', 'Primary Pitfall'],
      rows: [
        ['Multi-Process', 'Isolated per process', 'CPU-heavy isolation, Python Gunicorn, Nginx', 'Higher RAM footprint, IPC serialization'],
        ['OS Threads', 'Shared heap', 'Blocking JDBC/CPU pools (Java/Go)', 'Lock contention, deadlocks, race conditions'],
        ['Event Loop (Async I/O)', 'Single thread + libuv pool', 'High-concurrency I/O gateways & websockets', 'Blocking CPU task freezes all requests'],
        ['Virtual Threads / Goroutines', 'Lightweight M:N runtime', 'Massive concurrent I/O with clean sync code', 'Pinning carrier threads or unbounded fan-out'],
      ],
    },
    bestPractices: [
      'Never run heavy image resizing, CSV exports, or third-party email calls synchronously inside an HTTP request handler.',
      'Design every background worker job to be idempotent because at-least-once queues will redeliver jobs after worker crashes.',
      'Implement graceful shutdown (SIGTERM): stop accepting new jobs, finish in-flight work within a grace window, and flush offsets/connections.',
    ],
    interviewQa: [
      {
        question: 'What is the difference between concurrency and parallelism?',
        answer:
          'Concurrency is structuring a program to deal with multiple overlapping tasks (e.g., an event loop interleaving 10,000 I/O sockets on one core). Parallelism is executing multiple computations at the exact same instant across multiple CPU cores.',
      },
      {
        question: 'Why does a single slow synchronous function ruin a Node.js API server?',
        answer:
          'Node.js runs JavaScript on one main event-loop thread. A 500ms synchronous JSON parse, regex ReDoS, or crypto loop blocks the loop from accepting new requests or resolving pending I/O callbacks for every connected user.',
      },
    ],
  },
  {
    day: 5,
    title: 'SQL vs NoSQL Data Modeling',
    phase: 'fundamentals',
    summary:
      'Choose relational vs document, key-value, wide-column, and graph databases based on query access patterns, transaction boundaries, schema evolution, and scaling vectors.',
    coreConcepts: [
      'Relational databases (PostgreSQL, MySQL) model normalized entities with foreign keys, joins, and multi-row ACID transactions—ideal for orders, payments, inventory, and bookings.',
      'Document stores (MongoDB) embed tightly coupled sub-documents for single-roundtrip reads (catalog items, CMS articles) when cross-document joins are rare.',
      'Key-Value (Redis, DynamoDB) and Wide-Column (Cassandra, ScyllaDB) databases optimize predictable high-throughput access by primary/partition key (sessions, time-series, chat history).',
      'Polyglot persistence combines engines intentionally: PostgreSQL as system-of-record for transactions, Redis for hot reads/locks, and Elasticsearch for full-text search.',
    ],
    architectureFlow: [
      'Analyze Access Patterns (Read:Write ratio, Joins, Consistency)',
      'Transactional Financial / Inventory Core -> Relational SQL (ACID)',
      'Hot Sessions / Counters / Seat Locks -> Key-Value (Redis)',
      'Massive Append-Only Feeds / Telemetry -> Wide-Column (Cassandra)',
      'Faceted Full-Text Discovery -> Search Index (OpenSearch / Elasticsearch)',
    ],
    comparisonTable: {
      title: 'Database Family Selection Matrix',
      headers: ['Engine Type', 'Examples', 'Data Model', 'Strengths', 'Avoid When'],
      rows: [
        ['Relational (SQL)', 'PostgreSQL, MySQL', 'Normalized tables + FK', 'Strong ACID, complex joins, ad-hoc SQL', 'Petabyte write-heavy unsharded telemetry'],
        ['Document', 'MongoDB, Firestore', 'Nested JSON/BSON docs', 'Flexible schema, fast aggregate reads', 'Complex multi-entity financial joins'],
        ['Key-Value', 'Redis, DynamoDB', 'Key -> Opaque value/struct', 'Sub-ms latency, predictable horizontal scale', 'Ad-hoc multi-attribute filtering'],
        ['Wide-Column', 'Cassandra, ScyllaDB', 'Partition + clustering keys', 'Linear multi-region write throughput', 'Unbounded ad-hoc queries or ACID joins'],
        ['Graph', 'Neo4j, Neptune', 'Nodes & typed edges', 'Multi-hop fraud rings & social traversals', 'Simple tabular CRUD or bulk analytics'],
      ],
    },
    bestPractices: [
      'Model NoSQL schemas query-first (design tables around the exact queries you serve) and model SQL schemas entity-first (3NF, then denormalize selectively with proof).',
      'Always define clear source-of-truth ownership: derived caches and search indexes must be rebuildable from the primary store.',
      'Avoid unbounded embedded arrays inside document databases (e.g., millions of comments inside one post document) because they trigger document relocations and memory bloat.',
    ],
    interviewQa: [
      {
        question: 'When should you denormalize a relational schema?',
        answer:
          'Denormalize selectively after profiling proves a read hot-path is bottlenecked by multi-table joins—for example, snapshotting product price and title onto `order_items` both speeds reads and preserves historical invoice accuracy.',
      },
      {
        question: 'Why do most e-commerce platforms keep orders and payments in SQL despite high scale?',
        answer:
          'Order checkout, inventory decrements, and ledger entries require atomic multi-row constraints and strong isolation. Sharded PostgreSQL/MySQL handles massive scale while preserving strict correctness.',
      },
    ],
  },
  {
    day: 6,
    title: 'Indexes & Query Execution Plans',
    phase: 'fundamentals',
    summary:
      'Accelerate queries from full table scans to O(log N) lookups with B-Tree, composite, covering, partial, and GIN indexes, and diagnose regressions using EXPLAIN ANALYZE.',
    coreConcepts: [
      'A B-Tree index stores sorted keys in balanced disk pages, supporting equality (=), range (<, >, BETWEEN), ORDER BY, and prefix LIKE queries in O(log N) page reads.',
      'Leftmost Prefix Rule: a composite index on (tenant_id, status, created_at) accelerates lookups on (tenant_id) and (tenant_id, status), but cannot be used efficiently for queries filtering only on created_at.',
      'Covering Indexes (INCLUDE columns) allow Index-Only Scans without fetching heap pages; Partial Indexes (WHERE status = \'PENDING\') keep hot indexes tiny and fast.',
      'Every index speeds reads but slows writes (INSERT/UPDATE/DELETE must update every B-Tree) and consumes RAM/disk—audit unused indexes regularly.',
    ],
    architectureFlow: [
      'SQL Query -> Parser -> Cost-Based Query Planner',
      'Planner checks table statistics & selectivity',
      'Chooses Index Only Scan / Index Scan / Bitmap Scan vs Seq Scan',
      'Reads 3–4 B-Tree pages instead of scanning millions of heap rows',
      'Verify actual rows, buffer hits & execution time with EXPLAIN (ANALYZE, BUFFERS)',
    ],
    codeBlock: {
      title: 'Composite + Partial Covering Index & Execution Plan Check',
      language: 'sql',
      code: `-- Fast lookup of a user's recent active orders without touching full table
CREATE INDEX CONCURRENTLY idx_orders_user_active_created
  ON orders (user_id, created_at DESC)
  INCLUDE (total_amount, status)
  WHERE status IN ('PENDING', 'PAID');

-- Verify index-only scan and buffer usage in PostgreSQL
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_amount, status
FROM orders
WHERE user_id = 42 AND status = 'PENDING'
ORDER BY created_at DESC
LIMIT 20;`,
      note: 'Use CONCURRENTLY in PostgreSQL to build indexes without blocking production writes.',
    },
    bestPractices: [
      'Order composite index columns with equality predicates first, high-selectivity columns early, and range/sort columns last (ESR rule: Equality, Sort, Range).',
      'Avoid wrapping indexed columns in functions (e.g., WHERE LOWER(email) = ...) unless you build a matching functional/expression index.',
      'Run EXPLAIN (ANALYZE, BUFFERS) on staging snapshots with production-like row counts before shipping new query patterns.',
    ],
    interviewQa: [
      {
        question: 'Why might the query planner ignore an existing index and choose a Sequential Scan?',
        answer:
          'When a predicate matches a large fraction of the table (low selectivity, e.g. >15–20% of rows), random heap lookups via an index cost more I/O than sequentially reading the table pages. Stale table statistics or type mismatches can also disable index use.',
      },
      {
        question: 'What is a covering index and why is it faster?',
        answer:
          'A covering index contains every column referenced in both WHERE and SELECT (via key or INCLUDE columns), enabling an Index-Only Scan that skips random heap page fetches.',
      },
    ],
  },
  {
    day: 7,
    title: 'Transactions & Isolation Levels',
    phase: 'fundamentals',
    summary:
      'Guarantee data integrity under concurrent writes using ACID properties, MVCC snapshots, row-level locking, and choosing the right SQL isolation level to prevent read/write anomalies.',
    coreConcepts: [
      'ACID: Atomicity (all-or-nothing via undo/WAL), Consistency (constraints/invariants preserved), Isolation (concurrent transactions behave predictably), Durability (committed WAL flushed to disk).',
      'Concurrency anomalies: Dirty Read (reading uncommitted writes), Non-Repeatable Read (re-reading a row sees changed data), Phantom Read (new rows appear in a range query), and Write Skew (two transactions read overlapping data and write disjoint rows violating an invariant).',
      'MVCC (Multi-Version Concurrency Control) lets readers see a consistent snapshot without blocking writers, and writers without blocking readers.',
      'For high-contention balances or seat inventory, combine atomic conditional updates (`WHERE balance >= $amt`) or `SELECT ... FOR UPDATE` with short transaction scopes.',
    ],
    architectureFlow: [
      'BEGIN Transaction -> Snapshot Assigned (MVCC)',
      'Lock Target Account Rows in Deterministic Order (Prevents Deadlocks)',
      'Validate Invariant (balance >= amount) & Apply Updates',
      'Write Redo/WAL Record -> fsync to Disk',
      'COMMIT (Release Locks) — or ROLLBACK on Any Error',
    ],
    comparisonTable: {
      title: 'SQL Isolation Levels vs Prevented Anomalies',
      headers: ['Isolation Level', 'Dirty Read', 'Non-Repeatable Read', 'Phantom Read', 'Typical Use'],
      rows: [
        ['Read Uncommitted', 'Possible', 'Possible', 'Possible', 'Rarely used (rough estimates only)'],
        ['Read Committed (PG Default)', 'Prevented', 'Possible', 'Possible', 'General CRUD + explicit FOR UPDATE'],
        ['Repeatable Read (MySQL Default)', 'Prevented', 'Prevented', 'Prevented in PG/InnoDB snapshot*', 'Consistent multi-query reports & checkout'],
        ['Serializable', 'Prevented', 'Prevented', 'Prevented (+ Write Skew)', 'Financial ledgers, strict double-spend guards'],
      ],
    },
    codeBlock: {
      title: 'Atomic Money Transfer with Deterministic Lock Order',
      language: 'sql',
      code: `BEGIN;

-- Lock accounts in ascending ID order to avoid AB/BA deadlocks
SELECT id, balance FROM accounts
WHERE id IN (101, 205)
ORDER BY id ASC
FOR UPDATE;

UPDATE accounts
SET balance = balance - 500
WHERE id = 101 AND balance >= 500;

UPDATE accounts
SET balance = balance + 500
WHERE id = 205;

COMMIT;`,
      note: 'Verify affected rows === 1 on the debit statement before COMMIT; otherwise ROLLBACK.',
    },
    bestPractices: [
      'Keep transactions strictly inside database operations—never make external HTTP/payment API calls while holding a DB transaction open.',
      'Always lock multiple rows in a consistent deterministic order (e.g., ORDER BY id ASC) to eliminate circular deadlocks.',
      'Handle serialization failures (SQLSTATE 40001) and deadlocks (40P01) with bounded application retries.',
    ],
    interviewQa: [
      {
        question: 'What is Write Skew and which isolation level stops it?',
        answer:
          'Write skew happens when two concurrent transactions read the same precondition (e.g., "at least 1 doctor on call"), then update two different rows so both go off-call. Snapshot Isolation / Repeatable Read allows it; Serializable isolation (or explicit row locking) prevents it.',
      },
      {
        question: 'Why is holding a DB transaction open during an external Stripe API call dangerous?',
        answer:
          'External calls take hundreds of milliseconds or hang during outages, holding row locks and database connections hostage, quickly exhausting the connection pool and causing cascading timeouts.',
      },
    ],
  },
  {
    day: 8,
    title: 'Connection Pooling',
    phase: 'fundamentals',
    summary:
      'Reuse warm TCP/TLS database connections via application and proxy pools (HikariCP, pgBouncer) to eliminate handshake latency and protect databases from connection storms.',
    coreConcepts: [
      'Opening a raw PostgreSQL connection costs TCP + TLS + auth + OS backend process fork (~5–10 MB RAM each). Unpooled bursts quickly exhaust DB CPU and memory.',
      'Application pools (HikariCP, SQLAlchemy, pg-pool) maintain bounded warm connections with `maxPoolSize`, `minIdle`, `connectionTimeout`, and `maxLifetime`.',
      'At microservices scale (100 pods × 20 connections = 2,000 DB connections), insert a transaction-mode proxy pooler like pgBouncer or RDS Proxy to multiplex thousands of app sockets onto ~100 real DB connections.',
      'Smaller, well-tuned pools often beat oversized pools because excessive concurrent DB threads thrash CPU context switches and lock queues.',
    ],
    architectureFlow: [
      '100 App Pods (App Pool: HikariCP / pg-pool)',
      '-> Transaction-Mode Pooler (pgBouncer / RDS Proxy)',
      '-> Bounded Active DB Connections (~2x–4x CPU cores)',
      '-> Wait Queue with Strict Connection Acquisition Timeout (e.g. 2s)',
    ],
    comparisonTable: {
      title: 'Connection Pooling Parameters & Popular Tools',
      headers: ['Parameter / Tool', 'Role', 'Production Tuning Guideline'],
      rows: [
        ['Maximum Pool Size', 'Upper cap on open connections per instance', 'Size to DB core budget across ALL pods, not per pod'],
        ['Connection Timeout', 'Max wait time to borrow a connection', 'Fail fast (1–3s) to shed load instead of piling up threads'],
        ['Idle Timeout / Max Lifetime', 'Reclaims stale sockets before firewall/DB drops', 'Set slightly shorter than DB/NAT idle timeout'],
        ['HikariCP / pg-pool / SQLAlchemy', 'In-process language connection pools', 'Low overhead; monitor active vs pending wait metrics'],
        ['pgBouncer / RDS Proxy', 'Shared server-side connection multiplexer', 'Transaction pooling handles thousands of serverless/K8s pods'],
      ],
    },
    bestPractices: [
      'Always compute total max connections across every autoscaled replica (`max_pods * pool_size < DB max_connections`).',
      'Watch pool wait time and active-connection saturation in Prometheus; rising wait times signal slow queries or connection leaks.',
      'Always release connections in `try/finally` blocks and avoid session-level prepared statements when using pgBouncer transaction pooling unless supported.',
    ],
    interviewQa: [
      {
        question: 'Why can increasing DB connection pool size from 20 to 200 actually make latency worse?',
        answer:
          'More concurrent queries than CPU cores and disk IOPS cause heavy OS context switching, CPU cache thrashing, and lock contention inside the database. Queuing briefly in the pool keeps active queries fast.',
      },
      {
        question: 'When do you need pgBouncer in addition to an application-level pool?',
        answer:
          'When dozens of microservice pods or serverless functions scale dynamically—each holding its own idle connections—pgBouncer multiplexes thousands of client sockets onto a small fixed pool of real PostgreSQL backend processes.',
      },
    ],
  },
  {
    day: 9,
    title: 'Caching & Invalidation',
    phase: 'fundamentals',
    summary:
      'Cut p95 read latency from tens of milliseconds to sub-millisecond with Cache-Aside, Write-Through, and Write-Back strategies while defending against stampedes, penetration, and stale data.',
    coreConcepts: [
      'Cache-Aside (Lazy Loading): app checks Redis -> on miss reads DB -> populates Redis with TTL. Resilient to cache failures and caches only hot keys.',
      'Write-Through writes to cache and DB synchronously (always warm, higher write latency). Write-Back buffers writes in cache and flushes asynchronously (ultra-fast writes, risk of data loss on crash).',
      'Invalidation strategies: TTL expiration (bounded staleness), explicit delete on write (avoid updating cache directly under races), event-driven CDC invalidation, and versioned keys.',
      'Failure modes: Cache Stampede (thundering herd on hot-key expiry -> fix with singleflight/mutex lock + jittered TTL), Cache Penetration (queries for missing keys -> fix with Bloom filter or short negative caching), Cache Avalanche (mass simultaneous expiry -> jitter TTLs ±20%).',
    ],
    architectureFlow: [
      'Read Request -> Check Redis Cache (Sub-ms Hit Path)',
      'On Cache Miss -> Acquire Per-Key Singleflight Lock (Prevents Stampede)',
      'Query Primary/Replica DB -> Write to Redis with Jittered TTL',
      'Write Request -> Commit to DB -> Delete/Invalidate Cache Key (or CDC Event)',
    ],
    comparisonTable: {
      title: 'Caching Patterns Trade-Off Matrix',
      headers: ['Strategy', 'Read Latency', 'Write Latency', 'Consistency', 'Best For'],
      rows: [
        ['Cache-Aside', 'Fast on hit, 1 extra hop on miss', 'Normal DB write + delete', 'Eventual (TTL bounded)', 'General read-heavy APIs (profiles, catalogs)'],
        ['Read-Through', 'Cache library loads DB on miss', 'Normal DB write', 'Eventual', 'Uniform read abstraction across services'],
        ['Write-Through', 'Always warm for written keys', 'Higher (sync cache + DB)', 'Strong cache freshness', 'Read-after-write hot entities'],
        ['Write-Back', 'Fast', 'Lowest (memory speed)', 'Eventual (loss risk)', 'View counters, telemetry, gaming state'],
      ],
    },
    bestPractices: [
      'Add random ±15–20% jitter to TTL values so bulk-loaded cache keys do not expire at the exact same second.',
      'On writes, update the database first and then DELETE (not overwrite) the cache key to minimize concurrent stale-write races.',
      'Monitor cache hit ratio (target >85–90% on hot read paths), eviction rate, and memory fragmentation.',
    ],
    interviewQa: [
      {
        question: 'How do you prevent a cache stampede when a viral homepage key expires?',
        answer:
          'Combine three defenses: request coalescing / distributed mutex lock so only one worker recomputes the value from DB, probabilistic early refresh (refreshing slightly before TTL expiry), and jittered TTLs.',
      },
      {
        question: 'Why is deleting a cache key on update generally safer than overwriting it?',
        answer:
          'Two concurrent writes A and B can finish DB commits in order A->B but update Redis in order B->A, leaving stale A in Redis until TTL expires. Deleting the key forces the next read to fetch the latest committed value.',
      },
    ],
  },
  {
    day: 10,
    title: 'Rate Limiting & Quotas',
    phase: 'fundamentals',
    summary:
      'Protect backend APIs from abuse, noisy neighbors, and DDoS bursts using Token Bucket, Leaky Bucket, and Sliding Window algorithms backed by atomic Redis Lua scripts.',
    coreConcepts: [
      'Rate Limiting enforces short-horizon traffic velocity (e.g., 100 requests/second) to protect service stability; Quotas enforce long-horizon business allowances (e.g., 100,000 API calls/month per plan).',
      'Fixed Window Counter is simple but allows 2x boundary bursts at window edges. Sliding Window Log/Counter smooths boundary spikes accurately.',
      'Token Bucket refills tokens continuously up to burst `capacity`, allowing controlled short bursts while capping sustained rate—widely used at API gateways.',
      'In distributed clusters, enforce shared rate limits in Redis using atomic Lua scripts so read-check-decrement executes without race conditions.',
    ],
    architectureFlow: [
      'Incoming Request -> Extract Key (user_id / api_key / IP + route)',
      'API Gateway -> Atomic Redis Lua Script (Token Bucket / Sliding Window)',
      'Allowed -> Forward Request + X-RateLimit-Remaining / Reset Headers',
      'Rejected -> Return 429 Too Many Requests + Retry-After Header',
    ],
    comparisonTable: {
      title: 'Rate Limiting Algorithms Comparison',
      headers: ['Algorithm', 'Burst Handling', 'Memory Cost', 'Accuracy', 'Best Use'],
      rows: [
        ['Fixed Window', 'Allows 2x edge burst', 'O(1) per key', 'Low at boundary', 'Simple coarse limits'],
        ['Sliding Window Counter', 'Smoothly bounded', 'O(1) (2 buckets)', 'High approximation', 'Production API gateways'],
        ['Sliding Window Log', 'Exact timestamp window', 'O(N) timestamps', 'Exact', 'Low-RPS strict compliance endpoints'],
        ['Token Bucket', 'Controlled burst up to capacity', 'O(1) (tokens + ts)', 'High', 'General APIs & cloud gateways'],
        ['Leaky Bucket', 'Strict constant outflow rate', 'O(1) queue size', 'Smooth pacing', 'Downstream traffic shaping'],
      ],
    },
    codeBlock: {
      title: 'Corrected Token Bucket Rate Limiter (Python)',
      language: 'python',
      code: `import time

class TokenBucket:
    def __init__(self, capacity: float, refill_rate_per_sec: float):
        self.capacity = capacity
        self.tokens = capacity
        self.refill_rate = refill_rate_per_sec
        self.last_refill = time.monotonic()

    def allow(self, cost: float = 1.0) -> bool:
        now = time.monotonic()
        elapsed = now - self.last_refill
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        self.last_refill = now

        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False`,
      note: 'Uses time.monotonic() so wall-clock NTP adjustments never break refill math, and fixes the self.capacity attribute.',
    },
    bestPractices: [
      'Return HTTP 429 with `Retry-After`, `X-RateLimit-Limit`, and `X-RateLimit-Remaining` headers so well-behaved clients back off gracefully.',
      'Apply layered limits: coarse per-IP edge WAF limits + per-user/tenant gateway limits + expensive-endpoint limits (login, OTP, search).',
      'Decide fail-open vs fail-closed explicitly if Redis is unreachable: fail-open for read catalogs, fail-closed for OTP/payment abuse guards.',
    ],
    interviewQa: [
      {
        question: 'Why must distributed Redis rate limiters use a Lua script instead of GET followed by SET?',
        answer:
          'Separate GET and SET commands allow concurrent gateway nodes to read the same token count simultaneously and both grant access, exceeding the limit. Redis executes a Lua script atomically in one single-threaded step.',
      },
      {
        question: 'How do Rate Limits differ from Quotas?',
        answer:
          'Rate limits control short-term request velocity (requests/second) to protect infrastructure stability, while quotas track longer billing or entitlement budgets (e.g., 50K calls/month) tied to customer tiers.',
      },
    ],
  },
  {
    day: 11,
    title: 'Load Balancing & Horizontal Scaling',
    phase: 'scaling-data',
    summary:
      'Distribute traffic reliably across stateless server fleets using L4 vs L7 load balancers, health checks, consistent routing algorithms, and predictive horizontal autoscaling.',
    coreConcepts: [
      'L4 Load Balancers (NLB, IPVS) route on TCP/UDP IP+Port at ultra-high throughput without inspecting HTTP payloads; L7 Load Balancers (ALB, Envoy, NGINX) inspect paths, headers, and cookies for smart routing and TLS termination.',
      'Balancing algorithms: Round Robin (homogeneous pools), Weighted Round Robin (mixed hardware), Least Connections (variable request durations), and Consistent Hashing (cache affinity).',
      'Active health checks (`/health/ready`) automatically eject unhealthy instances and drain in-flight requests cleanly during deployments.',
      'Stateless application servers externalize sessions to Redis and files to S3 so horizontal autoscaling can add or remove pods freely.',
    ],
    architectureFlow: [
      'DNS (Anycast / GeoDNS) -> L4 Network Load Balancer',
      '-> L7 Application Load Balancer (TLS Termination + Path Routing)',
      '-> Healthy Stateless Service Fleet (Auto-Scaling Group / K8s HPA)',
      '-> External Shared State (Redis Sessions + Primary DB + S3)',
    ],
    comparisonTable: {
      title: 'Load Balancing Algorithms',
      headers: ['Algorithm', 'How It Routes', 'Best Fit', 'Watch Out For'],
      rows: [
        ['Round Robin', 'Cycles sequentially across healthy nodes', 'Uniform fast stateless APIs', 'Slow requests pile up on busy nodes'],
        ['Least Connections', 'Picks node with fewest active requests', 'Long-lived or variable-latency calls', 'Thundering herd onto newly booted node'],
        ['Power of Two Choices', 'Samples 2 random nodes, picks less loaded', 'Large distributed meshes (Envoy)', 'Minimal coordination overhead'],
        ['Consistent Hashing', 'Hashes user/shard key onto ring', 'Stateful caches & websocket affinity', 'Hot keys need virtual nodes'],
      ],
    },
    bestPractices: [
      'Separate liveness probes (is the process stuck?) from readiness probes (can this pod serve traffic right now?) so slow warmups do not trigger restart loops.',
      'Avoid sticky sessions for standard web APIs—store session state in Redis so node failures never drop users.',
      'Scale on leading saturation signals (request queue depth, CPU, p95 latency) with sensible cooldown windows to prevent thrashing.',
    ],
    interviewQa: [
      {
        question: 'Why does Least Connections outperform Round Robin for mixed-latency APIs?',
        answer:
          'If some requests take 5ms and others take 2 seconds, Round Robin keeps sending work evenly to a server already bogged down with slow requests, whereas Least Connections steers new traffic to freer instances.',
      },
      {
        question: 'How do you prevent the Load Balancer itself from becoming a single point of failure?',
        answer:
          'Deploy redundant active-active load balancers across multiple Availability Zones backed by Anycast IP / BGP or multi-record DNS health-checked failover.',
      },
    ],
  },
  {
    day: 12,
    title: 'Proxies, API Gateways & CDNs',
    phase: 'scaling-data',
    summary:
      'Offload cross-cutting concerns—TLS, auth, rate limiting, routing, compression, and global edge caching—using Reverse Proxies, API Gateways, and Content Delivery Networks.',
    coreConcepts: [
      'Forward proxies act on behalf of clients (corporate egress, privacy); Reverse proxies sit in front of origin servers (NGINX, HAProxy, Envoy) for TLS termination, buffering, and routing.',
      'API Gateways (Kong, AWS API Gateway, Envoy Gateway) centralize JWT verification, rate limiting, schema validation, request transformation, and telemetry so microservices stay focused on domain logic.',
      'CDNs (CloudFront, Cloudflare, Fastly) cache static assets, images, video chunks, and cacheable GET responses at global edge PoPs close to users, cutting origin load by 80–95%.',
      'Control edge freshness precisely with `Cache-Control` (`max-age`, `s-maxage`, `stale-while-revalidate`), `ETag` conditional requests, and immutable hashed asset URLs.',
    ],
    architectureFlow: [
      'User Browser -> Nearest CDN Edge PoP (Static Assets + Cacheable GETs)',
      'Cache Miss -> WAF + Reverse Proxy / API Gateway',
      'Gateway executes AuthN + Rate Limit + Request Routing',
      '-> Upstream Domain Microservice (Origin)',
    ],
    comparisonTable: {
      title: 'Edge Layer Responsibilities',
      headers: ['Component', 'Primary Job', 'Typical Examples'],
      rows: [
        ['CDN', 'Global edge caching of static/media & geo-close TLS', 'Cloudflare, CloudFront, Fastly'],
        ['Reverse Proxy', 'TLS termination, HTTP/2, connection buffering, routing', 'NGINX, Envoy, HAProxy'],
        ['API Gateway', 'AuthN, rate limits, quotas, versioning, aggregation', 'Kong, AWS API GW, Apigee'],
        ['Service Mesh Sidecar', 'Internal mTLS, retries, circuit breaking, tracing', 'Istio/Envoy, Linkerd'],
      ],
    },
    bestPractices: [
      'Use content-hashed filenames (`app.a8f3c1.js`) with `Cache-Control: public, max-age=31536000, immutable` for zero-staleness deployments.',
      'Keep business logic out of the API Gateway—a bloated gateway turns into a tightly coupled distributed monolith.',
      'Use Origin Shield at the CDN layer so cache misses from 100 edge PoPs collapse into a single request to your origin.',
    ],
    interviewQa: [
      {
        question: 'What is the difference between a Load Balancer, Reverse Proxy, and API Gateway?',
        answer:
          'A Load Balancer distributes network traffic across backend instances; a Reverse Proxy terminates TLS, buffers, and forwards HTTP requests; an API Gateway adds API-aware controls like JWT validation, per-tenant rate limits, quotas, and version routing.',
      },
      {
        question: 'How does `stale-while-revalidate` improve perceived latency?',
        answer:
          'It allows the CDN to serve a slightly expired cached response immediately in <20ms while asynchronously refreshing the asset from the origin in the background.',
      },
    ],
  },
  {
    day: 13,
    title: 'Replication & Read Scaling',
    phase: 'scaling-data',
    summary:
      'Scale read-heavy workloads and achieve high availability with Primary-Replica replication, synchronous vs asynchronous trade-offs, failover promotion, and replication-lag handling.',
    coreConcepts: [
      'Single-Leader (Primary-Replica) replication routes all writes to the Primary and streams WAL/binlog changes to Read Replicas that absorb 80–95% of read traffic.',
      'Asynchronous replication gives lowest write latency but risks replication lag (stale reads) and losing recent un-shipped commits on sudden primary failure.',
      'Semi-synchronous replication waits for at least one standby replica to persist the WAL before acknowledging COMMIT—protecting zero-data-loss failover (RPO = 0) at a modest latency cost.',
      'Automated failover (Patroni, AWS Aurora/RDS Multi-AZ) detects primary loss via quorum consensus and promotes the most up-to-date replica while fencing the old primary to prevent split-brain.',
    ],
    architectureFlow: [
      'Write Queries -> Primary DB (Leader) -> Append WAL',
      'WAL Stream -> Standby / Read Replicas (Sync or Async)',
      'Read Queries -> Replica Load Balancer -> Read Replicas',
      'User Just Wrote? -> Route Read-Your-Own-Writes to Primary for 5s Window',
    ],
    comparisonTable: {
      title: 'Replication Modes Comparison',
      headers: ['Mode', 'Write Latency', 'Data Loss Risk (RPO)', 'Availability Impact'],
      rows: [
        ['Asynchronous', 'Lowest', 'Seconds of lag lost on hard crash', 'Primary stays up even if replicas fail'],
        ['Semi-Synchronous', 'Moderate (+1 AZ RTT)', 'Near-zero (1 standby confirmed)', 'Degrades to async or stalls if all standbys fail'],
        ['Full Synchronous', 'Highest (all replicas)', 'Zero', 'Any slow/dead replica blocks all writes'],
      ],
    },
    bestPractices: [
      'Route critical read-after-write flows (e.g., viewing an order right after placing it) to the primary or check replica LSN catch-up.',
      'Monitor replication lag in seconds/bytes and automatically pull lagging replicas out of the read load balancer pool.',
      'Regularly test failover drills in staging so DNS TTLs, connection pools, and fencing tokens behave cleanly under outage.',
    ],
    interviewQa: [
      {
        question: 'How do you handle a user updating their profile and immediately seeing old data due to replication lag?',
        answer:
          'Enforce Read-Your-Own-Writes consistency: route reads for that user to the primary for a short window (e.g., 5–10s) after a write, or pass the committed WAL LSN token and wait until the replica reaches that LSN.',
      },
      {
        question: 'What is split-brain during database failover and how is it prevented?',
        answer:
          'Split-brain happens if a network-partitioned old primary keeps accepting writes after a new primary is promoted, causing diverged data. Prevent it with quorum-based leader leases (etcd/Raft via Patroni) and STONITH/network fencing.',
      },
    ],
  },
  {
    day: 14,
    title: 'Sharding & Partitioning',
    phase: 'scaling-data',
    summary:
      'Break past single-node write and storage ceilings by partitioning tables locally and horizontally sharding data across independent database nodes with minimal cross-shard scatter.',
    coreConcepts: [
      'Partitioning splits one large logical table into smaller physical chunks inside the same DB instance (e.g., monthly range partitions on `orders(created_at)` for fast archival and pruning).',
      'Sharding horizontally distributes rows across multiple independent database servers (`shard = hash(user_id) % N` or consistent hashing) so write IOPS, RAM, and disk scale linearly.',
      'Shard Key selection is permanent and critical: pick high-cardinality keys aligned with dominant query filters (`tenant_id`, `user_id`, `show_id`) to avoid hot shards and cross-shard joins.',
      'Consistent Hashing with virtual nodes minimizes data movement (only ~1/N keys migrate) when adding or removing shards compared to naive modulo hashing.',
    ],
    architectureFlow: [
      'App / Router receives query with shard key (e.g. user_id = 8421)',
      'Shard Router computes hash(user_id) / Lookup Directory',
      'Routes directly to Target Shard (Shard 2 of N) — Single-Shard Query',
      'Background Analytical Queries -> Read Replica / Data Warehouse (Avoid Scatter-Gather)',
    ],
    comparisonTable: {
      title: 'Sharding Strategies Trade-Offs',
      headers: ['Strategy', 'Mechanism', 'Pros', 'Cons'],
      rows: [
        ['Hash Sharding', 'hash(key) % N or Consistent Hash', 'Even write distribution, avoids sequential hotspots', 'Range queries scatter across all shards'],
        ['Range Sharding', 'Contiguous key ranges (A–F, Dates)', 'Fast range scans & time-based pruning', 'Hotspots on latest date or skewed prefixes'],
        ['Directory / Lookup', 'Metadata service maps tenant -> shard', 'Flexible tenant migration & VIP isolation', 'Lookup table becomes critical dependency (cache it)'],
        ['Geo Sharding', 'Shard by user region (IN, EU, US)', 'Low latency + data residency compliance', 'Cross-region user interactions are harder'],
      ],
    },
    bestPractices: [
      'Exhaust vertical scaling, query/index tuning, caching, and read replicas before introducing horizontal sharding—sharding multiplies operational complexity.',
      'Use globally unique time-sortable IDs (Snowflake IDs or UUIDv7) instead of per-shard auto-increment integers.',
      'Co-locate parent and child tables (`orders` + `order_items`) on the same shard key (`user_id` or `order_id`) to preserve single-shard ACID transactions.',
    ],
    interviewQa: [
      {
        question: 'Why does naive `user_id % N` sharding hurt when scaling from 4 shards to 5?',
        answer:
          'Changing the divisor N changes the modulo result for roughly 80% of all keys, forcing massive live data migration. Consistent hashing or logical virtual shards (e.g., 1,024 logical buckets mapped to physical nodes) moves only ~1/N of the data.',
      },
      {
        question: 'How do you handle a celebrity/enterprise tenant causing a hot shard?',
        answer:
          'Use a lookup directory to isolate VIP tenants onto dedicated shards, or append a bounded salt suffix to high-write keys for write distribution while aggregating reads.',
      },
    ],
  },
  {
    day: 15,
    title: 'CAP Theorem & Consistency Models',
    phase: 'scaling-data',
    summary:
      'Reason rigorously about network partitions using CAP and PACELC, and match Strong, Eventual, Read-After-Write, and Causal consistency models to business invariants.',
    coreConcepts: [
      'CAP Theorem: in any distributed data store, network Partitions (P) are inevitable in production. When a partition occurs, you must choose between Consistency (CP — reject writes/reads that cannot guarantee latest state) and Availability (AP — keep serving possibly stale responses).',
      'PACELC extends CAP: even Else (when there is no partition), systems still trade off Latency (L) vs Consistency (C) across replicas.',
      'Strong Consistency (Linearizability): every read returns the latest committed write—mandatory for bank balances, seat inventory, and distributed locks.',
      'Eventual Consistency: replicas converge asynchronously once writes stop—ideal for social likes, analytics, and search indexes. Strengthen UX with Read-After-Write or Causal consistency.',
    ],
    architectureFlow: [
      'Network Partition Occurs Between Region/AZ Nodes',
      'CP Path (Payments / Seat Locks): Quorum Required -> Reject Minority Side',
      'AP Path (Catalog / Social Feed): Accept Local Reads/Writes -> Reconcile Later',
      'Normal Operation (PACELC): Choose Sync Quorum (C) vs Fast Local Read (L)',
    ],
    comparisonTable: {
      title: 'Consistency Models Spectrum',
      headers: ['Model', 'Guarantee', 'Latency', 'Real-World Fit'],
      rows: [
        ['Strong (Linearizable)', 'All reads see latest write immediately', 'Higher (quorum/leader RTT)', 'Payments, seat booking, locks (etcd, Spanner)'],
        ['Read-After-Write', 'Writer always sees their own latest write', 'Low-Moderate', 'User profile edits, posted comments'],
        ['Causal Consistency', 'Causally linked events seen in exact order', 'Low', 'Chat replies, collaborative threads'],
        ['Eventual Consistency', 'Replicas converge over time (ms–s)', 'Lowest', 'DNS, CDN, view counts, search catalogs'],
      ],
    },
    bestPractices: [
      'Do not apply one consistency level to an entire application—apply CP strictly to money/inventory boundaries and AP/eventual to discovery/analytics.',
      'When choosing AP, define conflict resolution upfront (Last-Write-Wins with synchronized clocks, CRDTs, or domain merge rules).',
      'Explain CAP accurately in interviews: "P is not optional; the real choice during a partition is C vs A."',
    ],
    interviewQa: [
      {
        question: 'Can a distributed database achieve CA (Consistency + Availability without Partition Tolerance)?',
        answer:
          'Not across multiple networked machines—network links, switches, and NICs always experience transient partitions. Only a single-node non-distributed database avoids network partitions, at the cost of single-node fault tolerance.',
      },
      {
        question: 'How does PACELC refine CAP?',
        answer:
          'CAP only describes behavior during rare network partitions. PACELC captures everyday operation too: even without a partition (E), synchronous replication trades Latency (L) for Consistency (C).',
      },
    ],
  },
  {
    day: 16,
    title: 'Queues & Background Jobs',
    phase: 'distributed',
    summary:
      'Decouple producers from consumers, absorb traffic bursts, and isolate poison messages using durable message queues, visibility timeouts, retries, and Dead-Letter Queues.',
    coreConcepts: [
      'Point-to-point queues (AWS SQS, RabbitMQ, Redis Streams) decouple request ingestion from execution: each message is processed by one competing worker in a consumer pool.',
      'Traffic smoothing (peak-shaving): during a 10x flash-sale spike, queues absorb bursts while downstream database workers drain jobs at a steady, safe concurrency.',
      'Visibility timeout / explicit ACK: a worker hides a message while processing and ACKs only after durable completion; if the worker crashes, the message becomes visible again for redelivery.',
      'Dead-Letter Queues (DLQ) isolate poison-pill messages after N failed attempts so malformed payloads never block healthy jobs in an infinite retry loop.',
    ],
    architectureFlow: [
      'Producer API -> Enqueue Job Payload to Queue (SQS / RabbitMQ)',
      'Worker Pool pulls message (Visibility Timeout starts)',
      'Success -> Worker sends ACK (Message deleted)',
      'Failure -> Exponential Backoff Retry -> After Max Retries -> Route to DLQ + Alert',
    ],
    comparisonTable: {
      title: 'Queue & Broker Selection Guide',
      headers: ['Technology', 'Model', 'Strengths', 'Best Fit'],
      rows: [
        ['RabbitMQ (AMQP)', 'Smart broker, push/routing exchanges', 'Complex routing keys, priority queues, low latency', 'Task queues, microservice job routing'],
        ['AWS SQS', 'Managed serverless pull queue', 'Zero ops, Standard & FIFO, native DLQ', 'Cloud background jobs & decoupling'],
        ['Redis Streams', 'In-memory log + consumer groups', 'Sub-ms speed, simple stack if Redis exists', 'Lightweight fast streams & ephemeral queues'],
        ['Apache Kafka', 'Distributed append-only commit log', 'High throughput, replayability, multi-consumer fan-out', 'Event streaming, CDC, audit pipelines'],
      ],
    },
    bestPractices: [
      'Set visibility timeout higher than your p99 job execution time (or extend heartbeats) to avoid duplicate concurrent execution.',
      'Alert on DLQ depth > 0 and build a one-click replay runbook after deploying bug fixes.',
      'Keep queue payloads small (pass entity IDs or S3 pointers rather than multi-megabyte blobs).',
    ],
    interviewQa: [
      {
        question: 'Why should a worker only ACK a queue message AFTER committing its side effects?',
        answer:
          'Auto-ACKing on receipt causes silent data loss if the worker crashes mid-processing. ACKing after durable commit guarantees at-least-once delivery, paired with idempotency to make retries safe.',
      },
      {
        question: 'What is a poison-pill message and how do you handle it?',
        answer:
          'A poison pill is a corrupt or schema-incompatible message that always throws an exception. Configure max receive count so it moves to a Dead-Letter Queue (DLQ) for inspection instead of starving healthy jobs.',
      },
    ],
  },
  {
    day: 17,
    title: 'Event Streaming & Pub/Sub (Kafka)',
    phase: 'distributed',
    summary:
      'Architect replayable, high-throughput event backbones using Kafka topics, partition ordering, consumer groups, offset tracking, and at-least-once idempotent processing.',
    coreConcepts: [
      'Unlike traditional queues that delete messages on ACK, Kafka appends immutable events to partitioned logs retained for days or weeks so multiple independent services can consume and replay the same stream.',
      'Ordering is guaranteed strictly within a single partition. Choose a partition key (e.g., `order_id` or `user_id`) so all events for the same entity land in the same partition in order.',
      'Consumer Groups scale horizontally: each partition is assigned to at most one consumer instance in a group, so max useful parallelism equals the topic partition count.',
      'Delivery semantics: At-Most-Once (commit before process — may lose), At-Least-Once (commit after process — industry standard + idempotent consumers), Exactly-Once (idempotent producer + Kafka transactions within Kafka-to-Kafka pipelines).',
    ],
    architectureFlow: [
      'Order Service produces `OrderCreated` (key = order_id)',
      'Kafka hashes key -> Appends to Partition P2 (Replicated RF=3, acks=all)',
      'Consumer Group A (Inventory) tracks Offset #4821 independently',
      'Consumer Group B (Notification) + Group C (Analytics) read same log in parallel',
    ],
    comparisonTable: {
      title: 'Delivery Semantics Trade-Offs',
      headers: ['Semantic', 'Commit Timing', 'Risk', 'Production Pattern'],
      rows: [
        ['At-Most-Once', 'Before processing', 'Lost events on crash', 'Non-critical metrics / clickstream'],
        ['At-Least-Once', 'After durable processing', 'Duplicate delivery on retry', 'Default for orders/payments + idempotent DB write'],
        ['Effectively Exactly-Once', 'Idempotent producer + consumer dedupe', 'Higher complexity/latency', 'Ledger updates & Kafka Streams ETL'],
      ],
    },
    bestPractices: [
      'Configure `acks=all` and `min.insync.replicas=2` with replication factor 3 for business-critical topics to avoid losing committed events on broker loss.',
      'Enforce schemas with a Schema Registry (Avro/Protobuf/JSON Schema) so producers cannot silently break downstream consumers.',
      'Monitor consumer lag per partition; rising lag on a single partition reveals a hot partition key.',
    ],
    interviewQa: [
      {
        question: 'If a Kafka topic has 6 partitions and you run 10 consumers in one consumer group, what happens?',
        answer:
          'Only 6 consumers receive partitions (1 each) and 4 consumers sit completely idle, because Kafka assigns each partition to at most one consumer per group to preserve partition ordering.',
      },
      {
        question: 'Why does Kafka achieve much higher throughput than traditional brokers?',
        answer:
          'Kafka writes sequentially to disk (page cache friendly), batches records with compression, uses zero-copy `sendfile` transfers from OS cache to NIC, and pushes offset tracking to consumers.',
      },
    ],
  },
  {
    day: 18,
    title: 'Polling, SSE & WebSockets',
    phase: 'distributed',
    summary:
      'Pick the right real-time transport for live updates—comparing Short Polling, Long Polling, Server-Sent Events (SSE), and full-duplex WebSockets.',
    coreConcepts: [
      'Short Polling sends periodic HTTP requests (simple, CDN/stateless friendly, wastes bandwidth and adds poll-interval latency). Long Polling holds requests open until data arrives or timeout.',
      'Server-Sent Events (SSE) streams one-way server-to-client text frames over standard HTTP (`Content-Type: text/event-stream`) with native browser auto-reconnect and `Last-Event-ID` replay—ideal for LLM token streaming, live scores, and dashboards.',
      'WebSockets upgrade an HTTP connection (`101 Switching Protocols`) to a persistent, low-overhead, bidirectional TCP/TLS channel (`wss://`)—essential for chat, multiplayer games, and live trading ticks.',
      'Stateful WebSocket fleets require a Redis Pub/Sub or Kafka fan-out layer so Gateway Pod A can push a message to a user connected to Gateway Pod B.',
    ],
    architectureFlow: [
      'Client opens wss:// or EventSource -> L7 Load Balancer (Long Idle Timeout)',
      'Realtime Gateway registers user_id -> pod_id in Redis',
      'Backend publishes event -> Redis Pub/Sub / Kafka',
      'Target Gateway Pod pushes frame to connected socket (+ Heartbeat PING/PONG)',
    ],
    comparisonTable: {
      title: 'Real-Time Communication Protocols Comparison',
      headers: ['Protocol', 'Direction', 'Overhead', 'Auto-Reconnect', 'Best Fit'],
      rows: [
        ['Short Polling', 'Client -> Server', 'High (repeated headers)', 'N/A (timer)', 'Low-frequency status checks'],
        ['Long Polling', 'Client -> Server (held)', 'Moderate', 'Client loop', 'Legacy firewall fallback'],
        ['SSE', 'Server -> Client (1-way)', 'Low (HTTP/2 multiplexed)', 'Built-in + Last-Event-ID', 'AI token streaming, notifications, feeds'],
        ['WebSockets', 'Full-Duplex (2-way)', 'Lowest (2–14B frame)', 'Custom + jitter backoff', 'Chat, collaborative docs, trading, games'],
      ],
    },
    bestPractices: [
      'Prefer SSE over WebSockets whenever updates are strictly server-to-client—SSE works natively over HTTP/2 and corporate proxies.',
      'Always add random jitter to WebSocket client reconnection timers so a gateway restart does not trigger a synchronized reconnect storm.',
      'Send periodic PING/PONG heartbeats (every 15–30s) to detect half-open mobile connections and keep NAT/ALB idle timers alive.',
    ],
    interviewQa: [
      {
        question: 'Why do ChatGPT and Claude stream tokens over SSE instead of WebSockets?',
        answer:
          'Prompt submission is a single client POST followed by one-way server token streaming. SSE works seamlessly over standard HTTP/2, plays cleanly with load balancers and proxies, and supports `Last-Event-ID` resumption without bidirectional socket overhead.',
      },
      {
        question: 'How do you route a chat message to a user connected to a different WebSocket server?',
        answer:
          'Maintain a lightweight user-to-gateway registry or subscribe each gateway pod to a Redis Pub/Sub channel (or NATS/Kafka topic) for its connected users/rooms, forwarding frames to the specific pod holding the target TCP socket.',
      },
    ],
  },
  {
    day: 19,
    title: 'Timeouts, Retries & Jitter',
    phase: 'distributed',
    summary:
      'Prevent cascading thread exhaustion and retry storms by bounding every network hop with explicit connect/read/write timeouts and exponential backoff with full jitter.',
    coreConcepts: [
      'Every network call MUST specify explicit Connect Timeout (fast, e.g. 1–2s), Read/Response Timeout (aligned to p99 SLO), and overall Deadline propagation across microservice hops.',
      'Unbounded or immediate retries multiply load during partial outages (a "retry storm"), turning a 5% slowdown into a 100% outage.',
      'Exponential Backoff doubles wait intervals (`base * 2^attempt`), capped at a ceiling, while Jitter randomizes the delay (`random(0, cap)`) to desynchronize thousands of retrying clients.',
      'Only retry transient errors (timeouts, 429, 502, 503, 504) and ONLY retry non-idempotent POST operations when protected by an Idempotency-Key.',
    ],
    architectureFlow: [
      'Caller sets Deadline Budget (e.g. 800ms total)',
      'Attempt 1 -> Connect Timeout 500ms, Read Timeout 300ms',
      'Transient 503 / Timeout -> Sleep random(0, min(cap, base * 2^attempt))',
      'Retry Budget Check (<10% extra traffic) -> Attempt 2 or Fail Fast',
    ],
    codeBlock: {
      title: 'Exponential Backoff with Full Jitter (Python)',
      language: 'python',
      code: `import random
import time

def retry_with_jitter(fn, max_attempts: int = 4, base_delay: float = 0.2, max_delay: float = 5.0):
    for attempt in range(max_attempts):
        try:
            return fn()
        except TimeoutError:
            if attempt == max_attempts - 1:
                raise
            exp_cap = min(max_delay, base_delay * (2 ** attempt))
            sleep_sec = random.uniform(0, exp_cap)  # Full Jitter
            time.sleep(sleep_sec)`,
      note: 'Full jitter spreads retry bursts uniformly across [0, exp_cap], minimizing synchronized thundering herds.',
    },
    bestPractices: [
      'Never retry 400 Bad Request, 401 Unauthorized, 403 Forbidden, or 404 Not Found—those failures are deterministic.',
      'Avoid compounding retries across multiple layers (e.g., 3 retries at Gateway × 3 at Service A × 3 at Service B = 27x amplification!).',
      'Enforce a client-side retry budget (e.g., retries cannot exceed 10% of total requests) to protect struggling upstreams.',
    ],
    interviewQa: [
      {
        question: 'Why does adding jitter to exponential backoff matter so much during an outage?',
        answer:
          'Without jitter, 10,000 clients that fail at the exact same second all retry together at t+1s, t+2s, and t+4s, hammering the recovering server in synchronized waves. Jitter spreads retries smoothly across time.',
      },
      {
        question: 'What is retry amplification in microservice call chains?',
        answer:
          'If Service A retries 3 times, calling Service B which retries 3 times, calling Service C which retries 3 times, a single failing request turns into 27 downstream calls. Retry only at the immediate boundary or propagate remaining deadlines.',
      },
    ],
  },
  {
    day: 20,
    title: 'Circuit Breakers & Bulkheads',
    phase: 'distributed',
    summary:
      'Stop a failing downstream dependency from collapsing your entire service by failing fast with Circuit Breakers (CLOSED -> OPEN -> HALF-OPEN) and isolating pools with Bulkheads.',
    coreConcepts: [
      'A Circuit Breaker wraps calls to an external dependency and tracks sliding-window error rates and slow-call ratios.',
      'CLOSED state: requests flow normally. When failure rate crosses threshold (e.g. >50% over 20 calls), breaker trips to OPEN.',
      'OPEN state: requests fail immediately in <1ms (or return a cached/degraded fallback) without touching the broken downstream, freeing worker threads while the dependency recovers.',
      'HALF-OPEN state: after a cooldown window (e.g. 30s), a few probe requests are allowed through. If probes succeed, reset to CLOSED; if they fail, reopen immediately.',
    ],
    architectureFlow: [
      'CLOSED (Normal Traffic) --[Error Rate > 50%]--> OPEN (Fail Fast / Fallback)',
      'OPEN --[Cooldown Timer Expires (30s)]--> HALF-OPEN (Allow 3 Probe Requests)',
      'HALF-OPEN --[Probes Succeed]--> CLOSED',
      'HALF-OPEN --[Probe Fails]--> OPEN (Reset Cooldown)',
    ],
    comparisonTable: {
      title: 'Resilience Pattern Roles',
      headers: ['Pattern', 'What It Prevents', 'How It Works'],
      rows: [
        ['Timeout', 'Indefinitely hung sockets', 'Aborts slow call after strict ms ceiling'],
        ['Retry + Jitter', 'Transient network blips', 'Bounded backoff retries on safe/idempotent calls'],
        ['Circuit Breaker', 'Cascading failure to dead upstream', 'Trips OPEN to fail fast + probes in HALF-OPEN'],
        ['Bulkhead', 'One slow feature starving all threads', 'Isolates thread/connection pools per dependency'],
      ],
    },
    bestPractices: [
      'Pair Circuit Breakers with graceful fallbacks (e.g., show popular movies if personalized Recommendations Service is OPEN).',
      'Count timeouts and 5xx errors toward circuit tripping, but exclude 4xx client validation errors.',
      'Isolate slow or low-priority external APIs in separate Bulkhead pools so they can never exhaust threads needed for checkout.',
    ],
    interviewQa: [
      {
        question: 'How do Circuit Breakers and Bulkheads complement each other?',
        answer:
          'Bulkheads contain the blast radius by partitioning thread or connection pools per dependency so one slow service cannot starve others. Circuit Breakers detect sustained failures and short-circuit calls to let the failing dependency recover.',
      },
      {
        question: 'Why must a Circuit Breaker ignore HTTP 400/404 client errors?',
        answer:
          '4xx responses mean the caller sent invalid input or queried a missing resource—the downstream service is healthy. Counting 4xx errors would falsely trip the circuit and cause an unnecessary outage.',
      },
    ],
  },
  {
    day: 21,
    title: 'Idempotency & Duplicate Handling',
    phase: 'distributed',
    summary:
      'Guarantee exactly-once business effects across unreliable networks, mobile retries, and webhook redeliveries using client-generated Idempotency Keys and atomic SQL conflict guards.',
    coreConcepts: [
      'Networks provide at-least-once delivery at best: if a client times out waiting for a payment response, it cannot tell whether the server never received the request or committed it right before the network dropped.',
      'An Idempotency-Key (UUIDv4 sent in `X-Idempotency-Key` header) lets the server persist the key and response atomically alongside the business mutation.',
      'When a retry arrives with the same key, the server detects the existing record (`UNIQUE` constraint / `ON CONFLICT DO NOTHING`) and returns the exact stored result without charging twice.',
      'Validate that the retried payload hash matches the original request; if a caller reuses an idempotency key with different parameters, return 422/409 Conflict.',
    ],
    architectureFlow: [
      'Client generates UUID -> POST /api/orders (Header: X-Idempotency-Key)',
      'Server checks `idempotency_keys` table inside same ACID DB transaction',
      'First Time -> Insert key (IN_PROGRESS) -> Create Order -> Save Response (201)',
      'Duplicate Retry -> Key exists -> Return Cached 201 Response (Zero Double Charge)',
    ],
    codeBlock: {
      title: 'Atomic Idempotent Payment Recording (PostgreSQL)',
      language: 'sql',
      code: `CREATE TABLE idempotency_keys (
  idempotency_key  UUID PRIMARY KEY,
  user_id          BIGINT NOT NULL,
  request_hash     CHAR(64) NOT NULL,
  response_status  INT,
  response_body    JSONB,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Guard duplicate webhook or checkout retries atomically
INSERT INTO payments (id, order_id, idempotency_key, amount_cents, status)
VALUES ($1, $2, $3, $4, 'CAPTURED')
ON CONFLICT (idempotency_key) DO NOTHING
RETURNING id;`,
    },
    bestPractices: [
      'Store the idempotency record in the same relational database transaction as the business write whenever possible so you cannot commit one without the other.',
      'Handle concurrent in-flight duplicates cleanly: if key state is `IN_PROGRESS`, return 409 Conflict with `Retry-After` rather than running two executions in parallel.',
      'Expire idempotency keys after a defined retention window (e.g., 24–72 hours) via scheduled pruning or partitioned tables.',
    ],
    interviewQa: [
      {
        question: 'Why is checking Redis for an idempotency key before writing to PostgreSQL not fully safe?',
        answer:
          'Redis and PostgreSQL do not share an atomic transaction. If PostgreSQL commits the charge and the server crashes before writing the key to Redis (or Redis evicts the key), a retry will double-charge. Enforce a UNIQUE constraint directly in PostgreSQL.',
      },
      {
        question: 'What should happen if two identical retry requests arrive at the exact same millisecond?',
        answer:
          'The UNIQUE primary key on `idempotency_key` serializes them: one transaction acquires the row insert, while the second blocks or detects `IN_PROGRESS` and returns 409/waits for the saved response.',
      },
    ],
  },
  {
    day: 22,
    title: 'Distributed Locks & Fencing Tokens',
    phase: 'distributed',
    summary:
      'Coordinate mutually exclusive access across nodes using Redis SET NX EX, safe owner-checked Lua release, etcd/ZooKeeper leases, and monotonic Fencing Tokens to defeat GC-pause races.',
    coreConcepts: [
      'A distributed lock ensures only one worker modifies a shared resource at a time using atomic `SET key owner_token NX EX ttl` in Redis or consensus leases in etcd/ZooKeeper.',
      'Safe Unlock Rule: NEVER run plain `DEL key`—if your lock expired and Worker B acquired it, plain `DEL` deletes Worker B\'s lock! Always verify ownership atomically in a Lua script before deleting.',
      'TTL alone cannot guarantee safety under long JVM GC pauses or network delays: Worker A can wake up after its lock expired and overwrite Worker B\'s newer data.',
      'Fencing Tokens fix this completely: the lock service issues a strictly increasing token number on every acquisition, and the storage engine rejects any write whose `token < last_seen_token`.',
    ],
    architectureFlow: [
      'Worker A acquires lock -> Receives Fencing Token = 33',
      'Worker A hits 15s GC Pause -> Lock TTL expires',
      'Worker B acquires lock -> Receives Fencing Token = 34 -> Writes (last_token = 34)',
      'Worker A wakes up -> Sends Write (token = 33) -> Storage REJECTS (33 < 34)!',
    ],
    codeBlock: {
      title: 'Safe Redis Distributed Lock Acquire & Owner-Verified Lua Release',
      language: 'lua',
      code: `-- 1. Acquire Lock Atomically (Redis Command)
-- SET lock:order:9001 "worker-a:uuid-7f3a" NX EX 30

-- 2. Safe Release via Atomic Lua Script (Prevents deleting another owner's lock!)
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end`,
      note: 'For strict correctness (money/inventory), pair the lock with a monotonic DB version / fencing token check.',
    },
    bestPractices: [
      'Use Redis locks for efficiency (avoiding duplicate work or temporary seat holds), and use consensus stores (etcd/ZooKeeper) or DB fencing tokens for strict correctness invariants.',
      'Always set a finite TTL on locks so a crashed worker never deadlocks the resource forever.',
      'Prefer optimistic concurrency (`WHERE version = $expected`) or atomic SQL updates over external distributed locks whenever a single database shard owns the row.',
    ],
    interviewQa: [
      {
        question: 'Why does a plain Redis `DEL lock_key` cause subtle production bugs?',
        answer:
          'If Worker A runs longer than the lock TTL, Redis auto-expires the key and grants the lock to Worker B. When Worker A finishes and calls plain `DEL`, it accidentally deletes Worker B\'s live lock, allowing Worker C to enter simultaneously.',
      },
      {
        question: 'How do Fencing Tokens solve the GC-pause stale-write problem?',
        answer:
          'Each lock grant carries a monotonically increasing integer token. The downstream database/storage system stores the highest token applied and rejects writes carrying an older token.',
      },
    ],
  },
  {
    day: 23,
    title: 'Sagas & Compensating Transactions',
    phase: 'distributed',
    summary:
      'Maintain cross-service business consistency without blocking 2PC locks by chaining local ACID transactions with deterministic compensating actions via Choreography or Orchestration.',
    coreConcepts: [
      'Two-Phase Commit (2PC) holds locks across multiple databases until a coordinator confirms every participant—killing throughput and stalling if the coordinator fails.',
      'A Saga breaks a distributed workflow into a sequence of local ACID transactions (`Create Order -> Reserve Inventory -> Capture Payment`). If step K fails, the Saga executes compensating transactions in reverse (`Release Inventory -> Cancel Order`).',
      'Choreography: services react to domain events on Kafka (low coupling, great for 2–4 steps, harder to trace at 10+ steps). Orchestration: a central Saga state machine (e.g., Temporal or Order Orchestrator) commands each step cleanly.',
      'Every forward step AND every compensating action must be idempotent and retriable until completion.',
    ],
    architectureFlow: [
      '1. Order Service: Create Order (PENDING)',
      '2. Inventory Service: Reserve Stock (SUCCEEDED)',
      '3. Payment Service: Charge Card (FAILED — Insufficient Funds)',
      '4. Compensation: Inventory Service -> Release Reserved Stock',
      '5. Compensation: Order Service -> Mark Order CANCELLED + Notify User',
    ],
    comparisonTable: {
      title: 'Saga Pattern vs Two-Phase Commit (2PC)',
      headers: ['Dimension', 'Saga Pattern', 'Two-Phase Commit (2PC)'],
      rows: [
        ['Consistency', 'Eventual (ACD; no global I)', 'Strong ACID across participants'],
        ['Locking', 'Short local locks only', 'Long distributed locks across network'],
        ['Availability', 'High (tolerates slow/offline peers)', 'Low (blocks if coordinator crashes)'],
        ['Rollback Mechanism', 'Semantic compensating transactions', 'Automatic DB rollback'],
        ['Best Fit', 'Microservices (E-commerce, Travel)', 'Tightly coupled XA legacy systems'],
      ],
    },
    bestPractices: [
      'Use semantic locks (status = `PENDING` / `RESERVING`) so users and concurrent workflows see intermediate Saga states safely.',
      'Identify the Pivot Transaction (the point of no return, like capturing payment): steps before it are compensatable; steps after it are retriable until success.',
      'Use Choreography for small 2–3 service flows and an explicit Orchestrator (or Temporal) when workflows have complex branching and timeouts.',
    ],
    interviewQa: [
      {
        question: 'Why does a Saga lack full Isolation (the "I" in ACID) and how do you mitigate it?',
        answer:
          'Because each local transaction commits immediately, other requests can observe intermediate state before the Saga finishes. Mitigate with semantic states (`PENDING`), commutative updates, and version checks.',
      },
      {
        question: 'When is Orchestration better than Choreography for Sagas?',
        answer:
          'Orchestration excels when workflows span 4+ services, require strict timeout/compensation sequencing, or need centralized visibility into stuck transactions without risking cyclic event dependencies.',
      },
    ],
  },
  {
    day: 24,
    title: 'Transactional Outbox & CDC',
    phase: 'production',
    summary:
      'Eliminate the Dual-Write problem between databases and Kafka by writing domain state and outbox events in one atomic local transaction, relayed reliably via Change Data Capture (Debezium).',
    coreConcepts: [
      'The Dual-Write Problem: updating PostgreSQL and then calling `kafka.publish()` are two separate systems. If the app crashes between them, the order is saved in DB but no event is ever published (or vice versa).',
      'Transactional Outbox solves this cleanly: inside ONE single PostgreSQL ACID transaction, insert the `orders` row AND insert an event row into `outbox_events`.',
      'A relay reads committed `outbox_events` and publishes them to Kafka—either via a polling publisher or, better yet, via log-based Change Data Capture (CDC) like Debezium reading the database Write-Ahead Log (WAL).',
      'Downstream consumers still deduplicate by `event_id` because outbox relay guarantees at-least-once publishing.',
    ],
    architectureFlow: [
      'Single ACID DB Transaction: INSERT INTO orders + INSERT INTO outbox_events',
      'PostgreSQL commits both rows atomically to WAL',
      'Debezium CDC tails WAL replication slot -> Publishes to Kafka Topic',
      'Consumers (Inventory, Payment, Notification) process with event_id dedupe',
    ],
    codeBlock: {
      title: 'Atomic Transactional Outbox Write (SQL)',
      language: 'sql',
      code: `BEGIN;

INSERT INTO orders (id, user_id, total_cents, status)
VALUES ($order_id, $user_id, 49900, 'CREATED');

INSERT INTO outbox_events (event_id, aggregate_type, aggregate_id, event_type, payload)
VALUES (
  gen_random_uuid(),
  'ORDER',
  $order_id,
  'OrderCreated',
  jsonb_build_object('orderId', $order_id, 'userId', $user_id, 'amountCents', 49900)
);

COMMIT; -- Both order and event succeed or fail together!`,
    },
    bestPractices: [
      'Monitor PostgreSQL replication slot lag closely when using Debezium—a stopped CDC connector retains WAL segments and can fill primary disk.',
      'Prune or partition `outbox_events` aggressively once relayed so the table stays small and vacuum stays fast.',
      'Use `event_id` as a deterministic deduplication key in every downstream consumer.',
    ],
    interviewQa: [
      {
        question: 'Why is WAL-based CDC (Debezium) preferred over polling the outbox table with SELECT?',
        answer:
          'Polling adds repeated read load to the primary database and introduces polling-interval latency. Reading the WAL captures changes with near-zero query overhead, sub-100ms latency, and strict commit ordering.',
      },
      {
        question: 'Does the Transactional Outbox guarantee exactly-once delivery to Kafka consumers?',
        answer:
          'It guarantees atomic at-least-once publication (zero lost events). If the relay crashes after sending to Kafka but before checkpointing its offset, it may republish—so consumers must still be idempotent.',
      },
    ],
  },
  {
    day: 25,
    title: 'Monoliths vs Microservices',
    phase: 'production',
    summary:
      'Make pragmatic architecture boundary decisions: start with a well-structured Modular Monolith and extract microservices only when team autonomy, independent scaling, or fault isolation demands it.',
    coreConcepts: [
      'A Modular Monolith keeps clean internal domain boundaries and separate schemas while deploying as one artifact—giving fast in-process calls, simple ACID transactions, and effortless debugging.',
      'Microservices decompose systems into independently deployable services owning private databases—unlocking autonomous multi-team velocity, isolated scaling (e.g., scaling Search separately from Checkout), and fault containment.',
      'Distributed tax: microservices replace in-process function calls with network latency, partial failures, distributed tracing, contract versioning, and eventual consistency.',
      'Use the Strangler Fig pattern to peel high-leverage domains out of a monolith incrementally rather than attempting risky big-bang rewrites.',
    ],
    architectureFlow: [
      'Stage 1: Modular Monolith (Clean Domain Modules, Fast Iteration)',
      'Stage 2: Identify Bottleneck / Team Contention (e.g. Payments or Search)',
      'Stage 3: Strangler Fig Extraction Behind API Gateway + Private DB',
      'Stage 4: Async Events (Kafka) + Contract Tests + OpenTelemetry Tracing',
    ],
    comparisonTable: {
      title: 'Monolith vs Microservices Decision Matrix',
      headers: ['Dimension', 'Modular Monolith', 'Microservices'],
      rows: [
        ['Deployment', 'Single CI/CD pipeline', 'Independent per-service releases'],
        ['Transactions', 'Simple local ACID joins', 'Sagas, Outbox, eventual consistency'],
        ['Scaling', 'Scale whole app uniformly', 'Scale hot services independently'],
        ['Operational Cost', 'Low (1 runtime, 1 log stream)', 'High (K8s, tracing, service discovery)'],
        ['Best Fit', 'Small/mid teams, evolving domains', 'Large orgs (50+ devs), sharp scale/isolation needs'],
      ],
    },
    bestPractices: [
      'Never let two microservices share and directly write to the same database tables—that creates a distributed monolith with the worst of both worlds.',
      'Align service boundaries with stable business capabilities (Bounded Contexts) and team ownership (Conway\'s Law).',
      'Require strong automated CI/CD, centralized logging, and OpenTelemetry tracing before splitting into more than 3–5 services.',
    ],
    interviewQa: [
      {
        question: 'Why do experienced staff engineers often recommend starting with a Modular Monolith?',
        answer:
          'Early domain boundaries are almost always wrong. Refactoring module boundaries inside a monolith takes hours, whereas refactoring across network RPCs, Kafka topics, and split databases takes months.',
      },
      {
        question: 'What is a "distributed monolith" and what causes it?',
        answer:
          'A distributed monolith occurs when services are split into separate repos/containers but remain tightly coupled via shared databases or synchronous lock-step deployments, paying all the network/ops cost of microservices without independent deployability.',
      },
    ],
  },
  {
    day: 26,
    title: 'Observability, SLIs & SLOs',
    phase: 'production',
    summary:
      'Instrument systems with the Three Pillars (Structured Logs, Metrics, Distributed Traces) and manage reliability scientifically using SLIs, SLOs, SLAs, and Error Budgets.',
    coreConcepts: [
      'Three Pillars: Metrics (Prometheus — cheap aggregated counters/histograms for alerting), Structured Logs (Fluentd/Loki — rich event context), and Distributed Traces (OpenTelemetry/Jaeger — end-to-end latency breakdown across services).',
      'RED Metrics for services (Rate, Errors, Duration p50/p95/p99) and USE Metrics for infrastructure (Utilization, Saturation, Errors).',
      'SLI = measured user-facing metric (e.g. % of checkout requests < 200ms with non-5xx). SLO = internal target (e.g. 99.9% over 30 days = 43.8 min budget). SLA = external legal contract with penalties.',
      'Error Budget (`1 - SLO`) aligns product and reliability: spend budget to ship fast when healthy; freeze risky launches and prioritize reliability fixes when burn rate spikes.',
    ],
    architectureFlow: [
      'App Instrumented with OpenTelemetry SDK (trace_id in every log & span)',
      '-> Metrics -> Prometheus -> Alertmanager (Multi-Window Burn-Rate Alerts)',
      '-> Logs -> Fluentd / Loki | Traces -> Jaeger / Tempo',
      '-> Unified Grafana Dashboards (Drill Metric Spike -> Trace -> Log)',
    ],
    comparisonTable: {
      title: 'Availability Nines & Monthly Downtime Budget',
      headers: ['SLO Target', 'Error Budget', 'Allowed Downtime / 30 Days', 'Typical Tier'],
      rows: [
        ['99.0%', '1.0%', '7 hours 12 minutes', 'Internal tooling / batch portals'],
        ['99.9% (Three 9s)', '0.1%', '43.8 minutes', 'Standard SaaS & e-commerce APIs'],
        ['99.95%', '0.05%', '21.9 minutes', 'High-scale consumer backends'],
        ['99.99% (Four 9s)', '0.01%', '4.38 minutes', 'Payments, ticketing, core cloud infra'],
      ],
    },
    bestPractices: [
      'Alert on user-impacting SLO symptoms (elevated 5xx error rate or p99 latency burn), not noisy CPU spikes that users never feel.',
      'Always measure p95 and p99 latencies rather than averages—a 10ms average can easily hide a 2-second p99 affecting 1 in 100 checkouts.',
      'Keep Prometheus metric label cardinality bounded—never put raw `user_id` or `order_id` into metric tags (put those in logs and trace attributes).',
    ],
    interviewQa: [
      {
        question: 'Why are average latency metrics misleading in distributed systems?',
        answer:
          'Latency distributions are heavily right-skewed. If 95% of requests take 20ms and 5% take 1,500ms, the average looks okay (~94ms) while 1 in 20 users suffers sluggish timeouts. Always track p95 and p99.',
      },
      {
        question: 'How does an Error Budget resolve conflict between feature velocity and reliability?',
        answer:
          'Both product and engineering agree on a target SLO (e.g., 99.9%). While error budget remains, teams ship features freely; if incidents burn the budget, releases pause until reliability root causes are resolved.',
      },
    ],
  },
  {
    day: 27,
    title: 'Deployments & Zero-Downtime Migrations',
    phase: 'production',
    summary:
      'Ship code and database schema changes safely without taking traffic offline using Rolling, Blue-Green, and Canary rollouts paired with 4-step Expand-and-Contract migrations.',
    coreConcepts: [
      'Rolling Deployments replace pods incrementally (low extra infra cost, brief mixed-version window). Blue-Green runs two identical environments and flips router traffic atomically (instant rollback, 2x peak compute).',
      'Canary Releases route 1% -> 5% -> 25% -> 100% of live traffic to the new build while automated gates verify error rate and p99 latency before promoting.',
      'Zero-Downtime DB Migrations follow Expand-and-Contract: (1) Expand schema by adding nullable column/table, (2) Deploy code dual-writing old & new, (3) Backfill historical rows in batches, (4) Switch reads & Contract (drop old column in a later release).',
      'During any rolling deploy, old code and new code run simultaneously—schema changes MUST be backward-compatible with version N-1.',
    ],
    architectureFlow: [
      '1. Expand: ALTER TABLE ADD COLUMN full_name (Nullable, Non-Blocking)',
      '2. Dual-Write: Deploy v2 writing both `name` and `full_name`',
      '3. Backfill: Throttled background batch job populates historical rows',
      '4. Cutover & Contract: Deploy v3 reading `full_name` -> Drop old `name` later',
    ],
    comparisonTable: {
      title: 'Deployment Strategies Comparison',
      headers: ['Strategy', 'Blast Radius', 'Rollback Speed', 'Infra Overhead'],
      rows: [
        ['Rolling Update', 'Gradual across fleet', 'Minutes (re-roll)', 'Low (+1–25% surge pods)'],
        ['Blue-Green', 'All-at-once on switch', 'Seconds (flip router)', 'High (2x compute during switch)'],
        ['Canary Release', 'Tiny (1% -> 5% -> 25%)', 'Seconds (shift weight to 0%)', 'Low (1–2 canary pods)'],
        ['Feature Flags / A/B', 'Per-user / cohort', 'Instant (toggle config)', 'Negligible'],
      ],
    },
    bestPractices: [
      'Never rename or drop a live column in the same deployment that removes references to it—old running pods will immediately throw SQL errors.',
      'Set `lock_timeout` on DDL migrations in PostgreSQL so an ALTER TABLE never queues behind a long read and blocks every subsequent query.',
      'Pair Canary rollouts with automated rollback triggers on 5xx error spike or latency regression.',
    ],
    interviewQa: [
      {
        question: 'How do you safely rename a column on a 100-million-row production table with zero downtime?',
        answer:
          'Use Expand-and-Contract: add the new nullable column, deploy code dual-writing both columns, backfill old rows in throttled batches, add indexes concurrently, switch reads to the new column, and drop the old column in a final separate release.',
      },
      {
        question: 'Why does Blue-Green alone not protect against breaking database schema changes?',
        answer:
          'Both Blue and Green typically share the same persistent database. If Green runs a destructive migration that drops a column Blue needs, instant rollback to Blue will fail unless the schema stayed backward-compatible.',
      },
    ],
  },
  {
    day: 28,
    title: 'Security & Multi-Tenant Isolation',
    phase: 'production',
    summary:
      'Harden backend APIs against OWASP Top 10 exploits (SQLi, XSS, CSRF, IDOR) and choose the right multi-tenant isolation model for enterprise SaaS compliance and noisy-neighbor defense.',
    coreConcepts: [
      'Core AppSec controls: Parameterized Queries (eliminates SQLi), Output Encoding + CSP (blocks XSS), SameSite Cookies + Anti-CSRF tokens (blocks CSRF), and Server-Side Ownership/Tenant Checks on every query (blocks IDOR).',
      'Defense in depth: TLS 1.3 in transit, KMS/AES-256 at rest, Secrets Manager/Vault with rotation, WAF rate limiting, and strict PII redaction in logs.',
      'Multi-Tenancy models: Separate DB per tenant (highest isolation & cost), Shared DB + Separate Schema (balanced compliance), and Shared DB + `tenant_id` discriminator with PostgreSQL Row-Level Security (highest density, lowest cost).',
      'Prevent noisy neighbors in shared multi-tenant pools with per-tenant rate limits, query timeouts, and dedicated shards/queues for enterprise tiers.',
    ],
    architectureFlow: [
      'Edge WAF + TLS 1.3 -> API Gateway (JWT + Per-Tenant Rate Limit)',
      'Service Middleware extracts verified `tenant_id` from signed JWT (Never request body!)',
      'DB Session sets `SET LOCAL app.tenant_id = $tid` -> PostgreSQL RLS Enforced',
      'Audit Log records actor, tenant, action (with PII masked)',
    ],
    comparisonTable: {
      title: 'Multi-Tenancy Isolation Models',
      headers: ['Model', 'Isolation', 'Cost / Density', 'Operations', 'Best Fit'],
      rows: [
        ['Separate DB per Tenant', 'Highest (physical)', 'High cost', 'Hard migrations across 1,000 DBs', 'Banks, healthcare, VIP enterprise'],
        ['Shared DB, Separate Schema', 'Strong logical', 'Moderate', 'Schema sprawl above ~500 tenants', 'Mid-market B2B SaaS'],
        ['Shared DB + tenant_id (+ RLS)', 'Logical (DB policy)', 'Lowest cost, highest density', 'Single schema migration', 'High-volume SMB & consumer SaaS'],
      ],
    },
    bestPractices: [
      'Never read `tenant_id` or `user_id` from untrusted query params or JSON bodies—always derive identity from the verified auth session/JWT.',
      'Use PostgreSQL Row-Level Security (RLS) as a database-level safety net so a forgotten `WHERE tenant_id = $1` clause cannot leak cross-tenant data.',
      'Mask passwords, card PANs, tokens, and phone/email PII automatically inside your structured logging pipeline.',
    ],
    interviewQa: [
      {
        question: 'What is IDOR (Broken Object Level Authorization) and how do you eliminate it?',
        answer:
          'IDOR happens when User A requests `GET /orders/9002` belonging to User B and the server returns it because it only checked authentication, not ownership. Eliminate it by always scoping DB queries with `WHERE id = $1 AND user_id = $auth_user_id` (and tenant RLS).',
      },
      {
        question: 'How do you handle a single enterprise tenant that demands dedicated isolation in a shared SaaS?',
        answer:
          'Adopt a hybrid silo/pool architecture: route standard SMB tenants to shared `tenant_id` pools while routing VIP enterprise tenants via a tenant-directory router to dedicated DB instances and worker queues.',
      },
    ],
  },
  {
    day: 29,
    title: 'Capacity Planning & Back-of-the-Envelope Math',
    phase: 'production',
    summary:
      'Convert product assumptions (DAU, actions/day, payload size, peak multipliers) into concrete RPS, storage, bandwidth, and compute targets before drafting architecture diagrams.',
    coreConcepts: [
      'Core Throughput Math: `Daily Requests = DAU * req/user/day`; `Avg RPS = Daily Requests / 86,400` (use 10^5 for fast interview math); `Peak RPS = Avg RPS * Peak Factor (3x–10x)`.',
      'Worked Masterbook Example: 1M DAU × 100 req/day = 100M req/day -> `100,000,000 / 86,400 ≈ 1,157 avg RPS` -> 10x peak ≈ `11,570 RPS` -> provision headroom for `15,000–20,000 RPS`.',
      'Storage Math: `Daily Storage = Writes/day * avg_row_bytes * index_overhead(1.2–1.5x) * replication_factor(3x)`.',
      'Little\'s Law (`Concurrency = RPS * Avg Latency in sec`): 10,000 RPS at 50ms latency requires ~500 concurrent in-flight slots; if latency degrades to 500ms, concurrency jumps 10x to 5,000!',
    ],
    architectureFlow: [
      '1. Estimate DAU & Actions/Day -> Compute Avg & Peak RPS',
      '2. Split Read vs Write Ratio (e.g., 90:10 -> Cache + Replicas vs Shards)',
      '3. Compute Daily/Yearly Storage (+ Indexes + 3x Replication)',
      '4. Compute Network Bandwidth (Peak RPS × Payload Size) & Provision 2x Headroom',
    ],
    comparisonTable: {
      title: 'Quick Latency & Scale Reference Numbers',
      headers: ['Operation / Metric', 'Order of Magnitude', 'Architectural Implication'],
      rows: [
        ['1 Day in Seconds', '86,400 (~10^5)', '1M req/day ≈ 12 RPS; 100M/day ≈ 1,157 RPS'],
        ['Redis In-Memory Lookup', '0.5–2 ms', 'Handles 50K–100K ops/sec per node'],
        ['Indexed SSD DB Query', '2–10 ms', 'Primary single-node write ceiling ~5K–15K TPS'],
        ['Cross-Region WAN RTT', '80–150 ms', 'Avoid chatty cross-region sync transactions'],
        ['JSON Record Size', '1–2 KB typical', '5M orders/day × 2 KB = 10 GB/day (~300 GB/mo)'],
      ],
    },
    bestPractices: [
      'Always state assumptions aloud and round cleanly (`86,400 -> 100K` for mental math) before refining if the exact boundary matters.',
      'Separate read QPS from write QPS immediately—100K read QPS is easy with Redis/CDN, while 100K write QPS demands sharding or async buffering.',
      'Validate capacity models with real load tests (k6/Locust) at 2x expected peak before major product launches.',
    ],
    interviewQa: [
      {
        question: 'If a service handles 2,000 RPS at 50ms latency, how many concurrent requests are in flight—and what happens if DB latency spikes to 500ms?',
        answer:
          'By Little\'s Law (L = λW), normal concurrency is `2,000 * 0.05 = 100` in-flight requests. If latency jumps 10x to 500ms, concurrency explodes to 1,000, exhausting thread and DB pools unless strict timeouts and load shedding intervene.',
      },
      {
        question: 'Why should you always multiply raw row storage by index and replication overhead?',
        answer:
          'Secondary B-Tree indexes typically add 20–50% storage overhead, and 3x replication (1 primary + 2 replicas) triples total cluster disk usage—ignoring these leads to 4x–5x disk underestimation.',
      },
    ],
  },
  {
    day: 30,
    title: 'Capstone: Scalable Order Platform Architecture',
    phase: 'capstone',
    summary:
      'Synthesize all 29 days into a complete production Order Platform serving 10M DAU and 5M orders/day—covering capacity math, relational schema, REST APIs, Kafka events, Saga compensations, failure matrix, and Kubernetes observability stack.',
    coreConcepts: [
      'Scale Targets: 10M DAU, 0.5 orders/user/day = 5M orders/day (~58 avg RPS, ~580–1,000 peak RPS under 10x flash spikes), p95 latency < 200ms, >=99.9% availability, ~10 GB/day raw order storage (~300 GB/month).',
      'Microservice Decomposition: Order Service (lifecycle & state machine), Inventory Service (atomic stock reservation), Payment Service (gateway + webhooks), User Service, and Notification Service.',
      'Reliability Core: `X-Idempotency-Key` prevents duplicate orders; Transactional Outbox + CDC publishes `OrderCreated` reliably to Kafka; Saga compensations release inventory and cancel orders if payment fails.',
      'Production Stack: EKS/GKE Kubernetes, Kong/AWS API Gateway, PostgreSQL Primary + Read Replicas, Redis ElastiCache, Apache Kafka/MSK, S3/GCS, GitHub Actions + ArgoCD, and Prometheus/Loki/OpenTelemetry/Grafana.',
    ],
    architectureFlow: [
      'Client -> CDN + WAF -> Load Balancer -> API Gateway (Auth + Rate Limit)',
      '-> Order Service (Validate + Idempotency + ACID Order + Outbox)',
      '-> Kafka (`OrderCreated`) -> Inventory Service (`InventoryReserved`)',
      '-> Payment Service (Gateway Charge + Webhook -> `PaymentSucceeded` / `PaymentFailed`)',
      '-> Order State Update (`COMPLETED` or Compensate -> `CANCELLED`) -> Notification Service',
    ],
    bestPractices: [
      'Explore the interactive 4-part Day 30 Scalable Order Platform Workbench right below to simulate Saga failures, inspect every SQL table, and adjust DAU/peak traffic capacity math.',
      'Keep Order creation synchronous up to `PENDING` + Outbox commit (<120ms p95), and run payment/inventory/notification choreography asynchronously with explicit state tracking.',
      'Combine idempotency keys, circuit breakers on payment gateways, DLQs on Kafka consumers, and full OpenTelemetry trace propagation across every hop.',
    ],
    interviewQa: [
      {
        question: 'In the Order Platform, what happens if Inventory reserves stock successfully but Payment fails?',
        answer:
          'Payment Service publishes `PaymentFailed` to Kafka. The Saga triggers two compensating actions: Inventory Service releases the reserved stock idempotently, and Order Service transitions the order from `PENDING` to `FAILED`/`CANCELLED` and notifies the user.',
      },
      {
        question: 'Why does the Order Platform use PostgreSQL for orders and Redis only as a cache?',
        answer:
          'Orders, line items, payments, and inventory reservations require strong ACID constraints, unique idempotency guarantees, and durable auditability. Redis accelerates hot reads (`GET /api/orders/{id}` and product catalogs) while PostgreSQL remains the source of truth.',
      },
    ],
  },
];

export const ORDER_PLATFORM_CASE_STUDY = {
  functionalRequirements: [
    'Create order with multiple line items and atomic stock reservation',
    'View order details and live status timeline (`CREATED -> PENDING -> COMPLETED | FAILED | CANCELLED`)',
    'List paginated user order history with cursor pagination',
    'Cancel eligible orders with automated stock release and refund initiation',
    'Process payments via external gateway with idempotent webhook confirmation',
  ],
  nonFunctionalRequirements: [
    'Availability >= 99.9% (error budget <= 43.8 min/month)',
    'p95 API response latency < 200 ms on checkout creation & status reads',
    'Handle 10x flash-sale spikes (~1,000+ order write RPS, 15K+ read RPS)',
    'Strong consistency for inventory reservation & payment capture (zero oversell / zero double charge)',
    'Full audit trail, PII protection, and zero-downtime deployments',
  ],
  defaultCapacity: {
    dauMillions: 10,
    ordersPerUserPerDay: 0.5,
    peakMultiplier: 10,
    orderSizeKb: 2,
  },
  tables: [
    {
      name: 'users',
      columns: ['id (PK)', 'email (UNIQUE)', 'name', 'tier', 'created_at'],
      purpose: 'Customer identity & account metadata',
      indexes: 'UNIQUE(email)',
    },
    {
      name: 'products',
      columns: ['id (PK)', 'sku (UNIQUE)', 'title', 'price_cents', 'currency', 'active'],
      purpose: 'Immutable pricing catalog & SKU definitions',
      indexes: 'UNIQUE(sku), IDX(active)',
    },
    {
      name: 'inventory',
      columns: ['product_id (PK/FK)', 'available_qty', 'reserved_qty', 'version', 'updated_at'],
      purpose: 'Real-time stock ledger with optimistic concurrency guard',
      indexes: 'PK(product_id), CHECK(available_qty >= 0)',
    },
    {
      name: 'orders',
      columns: ['id (PK)', 'user_id (FK)', 'idempotency_key (UNIQUE)', 'total_cents', 'status', 'created_at'],
      purpose: 'Order header & authoritative Saga state machine',
      indexes: 'UNIQUE(idempotency_key), IDX(user_id, created_at DESC)',
    },
    {
      name: 'order_items',
      columns: ['id (PK)', 'order_id (FK)', 'product_id (FK)', 'quantity', 'unit_price_cents'],
      purpose: 'Price-snapshotted line items per order',
      indexes: 'IDX(order_id)',
    },
    {
      name: 'payments',
      columns: ['id (PK)', 'order_id (FK)', 'provider_ref (UNIQUE)', 'amount_cents', 'status', 'updated_at'],
      purpose: 'Payment gateway attempts, captures, and refunds',
      indexes: 'IDX(order_id), UNIQUE(provider_ref)',
    },
  ] as OrderPlatformTableSpec[],
  apis: [
    {
      method: 'POST',
      path: '/api/orders',
      purpose: 'Create a new order and initiate reservation + payment Saga',
      guarantee: 'Requires X-Idempotency-Key (201/202 idempotent)',
    },
    {
      method: 'GET',
      path: '/api/orders/{id}',
      purpose: 'Fetch full order details, items, and payment state',
      guarantee: 'Cache-Aside in Redis (TTL 60s) + ownership check',
    },
    {
      method: 'GET',
      path: '/api/orders?cursor=...&limit=20',
      purpose: 'List authenticated user order history',
      guarantee: 'Cursor pagination on (user_id, created_at DESC)',
    },
    {
      method: 'POST',
      path: '/api/orders/{id}/cancel',
      purpose: 'Request order cancellation before shipment',
      guarantee: 'State-transition guard + idempotent refund Saga',
    },
    {
      method: 'GET',
      path: '/api/orders/{id}/status',
      purpose: 'Lightweight status poll / SSE stream for checkout UI',
      guarantee: 'Sub-20ms Redis read with DB fallback',
    },
  ] as OrderPlatformApiSpec[],
  services: [
    { name: 'Order Service', role: 'Owns order lifecycle, idempotency keys, outbox writes, and Saga orchestration.' },
    { name: 'Inventory Service', role: 'Performs atomic stock reservations (`available_qty >= qty`) and Saga release compensations.' },
    { name: 'Payment Service', role: 'Integrates Stripe/Razorpay intents, HMAC webhooks, captures, and idempotent refunds.' },
    { name: 'Notification Service', role: 'Consumes Kafka events to dispatch email, SMS, and push updates with DLQ retry.' },
    { name: 'User Service', role: 'Manages auth tokens, customer profiles, addresses, and RBAC claims.' },
  ],
  kafkaEvents: [
    'OrderCreated',
    'InventoryReserved',
    'InventoryReservationFailed',
    'PaymentSucceeded',
    'PaymentFailed',
    'OrderCompleted',
    'OrderCancelled',
  ],
  sequenceMermaid: `sequenceDiagram
  autonumber
  participant C as Client App
  participant GW as API Gateway
  participant OS as Order Service + Outbox
  participant K as Kafka Broker
  participant INV as Inventory Service
  participant PAY as Payment Service
  participant NOTIF as Notification Service

  C->>GW: POST /api/orders (X-Idempotency-Key)
  GW->>OS: Forward verified JWT + Key
  OS->>OS: ACID Tx: Insert Order (PENDING) + Outbox Row
  OS-->>C: 202 Accepted (order_id, status=PENDING)
  OS->>K: CDC Relay publishes OrderCreated
  K->>INV: Consume OrderCreated
  INV->>INV: Atomic Reserve Stock (available_qty -= qty)
  INV->>K: Publish InventoryReserved
  K->>PAY: Consume InventoryReserved
  PAY->>PAY: Capture via Gateway + Verify HMAC Webhook
  alt Payment Succeeded
    PAY->>K: Publish PaymentSucceeded
    K->>OS: Mark Order COMPLETED
    K->>NOTIF: Send Confirmation Email / Push
  else Payment Failed
    PAY->>K: Publish PaymentFailed
    K->>INV: Compensate -> Release Reserved Stock
    K->>OS: Mark Order CANCELLED
    K->>NOTIF: Send Failure Notice
  end`,
  failureMatrix: [
    {
      failureScenario: 'Duplicate Client Click / Network Timeout Retry',
      impact: 'Risk of creating 2 orders or double-charging card',
      mitigation: 'Enforce UNIQUE `X-Idempotency-Key` in PostgreSQL and return stored response',
    },
    {
      failureScenario: 'Payment Gateway Outage / Slow Responses',
      impact: 'Worker threads stall, cascading checkout timeouts',
      mitigation: 'Strict 3s timeout + Circuit Breaker + async Kafka retry with exponential backoff + jitter',
    },
    {
      failureScenario: 'Payment Fails After Inventory Reserved',
      impact: 'Ghost stock held forever (lost sales)',
      mitigation: 'Saga compensation releases reserved stock + TTL safety sweeper unlocks stale reservations',
    },
    {
      failureScenario: 'App Crashes Between DB Commit and Kafka Publish',
      impact: 'Order stuck in PENDING forever (Dual-Write bug)',
      mitigation: 'Transactional Outbox + Debezium WAL CDC guarantees atomic event publication',
    },
    {
      failureScenario: 'Primary Database Node Failure',
      impact: 'Write downtime for checkout path',
      mitigation: 'Multi-AZ semi-sync standby + automated Patroni/RDS failover + pgBouncer reconnection',
    },
    {
      failureScenario: 'Redis Cache Cluster Outage',
      impact: 'Read latency spikes toward PostgreSQL replicas',
      mitigation: 'Graceful fallback to Read Replicas + request coalescing + edge rate limiting',
    },
  ] as OrderPlatformFailureRow[],
  tradeoffs: [
    {
      decision: 'Database Topology',
      optionA: 'Single PostgreSQL Primary + Read Replicas',
      optionB: 'Horizontally Sharded PostgreSQL by user_id',
      recommendation: 'Start with Primary + Replicas (handles 580–1,000 peak order RPS easily); shard by user_id once write IOPS or storage crosses multi-TB ceiling.',
    },
    {
      decision: 'Event Backbone',
      optionA: 'Apache Kafka / MSK',
      optionB: 'RabbitMQ / SQS',
      recommendation: 'Choose Kafka for replayable multi-consumer order events (Inventory + Payment + Analytics + Audit); use SQS for simple isolated worker tasks.',
    },
    {
      decision: 'Caching Layer',
      optionA: 'Distributed Redis (ElastiCache)',
      optionB: 'In-Process App Memory Cache',
      recommendation: 'Use Redis for shared cross-pod state (idempotency fast-path, rate limits, hot order reads); keep small local L1 caches only for immutable SKU metadata.',
    },
    {
      decision: 'Compute Runtime',
      optionA: 'Kubernetes (EKS / GKE) with HPA',
      optionB: 'Static Virtual Machines',
      recommendation: 'Kubernetes automates zero-downtime rolling/canary deployments, pod autoscaling on 10x spikes, and unified OpenTelemetry sidecars.',
    },
  ] as OrderPlatformTradeoffRow[],
  productionStack: [
    { layer: 'Compute & Orchestration', tech: 'Kubernetes (EKS / GKE) with HPA + Pod Disruption Budgets' },
    { layer: 'Edge & API Gateway', tech: 'Cloudflare/CloudFront CDN + WAF + Kong / AWS API Gateway' },
    { layer: 'Primary Data & Cache', tech: 'PostgreSQL Multi-AZ (Primary + Read Replicas + pgBouncer) + Redis ElastiCache' },
    { layer: 'Async & Object Storage', tech: 'Apache Kafka / AWS MSK (RF=3) + Debezium CDC + S3/GCS (Invoices/Exports)' },
    { layer: 'CI/CD & GitOps', tech: 'GitHub Actions (Contract + Integration Tests) + ArgoCD Canary Rollouts' },
    { layer: 'Observability & Security', tech: 'Prometheus + Loki + OpenTelemetry + Grafana + Vault/Secrets Manager + PII Masking' },
  ],
};

export const MASTERBOOK_REVISION_PLAN: RevisionBlock[] = [
  {
    id: 'week-1',
    period: 'Week 1 (Days 1–7)',
    focus: 'Core Backend, Auth, Concurrency & Database Internals',
    tasks: [
      'Trace full HTTP request lifecycle and explain method safety vs idempotency accurately',
      'Compare REST/OpenAPI vs gRPC/Protobuf and design JWT + Refresh rotation with RBAC/ABAC',
      'Explain Event Loop vs Threads vs Processes and ACID isolation anomalies with SQL transactions',
    ],
  },
  {
    id: 'week-2',
    period: 'Week 2 (Days 8–15)',
    focus: 'Performance, Caching, Traffic Control & Data Scaling',
    tasks: [
      'Size connection pools (HikariCP + pgBouncer) and defend Cache-Aside vs Write-Through + stampede mitigation',
      'Implement Token Bucket & Sliding Window rate limiting and explain L4/L7 LB + CDN caching headers',
      'Design Primary-Replica read scaling, Consistent Hashing sharding, and CAP/PACELC consistency trade-offs',
    ],
  },
  {
    id: 'week-3',
    period: 'Week 3 (Days 16–23)',
    focus: 'Asynchronous & Resilient Distributed Systems',
    tasks: [
      'Architect Kafka topics, partition keys, consumer groups, and DLQ handling for at-least-once pipelines',
      'Choose cleanly between Polling, SSE, and WebSockets; implement backoff + full jitter and Circuit Breakers',
      'Combine Idempotency Keys, safe Redis Lua locks + Fencing Tokens, and Saga compensations',
    ],
  },
  {
    id: 'week-4',
    period: 'Week 4 (Days 24–27)',
    focus: 'Production Architecture, Observability & Safe Releases',
    tasks: [
      'Eliminate Dual-Write bugs with Transactional Outbox + Debezium CDC',
      'Defend Modular Monolith vs Microservices boundaries and define SLIs, SLOs, and Error Budgets',
      'Execute Canary/Blue-Green deployments and 4-step Expand-and-Contract zero-downtime DB migrations',
    ],
  },
  {
    id: 'final-3-days',
    period: 'Final 3 Days (Days 28–30)',
    focus: 'Security, Capacity Math & End-to-End Capstone',
    tasks: [
      'Audit APIs for SQLi, XSS, CSRF, IDOR and compare Multi-Tenant DB isolation models',
      'Practice 5-minute back-of-the-envelope RPS, Little\'s Law concurrency, and storage math',
      'Whiteboard the complete Day 30 Scalable Order Platform end-to-end in under 45 minutes',
    ],
  },
];

export const ONE_DAY_FINAL_REVISION: OneDayRevisionSlot[] = [
  { slot: 'Hours 1–2', duration: '2 hrs', topics: 'HTTP, REST/gRPC, AuthN/AuthZ, Concurrency', goal: 'Nail API contract & security fundamentals cold' },
  { slot: 'Hours 3–4', duration: '2 hrs', topics: 'SQL/NoSQL, Indexes, ACID, Pooling, Caching, Rate Limits', goal: 'Master DB performance & hot-path protection' },
  { slot: 'Hours 5–6', duration: '2 hrs', topics: 'LB/CDN, Replication, Sharding, CAP, Kafka, SSE/WS', goal: 'Drill scaling bottlenecks & real-time patterns' },
  { slot: 'Hours 7–8', duration: '2 hrs', topics: 'Retries/Jitter, Circuit Breakers, Idempotency, Locks, Sagas, Outbox', goal: 'Defend failure handling & consistency invariants' },
  { slot: 'Hour 9', duration: '1 hr', topics: 'Observability, Migrations, Capacity Math & Order Platform Walkthrough', goal: 'Complete timed end-to-end mock whiteboard run' },
];

export const MASTERBOOK_TOP_8_QUESTIONS: MasterbookQaItem[] = [
  {
    question: '1. How do you guarantee a payment or order endpoint never charges a user twice on retries?',
    answer:
      'Require a client-generated `X-Idempotency-Key` UUID, persist it with a UNIQUE constraint inside the same PostgreSQL ACID transaction as the order/payment record, validate payload hashes, and return the cached response on duplicate calls.',
  },
  {
    question: '2. How do you reliably publish an event to Kafka after saving an order to PostgreSQL?',
    answer:
      'Use the Transactional Outbox pattern: write both the `orders` row and an `outbox_events` row in one local ACID transaction, then let Debezium CDC tail the PostgreSQL WAL to publish events to Kafka with zero dual-write loss.',
  },
  {
    question: '3. How do you prevent a Redis cache stampede when a popular key expires?',
    answer:
      'Combine per-key singleflight/distributed locking (only one request hits the DB), ±20% jittered TTLs to prevent synchronized expiration waves, and stale-while-revalidate or background refresh for ultra-hot keys.',
  },
  {
    question: '4. Why are distributed locks alone insufficient without Fencing Tokens?',
    answer:
      'If a lock holder pauses (GC pause or network stall) past the lock TTL, a second worker acquires the lock. When the first worker resumes, it can overwrite newer data unless the storage layer rejects writes with an older monotonic fencing token.',
  },
  {
    question: '5. When do you choose Sagas over Two-Phase Commit (2PC)?',
    answer:
      'Choose Sagas in microservices whenever services own separate databases and high availability matters—2PC holds distributed locks across network boundaries and blocks on coordinator failure, whereas Sagas use local ACID commits + compensating actions.',
  },
  {
    question: '6. How do you perform a breaking database column change with zero downtime?',
    answer:
      'Run a 4-phase Expand-and-Contract migration: add the new nullable column, deploy dual-writing code, backfill historical rows in throttled batches, switch reads to the new column, and drop the old column in a later deployment.',
  },
  {
    question: '7. How do you scale reads vs writes when a single PostgreSQL primary hits saturation?',
    answer:
      'First optimize indexes and connection pooling (pgBouncer), then offload reads to Redis Cache-Aside and Read Replicas. When writes saturate a single primary, partition/archive cold data and horizontally shard by a high-cardinality key like `user_id` or `tenant_id`.',
  },
  {
    question: '8. How do you prevent cascading failures when a downstream service slows down?',
    answer:
      'Enforce strict connect/read timeouts, isolate caller thread pools with Bulkheads, wrap calls in a Circuit Breaker that fails fast to graceful fallbacks, and use bounded exponential backoff with full jitter only on idempotent transient errors.',
  },
];

export const MASTERBOOK_COMMON_TRADEOFFS: {
  axis: string;
  left: string;
  right: string;
  ruleOfThumb: string;
}[] = [
  {
    axis: 'Consistency vs Availability',
    left: 'Strong Consistency (CP)',
    right: 'High Availability (AP)',
    ruleOfThumb: 'CP for money, inventory & locks; AP/eventual for catalogs, feeds & analytics.',
  },
  {
    axis: 'Latency vs Throughput',
    left: 'Low p99 Latency (Sync)',
    right: 'High Batch Throughput (Async)',
    ruleOfThumb: 'Keep user checkout path lean (<200ms) and push notifications/analytics to Kafka batches.',
  },
  {
    axis: 'SQL vs NoSQL',
    left: 'Relational ACID (PostgreSQL)',
    right: 'Key-Value / Wide-Column / Search',
    ruleOfThumb: 'Default to PostgreSQL for core transactional entities; add Redis/OpenSearch for hot reads & search.',
  },
  {
    axis: 'Sync RPC vs Async Events',
    left: 'REST / gRPC (Immediate Result)',
    right: 'Kafka / SQS (Decoupled)',
    ruleOfThumb: 'Use sync when the caller needs an immediate answer; use async to decouple downstream side effects.',
  },
  {
    axis: 'Monolith vs Microservices',
    left: 'Modular Monolith',
    right: 'Microservices',
    ruleOfThumb: 'Start modular; split only when team independence, scaling profile, or fault boundary requires it.',
  },
];

export const INTERVIEW_READINESS_CHECKLIST: string[] = [
  'Clarify functional & non-functional requirements and explicit scope before drawing boxes',
  'Run quick back-of-the-envelope math (DAU -> Avg/Peak RPS, storage, bandwidth, Little\'s Law)',
  'Define clean REST/gRPC API contracts, pagination, and idempotency keys',
  'Sketch High-Level Architecture with clear Read Path vs Write Path separation',
  'Design core DB tables, primary/foreign keys, composite indexes, and shard/partition keys',
  'Specify caching strategy, TTLs, invalidation mechanism, and stampede mitigation',
  'Explain async queues/Kafka topics, partition ordering, retries, and DLQ handling',
  'Walk through failure modes: timeouts, backoff + jitter, circuit breakers, and failover',
  'Defend security basics: AuthN/AuthZ, RBAC/IDOR checks, TLS, rate limits, and PII hygiene',
  'Proactively summarize 3–4 key trade-offs, SLIs/SLOs, and how the design evolves at 10x scale',
];
