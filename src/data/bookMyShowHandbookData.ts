export interface BookMyShowTableSpec {
  name: string;
  pk: string;
  columns: string[];
  indexes: string;
  purpose: string;
}

export interface BookMyShowApiSpec {
  group: 'Booking & Inventory' | 'Payment' | 'Notification' | 'Search & Discovery';
  method: 'GET' | 'POST';
  path: string;
  purpose: string;
  note: string;
}

export interface BookMyShowCacheTtlRow {
  entity: string;
  redisKey: string;
  ttl: string;
  invalidation: string;
}

export interface BookMyShowThreatRow {
  threat: string;
  attackVector: string;
  mitigation: string;
}

export interface BookMyShowTradeoffRow {
  axis: string;
  optionA: string;
  optionB: string;
  chosenRationale: string;
}

export interface BookMyShowQaItem {
  question: string;
  answer: string;
}

export const BOOKMYSHOW_PDF_URL =
  '/assets/aistudio/BookMyShow_System_Design_b247009b.pdf';

export const BOOKMYSHOW_ROLES = [
  {
    role: 'Customer',
    capabilities:
      'Discover movies/events by city, browse 2D/3D/IMAX showtimes, pick seats on live layout, lock for 5–10 min, pay via UPI/Card/Wallet, and receive QR e-tickets.',
  },
  {
    role: 'Theatre / Partner Admin',
    capabilities:
      'Manage venue screens, seating layouts (Silver/Gold/Recliner), show schedules, dynamic pricing tiers, and reconciliation reports.',
  },
  {
    role: 'Platform Admin & Support',
    capabilities:
      'Onboard theatres/movies, monitor fraud & spike traffic, handle refund escalations, and audit RBAC permissions.',
  },
];

export const BOOKMYSHOW_FUNCTIONAL_REQUIREMENTS = [
  'User registration & authentication via OTP, password, social OAuth, or 2FA',
  'City-aware movie, theatre, and live-event search & discovery (language, genre, 2D/3D/IMAX format)',
  'Show listings with pricing tiers and near-real-time seat availability counts',
  'Interactive theatre seat map with temporary distributed seat locking (5–10 min TTL)',
  'Booking orchestration with Razorpay / Stripe / PayU payment capture & HMAC webhook verification',
  'Tamper-proof QR code e-ticket generation, booking history, and cancellation/refund workflows',
  'Event-driven multi-channel notifications (Email, SMS, Push) via Apache Kafka',
];

export const BOOKMYSHOW_NON_FUNCTIONAL_REQUIREMENTS = [
  'Scalability: absorb 10x blockbuster release spikes (2M+ concurrent users, 200K+ read QPS)',
  'High Availability: 99.99% uptime (~4.38 min monthly downtime budget) across Multi-AZ / Multi-Region',
  'Low Latency: <= 200ms p95 for search, showtimes, and seat-map rendering',
  'Strong Consistency on seat locking, booking confirmation, and payment capture (0% double bookings)',
  'Eventual Consistency acceptable for search catalog indexing, recommendations, and analytics',
  'Security & Durability: PCI-DSS tokenization, TLS 1.3, RBAC, zero lost confirmed bookings',
];

export const BOOKMYSHOW_DEFAULT_CAPACITY = {
  dauMillions: 20,
  bookingsPerUserPerDay: 1.5,
  seatsPerBooking: 2.5,
  ticketSizeKb: 2,
  peakMultiplier: 10,
  readToWriteRatio: 60,
};

export const BOOKMYSHOW_STORAGE_BREAKDOWN = [
  { dataset: 'Users', estimate: '~20 GB', note: 'Accounts, profiles, auth tokens, preferences' },
  { dataset: 'Movies & Metadata', estimate: '~100 MB', note: 'Catalog rows (posters/trailers live in S3 + CDN)' },
  { dataset: 'Theatres & Screens', estimate: '~20 MB', note: 'Venues, auditoriums, base seat templates' },
  { dataset: 'Shows & Show Seats', estimate: '~200 MB / day', note: 'Active showtimes & per-show seat states' },
  { dataset: 'Bookings & Tickets', estimate: '~60 GB / day (~22 TB / year)', note: '30M bookings/day × ~2 KB + audit trail' },
];

export const BOOKMYSHOW_USER_JOURNEY = [
  '1. Discover: User picks city -> searches movie via Elasticsearch/CDN -> selects format (IMAX/3D).',
  '2. Show Selection: Fetches theatre showtimes from Redis cache (5–10 min TTL).',
  '3. Seat Map Render: Loads static screen layout + live seat statuses (`AVAILABLE` / `LOCKED` / `BOOKED`).',
  '4. Temporary Seat Lock: Selects seats -> Atomic Redis Lua `SET NX EX 600` holds seats for 10 min.',
  '5. Booking & Payment: Creates `PENDING` booking -> completes UPI/Card payment via Razorpay/Stripe.',
  '6. Webhook Verification: Gateway sends HMAC-signed webhook -> verifies lock owner -> DB flips `BOOKED`.',
  '7. Async Confirmation: Publishes `BOOKING_CONFIRMED` to Kafka -> delivers QR ticket via Email/SMS/Push.',
];

export const BOOKMYSHOW_HLD_MERMAID = `flowchart TB
  C[Web & Mobile Clients] --> CDN[CDN Edge: Posters, Trailers & Venue SVGs]
  C --> GW[API Gateway + WAF + Rate Limiter]
  GW --> LB[L7 Load Balancer]

  subgraph Core Microservices
    US[User & Auth Service]
    MS[Movie & Search Service]
    TS[Theatre & Show Service]
    BS[Booking & Seat-Lock Service]
    PS[Payment Service]
    NS[Notification Service]
  end

  LB --> US
  LB --> MS
  LB --> TS
  LB --> BS
  LB --> PS

  BS --> REDIS[(Redis Cluster: Seat Locks NX EX + Hot Cache)]
  BS --> DB[(PostgreSQL / MySQL Primary + Read Replicas)]
  PS --> PGW[Razorpay / Stripe / PayU]
  PGW -. HMAC Webhook .-> PS
  PS --> DB
  MS --> ES[(Elasticsearch / OpenSearch)]
  BS --> KAFKA{{Apache Kafka: booking / payment / refund events}}
  PS --> KAFKA
  KAFKA --> NS
  NS --> CH[SES Email · Twilio SMS · FCM/APNs Push]
  MS --> S3[(S3 / GCS Media & QR Tickets)]`;

export const BOOKMYSHOW_TABLES: BookMyShowTableSpec[] = [
  {
    name: 'users',
    pk: 'user_id (UUID/BIGINT)',
    columns: ['user_id', 'name', 'email (UNIQUE)', 'phone (UNIQUE)', 'password_hash', 'role', 'created_at'],
    indexes: 'UNIQUE(email), UNIQUE(phone)',
    purpose: 'Customer, theatre partner, and admin identities with RBAC role',
  },
  {
    name: 'movies',
    pk: 'movie_id',
    columns: ['movie_id', 'title', 'language', 'genre', 'duration_mins', 'format', 'release_date', 'rating'],
    indexes: 'IDX(release_date, language)',
    purpose: 'Core movie catalog synced to Elasticsearch & CDN media URLs',
  },
  {
    name: 'theatres',
    pk: 'theatre_id',
    columns: ['theatre_id', 'name', 'city_id', 'address', 'lat', 'lng', 'partner_id'],
    indexes: 'IDX(city_id)',
    purpose: 'Physical multiplexes and venues grouped by city',
  },
  {
    name: 'screens',
    pk: 'screen_id',
    columns: ['screen_id', 'theatre_id (FK)', 'name', 'total_seats', 'layout_json'],
    indexes: 'IDX(theatre_id)',
    purpose: 'Individual auditoriums inside each theatre',
  },
  {
    name: 'shows',
    pk: 'show_id',
    columns: ['show_id', 'movie_id (FK)', 'screen_id (FK)', 'start_time', 'end_time', 'base_price', 'status'],
    indexes: 'IDX(movie_id, start_time), IDX(screen_id, start_time)',
    purpose: 'Scheduled movie screening instances (partitioned by show date)',
  },
  {
    name: 'seats',
    pk: 'seat_id',
    columns: ['seat_id', 'screen_id (FK)', 'row_no', 'seat_no', 'seat_type (SILVER/GOLD/RECLINER)'],
    indexes: 'UNIQUE(screen_id, row_no, seat_no)',
    purpose: 'Static physical seat template per auditorium screen',
  },
  {
    name: 'show_seats',
    pk: '(show_id, seat_id)',
    columns: ['id', 'show_id (FK)', 'seat_id (FK)', 'row_no', 'seat_no', 'status', 'locked_by', 'locked_at', 'lock_expiry', 'version'],
    indexes: 'UNIQUE(show_id, seat_id), IDX(show_id, status), IDX(lock_expiry)',
    purpose: 'Authoritative per-show inventory state (AVAILABLE / LOCKED / BOOKED)',
  },
  {
    name: 'bookings',
    pk: 'booking_id',
    columns: ['booking_id', 'user_id (FK)', 'show_id (FK)', 'total_amount', 'status', 'lock_id', 'created_at'],
    indexes: 'IDX(user_id, created_at DESC), IDX(show_id)',
    purpose: 'Booking order header & state machine (CREATED -> PENDING -> CONFIRMED | CANCELLED)',
  },
  {
    name: 'booking_seats',
    pk: '(booking_id, seat_id)',
    columns: ['booking_id (FK)', 'seat_id (FK)', 'price_paid'],
    indexes: 'Composite PK(booking_id, seat_id)',
    purpose: 'Normalized join table mapping a multi-seat booking to individual seats',
  },
  {
    name: 'payments',
    pk: 'payment_id',
    columns: ['payment_id', 'booking_id (FK)', 'gateway', 'provider_txn_id (UNIQUE)', 'amount', 'status', 'idempotency_key (UNIQUE)', 'updated_at'],
    indexes: 'IDX(booking_id), UNIQUE(provider_txn_id), UNIQUE(idempotency_key)',
    purpose: 'Gateway orders, captures, HMAC webhook deduplication, and refund ledger',
  },
];

export const BOOKMYSHOW_REDIS_LUA_SNIPPET = `-- Atomic All-or-Nothing Multi-Seat Lock (Redis Lua)
-- KEYS = ["lock:show:101:seat:A1", "lock:show:101:seat:A2", ...]
-- ARGV[1] = lock_owner_payload (e.g. "u_you:lock_9821"), ARGV[2] = ttl_seconds (600)

for i = 1, #KEYS do
  if redis.call("EXISTS", KEYS[i]) == 1 then
    return {0, KEYS[i]} -- Conflict! Release nothing because nothing was acquired yet
  end
end

for i = 1, #KEYS do
  redis.call("SET", KEYS[i], ARGV[1], "NX", "EX", tonumber(ARGV[2]))
end
return {1, "LOCKED"}

-- Safe Owner-Verified Unlock (Never plain DEL!)
-- if redis.call("GET", KEYS[1]) == ARGV[1] then
--   return redis.call("DEL", KEYS[1])
-- end`;

export const BOOKMYSHOW_LOCK_JSON_EXAMPLE = `{
  "lockId": "lck_show101_89fa2",
  "showId": 101,
  "userId": "u_4821",
  "lockedSeats": ["B3", "B4"],
  "ttlSeconds": 600,
  "expiresAt": "2026-12-10T18:10:00Z",
  "status": "LOCKED"
}`;

export const BOOKMYSHOW_APIS: BookMyShowApiSpec[] = [
  { group: 'Search & Discovery', method: 'GET', path: '/api/v1/movies?city=BLR&lang=EN&format=IMAX', purpose: 'Search & filter movies via Elasticsearch', note: 'Cached 10–30m in Redis; DB fallback' },
  { group: 'Booking & Inventory', method: 'GET', path: '/api/v1/movies/{id}/shows?city=BLR&date=2026-12-12', purpose: 'List theatres & show timings for a movie', note: 'Redis cached 5–10m' },
  { group: 'Booking & Inventory', method: 'GET', path: '/api/v1/shows/{id}/seats', purpose: 'Fetch real-time theatre seat map & availability', note: 'Static layout (60m) + live overlay (30s/WS)' },
  { group: 'Booking & Inventory', method: 'POST', path: '/api/v1/seats/lock', purpose: 'Acquire 5–10m Redis atomic multi-seat lock', note: 'Returns lockId + ttl=600 or 409 Conflict' },
  { group: 'Booking & Inventory', method: 'POST', path: '/api/v1/bookings', purpose: 'Create PENDING booking bound to lockId', note: 'Requires X-Idempotency-Key' },
  { group: 'Booking & Inventory', method: 'GET', path: '/api/v1/bookings/{id}', purpose: 'Fetch booking confirmation & QR payload', note: 'Ownership verified (anti-IDOR)' },
  { group: 'Booking & Inventory', method: 'POST', path: '/api/v1/bookings/{id}/cancel', purpose: 'Cancel booking, release seats, initiate refund', note: 'Emits REFUND_INITIATED event' },
  { group: 'Payment', method: 'POST', path: '/api/v1/payments/order', purpose: 'Create Razorpay / Stripe / PayU payment order', note: 'Idempotent by booking_id' },
  { group: 'Payment', method: 'POST', path: '/api/v1/payments/verify', purpose: 'Verify client checkout signature / HMAC webhook', note: 'Constant-time HMAC + lock token check' },
  { group: 'Payment', method: 'GET', path: '/api/v1/payments/status/{id}', purpose: 'Poll authoritative payment status', note: 'Handles dropped mobile redirects' },
  { group: 'Payment', method: 'POST', path: '/api/v1/payments/refund', purpose: 'Trigger automated or manual refund', note: 'Used on late webhook after lock expiry' },
  { group: 'Notification', method: 'POST', path: '/api/v1/notifications/send', purpose: 'Dispatch templated Email / SMS / Push', note: 'Consumed asynchronously from Kafka' },
  { group: 'Notification', method: 'POST', path: '/api/v1/notifications/retry/{id}', purpose: 'Replay failed notification from DLQ', note: 'Idempotent by notification_id' },
];

export const BOOKMYSHOW_KAFKA_TOPICS = [
  { topic: 'booking-events', events: 'BOOKING_CREATED, BOOKING_CONFIRMED, BOOKING_CANCELLED', consumers: 'Notification, Analytics, QR Generator' },
  { topic: 'payment-events', events: 'PAYMENT_INITIATED, PAYMENT_SUCCESS, PAYMENT_FAILED', consumers: 'Booking Service, Fraud Engine, Accounting' },
  { topic: 'refund-events', events: 'REFUND_INITIATED, REFUND_COMPLETED', consumers: 'Notification, Settlement Ledger' },
  { topic: 'user-events', events: 'USER_REGISTERED, OTP_REQUESTED, LOGIN_ALERT', consumers: 'Notification, Security Audit' },
  { topic: 'offer-events', events: 'COUPON_APPLIED, PROMO_CAMPAIGN', consumers: 'Marketing Push, Personalization' },
];

export const BOOKMYSHOW_CACHE_TTL_TABLE: BookMyShowCacheTtlRow[] = [
  { entity: 'Movie Details', redisKey: 'movie:{movieId}', ttl: '6 – 24 hours', invalidation: 'Explicit invalidation on catalog update' },
  { entity: 'Theatre List (City)', redisKey: 'theatres:city:{cityId}', ttl: '4 – 6 hours', invalidation: 'Event-driven partner update' },
  { entity: 'Show Timings', redisKey: 'shows:movie:{movieId}:date:{date}', ttl: '5 – 10 minutes', invalidation: 'Jittered TTL + schedule change hook' },
  { entity: 'Static Seat Layout', redisKey: 'layout:screen:{screenId}', ttl: '30 – 60 minutes', invalidation: 'CDN / Redis long cache (rarely changes)' },
  { entity: 'Live Seat Availability', redisKey: 'availability:{showId}', ttl: '30 – 120 seconds', invalidation: 'Event-driven update on lock/book/release' },
  { entity: 'Popular Search Queries', redisKey: 'search:{city}:{hash}', ttl: '10 – 30 minutes', invalidation: 'Jittered TTL (±20%)' },
  { entity: 'User Session / Lock Token', redisKey: 'lock:show:{showId}:seat:{seatId}', ttl: '5 – 10 minutes (lock) / 15 – 30m (session)', invalidation: 'Owner-verified Lua release or TTL expiry' },
];

export const BOOKMYSHOW_FAILURE_MATRIX = [
  {
    scenario: 'User closes browser after locking seats',
    handling: 'Redis key `EX 600` expires automatically after 10 minutes; background sweeper + lazy DB expiry check returns seats to `AVAILABLE`.',
  },
  {
    scenario: 'Payment succeeds 2 minutes AFTER seat lock expired',
    handling: 'Booking commit verifies `lock_token` & `lock_expiry` atomically inside SQL Tx. Because seat was released or taken, commit aborts cleanly and triggers automatic instant refund!',
  },
  {
    scenario: 'Two users click seat B4 in the exact same millisecond',
    handling: 'Redis single-threaded Lua `SET NX EX` grants the lock to exactly one winner; the second user immediately receives `409 Seat Unavailable` and refreshes the seat map.',
  },
  {
    scenario: 'Redis cluster node restarts / fails over',
    handling: 'Redis Sentinel/Cluster promotes replica; PostgreSQL `show_seats` (`WHERE status = AVAILABLE OR lock_expiry < NOW()`) remains the authoritative ACID fallback preventing any double booking.',
  },
  {
    scenario: 'Notification provider (SES/Twilio) experiences outage',
    handling: 'Kafka retains messages durably; Notification Service retries with exponential backoff + jitter, isolates repeated failures to DLQ, and NEVER blocks booking confirmation.',
  },
  {
    scenario: 'Blockbuster movie drop causes 10x read stampede',
    handling: 'CDN serves static posters/SVGs; Redis caches showtimes with ±20% jittered TTL + singleflight lock; Edge waiting-room queue meters admission into checkout.',
  },
];

export const BOOKMYSHOW_SECURITY_THREATS: BookMyShowThreatRow[] = [
  {
    threat: 'Webhook Spoofing / Fake Payment Success',
    attackVector: 'Attacker posts forged `PAYMENT_SUCCESS` JSON to webhook endpoint',
    mitigation: 'Constant-time HMAC-SHA256 signature verification + timestamp window + idempotent txn lookup',
  },
  {
    threat: 'Seat Hoarding / Scalper Bots',
    attackVector: 'Automated scripts lock all prime seats in infinite loops without paying',
    mitigation: 'Per-user & per-IP rate limiting, max 6–10 seats/booking cap, device fingerprinting & CAPTCHA on surges',
  },
  {
    threat: 'IDOR on Bookings / QR Tickets',
    attackVector: 'User modifies `/bookings/{other_id}` to steal another customer\'s ticket',
    mitigation: 'RBAC (`USER`, `ADMIN`, `THEATRE_ADMIN`, `SUPPORT`) + mandatory `booking.user_id === jwt.sub` check',
  },
  {
    threat: 'Payment Data Breach (PCI-DSS)',
    attackVector: 'Exfiltration of raw credit card PAN/CVV from app logs or DB',
    mitigation: 'Gateway-hosted tokenization (never store raw PAN/CVV), TLS 1.3, Vault secrets, automated PII log masking',
  },
  {
    threat: 'Credential Stuffing & Brute Force',
    attackVector: 'High-rate OTP / login guessing attacks',
    mitigation: 'BCrypt/Argon2id hashing, per-account OTP rate caps, short-lived JWT + HttpOnly refresh rotation',
  },
];

export const BOOKMYSHOW_DEVOPS_STACK = [
  { area: 'Testing Pyramid', detail: 'Unit (seat lock logic), Integration (Testcontainers PG/Redis), Contract/API, E2E checkout, Spike Load Tests (200K QPS), and Chaos Failure drills.' },
  { area: 'CI/CD Pipeline', detail: 'Git PR -> Lint/Unit/Security Scan -> Docker Multi-Stage Build -> Staging Smoke -> Production Kubernetes (EKS/GKE) rollout.' },
  { area: 'Release Safety', detail: 'Blue-Green & Canary deployments (1% -> 10% -> 50% -> 100%) with automated rollback on 5xx or latency SLO burn.' },
  { area: 'Disaster Recovery', detail: 'Multi-AZ synchronous DB standby (RPO ≈ 0), cross-region encrypted snapshots, and Kafka mirror/replication.' },
];

export const BOOKMYSHOW_TRADEOFFS: BookMyShowTradeoffRow[] = [
  {
    axis: 'Strong vs Eventual Consistency',
    optionA: 'Strong ACID + Atomic Locks',
    optionB: 'Eventual Consistency',
    chosenRationale: 'Hybrid: Strong consistency strictly for seat locks, bookings & payments; Eventual consistency for Elasticsearch catalog, recommendations & analytics.',
  },
  {
    axis: 'RDBMS vs NoSQL',
    optionA: 'PostgreSQL / MySQL',
    optionB: 'Cassandra / DynamoDB',
    chosenRationale: 'RDBMS for relational booking/seat/payment integrity + composite PKs; Redis for ephemeral locks/cache; Elasticsearch for full-text discovery.',
  },
  {
    axis: 'DB Row Lock vs Redis Lock',
    optionA: 'Long DB Transaction Lock (10m)',
    optionB: 'Redis TTL Lock + Short DB Commit',
    chosenRationale: 'Holding SQL locks for 10 minutes exhausts DB connections instantly! Use Redis `SET NX EX 600` for temporary holds and atomic short SQL UPDATE at booking commit.',
  },
  {
    axis: 'Single Region vs Multi-Region',
    optionA: 'Single Region (Multi-AZ)',
    optionB: 'Active-Active Multi-Region',
    chosenRationale: 'Start Multi-AZ in primary market (e.g., India Mumbai + Hyderabad DR) to avoid cross-region lock latency; shard by geo-region when expanding internationally.',
  },
];

export const BOOKMYSHOW_KPIS = [
  { metric: 'Booking Success Rate', target: '>= 99.0%', category: 'Business & Reliability' },
  { metric: 'Payment Capture Success', target: '>= 98.0%', category: 'Payments' },
  { metric: 'Double-Booking Rate', target: '0.00%', category: 'Correctness' },
  { metric: 'API p95 Latency', target: '<= 200 ms', category: 'Performance' },
  { metric: 'Redis Hit Ratio / p95', target: '> 90% · < 10 ms', category: 'Caching' },
  { metric: '5xx Error Rate', target: '<= 0.1%', category: 'Availability (99.99%)' },
];

export const BOOKMYSHOW_ENHANCEMENTS = [
  'Dynamic surge pricing by seat demand & release weekend',
  'Smart Waitlist / Auto-Notify when locked seats expire or cancel',
  'ML Hybrid Recommendations (Content-Based + Collaborative Filtering)',
  'Loyalty points, wallet cashback, and partner bank offers',
  'Multi-vertical expansion: Stadium Concerts, IPL Cricket, Plays & Live Comedy',
  'Global Multi-Region active-active routing for international events',
];

export const BOOKMYSHOW_INTERVIEW_QA: BookMyShowQaItem[] = [
  {
    question: '1. How do you guarantee ZERO double bookings when two users click the same seat simultaneously?',
    answer:
      'Combine two layers: (1) Atomic Redis Lua `SET lock:show:{id}:seat:{s} owner NX EX 600` grants the temporary hold to exactly one winner, and (2) PostgreSQL `show_seats` enforces an atomic conditional update (`WHERE status = AVAILABLE OR (status = LOCKED AND lock_expiry < NOW())`) with optimistic `version` / `lock_token` verification on final booking commit.',
  },
  {
    question: '2. Why use Redis TTL locks instead of holding a PostgreSQL `SELECT FOR UPDATE` lock while the user pays?',
    answer:
      'Checkout takes 3–10 minutes. Holding open SQL transactions and row locks for minutes exhausts database connection pools and causes severe lock contention under blockbuster drops. Redis holds millions of lightweight expiring keys in RAM with sub-millisecond latency.',
  },
  {
    question: '3. What happens if the user\'s payment webhook arrives AFTER their 10-minute seat lock expired?',
    answer:
      'During final confirmation, the Booking Service checks inside an ACID transaction whether the seat is still locked by that exact `lock_token`. If the lock expired and another user took the seat, confirmation aborts safely and triggers an idempotent automatic refund via the Payment Service.',
  },
  {
    question: '4. How do you lock 4 adjacent seats atomically so a user never gets stuck with only 2 of 4 seats?',
    answer:
      'Execute a single Redis Lua script that checks `EXISTS` across all 4 seat keys first; only if ALL 4 are free does it call `SET NX EX 600` on all 4 in the same atomic script execution. Mirror this all-or-nothing check in SQL by asserting `returned_rows == requested_seats.length` before COMMIT.',
  },
  {
    question: '5. How do you handle 200K+ read QPS during a blockbuster movie ticket drop?',
    answer:
      'Serve static posters and screen SVG layouts from CDN, cache showtimes and seat availability snapshots in Redis with ±20% jittered TTLs and singleflight stampede locks, push incremental seat diffs over WebSocket/SSE, and place an Edge waiting-room queue in front of checkout.',
  },
  {
    question: '6. How should you shard the database as bookings grow to 22 TB/year?',
    answer:
      'Partition `shows` and `bookings` by date for fast archival of past shows, and shard hot inventory tables (`show_seats`, `bookings`) by `show_id` (or `theatre_id`/`city_id`) so every seat-locking and booking transaction stays single-shard ACID.',
  },
  {
    question: '7. Why is Kafka placed between Booking/Payment and the Notification Service?',
    answer:
      'Email (SES), SMS (Twilio), and Push (FCM/APNs) providers are slow and flaky. Publishing `BOOKING_CONFIRMED` to Kafka decouples the fast checkout response from delivery retries, smooths burst spikes, and lets Analytics and Fraud services subscribe independently.',
  },
  {
    question: '8. How do you prevent scalper bots from locking all prime seats repeatedly without paying?',
    answer:
      'Enforce per-user/IP rate limits at the API gateway, cap active locks per user (e.g., max 6–10 seats and 1 active lock session at a time), require authenticated accounts with phone OTP verification, and apply adaptive CAPTCHA / waiting-room admission on hot drops.',
  },
  {
    question: '9. How do you verify payment webhooks safely and handle duplicate webhook retries?',
    answer:
      'Verify the gateway\'s HMAC-SHA256 signature using constant-time comparison and check timestamp freshness before parsing. Deduplicate retries with a `UNIQUE(provider_txn_id)` / `UNIQUE(idempotency_key)` constraint in PostgreSQL so repeated webhooks return 200 OK as a safe no-op.',
  },
  {
    question: '10. Why use Elasticsearch for movie discovery instead of running SQL `LIKE` queries?',
    answer:
      'Elasticsearch provides sub-50ms inverted-index search with typo tolerance (fuzzy matching), synonyms, multi-facet filtering (city, language, genre, format, price), and popularity ranking without loading the transactional booking database.',
  },
];

export const BOOKMYSHOW_CHECKLIST_12 = [
  'Clarified roles (Customer, Theatre Partner, Admin), FRs, and 99.99% / <=200ms NFRs',
  'Computed capacity math: 20M DAU, 30M bookings/day, 200K+ peak read QPS, ~22 TB/year',
  'Drew layered HLD separating CDN/Search read paths from ACID Booking/Payment write paths',
  'Designed normalized 9+ table ER schema including `show_seats` & composite PK `booking_seats`',
  'Specified Redis atomic Lua multi-seat locking (`SET NX EX 600`) + owner-verified release',
  'Handled late-webhook race after TTL expiry via fencing `lock_token` check + auto-refund',
  'Defined REST Booking & Payment APIs with `X-Idempotency-Key` and HMAC webhook security',
  'Decoupled Email/SMS/Push QR ticket delivery using Kafka topics + backoff + DLQ',
  'Built Elasticsearch discovery + CDN media offloading with DB fallback',
  'Defined multi-tier Redis TTL table + stampede mitigation (lock + ±20% jitter + coalescing)',
  'Defended Multi-AZ failover, show_id sharding, RBAC, PCI-DSS tokenization, and anti-bot limits',
  'Summarized core trade-offs (DB vs Redis lock, Strong vs Eventual) and business/tech KPIs',
];
