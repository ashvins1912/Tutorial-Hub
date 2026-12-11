import type { DesiPracticalGuide } from './desiPracticalGuidesPart1';

export const DESI_PRACTICAL_GUIDES_PART_2: Record<string, DesiPracticalGuide> = {
  // ── DEVOPS & SRE (8) ───────────────────────────────────────────────────────
  'devops-docker-containers': {
    simpleOneLiner:
      'Docker packs your app plus its exact runtime libraries into one sealed image so it runs identically on your laptop, staging, and AWS production — no more "works on my machine!"',
    walkthroughSteps: [
      'Build: `Dockerfile` creates read-only layered snapshots (OS base → Java 21 → your JAR) — unchanged layers stay cached so rebuilds finish in 3 seconds.',
      'Ship: push that exact immutable image digest (`sha256:...`) to ECR/GAR once — never rebuild separately for staging vs. prod.',
      'Run: Linux **Namespaces** isolate its files/network and **cgroups** cap its CPU/RAM, booting in `~200 ms` instead of 60 seconds like a VM.',
    ],
    whenToUse:
      'Containerize every backend service and worker using multi-stage builds and minimal non-root images (distroless/alpine).',
    whenNotToUse:
      'Never run containers as `root`, never bake `.env` secrets into `Dockerfile` layers (anyone can inspect layers!), and never use mutable `:latest` tags in prod.',
    interviewAnswer:
      'Docker containers share the host Linux kernel while isolating processes via namespaces and capping resources via cgroups, delivering immutable, millisecond-startup portability across environments.',
    quickCheck: {
      question: 'Why does a multi-stage Dockerfile shrink a Spring Boot or Go image from 900 MB down to 40–120 MB?',
      answer:
        'Stage 1 includes Maven/Go compilers and build caches to compile the artifact; Stage 2 copies ONLY the final compiled binary/JAR into a slim runtime image, dropping 800 MB of build tools and CVEs.',
    },
  },
  'devops-kubernetes': {
    simpleOneLiner:
      'Kubernetes is an automated cluster supervisor: you declare "keep 5 healthy copies of my app running," and K8s continuously heals crashed pods, balances traffic, and autoscales on load.',
    walkthroughSteps: [
      'You apply `replicas: 5` in YAML → K8s Scheduler places 5 Pods across healthy worker nodes.',
      'Pod #3 crashes with OOM at 3 AM → Kubelet + ReplicaSet controller notices actual (`4`) ≠ desired (`5`) and boots a replacement Pod within seconds.',
      'K8s **Readiness Probe** verifies `/actuator/health/readiness` returns `200 OK` before adding the new Pod to the Service load balancer — zero dropped requests!',
    ],
    whenToUse:
      'Use Kubernetes when running multiple microservices that need zero-downtime rolling deploys, auto-healing, autoscaling (HPA), and multi-AZ resilience.',
    whenNotToUse:
      'Skip self-managed K8s for a single small API or early MVP — managed PaaS (Cloud Run, ECS Fargate, Render) gives 90% of the benefit with 10% of the ops overhead.',
    interviewAnswer:
      'Kubernetes runs a continuous reconciliation loop that matches actual cluster state to declarative desired state—automating pod scheduling, self-healing, rolling updates, and horizontal autoscaling.',
    quickCheck: {
      question: 'What is the practical difference between a Kubernetes Liveness Probe and a Readiness Probe?',
      answer:
        'Failing a **Readiness Probe** temporarily stops sending user traffic to the pod (e.g., while warming caches); failing a **Liveness Probe** kills and restarts the stuck container.',
    },
  },
  'devops-cicd-pipeline': {
    simpleOneLiner:
      'A CI/CD pipeline is an automated quality assembly line: every `git push` automatically runs tests, security scans, builds one immutable artifact, and promotes it safely to production.',
    walkthroughSteps: [
      'CI (Pull Request): runs unit tests, linter, SAST security check, and Docker build in under 5 minutes — blocking broken code before merge.',
      'Build Once: tags the verified image with the exact Git SHA (`app:a8f31c`) and attaches an SBOM vulnerability report.',
      'CD (Promote): deploys that exact same image to Dev → Staging (integration tests) → Production with automated rollback if error rate spikes.',
    ],
    whenToUse:
      'Automate CI/CD from Day 1 on every production repo so deployments become boring, repeatable 10-minute events instead of terrifying Friday-night manual SSH rituals.',
    whenNotToUse:
      'Never rebuild fresh artifacts separately for Prod (dependency versions can drift between Staging and Prod!) and never skip automated DB rollback/backward-compat checks.',
    interviewAnswer:
      'CI continuously validates every commit with automated tests and security scans to build one immutable artifact, while CD promotes that exact artifact through gated environments with automated health rollbacks.',
    quickCheck: {
      question: 'Why is "Build Once, Deploy Many" a golden rule of CI/CD?',
      answer:
        'Rebuilding for production might pull a different npm/Maven transitive dependency or compiler output than what you tested in staging — promoting the exact same SHA image guarantees parity.',
    },
  },
  'devops-blue-green-canary': {
    simpleOneLiner:
      'Blue-Green keeps two identical environments for a 1-second instant rollback switch, while Canary sends just 1% → 10% → 100% of live traffic to the new version while watching real error metrics.',
    walkthroughSteps: [
      'Canary Step 1: deploy v2 alongside v1 and route **5% of live traffic** to v2.',
      'Automated Gate: watch v2’s p99 latency and HTTP 5xx rate for 10 minutes — if 5xx rises above 0.5%, automatically shift 100% traffic back to v1 in 2 seconds!',
      'If clean, ramp `5% → 25% → 50% → 100%` — and keep all DB migrations backward-compatible (Expand-and-Contract) so v1 and v2 share the same DB safely.',
    ],
    whenToUse:
      'Use Canary for high-traffic consumer apps where catching subtle bugs on 1% of users protects 99%, and Blue-Green when you need clean instant full cutovers.',
    whenNotToUse:
      'Never run a destructive `DROP COLUMN` migration before 100% of old v1 pods are drained — v1 code will instantly crash with SQL errors during rollback!',
    interviewAnswer:
      'Blue-Green maintains a parallel standby environment for instant traffic switchback, while Canary progressively shifts small traffic slices gated by live SLO metrics—both requiring backward-compatible database migrations.',
    quickCheck: {
      question: 'How do you safely rename a database column during a zero-downtime Canary rollout?',
      answer:
        'Use **Expand-and-Contract**: (1) add the new column and dual-write both, (2) backfill old rows, (3) deploy code reading the new column, and (4) drop the old column only after 100% cutover.',
    },
  },
  'devops-iac-observability': {
    simpleOneLiner:
      'Infrastructure as Code (Terraform) defines servers/VPCs in version-controlled files instead of console clicks, while Observability (Metrics + Logs + Traces) tells you *what* broke, *where*, and *why* in seconds.',
    walkthroughSteps: [
      'Terraform `plan` shows the exact diff (`+1 RDS instance, ~1 security group`) in a PR review before `apply` touches AWS/GCP — zero mystery console clicks!',
      'Alert fires (Metrics): Prometheus shows `checkout p99 jumped from 80 ms to 4,200 ms`.',
      'Root cause (Traces + Logs): OpenTelemetry Trace ID links the slow checkout request straight to one unindexed Postgres query in `PaymentService` logs in 30 seconds!',
    ],
    whenToUse:
      'Manage all cloud resources via Terraform/OpenTofu with remote state locking (S3+DynamoDB/GCS), and propagate W3C `traceparent` headers across every service.',
    whenNotToUse:
      'Never commit `terraform.tfstate` to Git (it contains secrets!) and never log raw PII (Aadhaar, PAN, passwords, credit card numbers) in structured JSON logs.',
    interviewAnswer:
      'IaC makes cloud infrastructure reproducible and PR-reviewable via declarative state, while the three pillars of observability—metrics for alerting, distributed traces for pinpointing bottlenecks, and correlated logs for exact failure context—cut MTTR dramatically.',
    quickCheck: {
      question: 'Why do Metrics alone fail during a complex microservice outage?',
      answer:
        'Metrics tell you THAT checkout is slow (symptom), but without distributed Traces linking one request across 8 services and structured Logs showing the error, you are guessing WHICH service caused it.',
    },
  },
  'devops-git-gitops-argocd': {
    simpleOneLiner:
      'Git tracks every code snapshot cleanly via content hashes, and GitOps (ArgoCD) treats a Git repo as the single source of truth — automatically syncing your Kubernetes cluster whenever someone merges a PR.',
    walkthroughSteps: [
      'Dev updates `image: checkout:v42` in the `infra-config` Git repo and merges a reviewed Pull Request.',
      'ArgoCD running INSIDE the cluster detects Git differs from live Kubernetes state (`OutOfSync`) and pulls/applies the change automatically.',
      'Someone manually runs `kubectl edit` at 2 AM? ArgoCD detects drift and immediately self-heals back to Git — zero mystery snowflakes!',
    ],
    whenToUse:
      'Use Pull-based GitOps (ArgoCD / Flux) so CI never even needs admin cluster credentials and every production change has a clean Git audit trail + `git revert` rollback.',
    whenNotToUse:
      'Never force-push (`git push --force`) rewritten history to shared `main` branches, and never store unencrypted production secrets inside GitOps YAML (use External Secrets / Sealed Secrets).',
    interviewAnswer:
      'GitOps makes Git the declarative source of truth for cluster state—an in-cluster controller like ArgoCD continuously pulls and reconciles changes, preventing configuration drift and enabling instant `git revert` rollbacks.',
    quickCheck: {
      question: 'Why is Pull-based GitOps (ArgoCD) considered more secure than Push-based CI (`kubectl apply` from GitHub Actions)?',
      answer:
        'With Pull-based GitOps, cluster admin credentials never leave your private VPC — CI only commits a new image tag to Git, and ArgoCD inside the cluster pulls it safely.',
    },
  },
  'devops-linux-namespaces-nginx': {
    simpleOneLiner:
      'Linux Namespaces + cgroups are the exact kernel primitives that power containers, while a Reverse Proxy (Nginx/Envoy) sits in front of your app servers handling TLS, compression, caching, and load balancing.',
    walkthroughSteps: [
      'Browser connects via HTTPS to **Nginx** (single public front door): Nginx terminates TLS 1.3, compresses responses (Brotli/Gzip), and checks rate limits.',
      'Nginx forwards clean HTTP over private LAN to upstream backend pods running on port `8080`.',
      'Inside each pod, Linux **PID/Net/Mount Namespaces** hide neighboring containers while **cgroups** ensure one leaky container cannot starve the whole host machine.',
    ],
    whenToUse:
      'Always place Nginx/Envoy/ALB in front of raw Node/Java/Python app servers for TLS termination, slow-client buffering, static asset caching, and graceful zero-downtime reloads.',
    whenNotToUse:
      'Never expose raw app servers directly on public port 80/443 without reverse-proxy timeouts — slow mobile clients (Slowloris) will tie up every backend worker thread.',
    interviewAnswer:
      'Containers are just regular Linux processes isolated by kernel namespaces and constrained by cgroups, while reverse proxies like Nginx/Envoy absorb TLS, slow-client buffering, rate limiting, and upstream routing in front of application servers.',
    quickCheck: {
      question: 'Why does putting Nginx in front of Gunicorn/Tomcat protect your backend from slow 3G mobile users?',
      answer:
        'Nginx uses an async event loop to buffer slow client uploads/downloads cleanly, only passing the complete request to your backend worker for a few milliseconds instead of tying up a thread for 10 seconds.',
    },
  },
  'devops-sre-slo-chaos': {
    simpleOneLiner:
      'Instead of chasing impossible 100% uptime, SRE sets a clear reliability target (SLO, e.g., 99.9%), uses the remaining Error Budget to pace risky launches, and runs controlled Chaos drills so failures never surprise you.',
    walkthroughSteps: [
      'Define **SLI** (measured signal: `% of checkout requests < 300ms & non-5xx`) and **SLO** (`99.9%` over 30 days → `43.2 minutes` of allowed Error Budget).',
      'If a bad release burns 25 minutes of error budget in one week, freeze non-urgent feature launches and focus 100% on reliability fixes.',
      'Run a planned **Chaos Drill** (kill 1 Redis replica during business hours with guardrails) to prove failover actually works before IPL Finals!',
    ],
    whenToUse:
      'Set SLOs on user-facing journeys (checkout, login, search), alert on error-budget burn rate instead of noisy CPU spikes, and write blameless postmortems.',
    whenNotToUse:
      'Do not run Chaos experiments directly on production without a defined blast radius, kill switch, and baseline observability already working.',
    interviewAnswer:
      'SRE quantifies reliability using SLIs and SLOs, translates the remaining error budget into an objective policy balancing feature velocity against stability, and validates resilience proactively through Chaos Engineering and blameless postmortems.',
    quickCheck: {
      question: 'Why is 100% uptime actually the WRONG reliability target for almost every software product?',
      answer:
        'Every extra "9" costs exponentially more infrastructure and freezes feature shipping — leaving a small error budget (like 99.9% = 43 min/month) lets teams ship rapidly while protecting users.',
    },
  },

  // ── CLOUD, SYSTEM DESIGN & INDIAN FINTECH (9) ──────────────────────────────
  'cloud-load-balancer': {
    simpleOneLiner:
      'A Load Balancer sits in front of your server fleet and spreads incoming traffic across healthy machines so no single server collapses while others sit idle.',
    walkthroughSteps: [
      '10,000 users hit `api.shop.in` simultaneously → DNS resolves to the Load Balancer IP.',
      'L7 Load Balancer (ALB/Envoy) inspects the URL path (`/payments` → Payment pool, `/search` → Search pool) and routes to the server with the fewest active connections (`Least Connections`).',
      'Server #3 fails 3 consecutive `/health` checks → LB silently removes Server #3 from rotation in 5 seconds; users notice zero errors!',
    ],
    whenToUse:
      'Use **L4 LB (NLB)** for ultra-low-latency TCP/UDP/gRPC passthrough and **L7 LB (ALB/Envoy)** when you need path/header routing, TLS termination, or WAF rules.',
    whenNotToUse:
      'Avoid sticky sessions tied to one server’s local RAM whenever possible — store session state in Redis so any backend server can handle any request.',
    interviewAnswer:
      'Load balancers distribute traffic across healthy backend pools using algorithms like Least Connections or Round Robin, operating at L4 for raw TCP speed or L7 for HTTP-aware routing, TLS termination, and active health checks.',
    quickCheck: {
      question: 'When does "Least Connections" beat plain "Round Robin" load balancing?',
      answer:
        'When requests take wildly different times (e.g., 5 ms profile lookup vs. 2-second PDF report) — Round Robin keeps piling new work onto a server already bogged down with slow reports.',
    },
  },
  'cloud-caching-redis': {
    simpleOneLiner:
      'Redis keeps your hottest, most-requested data right in RAM (~0.5 ms) so your database doesn’t get hammered answering the same query 100,000 times a second.',
    walkthroughSteps: [
      'Cache-Aside Read: App asks Redis `GET product:99` → **Cache Hit** returns JSON in `0.5 ms` (DB untouched!).',
      'On **Cache Miss**: App fetches `product:99` from Postgres (`15 ms`), writes it into Redis with `EX 300` (+ random 30s jitter), and returns it.',
      'On Price Update: App updates Postgres first, then calls `DEL product:99` so stale prices vanish immediately.',
    ],
    whenToUse:
      'Cache read-heavy, slowly changing data (product details, user profiles, feeds, session tokens, leaderboards, rate-limit counters).',
    whenNotToUse:
      'Never use Redis as the sole source of truth for bank balances without a durable ACID DB, and never set identical expiration times on 10,000 keys (they will expire together and stampede your DB!).',
    interviewAnswer:
      'In-memory caching like Redis slashes read latency from tens of milliseconds to sub-millisecond using Cache-Aside with TTLs, protected against cache stampedes via jittered expiry and singleflight coalescing.',
    quickCheck: {
      question: 'What is a "Cache Stampede" (Thundering Herd) and how do you stop it?',
      answer:
        'When one super-hot key (like a flash-sale homepage) expires and 5,000 concurrent requests miss Redis at once and slam Postgres simultaneously. Fix it with singleflight locking (only 1 request refreshes DB) or early background refresh.',
    },
  },
  'cloud-auto-scaling': {
    simpleOneLiner:
      'Auto-Scaling automatically adds extra servers when traffic surges (IPL match, Diwali sale) and removes them at 3 AM when traffic drops — giving you peak reliability without paying for idle hardware.',
    walkthroughSteps: [
      'Diwali Sale opens at 12:00 PM: request rate jumps 8×; HPA sees average CPU/RPS cross 65%.',
      'Autoscaler launches 20 new stateless pods (plus pre-warmed scheduled capacity before known sales!).',
      'At 2:00 AM traffic drops to 10%: after a 5-minute cooldown window (preventing rapid scale-up/down flapping), HPA drains connections gracefully and scales back to 4 pods.',
    ],
    whenToUse:
      'Scale horizontally on **stateless** API tiers using RPS/queue-depth metrics, and use **Scheduled Pre-Scaling** 15 minutes before known flash sales or match starts.',
    whenNotToUse:
      'Do not rely solely on reactive CPU scaling for sudden 100× flash-sale spikes — booting new VMs/JVMs takes 60–180 seconds, which is too slow when a spike hits in 2 seconds!',
    interviewAnswer:
      'Horizontal autoscaling adds stateless replicas based on leading signals like RPS or queue depth with stabilization cooldowns, combined with scheduled pre-warming before predictable traffic spikes.',
    quickCheck: {
      question: 'Why is Queue Depth or Request-Per-Second often a better autoscaling trigger than CPU%?',
      answer:
        'I/O-bound services can saturate thread pools and pile up huge latency queues while CPU sits at only 30% — scaling on RPS or queue lag catches congestion much earlier.',
    },
  },
  'cloud-kafka-queues': {
    simpleOneLiner:
      'Kafka acts as an ultra-fast, durable event conveyor belt: your checkout API drops an `OrderPlaced` slip onto a topic and replies to the user immediately, while Inventory, Email, and Analytics consume it independently at their own pace.',
    walkthroughSteps: [
      'Producer publishes `OrderPlaced` keyed by `orderId` → Kafka appends it to Partition 3 on disk (sequential append = millions of msgs/sec!).',
      'Two independent **Consumer Groups** (`email-workers`, `analytics-workers`) each track their own offset pointer — both receive the exact same event without slowing checkout!',
      'If a bad message crashes a worker 3 times, send it to a **Dead-Letter Queue (DLQ)** so it never blocks the healthy queue behind it.',
    ],
    whenToUse:
      'Use Kafka for high-throughput event streaming, async decoupling (notifications, invoices, CDC), traffic spike buffering, and replayable audit logs.',
    whenNotToUse:
      'Do not use Kafka when the caller needs an immediate synchronous response in the same HTTP call (use REST/gRPC), and never assume messages arrive "exactly once" without making consumers idempotent.',
    interviewAnswer:
      'Kafka decouples producers from consumers using a partitioned, replayable append-only commit log—smoothing traffic spikes, enabling independent consumer groups, and guaranteeing ordering within each partition key.',
    quickCheck: {
      question: 'How does Kafka guarantee that `OrderCreated` is always processed BEFORE `OrderCancelled` for the same order?',
      answer:
        'Use `orderId` as the Kafka message partition key! All events for the same `orderId` land in the exact same partition and are read strictly in order by one consumer.',
    },
  },
  'cloud-cdn-distributed-db': {
    simpleOneLiner:
      'A CDN puts images, videos, and static pages in local city edge servers (~10 ms away instead of crossing oceans), while Distributed Seat Locking uses atomic Redis TTL locks + DB unique constraints so two fans never buy the same seat.',
    walkthroughSteps: [
      'Fan in Pune loads Coldplay poster + app JS from a Mumbai **CDN Edge PoP** in `12 ms` — origin servers handle 95% less traffic.',
      'Fan clicks Seat G12: backend runs atomic Redis `SET lock:show101:G12 userA NX EX 420` — reserves G12 for 7 minutes (`NX` rejects any rival instantly with `409 Conflict`).',
      'Payment completes → SQL ACID transaction verifies the lock token and commits `BOOKED` (if payment arrives after 7-min expiry, fencing token triggers an automatic refund!).',
    ],
    whenToUse:
      'Put a CDN (CloudFront/Cloudflare) in front of all static media/assets, and pair short-TTL Redis locks with a Postgres `UNIQUE` constraint for inventory/ticket reservations.',
    whenNotToUse:
      'Never cache personalized user responses (`/api/me/balance`) on a public CDN without `Cache-Control: private, no-store` — you would leak one user’s data to another!',
    interviewAnswer:
      'CDNs slash latency and origin load by caching content at geographically close edge PoPs, while high-contention booking systems pair atomic Redis NX+TTL locks with database unique constraints and fencing tokens to prevent double-booking.',
    quickCheck: {
      question: 'What happens if User A’s Redis seat lock expires at minute 7, User B grabs the seat, and User A’s slow UPI payment webhook arrives at minute 8?',
      answer:
        'The database checks User A’s fencing/lock token, sees it is expired or no longer owns the seat, aborts the booking commit, and automatically triggers an idempotent refund to User A.',
    },
  },
  'cloud-consistent-hashing-rate-limiting': {
    simpleOneLiner:
      'Consistent Hashing maps servers onto a ring so adding/removing 1 cache node only moves ~1/N keys instead of flushing everything, while Token Bucket Rate Limiting stops bots from overwhelming your API.',
    walkthroughSteps: [
      'Hash Ring: place 4 cache nodes (each with 150 virtual nodes) on a `0..2³²` circle; each key walks clockwise to the first node.',
      'Node #4 crashes: ONLY keys on Node #4’s arcs move to the next clockwise node — 75% of cache stays warm!',
      'Rate Limiter (Redis Lua Token Bucket): user bucket holds max 20 tokens refilling at 10/sec; normal bursts pass, a bot sending 500 req/sec immediately gets `HTTP 429 + Retry-After`.',
    ],
    whenToUse:
      'Use Consistent Hashing with virtual nodes for distributed caches/sharded stores, and atomic Redis Lua Token Bucket / Sliding Window rate limiters at the API Gateway.',
    whenNotToUse:
      'Never store rate-limit counters in a local in-memory Map across 20 K8s pods (users get 20× quota!) and avoid naive Fixed-Window counters vulnerable to boundary double-bursts.',
    interviewAnswer:
      'Consistent hashing with virtual nodes minimizes key remapping to K/N when scaling distributed caches, while atomic Redis Lua token buckets absorb healthy bursts and throttle abusive traffic cleanly with HTTP 429.',
    quickCheck: {
      question: 'Why do real consistent hashing implementations add 100–200 "Virtual Nodes" per physical server?',
      answer:
        'With only 3–5 physical servers placed randomly on a ring, one server can easily end up owning 60% of the traffic; virtual nodes spread every server evenly around the ring to keep load variance under 5%.',
    },
  },
  'cloud-upi-idempotency-payments': {
    simpleOneLiner:
      'Idempotency Keys attach one unique receipt ID to every payment attempt so shaky 4G retries never double-debit your bank, while a hub-and-spoke switch (NPCI) connects 500+ banks cleanly.',
    walkthroughSteps: [
      'User taps **Pay ₹20** on weak 4G: app generates `Idempotency-Key: txn_8812` and sends it to the server.',
      'Network drops the reply, so app retries with the exact same `txn_8812`: server sees `txn_8812` already exists in its UNIQUE idempotency table and replays the original receipt — ZERO double charge!',
      'If bank confirmation times out, status stays `PENDING` until an async reconciliation job polls `ReqChkTxn` to finalize `SUCCESS` or auto-reverse.',
    ],
    whenToUse:
      'Require `Idempotency-Key` headers on EVERY payment, order-creation, refund, and webhook endpoint, backed by a database `UNIQUE` constraint.',
    whenNotToUse:
      'Never store currency amounts as binary `float`/`double` (`0.1 + 0.2 = 0.30000000000000004`!) — always store exact integer minor units (`paise`/`cents`).',
    interviewAnswer:
      'Payment systems prevent double-debits using client-generated Idempotency Keys enforced by database unique constraints, strict forward-only state machines, double-entry ledgers, and async timeout reconciliation.',
    quickCheck: {
      question: 'Why must the Idempotency Key be generated by the CLIENT (mobile app) before tapping Pay, rather than on the backend server?',
      answer:
        'If the server generated the key, a retried request after a network timeout would receive a brand-new key and charge the customer twice! Only the client knows two requests are retries of the same click.',
    },
  },
  'cloud-nse-bse-matching-engine': {
    simpleOneLiner:
      'A stock exchange matching engine matches buy and sell orders in microseconds by keeping the order book in pinned RAM on one single-threaded ring buffer — eliminating all lock contention and DB waits from the hot path.',
    walkthroughSteps: [
      'Order arrives (`BUY 100 RELIANCE @ ₹2950`) → enters a lock-free **LMAX Disruptor Ring Buffer**.',
      'Single-threaded Matching Engine checks the lowest Ask price (Price-Time Priority): matches against `SELL 100 @ ₹2948` in `< 50 microseconds` with zero mutex locks!',
      'Executed trade is appended sequentially to an event journal and broadcast asynchronously to market data feeds and settlement DBs.',
    ],
    whenToUse:
      'Use single-threaded, lock-free, in-memory event loops (Actor / Disruptor pattern) for ultra-low-latency matching engines, ad auctions, and real-time gaming servers.',
    whenNotToUse:
      'Never put synchronous SQL queries, blocking HTTP calls, or heavy garbage-allocated objects inside a microsecond matching loop.',
    interviewAnswer:
      'High-frequency exchanges achieve sub-millisecond deterministic matching by running a single-threaded, lock-free in-memory order book (LMAX Disruptor) with strict price-time priority and asynchronous event journaling.',
    quickCheck: {
      question: 'How can a SINGLE-threaded matching engine handle 100,000+ orders/sec faster than a 64-thread locked engine?',
      answer:
        'Zero mutex locks, zero thread context switches, and 100% hot L1/L2 CPU cache hits — thread contention on a shared order book wastes far more cycles than a single clean pinned core.',
    },
  },
  'cloud-bahi-khata-vpc-dr': {
    simpleOneLiner:
      'Financial systems record every rupee in an append-only Double-Entry Ledger (never erase/overwrite rows!), lock databases inside private VPC subnets, and replicate to a second city for Disaster Recovery.',
    walkthroughSteps: [
      'Double-Entry Ledger: sending ₹500 writes TWO immutable rows in one ACID transaction (`DEBIT Ashvin -500`, `CREDIT Chaiwala +500`) — total sum of all rows ALWAYS equals `0`!',
      'Zero-Trust VPC: Public Subnet holds only the Load Balancer; App servers live in Private Subnet; Ledger DB lives in an Isolated Subnet with zero public IP.',
      'Disaster Recovery (Mumbai → Hyderabad): measure **RPO** (max data loss allowed, e.g., `0 sec` sync replication) and **RTO** (max recovery time, e.g., `< 5 min` failover).',
    ],
    whenToUse:
      'Always use append-only double-entry accounting for wallets/banking/billing, private subnets for all data stores, and regular cross-region DR failover drills.',
    whenNotToUse:
      'Never fix a wrong financial transaction by running `UPDATE ledger SET amount = ...` or `DELETE` — always append a new compensating reversal entry so the audit trail stays 100% intact.',
    interviewAnswer:
      'Production banking architectures enforce financial integrity with immutable double-entry ledgers, isolate data tiers inside private VPC subnets with least-privilege IAM, and guarantee continuity via explicit RPO/RTO multi-region DR.',
    quickCheck: {
      question: 'What is the difference between RPO and RTO in Disaster Recovery?',
      answer:
        '**RPO** (Recovery Point Objective) is how much data you can afford to lose (e.g., 0 seconds = synchronous replication); **RTO** (Recovery Time Objective) is how fast you must be back online (e.g., 5 minutes).',
    },
  },

  // ── AI, LLMS & SPRING AI 2.X (9) ───────────────────────────────────────────
  'ai-training-vs-inference': {
    simpleOneLiner:
      'Training is the expensive, months-long process of teaching a model patterns by adjusting billions of weights; Inference is the fast everyday moment when those frozen weights answer a user’s prompt.',
    walkthroughSteps: [
      'Training (Offline): feed trillions of tokens → predict next token → measure error (loss) → run **Backpropagation** across thousands of GPUs to update weights.',
      'Weights Freeze: once trained, the model weights are saved as static read-only files (e.g., 70B parameters).',
      'Inference (Live API): user sends a prompt → model runs a forward pass (Prefill prompt in parallel, then Decode 1 output token at a time) — no weights change!',
    ],
    whenToUse:
      '99% of engineering teams should use Inference (Prompting + RAG + Tools) first, Fine-Tuning only for strict style/domain tasks, and never pre-train from scratch unless building a foundation model.',
    whenNotToUse:
      'Do not expect an LLM to "remember" facts you showed it in a previous API call — inference weights are frozen and stateless unless you pass memory/RAG context.',
    interviewAnswer:
      'Training optimizes billions of model weights offline using backpropagation over massive datasets, whereas inference runs frozen weights forward in two phases—compute-bound prompt prefill and memory-bandwidth-bound token decoding.',
    quickCheck: {
      question: 'If a customer tells your chatbot their new shipping address, why doesn’t the LLM automatically know it tomorrow in a new chat?',
      answer:
        'Inference never modifies model weights! Every request is stateless unless your application persists the fact in a database/session store and injects it back into future prompts.',
    },
  },
  'ai-embeddings-vector-search': {
    simpleOneLiner:
      'Embeddings convert text into coordinate lists (`float[]`) where similar meanings sit close together — letting vector search find `"Bengaluru monsoon"` even if the document only says `"Bangalore rainy season"`.',
    walkthroughSteps: [
      'Indexing: pass every document paragraph through an Embedding Model → get a 1536-number vector → store in PGVector/Qdrant with an **HNSW** graph index.',
      'Querying: user searches `"how to cancel flight"` → embed query into a vector → find top-5 closest vectors via **Cosine Similarity** in `< 10 ms`.',
      'Hybrid Boost: combine Vector search (meaning) with BM25 keyword search (exact error codes like `ERR-5042`) using Reciprocal Rank Fusion!',
    ],
    whenToUse:
      'Use Hybrid Search (Vector + BM25) for semantic knowledge bases, support search, and RAG retrieval.',
    whenNotToUse:
      'Never rely on pure Vector Search alone for exact SKU codes, invoice numbers, or SQL aggregations — vector models blur exact IDs like `INV-9921` vs `INV-9922`.',
    interviewAnswer:
      'Embeddings map text into dense semantic vectors where cosine similarity measures meaning, and production retrieval pairs HNSW approximate vector indexes with BM25 lexical search so both intent and exact identifiers match accurately.',
    quickCheck: {
      question: 'Why does Hybrid Search (BM25 + Vector) beat Vector-Only search on enterprise documentation?',
      answer:
        'Vector embeddings excel at synonyms and paraphrasing, while BM25 excels at exact part numbers, acronyms, and error codes (`ORA-00942`) that embeddings often miss.',
    },
  },
  'ai-rag-open-book': {
    simpleOneLiner:
      'RAG turns an LLM from a guessing closed-book student into an open-book expert: first fetch the exact relevant paragraphs from your private docs, then instruct the LLM to answer strictly from those passages.',
    walkthroughSteps: [
      'Ingest (Offline ETL): split PDFs into overlapping ~500-token chunks (preserving headings + metadata like `department="HR"`) and index into a Vector Store.',
      'Retrieve + Rerank (Online): fetch top-20 hybrid candidates → run a **Cross-Encoder Reranker** to keep the sharpest top-4 chunks.',
      'Generate: inject those 4 chunks into the prompt with strict grounding instructions + citations so the model says "Not found in docs" instead of hallucinating.',
    ],
    whenToUse:
      'Use RAG whenever answers depend on private, fresh, or verifiable company knowledge (policies, codebases, customer tickets, legal contracts).',
    whenNotToUse:
      'Do not blame the LLM when RAG gives wrong answers before checking what chunks were actually retrieved — 80% of RAG failures are poor chunking or missing retrieval!',
    interviewAnswer:
      'RAG grounds LLM responses in live private data by retrieving and reranking relevant document chunks at query time and injecting them into the prompt, dramatically reducing hallucinations without retraining the model.',
    quickCheck: {
      question: 'Why do we add 10–15% chunk overlap when splitting PDFs for RAG?',
      answer:
        'Without overlap, a critical sentence or table rule split right across the boundary between Chunk 4 and Chunk 5 loses its context and fails to match user queries.',
    },
  },
  'ai-agents-tools-mcp': {
    simpleOneLiner:
      'An AI Agent loops between thinking and calling real backend tools (`@Tool`), and MCP (Model Context Protocol) acts like a universal USB-C standard so any AI app can plug into any tool server without custom glue code.',
    walkthroughSteps: [
      'User asks: `"Refund order #491 if delayed > 3 days"` → LLM inspects available tool schemas and returns a structured tool call `getOrderStatus("491")`.',
      'Your Java/Node app executes `getOrderStatus("491")` safely on the backend and feeds the real JSON (`delayedDays: 5`) back to the LLM.',
      'LLM proposes `issueRefund("491")` → **Human-in-the-Loop (HITL)** gate pauses for user/manager confirmation before moving real money!',
    ],
    whenToUse:
      'Use tool-calling agents for multi-step workflows that require live data lookups, API actions, or dynamic branching — and adopt MCP to reuse tools across Claude, Spring AI, and IDEs.',
    whenNotToUse:
      'Never give an autonomous agent unrestricted write/delete/payment permissions without server-side ACL checks, max-step caps (e.g., max 6 iterations), and HITL approval.',
    interviewAnswer:
      'AI Agents use a ReAct loop to interleave LLM reasoning with deterministic backend tool calls, while MCP standardizes tool discovery and execution across clients—always bounded by iteration limits, server-side authorization, and human approval for high-risk actions.',
    quickCheck: {
      question: 'If an agent enters an infinite loop calling the same failing tool 50 times, what safeguards should stop it?',
      answer:
        'Always enforce a hard `maxIterations` cap (e.g., 5–8 steps), a per-request token/cost budget, tool-call deduplication, and clean graceful fallback messages.',
    },
  },
  'ai-advisors-guardrails-memory': {
    simpleOneLiner:
      'Advisors wrap every LLM call like security checkpoints: before the LLM runs, they block unsafe/PII prompts and inject compacted chat history; after it replies, they log tokens and validate output format.',
    walkthroughSteps: [
      'Inbound Advisor Chain: `SafeGuardAdvisor` checks for prompt injection / PII redaction → `MessageChatMemoryAdvisor` loads recent turns for `CONVERSATION_ID`.',
      'Context Compaction: once chat history hits 75% of token budget, summarize older turns into a crisp 1-page recap while keeping the latest 4 turns verbatim.',
      'Outbound Advisor Chain: validate JSON schema / tone, record latency + token cost metrics, and save the new turn to Redis/JDBC.',
    ],
    whenToUse:
      'Always layer Guardrail, Token-Budget, Observability, and Memory Compaction advisors around every production `ChatClient` call.',
    whenNotToUse:
      'Never stuff an entire 200-turn raw chat history into every prompt — costs explode quadratically and the model loses focus in the middle ("lost in the middle").',
    interviewAnswer:
      'Advisors apply AOP-style interception around LLM calls to enforce input/output guardrails, observability, and token-aware conversation memory compaction without polluting core business code.',
    quickCheck: {
      question: 'Why does a 50-turn uncompacted chatbot suddenly get 10× more expensive and slower per message?',
      answer:
        'Because LLMs are stateless, you resend ALL 49 previous turns on turn 50! Summarizing old turns via context compaction keeps prompt token size bounded and fast.',
    },
  },
  'ai-transformers-attention-bpe': {
    simpleOneLiner:
      'BPE splits text into reusable subword tokens, positional encoding (RoPE) tracks word order, and Self-Attention lets every token dynamically look back at the exact earlier words that define its meaning.',
    walkthroughSteps: [
      'Tokenization (BPE): `"unbelievable"` splits into familiar subwords `["un", "believ", "able"]` → integer IDs `[403, 9120, 481]`.',
      'Self-Attention (`Q, K, V`): in `"The bank approved my loan because it was strong"`, `"it"` scores high attention weight against `"bank"` (not `"loan"`), disambiguating meaning in context.',
      'Feed-Forward + Softmax: predicts probability scores over the vocabulary and samples the next token cleanly.',
    ],
    whenToUse:
      'Understand token boundaries when setting prompt budgets, debugging why LLMs struggle with character-level counting (`"strawberry"`), or choosing context window sizes.',
    whenNotToUse:
      'Do not equate 1 word = 1 token — English averages ~1.3 tokens/word, while Hindi/Indic scripts or messy JSON can take 2–4× more tokens, shrinking effective context windows.',
    interviewAnswer:
      'Transformers tokenize text with BPE, encode order via RoPE, and use parallel multi-head self-attention (`softmax(QK^T / sqrt(d))V`) so every token gathers relevant context across the sequence.',
    quickCheck: {
      question: 'Why do LLMs often miscount how many "r"s are in `"strawberry"`?',
      answer:
        'Because BPE tokenizers see `"straw"` + `"berry"` as opaque integer IDs (like `[496, 675, 15717]`), NOT individual letters!',
    },
  },
  'ai-kv-cache-quantization-gpu': {
    simpleOneLiner:
      'KV-Cache saves earlier attention math in GPU memory so generating token #500 doesn’t recompute tokens #1–499, while Quantization shrinks model weights (FP16 → FP8/INT4) to cut VRAM and double speed.',
    walkthroughSteps: [
      'Without KV-Cache: generating a 1,000-token reply recomputes attention for all prior tokens on every step (`O(N²)` wasted GPU work!).',
      'With **KV-Cache + PagedAttention (vLLM)**: store Keys & Values in virtual memory blocks like OS paging — eliminating VRAM fragmentation and boosting concurrency 4×.',
      'With **INT4/FP8 Quantization**: a 70B model shrinks from `140 GB` (2× H100 GPUs) to `~38 GB` (fits on a single GPU!) with near-identical quality.',
    ],
    whenToUse:
      'Use continuous batching (vLLM/SGLang), prefix caching (for shared system prompts), and FP8/INT4 quantization whenever self-hosting LLMs.',
    whenNotToUse:
      'Don’t push aggressive 2-bit quantization on math/code reasoning models without running an accuracy eval suite — precision drops sharply below 4 bits.',
    interviewAnswer:
      'LLM token decoding is GPU memory-bandwidth bound; KV-caching avoids redundant attention recomputation, PagedAttention eliminates VRAM waste for high batching, and FP8/INT4 quantization cuts memory footprint and boosts tokens/sec.',
    quickCheck: {
      question: 'Why does keeping a consistent static System Prompt at the very beginning of every API call save 50–80% on LLM bills?',
      answer:
        'Modern providers and vLLM use **Prefix Caching** — if the starting tokens match byte-for-byte, they reuse the precomputed KV-Cache instead of re-running prompt prefill from scratch.',
    },
  },
  'ai-lora-rlhf-dpo-alignment': {
    simpleOneLiner:
      'LoRA fine-tunes a giant model cheaply by training tiny add-on adapter matrices (<1% of weights), while RLHF/DPO teaches the model to follow instructions safely and prefer helpful answers over toxic or rambling ones.',
    walkthroughSteps: [
      'Freeze all 70B base model weights (don’t touch them!).',
      'Attach tiny low-rank **LoRA** adapter matrices (`A × B`, rank `r = 16`) on attention layers — trainable parameters drop by 99%, fitting on a single consumer GPU with QLoRA!',
      'Run **DPO** on `(prompt, preferred_answer, rejected_answer)` pairs to align tone, refusal boundaries, and formatting without training a separate reward model.',
    ],
    whenToUse:
      'Use LoRA/DPO when you need consistent domain style, strict compact JSON output on smaller cheap models, or specialized code/medical jargon.',
    whenNotToUse:
      'Do NOT use fine-tuning to teach an LLM constantly changing facts (like today’s stock prices or updated HR policies) — use **RAG** for dynamic facts!',
    interviewAnswer:
      'LoRA adapts frozen foundation models using tiny low-rank weight updates for a fraction of the GPU memory, while RLHF and DPO align model behavior with human preferences for helpfulness and safety.',
    quickCheck: {
      question: 'Your company updates its refund policy every month. Should you Fine-Tune (LoRA) or use RAG?',
      answer:
        'Use **RAG**! Fine-tuning bakes static behavior into weights and gets stale immediately, whereas RAG updates in seconds simply by re-indexing the new policy document.',
    },
  },
  'ai-multi-agent-spring-ai-evals': {
    simpleOneLiner:
      'Spring AI 2.x gives Java teams one clean vendor-neutral `ChatClient` + typed Java Records (`BeanOutputConverter`), while automated Evals grade accuracy, faithfulness, and cost before every prompt ships.',
    walkthroughSteps: [
      'Write once in Java: `chatClient.prompt().user(q).advisors(rag, memory).call().entity(OrderSummary.class)` — switch OpenAI ↔ Gemini ↔ local Ollama via `application.yml` only!',
      'Structured Output: Spring AI injects the JSON Schema of your Java `record` and auto-parses (or self-corrects) the reply into strongly-typed fields.',
      'CI Evals (LLM-as-a-Judge): run 100 golden test prompts on every PR to verify faithfulness, zero regressions, and p95 latency before deploying.',
    ],
    whenToUse:
      'Use Spring AI 2.x for enterprise Java/Spring Boot 4 AI backends, typed `.entity(Record.class)` for reliable UI/API integrations, and automated golden-set evals in CI.',
    whenNotToUse:
      'Never eyeball 3 manual chat prompts and call a prompt change "ready for production" — fixing one edge case silently breaks five others without an automated eval suite.',
    interviewAnswer:
      'Spring AI 2.x brings idiomatic Java portability via `ChatClient`, composable Advisors, and typed `BeanOutputConverter` records, while continuous CI evaluation suites catch prompt regressions and hallucinations before release.',
    quickCheck: {
      question: 'Why is `.entity(MyRecord.class)` far safer than asking an LLM "please reply in JSON" and parsing strings manually?',
      answer:
        'Spring AI automatically appends the exact JSON Schema instructions, deserializes strictly with Jackson into a typed Java `record`, and can trigger structured self-correction if a field fails validation.',
    },
  },

  // ── FULL-STACK, NETWORKING & SECURITY (9) ──────────────────────────────────
  'fs-internet-dns-quic': {
    simpleOneLiner:
      'DNS translates human domain names into IP addresses like a global phonebook, and HTTP/3 (QUIC over UDP) merges handshake + encryption into 1 trip while preventing one lost packet from freezing all other streams.',
    walkthroughSteps: [
      'Type `api.zomato.com`: browser checks local cache → OS cache → ISP Recursive Resolver → Root `.` → `.com` → Zomato Authoritative DNS → returns `104.18.x.x` (`~15 ms`).',
      'HTTP/2 (over TCP): if 1 image packet drops on flaky metro 4G, TCP pauses ALL multiplexed CSS/JS streams waiting for that 1 packet (Head-of-Line blocking!).',
      'HTTP/3 (QUIC over UDP): each stream is independent + TLS 1.3 is built-in + Connection ID survives Wi-Fi ↔ 5G handoffs seamlessly!',
    ],
    whenToUse:
      'Enable HTTP/3 + TLS 1.3 at your CDN/Edge (Cloudflare/CloudFront) to dramatically speed up mobile users on lossy 4G/5G networks.',
    whenNotToUse:
      'Don’t set DNS TTL to 24 hours right before a planned migration — lower TTL to 60 seconds a day earlier so cutovers propagate fast.',
    interviewAnswer:
      'Hierarchical DNS resolves domains to IPs with multi-layer caching, while HTTP/3 over QUIC eliminates TCP head-of-line blocking, embeds TLS 1.3 for 1-RTT/0-RTT connects, and preserves sessions across Wi-Fi-to-cellular switches.',
    quickCheck: {
      question: 'Why does a video call or page load feel snappier on HTTP/3 (QUIC) when walking from home Wi-Fi onto mobile 5G?',
      answer:
        'TCP identifies connections by `(IP, port)` so switching networks forces a brand-new handshake; QUIC uses a **Connection ID**, seamlessly migrating the live encrypted session across IPs!',
    },
  },
  'fs-lan-vlan-nat-vpn': {
    simpleOneLiner:
      'A LAN connects nearby devices via L2 Switches, VLANs logically split one switch into isolated office networks, NAT shares 1 public IP across 100 private devices, and a VPN wraps packets in an encrypted tunnel over the public internet.',
    walkthroughSteps: [
      'Inside Office LAN: Laptop (`192.168.1.42`) finds local printer MAC address via **ARP**; Switch forwards frames directly at Layer 2 without leaving the office.',
      'Going to Internet (**NAT**): Router swaps private `192.168.1.42:54321` → public `49.36.12.8:61002` in its NAT translation table and swaps it back on the reply.',
      'Working from Cafe (**WireGuard VPN**): laptop encrypts the entire internal corporate IP packet inside a UDP payload to the office VPN gateway — cafe Wi-Fi snoops see only gibberish!',
    ],
    whenToUse:
      'Isolate prod databases in private RFC 1918 subnets (`10.0.x.x`), segment guest/IoT traffic with VLANs, and use modern WireGuard/Tailscale or Zero-Trust tunnels for remote admin access.',
    whenNotToUse:
      'Never put databases in public subnets with `0.0.0.0/0` open, and never confuse a consumer VPN with end-to-end application auth (you still need HTTPS + mTLS!).',
    interviewAnswer:
      'LANs switch L2 frames locally and segment traffic with VLANs, NAT maps private RFC 1918 addresses onto shared public IPs, and VPNs like WireGuard encapsulate encrypted L3 traffic across untrusted WAN links.',
    quickCheck: {
      question: 'Why can both your home router and your neighbor’s router give your laptops the exact same IP `192.168.1.5` without breaking the internet?',
      answer:
        '`192.168.0.0/16` is a private RFC 1918 LAN range never routed on the public internet — each home router translates it to its own unique public ISP IP using NAT/PAT.',
    },
  },
  'fs-rest-jwt-oauth2': {
    simpleOneLiner:
      'OAuth2 lets apps access your account safely without ever seeing your password, and a JWT is a cryptographically signed pass that lets any stateless backend server verify who you are without hitting the database.',
    walkthroughSteps: [
      'Login: Auth server verifies credentials and returns a **short-lived Access JWT** (`15 min`) + an `HttpOnly` **Refresh Token** (`7 days`).',
      'API Call: Backend verifies the JWT’s HMAC/RSA signature locally in `< 0.1 ms` and reads `sub: "user_42", role: "ADMIN"` — zero DB lookup!',
      'Revocation: if a user logs out or gets compromised, revoke the Refresh Token in Redis/DB so the stolen Access JWT dies within minutes.',
    ],
    whenToUse:
      'Use OAuth2 + PKCE for user login/SSO and short-lived JWTs stored in `HttpOnly; Secure; SameSite=Lax` cookies (or BFF sessions).',
    whenNotToUse:
      'Never store sensitive secrets inside a JWT payload (Base64 is NOT encryption — anyone can decode it!), never accept `alg: "none"`, and avoid storing long-lived tokens in `localStorage`.',
    interviewAnswer:
      'OAuth2 delegates scoped authorization without sharing passwords, while signed short-lived JWTs enable stateless API verification paired with revocable refresh tokens stored in secure HttpOnly cookies.',
    quickCheck: {
      question: 'Can a hacker read the `email` and `role` inside a standard JWT without knowing your server’s secret key?',
      answer:
        'YES! Standard JWTs are only Base64URL-encoded and **signed** (tamper-proof), NOT encrypted — anyone holding the token can decode the payload, so never put passwords or sensitive PII inside it.',
    },
  },
  'fs-postgres-indexes-pooling': {
    simpleOneLiner:
      'Database indexes jump straight to matching rows like a book’s back index, while a Connection Pool (HikariCP) reuses a small set of warm DB connections instead of opening expensive new TCP+SSL connections on every request.',
    walkthroughSteps: [
      'Without Pool: 500 concurrent requests open 500 fresh Postgres processes (`~10 MB` RAM each + 30 ms TCP/TLS handshake) → Postgres crashes immediately!',
      'With **HikariCP Pool (`maxPoolSize = 20`)**: 20 warm connections stay open and serve 5,000 req/sec cleanly because each indexed query only holds a connection for `2 ms`.',
      'Fix N+1 ORM bugs: replace 1 query + 100 per-row lazy queries with ONE `JOIN FETCH` (or batch `WHERE id IN (...)`) query.',
    ],
    whenToUse:
      'Size your DB pool surprisingly small (`~(2 × CPU cores) + disk spindles`, typically 10–30 per instance) and pair with PgBouncer when running 50+ microservices.',
    whenNotToUse:
      'Never crank HikariCP `maximumPoolSize` to `500` thinking "more connections = faster" — too many active connections thrash Postgres CPU/locks and make latency WORSE!',
    interviewAnswer:
      'Connection pools like HikariCP amortize expensive TCP/auth handshakes across a small bounded set of warm connections, while proper composite indexes and JOIN FETCH eliminate full table scans and N+1 ORM storms.',
    quickCheck: {
      question: 'Your API handles 1,000 requests/sec and each DB query takes 5 ms. Roughly how many active DB connections do you actually need?',
      answer:
        'Only around `5–10` connections (`1000 × 0.005 = 5` concurrent queries on average)! Setting the pool to 200 just wastes RAM and increases lock contention.',
    },
  },
  'fs-virtual-threads-browser-crp': {
    simpleOneLiner:
      'On the backend, Virtual Threads let one server juggle 100k waiting I/O calls effortlessly; on the frontend, Chrome’s Critical Rendering Path turns HTML + CSS into 60/120 FPS pixels via DOM → CSSOM → Layout → Paint.',
    walkthroughSteps: [
      'Browser receives HTML/CSS: parses into **DOM** + **CSSOM** → merges visible nodes into the **Render Tree**.',
      '**Layout** calculates exact `(x, y, width, height)` boxes → **Paint** draws pixels → **Composite** stitches GPU layers at 60–120 FPS.',
      'Performance Trap: animating `top`/`left`/`width` forces expensive Layout recalculation every frame; animating GPU-only `transform`/`opacity` skips straight to Composite (`120 FPS` silky smooth!).',
    ],
    whenToUse:
      'Preload hero images, defer non-critical JS (`defer`), reserve explicit image dimensions (zero CLS layout shift), and animate only `transform`/`opacity`.',
    whenNotToUse:
      'Never block `<head>` with huge synchronous `<script>` tags or read `offsetHeight` right after writing styles inside a loop (causes "Layout Thrashing").',
    interviewAnswer:
      'Browsers render pages through the Critical Rendering Path (DOM + CSSOM → Render Tree → Layout → Paint → Composite), so optimizing LCP/CLS and sticking to GPU-composited `transform`/`opacity` animations keeps interactions butter-smooth.',
    quickCheck: {
      question: 'Why does animating `transform: translateX(100px)` stay smooth at 60 FPS while animating `left: 100px` stutters on mobile?',
      answer:
        'Changing `left` triggers Layout + Paint on the main CPU thread every frame, whereas `transform` runs directly on the GPU compositor thread without re-laying out the page.',
    },
  },
  'net-tcp-tls13-bgp-routing': {
    simpleOneLiner:
      'TCP guarantees reliable ordered delivery via its 3-way handshake, TLS 1.3 encrypts the pipe in just 1 round-trip, and BGP is the global highway GPS guiding packets between ISPs across countries.',
    walkthroughSteps: [
      'TCP 3-Way Handshake: Client sends `SYN` → Server replies `SYN-ACK` → Client replies `ACK` (proves both directions work and syncs sequence numbers).',
      'TLS 1.3 (1-RTT): Client sends supported ciphers + Diffie-Hellman key share in one shot → Server verifies cert and derives a shared symmetric **AES-256-GCM** session key.',
      'BGP Routing: Jio/Airtel/AWS routers advertise IP prefixes (`AS-PATH`) to neighbor autonomous systems so packets dynamically route around cut subsea cables.',
    ],
    whenToUse:
      'Enable TLS 1.3 + HTTP keep-alive connection reuse so you pay the TCP+TLS setup cost ONCE instead of on every API call.',
    whenNotToUse:
      'Never disable TLS certificate verification (`rejectUnauthorized: false`) in production code — it leaves your app completely open to Man-in-the-Middle attacks.',
    interviewAnswer:
      'TCP establishes reliable ordered byte streams via SYN/SYN-ACK/ACK with congestion control, TLS 1.3 establishes forward-secret encryption in 1 RTT, and BGP exchanges inter-domain prefix routes across the global internet.',
    quickCheck: {
      question: 'Why does TLS use asymmetric encryption (RSA/ECDH) ONLY during the handshake, then switch to symmetric AES for the actual data?',
      answer:
        'Asymmetric crypto is safe for agreeing on a secret over a public wire but 1,000× slower — once both sides share a session key, hardware-accelerated symmetric AES encrypts gigabits/sec effortlessly.',
    },
  },
  'web-websockets-sse-webhooks': {
    simpleOneLiner:
      'Use WebSockets for two-way live chat/games, Server-Sent Events (SSE) for simpler one-way live streams (AI token streaming, stock tickers), and Webhooks for server-to-server async callbacks (payment confirmed).',
    walkthroughSteps: [
      'AI Streaming / Live Cricket Score (Server → Client only): **SSE** over standard HTTP automatically reconnects with `Last-Event-ID` — much simpler than WebSockets!',
      'Multiplayer Game / WhatsApp Chat (Both directions fast): **WebSocket** upgrades HTTP to a full-duplex persistent TCP socket.',
      'Razorpay / Stripe Payment Success (Server → Your Server): **Webhook** sends an HMAC-signed `POST` to your backend — always verify the HMAC signature and deduplicate event IDs!',
    ],
    whenToUse:
      'Pick SSE first for one-way feeds and LLM token streaming, WebSockets for true bidirectional low-latency chat/collab, and HMAC-verified Webhooks for external async events.',
    whenNotToUse:
      'Never use 1-second short polling (`setInterval(fetch)`) for 100k live users — 99% of requests return "nothing changed" and melt your servers.',
    interviewAnswer:
      'SSE handles unidirectional server-to-client streams like LLM tokens cleanly over HTTP, WebSockets provide full-duplex bidirectional channels for chat and collaboration, and HMAC-signed Webhooks deliver asynchronous server-to-server notifications.',
    quickCheck: {
      question: 'Why do ChatGPT, Claude, and Gemini use Server-Sent Events (SSE) instead of WebSockets for streaming replies?',
      answer:
        'Streaming LLM tokens is strictly one-way (server → browser) per prompt, and SSE works cleanly over standard HTTP/2 & HTTP/3 proxies, load balancers, and firewalls without stateful WebSocket upgrade complexity.',
    },
  },
  'web-react-fiber-hydration-state': {
    simpleOneLiner:
      'React Fiber breaks big UI updates into interruptible chunks so typing never lags, Reconciliation diffs changes cleanly using stable `key`s, and SSR Hydration turns fast server HTML into a live interactive app.',
    walkthroughSteps: [
      'State changes: React builds a lightweight next **Fiber tree** in memory (off-screen) and compares only what actually changed instead of rebuilding the whole DOM.',
      'Priority scheduling (`useTransition`): urgent keystrokes interrupt heavy list re-renders so the input box stays 100% responsive!',
      'Hydration: browser paints server-rendered HTML immediately (`fast FCP`), then React attaches event listeners to those existing DOM nodes.',
    ],
    whenToUse:
      'Use stable unique IDs for `key={item.id}`, keep server data in dedicated cache hooks (TanStack Query), and lift state only as high as needed.',
    whenNotToUse:
      'Never use array `index` as `key` on lists that can be reordered, filtered, or deleted — React will attach old input state to the wrong row!',
    interviewAnswer:
      'React Fiber enables interruptible, priority-based reconciliation so high-priority user inputs stay smooth during heavy renders, while SSR hydration pairs instant HTML paint with full client interactivity.',
    quickCheck: {
      question: 'Why does using `key={index}` break a list of rows containing checkboxes or text inputs when you delete item #0?',
      answer:
        'React matches elements by `key`; when item #0 disappears, old item #1 shifts to `index 0`, so React reuses item #0’s DOM checkbox/input state on the wrong item!',
    },
  },
  'web-security-graphql-grpc-rest': {
    simpleOneLiner:
      'Stop top web attacks via parameterized SQL, auto-escaped JSX, and CSRF/CORS controls — and pick REST for public APIs, GraphQL for flexible multi-client queries, and gRPC (Protobuf) for ultra-fast internal microservices.',
    walkthroughSteps: [
      'Security Defense: Parameterized queries kill SQL Injection (`$1` never executes as SQL); React auto-escaping + CSP kills XSS; `SameSite` cookies + CSRF tokens stop forged cross-site requests.',
      'Public / Mobile BFF: **REST** gives effortless HTTP caching & simplicity; **GraphQL** lets mobile ask for *only* `{ name, price }` avoiding over-fetching.',
      'Internal Microservice Mesh: **gRPC** sends compact binary **Protobuf** over HTTP/2 — 5–10× smaller and faster than JSON!',
    ],
    whenToUse:
      'Use REST for public/external APIs, gRPC for high-throughput internal service-to-service calls, and GraphQL when diverse web/iOS/Android clients need flexible nested data shapes (paired with DataLoader!).',
    whenNotToUse:
      'Never concatenate user input into SQL strings, never use `dangerouslySetInnerHTML` on untrusted HTML, and never expose unbounded GraphQL query depth without depth/complexity limits.',
    interviewAnswer:
      'Defense-in-depth blocks SQLi with parameterized queries, XSS with escaping/CSP, and CSRF with SameSite tokens; architecturally, REST fits cacheable public APIs, GraphQL optimizes flexible client aggregation, and gRPC delivers binary HTTP/2 speed internally.',
    quickCheck: {
      question: 'Why is gRPC usually preferred over JSON REST for internal service-to-service calls, yet REST/GraphQL still dominates public browser APIs?',
      answer:
        'gRPC uses strict Protobuf schemas and binary HTTP/2 framing for blazing internal speed, while browsers lack native raw gRPC support (requiring gRPC-Web proxies) and external developers prefer human-readable, CDN-cacheable REST.',
    },
  },
};
