export type CloudProviderId = 'aws' | 'gcp';

export type BlueprintDomainId =
  | 'instagram-social'
  | 'ecommerce-scale'
  | 'nse-bse-exchange'
  | 'hdfc-sbi-banking'
  | 'upi-npci-payments';

export interface CoreCloudPrinciple {
  id: string;
  title: string;
  summary: string;
  implementationRule: string;
  fintechNote: string;
}

export interface CloudComponentMappingRow {
  layer: string;
  purpose: string;
  aws: string;
  gcp: string;
  bankingFintechVariant: string;
}

export interface DeploymentPhaseSpec {
  phaseNumber: number;
  id: string;
  title: string;
  goal: string;
  steps: { title: string; detail: string; awsSpec: string; gcpSpec: string }[];
  verificationGate: string;
}

export interface RolloutPatternSpec {
  id: 'rolling' | 'blue-green' | 'canary';
  name: string;
  mechanism: string;
  rollbackSpeed: string;
  bestFor: string;
  bankingGuidance: string;
}

export interface DomainCloudBlueprint {
  id: BlueprintDomainId;
  name: string;
  shortName: string;
  category: string;
  scaleHeadline: string;
  latencySlo: string;
  rpoRto: string;
  regulatoryFrameworks: string[];
  summary: string;
  keyArchitectureTraits: string[];
  awsStack: { layer: string; service: string }[];
  gcpStack: { layer: string; service: string }[];
  dataFlowSteps: { step: string; actor: string; detail: string; guardrail: string }[];
  failureAndDrDrills: { scenario: string; detection: string; mitigation: string }[];
  mermaidCode: string;
  mermaidSubtitle: string;
}

export interface ProductionTemplateSpec {
  id: string;
  title: string;
  category: 'terraform-aws' | 'terraform-gcp' | 'github-actions' | 'kubernetes-ha';
  language: string;
  description: string;
  code: string;
}

export const CORE_CLOUD_PRINCIPLES: CoreCloudPrinciple[] = [
  {
    id: 'ha-multi-az',
    title: 'High Availability (Multi-AZ & Multi-Region DR)',
    summary:
      'Deploy every compute, cache, and database tier across at least 2–3 isolated Availability Zones so a single data center power or network outage never takes the application offline.',
    implementationRule:
      'Use Multi-AZ synchronous replication for primary transactional databases and cross-region read/DR standbys (e.g., Mumbai ap-south-1 ↔ Hyderabad ap-south-2).',
    fintechNote:
      'RBI & SEBI regulations mandate active Disaster Recovery (DR) drills across geographically separated seismic zones within India (Mumbai + Hyderabad/Chennai).',
  },
  {
    id: 'stateless-compute',
    title: 'Stateless Compute Tier',
    summary:
      'Never persist user sessions, payment idempotency tokens, or uploaded media on local container disks. Externalize state to Redis, PostgreSQL, or Object Storage (S3/GCS).',
    implementationRule:
      'Any pod or container must survive sudden SIGTERM termination and horizontal replacement without dropping in-flight user sessions.',
    fintechNote:
      'Core banking & UPI pods store transient auth/OTP state in encrypted Redis clusters with short TTLs while durable ledger entries commit strictly inside ACID databases.',
  },
  {
    id: 'horizontal-autoscaling',
    title: 'Horizontal Auto-Scaling',
    summary:
      'Scale container replicas automatically out and in based on real-time CPU, memory, HTTP RPS, or message-queue depth rather than over-provisioning static peak hardware.',
    implementationRule:
      'Pair Kubernetes HPA/KEDA or Cloud Run concurrency limits with PodDisruptionBudgets and pre-warmed node pools for sudden traffic bursts.',
    fintechNote:
      'Handles 9:15 AM NSE/BSE market open spikes, IPL/festival UPI surges, and flash-sale checkouts without manual capacity intervention.',
  },
  {
    id: 'zero-trust-vpc',
    title: 'Zero-Trust Networking (VPC Isolation)',
    summary:
      'Isolate backend microservices, core ledgers, and databases inside Private Subnets with zero public IP addresses. Expose only CDN/WAF and Load Balancers to the public internet.',
    implementationRule:
      'Enforce strict 3-tier subnets (Public Edge → Private App → Private Data), Security Groups / VPC Firewalls, mTLS between services, and private VPC endpoints.',
    fintechNote:
      'NPCI UPI switches and bank Core Banking Systems (CBS) connect exclusively over dedicated leased MPLS / Direct Connect / Cloud Interconnect links with mutual TLS + HSM signing.',
  },
  {
    id: 'iac-automation',
    title: 'Infrastructure as Code (IaC)',
    summary:
      'Define every VPC, subnet, IAM policy, Kubernetes cluster, and RDS/Cloud SQL database declaratively in Terraform or Pulumi stored in Git with peer-reviewed plan/apply gates.',
    implementationRule:
      'Eliminate manual console clicks ("ClickOps"), enforce drift detection, and reproduce identical Staging, DR, and Production topologies from versioned modules.',
    fintechNote:
      'Provides cryptographic audit trails for RBI IT Governance, SOC 2, ISO 27001, and PCI-DSS infrastructure change audits.',
  },
];

export const CLOUD_14_LAYER_MATRIX: CloudComponentMappingRow[] = [
  {
    layer: 'DNS & Routing',
    purpose: 'Maps domains (yourapp.com / netbanking) with geo-latency & health failover',
    aws: 'Amazon Route 53',
    gcp: 'Cloud DNS',
    bankingFintechVariant: 'Active-Active DNS failover between Mumbai & Hyderabad regions with DNSSEC',
  },
  {
    layer: 'CDN & Edge Security',
    purpose: 'Caches static media globally and blocks volumetric DDoS, bots, SQLi & XSS',
    aws: 'CloudFront + AWS WAF + Shield Advanced',
    gcp: 'Cloud CDN + Cloud Armor',
    bankingFintechVariant: 'WAF + bot fingerprinting + strict TLS 1.3 cipher suites & geo-fencing',
  },
  {
    layer: 'Network Isolation',
    purpose: 'Virtual private network segmenting public, app, and private data subnets',
    aws: 'Amazon VPC + PrivateLink + Direct Connect',
    gcp: 'Virtual Private Cloud (VPC) + Cloud Interconnect',
    bankingFintechVariant: 'Air-gapped Core Banking / NPCI leased lines + zero internet egress on DB subnets',
  },
  {
    layer: 'Load Balancing',
    purpose: 'Distributes HTTP/HTTPS/gRPC/FIX connections across healthy multi-AZ pods',
    aws: 'Application Load Balancer (ALB) / NLB',
    gcp: 'Cloud Load Balancing (Global / Regional)',
    bankingFintechVariant: 'Layer-4 NLB for ultra-low-latency FIX trading & Layer-7 ALB for REST/UPI XML',
  },
  {
    layer: 'API Gateway',
    purpose: 'Handles JWT/OAuth2/mTLS auth, per-client rate limiting & microservice routing',
    aws: 'Amazon API Gateway',
    gcp: 'Apigee / Cloud API Gateway',
    bankingFintechVariant: 'Apigee / Kong with mTLS certificate pinning, replay protection & payload signing',
  },
  {
    layer: 'Compute (Containers)',
    purpose: 'Runs stateless backend services (Node.js, Java, Go, Python, Rust/C++)',
    aws: 'Amazon EKS (K8s) or ECS Fargate',
    gcp: 'Google Kubernetes Engine (GKE) or Cloud Run',
    bankingFintechVariant: 'Dedicated EKS/GKE node groups (or bare-metal colocation for NSE/BSE matching)',
  },
  {
    layer: 'Relational Database',
    purpose: 'ACID structured storage for users, orders, inventory, payments & ledgers',
    aws: 'Amazon RDS / Aurora (PostgreSQL)',
    gcp: 'Cloud SQL / AlloyDB (PostgreSQL)',
    bankingFintechVariant: 'Multi-AZ synchronous PostgreSQL / Oracle RAC / Spanner with RPO=0 double-entry ledger',
  },
  {
    layer: 'NoSQL Database',
    purpose: 'High-velocity feeds, catalogs, session metadata & immutable audit logs',
    aws: 'Amazon DynamoDB',
    gcp: 'Firestore / Cloud Bigtable',
    bankingFintechVariant: 'Bigtable / DynamoDB for tick-by-tick market history & UPI transaction lookups',
  },
  {
    layer: 'In-Memory Cache',
    purpose: 'Sub-millisecond caching for sessions, hot feeds, carts & rate-limit counters',
    aws: 'Amazon ElastiCache (Redis)',
    gcp: 'Memorystore (Redis)',
    bankingFintechVariant: 'Redis Cluster for VPA handle cache, idempotency locks, OTP TTLs & order-book snapshots',
  },
  {
    layer: 'Object Storage',
    purpose: 'Stores photos, reels, product assets, statements, KYC docs & encrypted backups',
    aws: 'Amazon S3 (with Object Lock WORM)',
    gcp: 'Cloud Storage (GCS with Bucket Lock)',
    bankingFintechVariant: 'WORM (Write-Once-Read-Many) immutable storage for 7–10 year RBI/SEBI audit archives',
  },
  {
    layer: 'Message Queue / Events',
    purpose: 'Decouples slow async work (emails, video transcoding, settlement, notifications)',
    aws: 'Amazon SQS & SNS / MSK (Kafka)',
    gcp: 'Cloud Pub/Sub / Managed Kafka',
    bankingFintechVariant: 'Partitioned Kafka / Pub/Sub for trade execution feeds, AML fraud scoring & SMS/alerts',
  },
  {
    layer: 'Search Engine',
    purpose: 'Powers product discovery, hashtags, symbol autocomplete & log search',
    aws: 'Amazon OpenSearch Service',
    gcp: 'Elasticsearch on GKE / Elastic Cloud',
    bankingFintechVariant: 'Low-latency ticker/ISIN autocomplete & compliance transaction investigation search',
  },
  {
    layer: 'Secrets & Key Mgmt',
    purpose: 'Stores DB credentials, API tokens, TLS private keys & payment encryption keys',
    aws: 'AWS Secrets Manager + CloudHSM / KMS',
    gcp: 'Secret Manager + Cloud HSM / Cloud KMS',
    bankingFintechVariant: 'FIPS 140-2 Level 3 HSMs for UPI MPIN encryption, card PIN blocks & NPCI XML signing',
  },
  {
    layer: 'Observability',
    purpose: 'Centralized logs, metrics, OpenTelemetry distributed traces & SLO alerts',
    aws: 'CloudWatch + AWS X-Ray + Managed Prometheus',
    gcp: 'Cloud Monitoring + Cloud Trace + Cloud Logging',
    bankingFintechVariant: 'End-to-end correlation IDs (RRN/UTR/OrderID), SIEM security alerts & sub-ms latency histograms',
  },
];

export const DEPLOYMENT_6_PHASES: DeploymentPhaseSpec[] = [
  {
    phaseNumber: 1,
    id: 'phase-1-network',
    title: 'Phase 1: Network & Security Foundation',
    goal: 'Build a zero-trust multi-AZ network perimeter before deploying any data or compute workloads.',
    steps: [
      {
        title: '1. Create Multi-AZ VPC',
        detail: 'Provision a custom VPC spanning 3 Availability Zones (e.g., ap-south-1a/1b/1c) with non-overlapping CIDR blocks.',
        awsSpec: 'Amazon VPC (/16 CIDR) + Internet Gateway + Multi-AZ NAT Gateways',
        gcpSpec: 'Custom-mode VPC + Cloud Router + Cloud NAT per region',
      },
      {
        title: '2. Segment 3-Tier Subnets',
        detail: 'Public Subnets (Load Balancers & NAT only) → Private App Subnets (containers) → Private Data Subnets (DB & Redis, accepting traffic strictly from App Subnets).',
        awsSpec: 'Route Tables + Stateful Security Groups + NACLs + VPC Interface Endpoints',
        gcpSpec: 'Subnet IAM + Hierarchical VPC Firewall Policies + Private Service Connect',
      },
      {
        title: '3. Provision TLS & Secrets',
        detail: 'Issue managed TLS 1.3 certificates and upload DB passwords, JWT signing keys, and payment/NPCI keys into Secrets Manager + HSM.',
        awsSpec: 'AWS Certificate Manager (ACM) + AWS Secrets Manager + KMS/CloudHSM',
        gcpSpec: 'Google-Managed SSL Certificates + Secret Manager + Cloud KMS/HSM',
      },
    ],
    verificationGate:
      'Confirm private DB subnets have zero public IPs and fail external port scans; verify TLS 1.3 and secret rotation work automatically.',
  },
  {
    phaseNumber: 2,
    id: 'phase-2-data',
    title: 'Phase 2: Data & Media Layer Setup',
    goal: 'Establish durable ACID storage, sub-millisecond caching, direct-to-object media upload, and async queues.',
    steps: [
      {
        title: '1. Provision Multi-AZ Relational DB',
        detail: 'Launch synchronous Multi-AZ PostgreSQL for transactional data (users, orders, double-entry ledgers) with automated encrypted backups, point-in-time recovery, and read replicas.',
        awsSpec: 'Amazon Aurora PostgreSQL / RDS Multi-AZ + Read Replicas',
        gcpSpec: 'Cloud SQL Enterprise Plus / AlloyDB Multi-Zone HA + Read Pools',
      },
      {
        title: '2. Configure Redis Cache & Object Storage',
        detail: 'Deploy clustered Redis for sessions, hot feeds, and idempotency keys; configure private S3/GCS buckets with pre-signed URLs for direct client uploads.',
        awsSpec: 'ElastiCache for Redis (Multi-AZ) + S3 Private Buckets + Pre-Signed URLs',
        gcpSpec: 'Memorystore for Redis Cluster + Cloud Storage Signed URLs',
      },
      {
        title: '3. Wire Async Event Brokers',
        detail: 'Decouple slow work (image/video transcoding, email/SMS/WhatsApp alerts, fraud scoring, reconciliation) with dead-letter queues (DLQs) so user APIs stay sub-200ms.',
        awsSpec: 'Amazon SQS + SNS / Amazon MSK (Kafka) + Dead-Letter Queues',
        gcpSpec: 'Cloud Pub/Sub (Ordering Keys + Dead-Letter Topics)',
      },
    ],
    verificationGate:
      'Trigger a simulated primary DB AZ failover and verify automatic promotion within <60s with zero committed transaction loss (RPO=0).',
  },
  {
    phaseNumber: 3,
    id: 'phase-3-compute',
    title: 'Phase 3: Compute & Microservices Deployment',
    goal: 'Package stateless microservices into minimal hardened containers and orchestrate auto-scaling.',
    steps: [
      {
        title: '1. Multi-Stage Docker Builds',
        detail: 'Package Auth, Feed/Catalog, Order/Ledger, and Media services using distroless/alpine non-root multi-stage Docker images.',
        awsSpec: 'Push signed, scanned images to Amazon ECR',
        gcpSpec: 'Push signed, scanned images to Google Artifact Registry + Binary Authorization',
      },
      {
        title: '2. Deploy Container Orchestration',
        detail: 'Pick managed serverless containers (ECS Fargate / Cloud Run) for low ops, or Kubernetes (EKS / GKE) for multi-service mesh, custom scheduling, and mTLS.',
        awsSpec: 'Amazon EKS (Kubernetes) or ECS Fargate with IRSA least-privilege IAM',
        gcpSpec: 'GKE Autopilot / Standard or Cloud Run with Workload Identity',
      },
      {
        title: '3. Attach Health Checks, LB & HPA',
        detail: 'Expose `/healthz` and `/readyz` probes to ALB / Cloud Load Balancer and enable Horizontal Pod Autoscaling (CPU 70% or custom RPS/queue depth).',
        awsSpec: 'ALB Target Groups + AWS Load Balancer Controller + K8s HPA / Karpenter',
        gcpSpec: 'Cloud Load Balancing NEGs + GKE HPA / Vertical & Node Auto-Provisioning',
      },
    ],
    verificationGate:
      'Load-test 3× peak RPS and verify autoscaling adds pods cleanly while keeping p99 latency and 5xx rate inside SLO.',
  },
  {
    phaseNumber: 4,
    id: 'phase-4-edge',
    title: 'Phase 4: Edge Delivery & Frontend Hosting',
    goal: 'Serve web assets and media from edge PoPs close to users while blocking abusive traffic at the perimeter.',
    steps: [
      {
        title: '1. Host Static & SSR Frontend',
        detail: 'Build React/Next.js bundles with immutable content hashes and serve static assets from private object storage via Origin Access Control.',
        awsSpec: 'S3 Private Origin + CloudFront OAC (or Amplify/ECS for SSR)',
        gcpSpec: 'Cloud Storage Backend Bucket + Cloud CDN (or Cloud Run for SSR)',
      },
      {
        title: '2. Enforce CDN Caching & WAF Rules',
        detail: 'Attach OWASP Top 10 WAF rules, rate limits per IP/device fingerprint, bot protection, and strict CSP/HSTS headers at edge PoPs.',
        awsSpec: 'CloudFront + AWS WAF Managed Rules + Shield Advanced',
        gcpSpec: 'Cloud CDN + Cloud Armor Adaptive Protection & Rate Limiting',
      },
      {
        title: '3. Cut Over DNS with Health Routing',
        detail: 'Point apex and API subdomains via ALIAS/A records with low TTLs during launch and automated failover health checks.',
        awsSpec: 'Amazon Route 53 Alias + Failover / Latency Routing Policies',
        gcpSpec: 'Cloud DNS Routing Policies + Global Anycast IP',
      },
    ],
    verificationGate:
      'Verify >90% CDN cache hit ratio on media/static bundles and confirm WAF blocks simulated SQLi/XSS and rapid credential-stuffing bursts.',
  },
  {
    phaseNumber: 5,
    id: 'phase-5-cicd',
    title: 'Phase 5: CI/CD Automation & Safe Rollouts',
    goal: 'Automate testing, security scanning, container publishing, and progressive zero-downtime releases.',
    steps: [
      {
        title: '1. Automated CI Quality & Security Gates',
        detail: 'Every pull request runs unit/integration tests, SAST code analysis, container CVE scanning (Trivy/Grype), and IaC Terraform plan checks.',
        awsSpec: 'GitHub Actions / AWS CodePipeline + CodeBuild + ECR Inspector Scan',
        gcpSpec: 'GitHub Actions / Google Cloud Build + Artifact Analysis + Cloud Deploy',
      },
      {
        title: '2. Progressive Zero-Downtime Rollout',
        detail: 'Release via Rolling Update, Blue-Green instant cutover, or Canary (5% → 25% → 100%) with automated metric verification.',
        awsSpec: 'AWS CodeDeploy / Argo Rollouts + ALB Weighted Target Groups',
        gcpSpec: 'Google Cloud Deploy + Traffic Splitting / GKE Gateway API',
      },
      {
        title: '3. Automated Instant Rollback',
        detail: 'Abort and revert traffic automatically if 5xx errors, p99 latency, or payment decline anomalies exceed threshold during Canary bake time.',
        awsSpec: 'CloudWatch Alarm → CodeDeploy / Argo Rollouts Auto-Rollback',
        gcpSpec: 'Cloud Monitoring SLO Alert → Cloud Deploy / Cloud Run Instant Revision Revert',
      },
    ],
    verificationGate:
      'Practice a canary rollback drill in staging—confirm traffic reverts to the healthy version within <60 seconds with zero dropped requests.',
  },
  {
    phaseNumber: 6,
    id: 'phase-6-observability',
    title: 'Phase 6: Monitoring, Logging & Alerting',
    goal: 'Achieve full-stack visibility across edge, microservices, caches, queues, and databases.',
    steps: [
      {
        title: '1. Centralize Structured Logs & Metrics',
        detail: 'Emit JSON logs with trace/request/UTR IDs and RED metrics (Rate, Errors, Duration) plus database CPU, connections, and replication lag.',
        awsSpec: 'Amazon CloudWatch Logs & Metrics + Managed Prometheus / Grafana',
        gcpSpec: 'Cloud Logging + Cloud Monitoring + Managed Prometheus',
      },
      {
        title: '2. Enable End-to-End Distributed Tracing',
        detail: 'Instrument services with OpenTelemetry to trace every request from API Gateway through microservices, Redis, Kafka, and PostgreSQL.',
        awsSpec: 'OpenTelemetry Collector → AWS X-Ray / Jaeger',
        gcpSpec: 'OpenTelemetry Collector → Google Cloud Trace',
      },
      {
        title: '3. Wire Actionable SLO Alerts',
        detail: 'Route burn-rate alerts (5xx surge, DB CPU >80%, queue backlog growth, UPI timeout spike) to PagerDuty/Slack with linked runbooks.',
        awsSpec: 'CloudWatch Alarms → SNS → PagerDuty / Slack Incident Channels',
        gcpSpec: 'Cloud Monitoring Alerting Policies → PagerDuty / Slack Webhooks',
      },
    ],
    verificationGate:
      'Trace a single synthetic checkout or UPI transfer end to end in <10 seconds and confirm alert paging fires cleanly during a fault drill.',
  },
];

export const ROLLOUT_PATTERNS: RolloutPatternSpec[] = [
  {
    id: 'rolling',
    name: 'Rolling Update',
    mechanism: 'Incrementally replaces old container pods with new version pods (e.g., maxUnavailable: 0, maxSurge: 25%) with readiness probe gating.',
    rollbackSpeed: 'Moderate (1–3 minutes to roll pods back)',
    bestFor: 'Routine stateless backend updates, non-breaking API changes, and cost-efficient CI/CD.',
    bankingGuidance: 'Requires strictly backward-compatible DB schema migrations (expand-and-contract pattern) since old and new pods run concurrently.',
  },
  {
    id: 'blue-green',
    name: 'Blue-Green Deployment',
    mechanism: 'Provisions an identical full Green environment alongside live Blue, executes smoke/synthetic tests on Green, and flips 100% LB traffic atomically.',
    rollbackSpeed: 'Instant (<5 seconds by switching load balancer back to Blue)',
    bestFor: 'High-risk core releases, banking netbanking portal upgrades, and regulatory maintenance windows.',
    bankingGuidance: 'Preferred for Core Banking / UPI switch upgrades—keep Blue warm for 30–60 minutes for instant fallback while ensuring shared DB compatibility.',
  },
  {
    id: 'canary',
    name: 'Canary Release',
    mechanism: 'Shifts live traffic gradually (e.g., 1% → 5% → 25% → 100%) to the new revision while automated analyzers compare 5xx rate, p99 latency, and business KPIs.',
    rollbackSpeed: 'Near-instant (<15 seconds by draining canary weight to 0%)',
    bestFor: 'High-scale consumer apps (Instagram feeds, e-commerce checkout) and payment routing logic.',
    bankingGuidance: 'In banking/UPI, scope initial 1% canary to internal employee accounts or low-value transactions before exposing full retail traffic.',
  },
];

export const DOMAIN_CLOUD_BLUEPRINTS: DomainCloudBlueprint[] = [
  {
    id: 'instagram-social',
    name: 'Instagram / Heavy Media Social Platform',
    shortName: 'Instagram / Social',
    category: 'Consumer Media Scale',
    scaleHeadline: '500M+ DAU · 100M+ daily photo/reel uploads · Global CDN',
    latencySlo: 'Feed p99 < 150ms · Media start < 300ms',
    rpoRto: 'RPO < 1 min · RTO < 5 min (Multi-Region Edge)',
    regulatoryFrameworks: ['GDPR', 'DPDP Act (India)', 'CSAM / Content Moderation Safety'],
    summary:
      'High read-to-write ratio social platform separating synchronous timeline reads (Redis + Graph/NoSQL) from asynchronous heavy media ingestion (pre-signed S3/GCS uploads + worker transcoding + global CDN).',
    keyArchitectureTraits: [
      'Direct-to-object-storage uploads via short-lived Pre-Signed URLs keep backend pods completely free of multi-MB video streams.',
      'Hybrid Fan-out on Write (for normal users) + Fan-out on Read (for celebrities with 10M+ followers) prevents hot-key Redis storms.',
      'Async transcoding workers generate adaptive HLS/DASH bitrates (360p/720p/1080p) and WebP/AVIF thumbnails before marking posts live.',
      'Multi-CDN edge caching absorbs >95% of global image and reel reads near end users.',
    ],
    awsStack: [
      { layer: 'Edge & DNS', service: 'Route 53 + CloudFront + AWS WAF' },
      { layer: 'Compute', service: 'Amazon EKS (Feed, Upload, Graph, Ranking Services)' },
      { layer: 'Data & Cache', service: 'Aurora PostgreSQL (Auth/Meta) + DynamoDB (Posts) + ElastiCache Redis (Hot Feeds)' },
      { layer: 'Media & Async', service: 'S3 Pre-Signed Uploads + SQS/MSK + MediaConvert / Transcoder Workers' },
    ],
    gcpStack: [
      { layer: 'Edge & DNS', service: 'Cloud DNS + Cloud CDN + Cloud Armor' },
      { layer: 'Compute', service: 'GKE Autopilot / Cloud Run Microservices' },
      { layer: 'Data & Cache', service: 'AlloyDB + Cloud Bigtable (Timelines) + Memorystore Redis' },
      { layer: 'Media & Async', service: 'Cloud Storage Signed URLs + Cloud Pub/Sub + Transcoder API' },
    ],
    dataFlowSteps: [
      { step: '01', actor: 'Mobile Client', detail: 'Requests upload slot; API returns time-limited S3/GCS pre-signed URL.', guardrail: 'MIME type, file-size cap & user rate limit enforced before signing.' },
      { step: '02', actor: 'Object Storage → Queue', detail: 'Client uploads raw video directly to bucket; bucket event pushes job to SQS/Pub/Sub.', guardrail: 'Private bucket with malware & CSAM moderation hook before public flag.' },
      { step: '03', actor: 'Transcode Workers', detail: 'Autoscaled workers produce HLS renditions & thumbnails and write metadata to DB.', guardrail: 'Idempotent job key + DLQ retry on corrupt media.' },
      { step: '04', actor: 'Feed & CDN Delivery', detail: 'Fan-out updates followers’ Redis timelines; viewers stream directly from CloudFront/Cloud CDN.', guardrail: 'Celebrity fan-out-on-read cap prevents Redis memory exhaustion.' },
    ],
    failureAndDrDrills: [
      { scenario: 'Viral celebrity reel triggers 50× read spike', detection: 'CDN origin shield RPS & Redis CPU alerts', mitigation: 'Edge cache absorbs reads; celebrity posts merged dynamically on read with local L1 cache.' },
      { scenario: 'Transcoding queue backlog grows during festival', detection: 'SQS/Pub/Sub age-of-oldest-message > 120s', mitigation: 'KEDA autoscales GPU/CPU spot worker pool; lower-res preview published first.' },
    ],
    mermaidSubtitle: 'Direct-to-storage pre-signed media upload decoupled from CDN delivery and Redis feed fan-out.',
    mermaidCode: `flowchart LR
  APP["Mobile / Web Client"] -->|"1. Request Pre-Signed URL"| GW["API Gateway + WAF"]
  GW --> UP["Upload & Feed Service (EKS/GKE)"]
  APP -->|"2. Direct Media PUT"| OBJ["S3 / Cloud Storage (Raw)"]
  OBJ -->|"3. Object Event"| MQ["SQS / Pub/Sub"]
  MQ --> WORK["Transcode & Safety Workers"]
  WORK --> CDN_B["S3 / GCS (HLS & Thumbnails)"]
  CDN_B --> CDN["CloudFront / Cloud CDN"]
  CDN -->|"4. Edge Media Delivery"| APP
  UP <--> REDIS["Redis Cluster (Hot Feeds)"]
  UP <--> DB["Aurora / AlloyDB + NoSQL"]`,
  },
  {
    id: 'ecommerce-scale',
    name: 'High-Scale E-Commerce & Flash-Sale Platform',
    shortName: 'E-Commerce',
    category: 'Transactional Retail',
    scaleHeadline: '50K+ orders/min during sales · Strict inventory locking',
    latencySlo: 'Search < 120ms · Checkout p99 < 400ms',
    rpoRto: 'RPO = 0 (Orders) · RTO < 2 min',
    regulatoryFrameworks: ['PCI-DSS (Tokenized Cards)', 'GST Invoicing', 'DPDP Act'],
    summary:
      'Separates high-read product discovery (OpenSearch + CDN + Redis) from strongly consistent ACID checkout and inventory reservation (PostgreSQL row/optimistic locks + idempotent payment orchestration + async fulfillment).',
    keyArchitectureTraits: [
      'Redis atomic Lua counters or PostgreSQL optimistic/row locks prevent overselling during 1-second flash sales.',
      'Checkout uses client-generated Idempotency-Key headers so mobile retries never double-charge customers.',
      'Order Service uses the Transactional Outbox pattern to publish `OrderConfirmed` events reliably to Kafka/SQS for shipping, GST invoicing, and email/WhatsApp workers.',
      'Catalog search runs on OpenSearch/Elasticsearch fed asynchronously via CDC (Debezium) from the primary product DB.',
    ],
    awsStack: [
      { layer: 'Edge & API', service: 'Route 53 + CloudFront + AWS WAF + ALB + API Gateway' },
      { layer: 'Compute', service: 'Amazon EKS (Catalog, Cart, Inventory, Checkout, Payment)' },
      { layer: 'Databases & Search', service: 'Aurora PostgreSQL (Orders/Inventory) + DynamoDB (Catalog) + ElastiCache Redis + OpenSearch' },
      { layer: 'Async & Ops', service: 'Amazon SQS/SNS + MSK + Secrets Manager + CloudWatch/X-Ray' },
    ],
    gcpStack: [
      { layer: 'Edge & API', service: 'Cloud DNS + Cloud CDN + Cloud Armor + Cloud LB + Apigee' },
      { layer: 'Compute', service: 'GKE / Cloud Run Microservices' },
      { layer: 'Databases & Search', service: 'Cloud SQL / AlloyDB + Firestore + Memorystore Redis + Elastic Cloud' },
      { layer: 'Async & Ops', service: 'Cloud Pub/Sub + Secret Manager + Cloud Monitoring/Trace' },
    ],
    dataFlowSteps: [
      { step: '01', actor: 'Browse & Search', detail: 'User searches catalog via OpenSearch/Elasticsearch and caches hot product pages at CDN/Redis.', guardrail: 'Zero load on transactional Checkout DB during browsing.' },
      { step: '02', actor: 'Cart & Stock Hold', detail: 'Checkout atomically decrements/reserves stock with a 10-minute TTL hold.', guardrail: 'Atomic lock + expiry reaper releases abandoned carts.' },
      { step: '03', actor: 'Payment Orchestrator', detail: 'Calls Razorpay/Stripe/UPI gateway using tokenized PCI vault & idempotency key.', guardrail: 'Webhook reconciliation handles dropped client callbacks.' },
      { step: '04', actor: 'Outbox & Fulfillment', detail: 'Commits order + outbox event in one ACID tx; workers trigger warehouse, GST invoice & notifications.', guardrail: 'Dead-letter queues + replayable Kafka partitions.' },
    ],
    failureAndDrDrills: [
      { scenario: 'Payment gateway degrades during Diwali flash sale', detection: 'Gateway success rate < 92% or timeout > 4s', mitigation: 'Smart router shifts traffic automatically to secondary PSP; pending orders enter async reconciliation.' },
      { scenario: 'Flash-sale SKU creates DB row-lock contention', detection: 'PostgreSQL lock-wait time & p99 checkout latency spike', mitigation: 'Pre-shard hot SKU inventory buckets in Redis with async durable flush.' },
    ],
    mermaidSubtitle: 'Decoupled catalog search, atomic inventory reservation, idempotent payment orchestration, and outbox fulfillment.',
    mermaidCode: `flowchart LR
  USER["Shopper App / Web"] --> EDGE["CDN + WAF + ALB"]
  EDGE --> SEARCH["Search Service"] --> OS["OpenSearch / Elastic"]
  EDGE --> CART["Cart & Checkout (EKS/GKE)"]
  CART <--> REDIS["Redis (Carts & Flash-Sale Locks)"]
  CART --> DB["Multi-AZ PostgreSQL (Orders + Outbox)"]
  CART --> PAY["Payment Orchestrator (UPI / Cards)"]
  DB -->|"CDC / Outbox"| MQ["Kafka / SQS / Pub/Sub"]
  MQ --> FUL["Warehouse · GST Invoice · Alerts"]`,
  },
  {
    id: 'nse-bse-exchange',
    name: 'NSE / BSE Stock Exchange & Brokerage Trading System',
    shortName: 'NSE / BSE Trading',
    category: 'Ultra-Low-Latency Capital Markets',
    scaleHeadline: '500K–1M+ orders/sec peak · Sub-millisecond matching · T+1 Settlement',
    latencySlo: 'Matching Engine < 200 µs · Broker OMS < 15 ms',
    rpoRto: 'RPO = 0 (Zero Order Loss) · SEBI DR Switchover < 45 min (Target < 5 min)',
    regulatoryFrameworks: ['SEBI Cybersecurity & CSCRF', 'SEBI Colocation & Algo Guidelines', 'Tick-by-Tick Audit Trail', 'T+1 Clearing (NCL / ICCL)'],
    summary:
      'Mission-critical capital-markets architecture combining deterministic single-threaded in-memory Order Matching Engines (LMAX Disruptor / ring-buffer pattern) with pre-trade RMS risk checks, multicast market-data distribution, and synchronous SEBI-compliant immutable journaling.',
    keyArchitectureTraits: [
      'Split Architecture: Brokerage OMS/Mobile App runs in cloud (AWS Mumbai / GCP Mumbai) with autoscaling, while Exchange Matching Engines run in deterministic bare-metal/colocation racks with kernel-bypass networking (DPDK/Solarflare) and strict CPU pinning.',
      'Pre-Trade Risk Management System (RMS): Validates margin, circuit limits (±5%/10%/20%), Fat-Finger checks, and SEBI client UCC limits in <2ms before forwarding orders via FIX/binary protocol over leased lines.',
      'Deterministic Sequencer & Matching Engine: Orders partitioned by stock symbol/instrument (e.g., RELIANCE, TCS, NIFTY) into lock-free single-threaded matching loops—producing deterministic trades and appending every tick to replicated WAL journals.',
      'Market Data Fan-out: Level-1/Level-2 order-book updates broadcast via UDP Multicast / WebSocket edge fan-out servers so millions of retail traders stream live ticks without touching the matching core.',
    ],
    awsStack: [
      { layer: 'Retail Edge & Streaming', service: 'Route 53 + CloudFront + AWS WAF + NLB (WebSockets for Live Ticks)' },
      { layer: 'Broker OMS & Risk', service: 'Amazon EKS (Order Mgmt, Margin/RMS, Portfolio, Auth) + AWS Direct Connect to NSE/BSE Colo' },
      { layer: 'State & Tick History', service: 'Aurora PostgreSQL (Orders/Holdings) + ElastiCache Redis (Live Margins) + DynamoDB/Timestream (OHLC/Ticks)' },
      { layer: 'Event Bus & Compliance', service: 'Amazon MSK (Kafka) + S3 Object Lock WORM (SEBI 8-Year Immutable Audit) + CloudHSM' },
    ],
    gcpStack: [
      { layer: 'Retail Edge & Streaming', service: 'Cloud DNS + Cloud Armor + Global LB (gRPC/WebSocket Tick Fan-out)' },
      { layer: 'Broker OMS & Risk', service: 'GKE (OMS, RMS, Contract Notes) + Dedicated Cloud Interconnect to Exchange POPs' },
      { layer: 'State & Tick History', service: 'AlloyDB / Cloud Spanner (Holdings/Ledger) + Memorystore Redis + Cloud Bigtable (Tick Archive)' },
      { layer: 'Event Bus & Compliance', service: 'Managed Kafka / Pub/Sub + GCS Bucket Lock WORM + Cloud HSM' },
    ],
    dataFlowSteps: [
      { step: '01', actor: 'Trader App → Broker OMS', detail: 'Client places Limit/Market order with unique clientOrderId over TLS 1.3 + 2FA session.', guardrail: 'Idempotency check prevents duplicate order placement on network retry.' },
      { step: '02', actor: 'Pre-Trade RMS Engine', detail: 'Checks live collateral/margin in Redis, circuit band, and SEBI algo rate limits in <2ms.', guardrail: 'Rejects insufficient margin or fat-finger orders before exchange submission.' },
      { step: '03', actor: 'Exchange Matching Core', detail: 'Sequencer assigns monotonic ID; symbol-sharded matching engine matches price-time priority in memory.', guardrail: 'Synchronous WAL replication to hot standby guarantees zero lost fills (RPO=0).' },
      { step: '04', actor: 'Execution, Ticks & Clearing', detail: 'Fills publish back via Kafka/FIX to update holdings, stream WebSocket ticks, and feed T+1 NCL/ICCL settlement.', guardrail: 'Automated circuit breaker halts matching on index-wide 10%/15%/20% swings.' },
    ],
    failureAndDrDrills: [
      { scenario: '9:15 AM Market Open 20× burst or Budget Day volatility', detection: 'Order ingestion queue latency & WebSocket fan-out CPU', mitigation: 'Pre-scheduled HPA scale-up at 9:00 AM IST + dedicated symbol partitions + shed non-critical analytics.' },
      { scenario: 'Primary Exchange / Mumbai DC fiber cut (SEBI Live DR Drill)', detection: 'Heartbeat miss across Direct Connect / Primary DC (<2s)', mitigation: 'Promote synchronous hot standby in Hyderabad/Chennai DR site; reconcile monotonic sequence IDs before resuming.' },
    ],
    mermaidSubtitle: 'Cloud brokerage OMS & RMS bridged via dedicated leased links to deterministic symbol-sharded matching engines and WORM SEBI audit storage.',
    mermaidCode: `flowchart LR
  TRADER["Retail / Algo Trader"] -->|"WebSocket & HTTPS"| EDGE["WAF + NLB / Edge Gateway"]
  EDGE --> OMS["Broker OMS (EKS / GKE)"]
  OMS --> RMS["Pre-Trade Risk & Margin (Redis)"]
  RMS -->|"FIX / Binary over Direct Connect"| SEQ["Exchange Sequencer + WAL"]
  SEQ --> MATCH["Symbol-Sharded Matching Engine"]
  MATCH -->|"Trades & Fills"| KAFKA["Kafka / Event Bus"]
  KAFKA --> MKT["Live Market Data Fan-Out"] --> TRADER
  KAFKA --> CLR["T+1 Clearing & Holdings DB"]
  KAFKA --> WORM["WORM Audit Archive (SEBI)"]`,
  },
  {
    id: 'hdfc-sbi-banking',
    name: 'Online Core Banking Platform (HDFC / SBI NetBanking & Mobile)',
    shortName: 'HDFC / SBI Banking',
    category: 'Regulated Core Banking',
    scaleHeadline: '100M+ retail accounts · Zero-loss double-entry ledger · Active-Active DR',
    latencySlo: 'Balance/Auth < 250ms · IMPS/NEFT Initiation < 600ms',
    rpoRto: 'RPO = 0 (Zero Data Loss) · RTO < 5 min (Mumbai ↔ Hyderabad)',
    regulatoryFrameworks: ['RBI Data Localization (India Only)', 'RBI Cyber Security Framework', 'PCI-DSS v4.0', 'ISO 27001 & CERT-In 6-Hr Reporting'],
    summary:
      'Defense-in-depth retail and corporate banking cloud architecture wrapping the Core Banking System (CBS — e.g., Finacle/BaNCS) with a Digital Experience Layer, double-entry ACID ledger, HSM cryptographic signing, real-time AML/fraud scoring, and RBI-compliant India-only data residency.',
    keyArchitectureTraits: [
      'RBI Data Localization: 100% of payment, KYC, and ledger data stays strictly inside Indian cloud regions (AWS ap-south-1 Mumbai + ap-south-2 Hyderabad, or GCP asia-south1 Mumbai + asia-south2 Delhi).',
      'Double-Entry Immutable Ledger: Every rupee movement writes balanced Debit + Credit rows in a single ACID transaction with optimistic concurrency / serializable isolation—never mutating balances in place without a journal entry.',
      'CBS Offloading (CQRS / Read-Cache): High-frequency read traffic (balance inquiries, mini-statements, passbook downloads) is served from synchronized read replicas and encrypted Redis caches so the Core Banking System stays protected for writes.',
      'Zero-Trust & HSM Security: Device SIM-binding, MFA/OTP, mTLS service mesh, FIPS 140-2 Level 3 HSMs for PIN/key custody, and real-time ML fraud engines scoring every IMPS/NEFT/RTGS transfer before debit.',
    ],
    awsStack: [
      { layer: 'Edge & Zero-Trust', service: 'Route 53 (Mumbai/Hyd) + CloudFront + AWS WAF + Shield + Apigee/API Gateway (mTLS)' },
      { layer: 'Digital Banking Compute', service: 'Amazon EKS (Auth, Accounts, Transfers, Loans, Statements) in Private Subnets' },
      { layer: 'Ledger & Read Offload', service: 'Aurora PostgreSQL Multi-AZ + Global DB (Hyd DR) + ElastiCache Redis (Encrypted) + CBS Bridge' },
      { layer: 'Security, Payments & Audit', service: 'AWS CloudHSM + Secrets Manager + MSK (NEFT/RTGS/IMPS/AML) + S3 Object Lock WORM + SIEM' },
    ],
    gcpStack: [
      { layer: 'Edge & Zero-Trust', service: 'Cloud DNS + Cloud Armor + Cloud Load Balancing + Apigee (mTLS & OAuth2)' },
      { layer: 'Digital Banking Compute', service: 'GKE Enterprise (Private Cluster + Anthos Service Mesh mTLS)' },
      { layer: 'Ledger & Read Offload', service: 'Cloud Spanner / AlloyDB (Mumbai + Delhi Multi-Region) + Memorystore Redis' },
      { layer: 'Security, Payments & Audit', service: 'Cloud HSM + Secret Manager + Cloud Pub/Sub (AML/Alerts) + GCS Bucket Lock WORM' },
    ],
    dataFlowSteps: [
      { step: '01', actor: 'Mobile / NetBanking Auth', detail: 'User logs in with device/SIM binding, biometric or password + dynamic OTP/hardware token.', guardrail: 'WAF bot scoring + velocity lockout after failed attempts.' },
      { step: '02', actor: 'Digital API & Fraud Engine', detail: 'Fund transfer (IMPS/NEFT/RTGS) scored synchronously by ML risk/AML engine for anomalous payee/geo.', guardrail: 'High-risk transfers trigger step-up auth or manual fraud hold.' },
      { step: '03', actor: 'ACID Ledger & CBS Commit', detail: 'Idempotent transfer executes balanced double-entry debit/credit commit inside Multi-AZ ledger + CBS.', guardrail: 'Zero-loss synchronous standby commit (RPO=0) + UTR generated.' },
      { step: '04', actor: 'Payment Rails & Notifications', detail: 'Dispatches ISO 20022 / ISO 8583 message to RBI NEFT/RTGS or NPCI IMPS and emits SMS/email/SIEM events.', guardrail: 'Automated T+0/T+1 reconciliation & auto-reversal on downstream timeout.' },
    ],
    failureAndDrDrills: [
      { scenario: 'Salary-day (1st of month) 10× login & balance-check storm', detection: 'API Gateway RPS & CBS connection pool saturation', mitigation: 'CQRS read replicas + Redis account-summary cache absorb 90% of reads; priority queues protect payment writes.' },
      { scenario: 'Primary Mumbai region outage during business hours', detection: 'Multi-region synthetic probes fail > 30s', mitigation: 'Route 53 / Cloud DNS shifts traffic to warm Active-Active Hyderabad/Delhi region backed by synchronous DB replica.' },
    ],
    mermaidSubtitle: 'India-only zero-trust banking cloud offloading reads from CBS while safeguarding double-entry ACID transfers with HSM and AML checks.',
    mermaidCode: `flowchart LR
  CUST["Mobile / NetBanking"] --> EDGE["WAF + mTLS API Gateway"]
  EDGE --> AUTH["Auth · SIM-Bind · OTP (HSM)"]
  EDGE --> READ["Read APIs (Statements / Balance)"] --> REPL["Redis + Read Replicas"]
  EDGE --> TXN["Transfer Service (Idempotent)"]
  TXN --> AML["Real-Time Fraud & AML Engine"]
  TXN --> LEDGER["ACID Double-Entry Ledger + CBS"]
  LEDGER <--> DR["Sync DR Standby (Hyderabad/Delhi)"]
  TXN --> RAILS["RBI NEFT/RTGS · NPCI IMPS"]
  LEDGER --> AUDIT["Kafka → Alerts + WORM Audit + SIEM"]`,
  },
  {
    id: 'upi-npci-payments',
    name: 'UPI Real-Time Payment System (NPCI Switch, PSP & Banks)',
    shortName: 'UPI (NPCI)',
    category: 'Real-Time National Payments',
    scaleHeadline: '500M+ txns/day · 15,000+ peak TPS · Instant 24×7 P2P & P2M',
    latencySlo: 'End-to-End UPI Pay p95 < 1.8s · Switch Hop < 150ms',
    rpoRto: 'RPO = 0 (Financial Consistency) · Active-Active Multi-DC',
    regulatoryFrameworks: ['NPCI UPI 2.0 / 3.0 Spec', 'RBI Payment & Settlement Act', 'HSM MPIN Common Library', 'Auto-Reversal & T+1 Settlement'],
    summary:
      'Four-party real-time interoperable payment architecture connecting Payer PSP (GPay/PhonePe/Paytm), NPCI Central Switch, Remitter Bank (payer debit), and Beneficiary Bank (payee credit) with HSM-encrypted MPIN, strict idempotency, async callback orchestration, and automated timeout reversal.',
    keyArchitectureTraits: [
      '4-Party Interoperable Flow: Payer App → Payer PSP → NPCI Central Switch → Remitter Bank (Debit) → NPCI → Beneficiary Bank (Credit) → NPCI → Payer PSP (Async Final Status).',
      'Zero-Trust MPIN Handling: User enters 4/6-digit MPIN exclusively inside the NPCI Common Library SDK on device, encrypted with NPCI/Bank HSM public keys—the PSP app never sees plaintext MPIN.',
      'Async Request-Ack + Callback Protocol: Every NPCI XML/JSON API (`ReqPay` / `RespPay`) is non-blocking and correlated by a globally unique `txnId` + `RRN` (Retrieval Reference Number), preventing thread exhaustion at 15K+ TPS.',
      'Deemed-Approved & Auto-Reversal State Machine: If Beneficiary Bank times out after Remitter debit, a durable saga/reconciliation engine triggers `ReqChkTxn` status checks and automated T+0 reversal so customer money is never stuck.',
    ],
    awsStack: [
      { layer: 'PSP Edge & Connectivity', service: 'Route 53 + AWS WAF + NLB + Direct Connect (Dedicated MPLS to NPCI)' },
      { layer: 'Switch / PSP Compute', service: 'Amazon EKS (Async XML/JSON Connectors, VPA Resolver, Saga State Machine)' },
      { layer: 'Ledger & Idempotency', service: 'Aurora PostgreSQL Multi-AZ (Txn State & Ledger) + ElastiCache Redis (VPA Cache & Idempotency Locks)' },
      { layer: 'HSM, Recon & Observability', service: 'AWS CloudHSM (NPCI Signing/MPIN) + MSK Kafka (Recon/Alerts) + OpenTelemetry X-Ray (RRN Tracing)' },
    ],
    gcpStack: [
      { layer: 'PSP Edge & Connectivity', service: 'Cloud DNS + Cloud Armor + Cloud LB + Dedicated Interconnect to NPCI' },
      { layer: 'Switch / PSP Compute', service: 'GKE Regional Multi-AZ (Non-blocking Netty/Go/Java Payment Pods)' },
      { layer: 'Ledger & Idempotency', service: 'Cloud Spanner / AlloyDB (Strong Consistency Ledger) + Memorystore Redis (VPA & Dedup)' },
      { layer: 'HSM, Recon & Observability', service: 'Cloud HSM + Cloud Pub/Sub + BigQuery (T+1 NPCI Reconciliation) + Cloud Trace' },
    ],
    dataFlowSteps: [
      { step: '01', actor: 'VPA Resolution (ReqValAdd)', detail: 'Payer enters `merchant@okaxis`; PSP resolves VPA via Redis cache or NPCI switch to verified name & IFSC/account mapping.', guardrail: 'Strict rate limit prevents VPA enumeration scraping.' },
      { step: '02', actor: 'MPIN & ReqPay Dispatch', detail: 'NPCI SDK encrypts MPIN; Payer PSP signs XML via HSM and sends `ReqPay` with unique `txnId`/`RRN` to NPCI.', guardrail: 'Redis + DB unique constraint guarantees idempotency on retry.' },
      { step: '03', actor: 'Remitter Debit → Beneficiary Credit', detail: 'NPCI routes debit to Remitter Bank (verifies MPIN via HSM & commits debit), then routes credit to Beneficiary Bank.', guardrail: 'Hard 30s timeout budget; partial state persisted at every hop.' },
      { step: '04', actor: 'RespPay & Auto-Reconciliation', detail: 'NPCI sends async `RespPay` to both PSPs; Kafka triggers instant merchant soundbox/SMS and T+1 NPCI settlement file recon.', guardrail: 'Timeout triggers `ReqChkTxn` + automated reversal saga if credit fails.' },
    ],
    failureAndDrDrills: [
      { scenario: 'Beneficiary bank Core Banking times out after Remitter debit', detection: 'Pending saga timer exceeds 30s without `RespPay`', mitigation: 'State machine calls `ReqChkTxn`; if credit unconfirmed, triggers NPCI auto-reversal and notifies customer transparently.' },
      { scenario: 'Issuer bank experiences technical decline spike (>5%)', detection: 'Real-time bank-wise success-rate sliding window in Redis/Prometheus', mitigation: 'PSP surfaces live "Bank server slow" warning and suggests alternate linked bank account or UPI Lite wallet.' },
    ],
    mermaidSubtitle: '4-party asynchronous UPI flow across Payer PSP, NPCI Switch, Remitter Bank, and Beneficiary Bank with HSM signing and reconciliation saga.',
    mermaidCode: `flowchart LR
  PAYER["Payer App + NPCI MPIN SDK"] --> PSP["Payer PSP (EKS/GKE + Redis)"]
  PSP -->|"ReqPay (HSM Signed + RRN)"| NPCI["NPCI Central UPI Switch"]
  NPCI -->|"1. Verify MPIN & Debit"| REM["Remitter Bank (HSM + CBS)"]
  REM -->|"Debit ACK"| NPCI
  NPCI -->|"2. Credit Beneficiary"| BEN["Beneficiary Bank (CBS)"]
  BEN -->|"Credit ACK"| NPCI
  NPCI -->|"3. Async RespPay"| PSP
  NPCI --> RECON["Reconciliation & Auto-Reversal Saga (Kafka)"]`,
  },
];

export const PRODUCTION_TEMPLATES: ProductionTemplateSpec[] = [
  {
    id: 'tpl-terraform-aws',
    title: 'Terraform IaC — AWS Zero-Trust Multi-AZ VPC + EKS + Aurora (Mumbai)',
    category: 'terraform-aws',
    language: 'hcl',
    description:
      'Production-ready Terraform foundation defining an RBI-compliant India region (ap-south-1) 3-tier VPC, Multi-AZ Aurora PostgreSQL in private data subnets, and KMS encryption.',
    code: `terraform {
  required_version = ">= 1.7.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.50" }
  }
}

provider "aws" {
  region = "ap-south-1" # Mumbai (Pair with ap-south-2 Hyderabad for DR)
}

module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.8"

  name = "prod-fintech-vpc"
  cidr = "10.20.0.0/16"
  azs  = ["ap-south-1a", "ap-south-1b", "ap-south-1c"]

  public_subnets   = ["10.20.1.0/24", "10.20.2.0/24", "10.20.3.0/24"]   # ALB / NAT only
  private_subnets  = ["10.20.11.0/24", "10.20.12.0/24", "10.20.13.0/24"] # EKS App Pods
  database_subnets = ["10.20.21.0/24", "10.20.22.0/24", "10.20.23.0/24"] # Aurora / Redis

  enable_nat_gateway     = true
  single_nat_gateway     = false # HA NAT per AZ
  enable_dns_hostnames   = true
  create_database_subnet_group = true
}

resource "aws_kms_key" "ledger_cmk" {
  description             = "Customer-managed KMS key for ACID ledger & secrets"
  enable_key_rotation     = true
  deletion_window_in_days = 30
}

resource "aws_rds_cluster" "ledger_aurora" {
  cluster_identifier      = "prod-ledger-aurora-pg"
  engine                  = "aurora-postgresql"
  engine_version          = "16.2"
  database_name           = "core_ledger"
  master_username         = "ledger_admin"
  manage_master_user_password = true # Rotated automatically in Secrets Manager
  db_subnet_group_name    = module.vpc.database_subnet_group_name
  storage_encrypted       = true
  kms_key_id              = aws_kms_key.ledger_cmk.arn
  backup_retention_period = 35
  deletion_protection     = true
}`,
  },
  {
    id: 'tpl-terraform-gcp',
    title: 'Terraform IaC — GCP Custom VPC + GKE Private Cluster + Cloud SQL HA',
    category: 'terraform-gcp',
    language: 'hcl',
    description:
      'GCP Mumbai (asia-south1) zero-trust architecture with private GKE Autopilot, Regional HA PostgreSQL Cloud SQL, and Private Service Access.',
    code: `provider "google" {
  project = var.gcp_project_id
  region  = "asia-south1" # Mumbai (Pair with asia-south2 Delhi for DR)
}

resource "google_compute_network" "prod_vpc" {
  name                    = "prod-fintech-vpc"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "app_subnet" {
  name                     = "private-app-subnet"
  ip_cidr_range            = "10.30.10.0/22"
  region                   = "asia-south1"
  network                  = google_compute_network.prod_vpc.id
  private_ip_google_access = true
}

resource "google_container_cluster" "gke_prod" {
  name             = "prod-core-gke"
  location         = "asia-south1"
  enable_autopilot = true
  network          = google_compute_network.prod_vpc.name
  subnetwork       = google_compute_subnetwork.app_subnet.name

  private_cluster_config {
    enable_private_nodes    = true
    enable_private_endpoint = false
    master_ipv4_cidr_block  = "172.16.0.0/28"
  }
}

resource "google_sql_database_instance" "ledger_pg" {
  name                = "prod-ledger-pg-ha"
  database_version    = "POSTGRES_16"
  region              = "asia-south1"
  deletion_protection = true

  settings {
    tier              = "db-custom-8-32768"
    availability_type = "REGIONAL" # Multi-Zone Synchronous HA
    ip_configuration {
      ipv4_enabled    = false
      private_network = google_compute_network.prod_vpc.id
      ssl_mode        = "ENCRYPTED_ONLY"
    }
    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
    }
  }
}`,
  },
  {
    id: 'tpl-github-actions',
    title: 'GitHub Actions CI/CD — Test → CVE Scan → Docker Build → Canary Rollout',
    category: 'github-actions',
    language: 'yaml',
    description:
      'End-to-end automated pipeline enforcing unit/integration tests, Trivy container vulnerability blocking, immutable SHA tags, and progressive Canary rollout.',
    code: `name: Production CI/CD & Canary Rollout

on:
  push:
    branches: [main]

permissions:
  id-token: write # OIDC keyless cloud auth (no static AWS/GCP secrets)
  contents: read

jobs:
  test-and-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npm run lint && npm test

  build-and-deploy:
    needs: test-and-scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build immutable container image
        run: docker build -t $REGISTRY/payment-api:\${{ github.sha }} .
      - name: Block Critical/High CVEs with Trivy
        uses: aquasecurity/trivy-action@0.24.0
        with:
          image-ref: \${{ env.REGISTRY }}/payment-api:\${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: 1
      - name: Push & Trigger 5% -> 25% -> 100% Canary Rollout
        run: |
          docker push $REGISTRY/payment-api:\${{ github.sha }}
          kubectl argo rollouts set image payment-api \\
            api=$REGISTRY/payment-api:\${{ github.sha }} -n prod
          kubectl argo rollouts status payment-api -n prod --timeout 10m`,
  },
  {
    id: 'tpl-k8s-ha',
    title: 'Kubernetes Deployment + HPA + Zero-Trust NetworkPolicy',
    category: 'kubernetes-ha',
    language: 'yaml',
    description:
      'Hardened non-root stateless service manifest with multi-AZ topology spread, readiness probes, HorizontalPodAutoscaler, and strict NetworkPolicy.',
    code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-api
  namespace: prod
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 25% }
  selector:
    matchLabels: { app: payment-api }
  template:
    metadata:
      labels: { app: payment-api }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector: { matchLabels: { app: payment-api } }
      containers:
        - name: api
          image: registry.internal/payment-api:v2.14.0
          ports: [{ containerPort: 8080 }]
          securityContext:
            runAsNonRoot: true
            readOnlyRootFilesystem: true
            allowPrivilegeEscalation: false
          resources:
            requests: { cpu: "500m", memory: "512Mi" }
            limits: { cpu: "1500m", memory: "1Gi" }
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
            initialDelaySeconds: 5
            periodSeconds: 5
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: payment-api-hpa
  namespace: prod
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: payment-api }
  minReplicas: 4
  maxReplicas: 40
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }`,
  },
];
