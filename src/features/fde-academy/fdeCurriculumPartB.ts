import type { FdeAssessmentQuestion, FdeFieldScenario, FdePhase } from './fdeCurriculumTypes';

export const FDE_PHASES_PART_B: FdePhase[] = [
  {
    id: 'fde-phase-5',
    number: 5,
    title: 'Cloud, Private VPC & Air-Gapped Ops',
    subtitle: 'Deploy securely inside strict enterprise VPCs, Kubernetes clusters, and air-gapped networks.',
    levelBand: 'Advanced',
    outcome: 'Package a zero-egress, mTLS-secured, Helm-deployable field stack that passes CISO review on the first pass.',
    lessons: [
      {
        id: 'fde-vpc-privatelink-egress',
        title: 'Customer VPC Peering, PrivateLink & Zero-Egress Networking',
        level: 'Advanced',
        durationMin: 40,
        summary: 'Connect customer data sources and SaaS control planes cleanly without ever exposing databases to the public internet.',
        customerScenario: 'A bank prohibits outbound `0.0.0.0/0` internet traffic from its analytics VPC. Your app must talk to internal Postgres, S3, and an approved LLM proxy strictly over private IPs.',
        whyItMatters: 'Networking blocks kill more go-lives than app bugs. Fluent CIDR, DNS, NAT, and PrivateLink debugging sets senior FDEs apart.',
        architectureFlow: 'Customer VPC → Interface Endpoint (PrivateLink) → Security Group Allowlist (TCP 443/5432) → Private DNS Zone → Internal Service',
        practicalSteps: [
          'Check CIDR overlap BEFORE proposing VPC peering (PrivateLink avoids overlapping CIDR pain completely!).',
          'Configure split-horizon private DNS so endpoints resolve to private RFC-1918 IPs inside the VPC.',
          'Pin egress rules to exact DNS/ports and route approved external API calls through a logged egress proxy.',
          'Verify connectivity step-by-step: DNS (`dig`) → TCP (`nc -zv`) → TLS cert chain → app auth.',
        ],
        codeSnippet: {
          label: 'vpc-diag.sh',
          language: 'bash',
          code: `# 4-step layered VPC connectivity check inside a restricted customer subnet
dig +short db.internal.corp
nc -zv -w 3 db.internal.corp 5432
openssl s_client -connect llm-proxy.internal.corp:443 -servername llm-proxy.internal.corp </dev/null | grep -E "Verify return code|subject="
curl -sS -o /dev/null -w "HTTP %{http_code} in %{time_total}s\n" https://llm-proxy.internal.corp/healthz`,
        },
        tradeoffs: [
          'PrivateLink handles overlapping customer CIDRs cleanly and scales to hundreds of tenants, at slightly higher hourly endpoint cost than peering.',
          'Zero-egress raises security posture dramatically; mirror all dependencies internally before launch.',
        ],
        pitfalls: [
          'Assuming a timeout is an app bug when a Security Group or NACL silently drops packets.',
          'Hardcoding public Docker Hub / npm / HuggingFace download URLs inside startup scripts.',
        ],
        deliverable: 'PrivateLink Architecture Diagram + Port/CIDR Firewall Sheet + 4-Step Diag Script.',
        tags: ['vpc', 'privatelink', 'networking'],
        linkedGameScenarioId: 'fde-airgap-vpc-cutover',
        check: {
          question: 'Why is AWS PrivateLink / GCP Private Service Connect often preferred over VPC peering when deploying into many customer VPCs?',
          options: [
            'It removes TLS encryption',
            'It avoids IP CIDR block overlap conflicts and enforces one-way private service exposure',
            'It makes containers run without memory limits',
          ],
          correctIndex: 1,
          explanation: 'Enterprise VPCs frequently reuse `10.0.0.0/16` ranges; PrivateLink works cleanly even when CIDRs overlap.',
        },
      },
      {
        id: 'fde-containers-k8s-helm',
        title: 'Docker, Kubernetes & Helm Field Packaging',
        level: 'Advanced',
        durationMin: 40,
        summary: 'Ship reproducible, non-root, pinned-digest Helm charts with clean readiness probes, resource budgets, and fast rollbacks.',
        customerScenario: 'Your deployment ran cleanly on your laptop, then entered `CrashLoopBackOff` and `OOMKilled` inside the customer’s OpenShift cluster.',
        whyItMatters: 'Field packaging must work reproducibly across EKS, GKE, AKS, and OpenShift without manual SSH patching.',
        architectureFlow: 'Multi-Stage Non-Root Image → Digest Pin + SBOM Scan → Helm Values (env/secrets/resources) → Readiness/Liveness Probes → Canary Rollout',
        practicalSteps: [
          'Build minimal multi-stage images running as a non-root UID with read-only root filesystem where possible.',
          'Set explicit CPU/memory `requests` and `limits` to prevent OOMKills and noisy-neighbor throttling.',
          'Separate `readinessProbe` (stop sending traffic while warming/overloaded) from `livenessProbe` (restart deadlocked process).',
          'Never use `:latest` image tags—pin immutable SHA-256 digests so rollbacks are 100% deterministic.',
        ],
        codeSnippet: {
          label: 'deployment-excerpt.yaml',
          language: 'yaml',
          code: `securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  readOnlyRootFilesystem: true
resources:
  requests: { cpu: "250m", memory: "512Mi" }
  limits:   { cpu: "1000m", memory: "1Gi" }
readinessProbe:
  httpGet: { path: /readyz, port: 3000 }
  initialDelaySeconds: 5
  periodSeconds: 10
livenessProbe:
  httpGet: { path: /healthz, port: 3000 }
  initialDelaySeconds: 20
  periodSeconds: 20`,
        },
        tradeoffs: [
          'Read-only root FS breaks sloppy libraries writing to `/tmp`; mount an explicit `emptyDir` at `/tmp` cleanly.',
          'Tight memory limits prevent node eviction while risking OOMKill if batch peak sizes aren’t profiled.',
        ],
        pitfalls: [
          'Checking external DB health inside `livenessProbe` (one brief DB blip restarts EVERY pod simultaneously!).',
          'Running containers as root (rejected instantly by OpenShift / strict EKS admission controllers).',
        ],
        deliverable: 'Hardened Helm Chart (Values, Probes, Non-Root SecurityContext, Digest Pinning).',
        tags: ['kubernetes', 'helm', 'docker'],
        linkedGameScenarioId: 'fde-airgap-vpc-cutover',
        check: {
          question: 'Why should `livenessProbe` NOT fail when a downstream database briefly stalls?',
          options: [
            'Because Kubernetes ignores liveness probes',
            'Because failing liveness restarts healthy pods, triggering a cascading restart storm during a transient DB blip; use readinessProbe for traffic draining instead',
            'Because databases never stall',
          ],
          correctIndex: 1,
          explanation: 'Readiness removes a pod from the load balancer safely; liveness restarts a broken process.',
        },
      },
      {
        id: 'fde-airgapped-compliance',
        title: 'Air-Gapped Deployments, PII Redaction & Compliance',
        level: 'Advanced',
        durationMin: 40,
        summary: 'Bundle offline artifacts with SBOM signatures, enforce mTLS, rotate secrets automatically, and redact PII for SOC2/HIPAA/GDPR.',
        customerScenario: 'A defense/regulated hospital customer gives you an offline jump-box, demands signed SBOM reports, zero hardcoded credentials, and automatic SSN/email scrubbing in logs.',
        whyItMatters: 'Regulated industries are where FDEs create the highest defensible impact—and security shortcuts are instant career/contract blockers.',
        architectureFlow: 'Signed Offline Bundle (Images + Wheels + Models) → SBOM/CVE Scan → Private Mirror → KMS/Vault Secrets → PII Redaction Middleware → Audit Archive',
        practicalSteps: [
          'Generate an SBOM (Syft/Trivy) and ship offline tarballs for container images, model weights, and lockfiles.',
          'Inject credentials exclusively via Vault / AWS Secrets Manager / K8s CSI driver—rotate without pod restarts.',
          'Scrub emails, SSNs, phone numbers, and Bearer tokens centrally inside your structured logger middleware.',
          'Support GDPR "right to be forgotten" by storing reversible PII maps in one isolated table keyed by `subject_id`.',
        ],
        codeSnippet: {
          label: 'pii-redact.ts',
          language: 'ts',
          code: `const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi;
const SSN_RE = /\\b\\d{3}-\\d{2}-\\d{4}\\b/g;
const BEARER_RE = /Bearer\\s+[A-Za-z0-9._-]+/gi;

export function redactForLogs(input: string): string {
  return input
    .replace(EMAIL_RE, '[REDACTED_EMAIL]')
    .replace(SSN_RE, '[REDACTED_SSN]')
    .replace(BEARER_RE, 'Bearer [REDACTED_TOKEN]');
}`,
        },
        tradeoffs: [
          'Air-gapped updates take longer to ship, so design clean monthly signed release bundles with automated checksum verification.',
          'Strict regex redaction can mask harmless numeric IDs; use field-name allowlists for structured JSON logs whenever possible.',
        ],
        pitfalls: [
          'Dumping raw LLM prompts containing customer PII straight into third-party observability SaaS tools.',
          'Forgetting to revoke temporary FDE onboarding credentials after go-live.',
        ],
        deliverable: 'Signed Offline Bundle Checklist + Log Redaction Middleware + Secret Rotation Runbook.',
        tags: ['air-gap', 'compliance', 'soc2', 'pii'],
        check: {
          question: 'Where should PII redaction live so developers cannot accidentally leak sensitive data in logs or traces?',
          options: [
            'Relied on manually inside every individual console.log call',
            'Centralized inside the structured logger/telemetry pipeline using allowlists and redaction filters',
            'Inside browser CSS styles',
          ],
          correctIndex: 1,
          explanation: 'Centralized redaction prevents one rushed debug log during a P0 incident from creating a compliance breach.',
        },
      },
    ],
  },
  {
    id: 'fde-phase-6',
    number: 6,
    title: 'Observability, SRE & Live Incident Command',
    subtitle: 'Instrument telemetry, detect silent drift, and lead calm war-room recoveries.',
    levelBand: 'Advanced',
    outcome: 'Ship golden-signal dashboards, burn-rate alerts, feature-flag kill switches, and a blameless postmortem template.',
    lessons: [
      {
        id: 'fde-otel-slos-drift',
        title: 'OpenTelemetry Traces, SLOs & Silent Data Drift Alerts',
        level: 'Advanced',
        durationMin: 35,
        summary: 'Link frontend clicks, API spans, SQL queries, and AI token costs via one `trace_id`, plus catch silent freshness/drift failures before the CEO does.',
        customerScenario: 'The app returns HTTP 200 all week, yet recommendation accuracy quietly collapsed after a vendor changed currency codes from `USD` to `US$`.',
        whyItMatters: 'HTTP uptime alone hides broken customer outcomes. FDEs monitor business invariants and data freshness alongside latency and errors.',
        architectureFlow: 'OTel Context (`trace_id`, `tenant_id`) → Logs + Metrics + Traces → SLO Burn-Rate Alert → Business/Drift Monitor → Pager Runbook',
        practicalSteps: [
          'Emit JSON logs containing `trace_id`, `tenant_id`, `route`, `status`, and `latency_ms` on every request.',
          'Define 4 golden signals + 2 customer business signals (e.g., "records synced <15m", "citation rate >95%").',
          'Alert on SLO burn rate (actionable!) rather than noisy CPU spikes that cause alert fatigue.',
          'Track null-rate, schema-drift, and distribution-shift alerts on every external customer feed.',
        ],
        codeSnippet: {
          label: 'slo-log.ts',
          language: 'ts',
          code: `export function emitRequestMetric(evt: {
  traceId: string; tenantId: string; route: string; status: number; durationMs: number;
  aiTokensIn?: number; aiTokensOut?: number;
}) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level: evt.status >= 500 ? 'error' : 'info', ...evt }));
}`,
        },
        tradeoffs: [
          '100% trace sampling helps debugging small customer pilots; switch to tail-based sampling (100% errors + slow requests) at high volume.',
          'Tight drift alerts catch bugs early while needing rolling baselines to avoid Monday-morning volume false alarms.',
        ],
        pitfalls: [
          'Alerting only on HTTP 500s while completely ignoring empty batches or stale data.',
          'Putting high-cardinality `user_id` values directly into Prometheus metric labels (memory explosion!).',
        ],
        deliverable: 'Customer SLO Dashboard Spec + Structured Logging Helper + Drift Alert Rules.',
        tags: ['otel', 'sre', 'slos', 'drift'],
        check: {
          question: 'Why should you avoid placing raw `user_id` or `request_id` values inside Prometheus metric labels?',
          options: [
            'Prometheus cannot handle strings',
            'Unbounded high-cardinality labels explode time-series memory; put IDs inside logs/traces instead',
            'It slows down DNS resolution',
          ],
          correctIndex: 1,
          explanation: 'Metrics are for low-cardinality aggregates (route, status class, tenant tier); logs and traces hold high-cardinality request details.',
        },
      },
      {
        id: 'fde-live-incident-triage',
        title: 'War-Room Incident Triage & Blameless Postmortems',
        level: 'Advanced',
        durationMin: 35,
        summary: 'Mitigate customer outages fast using feature flags, crisp stakeholder comms, rollback-first instincts, and root-cause prevention.',
        customerScenario: 'It is 8:55 AM Monday during peak store opening and a new deploy doubles checkout latency. The VP is pinging Slack every 2 minutes.',
        whyItMatters: 'Calm, structured leadership during a P0 incident earns deeper customer trust than a dozen smooth demos.',
        architectureFlow: 'Acknowledge (2m) → Assign IC + Comms Lead → Stop Bleeding (Rollback/Flag) → Verify Recovery → 5-Whys Postmortem → Guardrail Action',
        practicalSteps: [
          'Stop the bleeding FIRST (rollback deploy or toggle kill-switch flag) before spending 40 minutes reading stack traces.',
          'Send scheduled status updates every 15 minutes: Impact, What We’re Doing, Next Update Time.',
          'Capture exact timeline timestamps, root cause, detection gap, and permanent preventive tests in a blameless postmortem.',
          'Never blame an individual—"why did the system allow this bug to reach prod?" creates lasting reliability.',
        ],
        codeSnippet: {
          label: 'postmortem.md',
          language: 'bash',
          code: `# Incident Summary: [P0] Elevated Latency on Tenant Checkout (2025-05-12)
# Impact: 14% of requests >3s between 08:52-09:09 UTC (17 mins)
# Mitigation: Toggled feature flag 'rag_reranker_v2' OFF in 90s; latency recovered
# Root Cause: Missing GIN index on new tenant_id filter triggered full-table scan
# Follow-ups: (1) EXPLAIN gate in CI, (2) Synthetic 200 RPS canary load test`,
        },
        tradeoffs: [
          'Instant rollback pauses the new feature briefly, saving the customer’s peak revenue window.',
          'Over-communicating clearly during outages prevents executive panic and duplicate Slack threads.',
        ],
        pitfalls: [
          'Debugging forward on production under panic instead of rolling back to the last known good digest.',
          'Closing a P0 ticket without adding an automated regression test or alert.',
        ],
        deliverable: 'Incident Comms Template + Rollback Playbook + Blameless Postmortem Example.',
        tags: ['incident', 'postmortem', 'rollback'],
        check: {
          question: 'When a brand-new release causes a P0 outage during peak traffic, what should almost always be your FIRST technical action?',
          options: [
            'Refactor the module live in production',
            'Roll back to the last known-good version or toggle the feature flag off to stop customer impact first',
            'Delete the database logs',
          ],
          correctIndex: 1,
          explanation: 'Mitigate first, diagnose second. Restoring customer service rapidly is the Incident Commander’s #1 priority.',
        },
      },
      {
        id: 'fde-scale-cost-tuning',
        title: 'Scale Bottlenecks, Connection Pooling & AI FinOps',
        level: 'Advanced',
        durationMin: 35,
        summary: 'Diagnose N+1 queries, DB pool exhaustion, cache stampedes, and runaway LLM token bills before enterprise expansion multiplies traffic 20×.',
        customerScenario: 'Pilot worked smoothly for 30 users; when the customer rolls out to 3,000 staff, Postgres hits `too many clients` and monthly LLM spend spikes from $400 to $28,000.',
        whyItMatters: 'Gross margin and scaling readiness decide whether a successful pilot turns into a profitable multi-year enterprise contract.',
        architectureFlow: 'Profile Real Bottleneck → Fix N+1 / Add Composite Index → Add PgBouncer Pool → Cache/Coalesce Hot Reads → Route Small/Large Models',
        practicalSteps: [
          'Run `EXPLAIN (ANALYZE, BUFFERS)` on top-5 slow queries before guessing optimizations.',
          'Place PgBouncer (transaction pooling) in front of Postgres whenever serverless/multi-pod replicas scale horizontally.',
          'Add single-flight caching + TTL jitter to absorb hot thundering-herd misses.',
          'Track per-tenant AI cost per resolved task; cut spend 60–80% with prompt caching, smaller classifiers, and token caps.',
        ],
        codeSnippet: {
          label: 'model-router.ts',
          language: 'ts',
          code: `export function selectModelTier(task: { complexity: 'classify' | 'extract' | 'synthesize'; promptTokens: number }) {
  if (task.complexity === 'classify' || task.complexity === 'extract') {
    return { tier: 'fast-small', maxOutputTokens: 400, estCostMultiplier: 1 };
  }
  if (task.promptTokens > 12_000) {
    return { tier: 'long-context-cached', maxOutputTokens: 1200, estCostMultiplier: 4 };
  }
  return { tier: 'frontier-reasoning', maxOutputTokens: 1500, estCostMultiplier: 8 };
}`,
        },
        tradeoffs: [
          'Caching slashes latency and LLM spend dramatically, requiring careful tenant/ACL cache keying.',
          'PgBouncer transaction pooling boosts concurrency 10× while forbidding bare session `SET` statements.',
        ],
        pitfalls: [
          'Scaling API pods from 4 to 40 without a DB connection pooler (melts Postgres immediately!).',
          'Sending every yes/no classification call to the most expensive frontier model.',
        ],
        deliverable: 'Capacity Scaling Plan + Top-5 EXPLAIN Audit + Per-Tenant AI Unit Cost Sheet.',
        tags: ['scale', 'pgbouncer', 'finops'],
        check: {
          question: 'What happens if you autoscale a stateless API from 5 to 60 pods against a Postgres DB without PgBouncer?',
          options: [
            'Postgres automatically becomes infinitely fast',
            'Each pod opens its own connection pool and exhausts `max_connections`, crashing requests with connection errors',
            'Memory usage drops to zero',
          ],
          correctIndex: 1,
          explanation: 'A pooler like PgBouncer multiplexes thousands of app connections safely onto a small, tuned set of active DB backends.',
        },
      },
    ],
  },
  {
    id: 'fde-phase-7',
    number: 7,
    title: 'Productization, Enablement & Exec Delivery',
    subtitle: 'Turn field wins into scalable platform primitives, self-sufficient customers, and renewals.',
    levelBand: 'Staff/Lead',
    outcome: 'Write an RFC converting a bespoke field module into a core product feature, plus an exec ROI readout.',
    lessons: [
      {
        id: 'fde-custom-to-platform',
        title: 'From Custom Field Hack to Core Platform Primitive',
        level: 'Staff/Lead',
        durationMin: 35,
        summary: 'Recognize repeatable patterns across 2–3 customers and extract clean, configurable abstractions back into the main product.',
        customerScenario: 'You built custom invoice-matching glue for Customer A. Now Customers B and C ask for 80% of the same logic with different field names.',
        whyItMatters: 'If FDEs only ship bespoke forks, the company becomes a low-margin agency. Extracting reusable primitives is how FDEs compound leverage.',
        architectureFlow: 'Spot Repeat Pattern (Rule of 2–3) → Separate Core Engine vs Tenant Config → Write 2-Page RFC → Feature-Flag Rollout → Retire Fork',
        practicalSteps: [
          'Wait until 2–3 real customers need a workflow before generalizing (avoid premature abstract frameworks).',
          'Push customer-specific field mappings, thresholds, and branding into declarative JSON/YAML config.',
          'Partner with core Product & SWE via a concise RFC: problem, evidence from N accounts, API contract, migration plan.',
          'Measure success by deleting the custom branch once the customer runs cleanly on the core feature.',
        ],
        codeSnippet: {
          label: 'tenant-adapter-config.yaml',
          language: 'yaml',
          code: `# Same core matching engine powers 3 customers via declarative config (zero code forks!)
tenant_id: acme-freight
source_mapping:
  order_id: "VBELN"
  amount_cents: "NETWR * 100"
  currency: "WAERK"
approval_threshold_cents: 250000
escalation_channel: "#ops-approvals"`,
        },
        tradeoffs: [
          'Config-driven primitives cost extra design thought up front, then cut onboarding time for Customer #4 from 6 weeks to 2 days.',
          'Too much generic config becomes a hard-to-debug mini-programming language—keep config flat and typed.',
        ],
        pitfalls: [
          'Copy-pasting customer repos (`app-acme`, `app-globex`) until bugfixes require 5 separate cherry-picks.',
          'Over-abstracting a speculative platform before verifying a second customer actually needs it.',
        ],
        deliverable: '2-Page Productization RFC + Declarative Tenant Config Schema.',
        tags: ['productization', 'rfc', 'architecture'],
        check: {
          question: 'When is the ideal time to generalize a customer-specific FDE feature into a reusable core platform capability?',
          options: [
            'Before talking to a single customer',
            'When 2–3 real customers show overlapping need so the abstraction is grounded in real patterns',
            'Never—always maintain permanent customer forks',
          ],
          correctIndex: 1,
          explanation: 'The "Rule of 2–3" prevents both premature over-engineering and unmaintainable customer fork sprawl.',
        },
      },
      {
        id: 'fde-customer-enablement',
        title: 'Runbooks, Champion Enablement & Graceful Handoff',
        level: 'Staff/Lead',
        durationMin: 30,
        summary: 'Make customer engineers self-sufficient with crisp ops runbooks, live shadowing, and clean ownership boundaries.',
        customerScenario: 'Your 90-day deployment ends Friday. If you leave without training their admins and handing over clear playbooks, every minor alert escalates back to your phone.',
        whyItMatters: 'Great FDEs measure success by how smoothly the customer thrives AFTER you rotate to the next deployment.',
        architectureFlow: 'Write Living Runbook → Record 5-Min Loom Walkthroughs → Reverse-Shadow Customer Admin → Verify Escalation Matrix → Rotate Cleanly',
        practicalSteps: [
          'Document the top 10 operational tasks: rotate secret, replay failed batch, add user group, rollback release.',
          'Run a reverse-shadow session: let the customer’s engineer execute a recovery drill while you only observe.',
          'Identify 2 internal customer champions who can onboard new team members organically.',
          'Define a crystal-clear RACI escalation boundary between Customer IT, Support, and Core Engineering.',
        ],
        codeSnippet: {
          label: 'runbook-checklist.yaml',
          language: 'yaml',
          code: `runbook_top_actions:
  - task: "Replay failed SFTP batch"
    cmd: "fde-cli replay --batch-id <id> --dry-run"
    owner: customer-data-eng
  - task: "Rollback Helm release"
    cmd: "helm rollback copilot 0 --namespace prod-fde"
    owner: customer-sre
  - task: "Emergency AI source kill-switch"
    cmd: "fde-cli source disable --id sharepoint-exec"
    owner: customer-security`,
        },
        tradeoffs: [
          'Spending the final week writing runbooks delays new feature tickets slightly while saving months of surprise support calls.',
          'Reverse shadowing surfaces hidden knowledge gaps immediately.',
        ],
        pitfalls: [
          'Leaving tribal knowledge exclusively inside your own head or private Slack DMs.',
          'Sending a 60-page PDF nobody opens instead of a 1-page tested command playbook.',
        ],
        deliverable: '1-Page Ops Runbook + Reverse-Shadow Sign-Off Sheet + RACI Matrix.',
        tags: ['enablement', 'runbooks', 'handoff'],
        check: {
          question: 'What is the most reliable way to verify a customer team is genuinely ready to operate your deployment independently?',
          options: [
            'Email them a 50-page PDF manual',
            'Run a reverse-shadow drill where THEIR engineer handles a staged failure using the runbook while you observe',
            'Tell them everything never breaks',
          ],
          correctIndex: 1,
          explanation: 'Reverse-shadow drills immediately uncover missing permissions, unclear steps, or undocumented dependencies.',
        },
      },
      {
        id: 'fde-exec-storytelling-roi',
        title: 'Executive Readouts, ROI Proof & Scope Diplomacy',
        level: 'Staff/Lead',
        durationMin: 30,
        summary: 'Communicate quantified business impact to VP/C-suite buyers and push back constructively on scope creep without losing trust.',
        customerScenario: 'The COO asks for 4 unscheduled features 10 days before launch while simultaneously asking the CFO why this project deserves next year’s budget.',
        whyItMatters: 'Senior FDEs protect delivery dates AND earn renewals by translating latency, eval scores, and uptime into dollars and hours saved.',
        architectureFlow: 'Lead with Baseline vs Current Metric → Show 1 Live Real Workflow → Call Out Top Risk + Mitigation → Propose Next-Phase ROI',
        practicalSteps: [
          'Open every exec review with 3 numbers: Baseline → Current → Dollar/Hours Impact (skip low-level stack jargon).',
          'Use "Yes, AND let’s swap": never say bare "No"—offer clear scope/date trade-offs so the sponsor chooses intentionally.',
          'Demo a real end-to-end operator win rather than 15 isolated chart screenshots.',
          'End with a concrete decision ask (unblock firewall, approve v2 pilot site, renew annual seat expansion).',
        ],
        codeSnippet: {
          label: 'exec-readout.md',
          language: 'bash',
          code: `# Q2 Exec Readout — Dispatch Copilot (14 Clinics)
# 1. Impact: Manual overrides dropped 64% (140 -> 50/day), saving ~410 ops hrs/month
# 2. Quality: 94.1% faithfulness on 150-case golden eval; 0 ACL leaks; 99.94% uptime
# 3. Ask: Approve PrivateLink expansion to remaining 12 sites (target go-live: July 15)`,
        },
        tradeoffs: [
          'Transparently sharing known limitations builds long-term credibility over overselling perfection.',
          'Quantified trade-offs empower executives to make fast, smart prioritization calls.',
        ],
        pitfalls: [
          'Presenting Kubernetes pod logs and embedding dimensions to a CFO who cares about cost savings and risk.',
          'Silently absorbing scope creep until the entire launch slips.',
        ],
        deliverable: '5-Slide Executive ROI Readout + Trade-Off Decision Memo.',
        tags: ['leadership', 'roi', 'communication'],
        check: {
          question: 'How should a senior FDE respond when a sponsor requests a big new feature 10 days before launch?',
          options: [
            'Say yes silently and pull all-nighters shipping untested code',
            'Present clear options: ship core on time and put the new request in Phase 2, OR swap an equal-sized v1 item / move the date',
            'Ignore the email until after launch',
          ],
          correctIndex: 1,
          explanation: 'Transparent trade-off framing protects engineering quality while letting the executive own business prioritization.',
        },
      },
    ],
  },
  {
    id: 'fde-phase-8',
    number: 8,
    title: 'FDE Interviews & Capstone Rollout',
    subtitle: 'Ace Palantir / OpenAI / Scale-style FDE interviews and execute a 30-60-90 enterprise rollout.',
    levelBand: 'Staff/Lead · Capstone',
    outcome: 'Master the 4 core FDE interview rounds and complete an end-to-end 30-60-90 day deployment blueprint.',
    lessons: [
      {
        id: 'fde-interview-cases',
        title: 'FDE Interview Playbook: Decomposition, Coding, AI & Customer Cases',
        level: 'Staff/Lead',
        durationMin: 40,
        summary: 'Prepare for the 4 signature FDE interview styles: messy data coding, open-ended decomposition, production AI eval case, and customer conflict.',
        customerScenario: 'Your interviewer says: "A hospital gives you messy hourly CSVs and wants an anomaly dashboard + AI triage assistant in 2 weeks. Drive the room for 45 minutes."',
        whyItMatters: 'FDE interviews reward structured ambiguity resolution, pragmatic coding, security instinct, and crisp communication—not just textbook trivia.',
        architectureFlow: 'Clarify Goal & Users (5m) → Data & Security Risks (7m) → Thin V1 Architecture (12m) → Failure Modes & Evals (10m) → Rollout & Metrics (6m)',
        practicalSteps: [
          'In decomposition rounds, ask about success metric, data owner, compliance, and day-1 operator workflow BEFORE drawing boxes.',
          'In practical coding rounds, handle dirty inputs (nulls, duplicates, bad dates, unsorted streams) cleanly and write 2 edge-case tests.',
          'In AI case rounds, ALWAYS cover retrieval precision, ACL pre-filtering, prompt-injection defense, HITL, evals, and unit cost.',
          'In behavioral rounds, narrate STAR stories showing customer empathy, fast iteration under fire, and saying no diplomatically.',
        ],
        codeSnippet: {
          label: 'fde-interview-rubric.ts',
          language: 'ts',
          code: `export const FDE_INTERVIEW_CHECKLIST = [
  'Clarified measurable outcome + daily operator persona before designing',
  'Flagged messy data, idempotency, retries, and schema drift upfront',
  'Addressed SSO/RBAC/RLS/ACL-before-LLM security boundaries naturally',
  'Proposed a 48h vertical slice with golden evals & observability',
  'Articulated rollback plan, handoff runbook & productization path',
];`,
        },
        tradeoffs: [
          'Pragmatic working v1 + explicit scale path beats over-engineered distributed diagrams that ignore customer timelines.',
          'Asking 3 sharp clarifying questions beats rushing into 30 minutes of guessing.',
        ],
        pitfalls: [
          'Treating an FDE decomposition prompt like a pure Big-Tech 10M-QPS URL-shortener drill while ignoring data messiness and compliance.',
          'Forgetting to mention how you measure whether the solution actually worked for the customer.',
        ],
        deliverable: 'Personal 4-Story FDE STAR Bank + Timed 45-Minute Case Script.',
        tags: ['interview', 'decomposition', 'career'],
        check: {
          question: 'What is the strongest opening move in an open-ended FDE decomposition interview?',
          options: [
            'Immediately start writing a Kubernetes YAML file',
            'Clarify the target user, measurable business outcome, upstream data realities, and security/compliance constraints before sketching the v1 slice',
            'Ask for the answer key',
          ],
          correctIndex: 1,
          explanation: 'Strong FDEs anchor technical design to real business goals, messy source data, and deployment constraints first.',
        },
      },
      {
        id: 'fde-capstone-rollout',
        title: 'Capstone: 30-60-90 Day Enterprise Deployment Blueprint',
        level: 'Staff/Lead',
        durationMin: 45,
        summary: 'Synthesize every phase—discovery, ontology, RLS, ACL-safe RAG, PrivateLink, SLOs, exec ROI, and handoff—into one complete field plan.',
        customerScenario: 'You are lead FDE deploying an AI Operations Copilot for a 5,000-employee regulated manufacturer with SAP, SharePoint, Okta, and strict zero-egress AWS VPCs.',
        whyItMatters: 'Having one repeatable 30-60-90 blueprint turns chaotic first weeks into calm, repeatable enterprise execution.',
        architectureFlow: 'Days 1–30: Discovery + 48h Slice + InfoSec + Raw Ingestion → Days 31–60: Ontology + SSO/RLS + ACL-RAG + Evals → Days 61–90: VPC Cutover + SLOs + ROI + Handoff',
        practicalSteps: [
          'Days 1–30 (Prove Value): shadow operators, start InfoSec/VPC paperwork Day 1, ship vertical slice on real sample rows, lock v1 metrics.',
          'Days 31–60 (Harden Core): wire CDC/idempotent ingestion, ontology views, Okta SSO + RLS, ACL-trimmed hybrid RAG, 100-row CI eval gate.',
          'Days 61–90 (Scale & Hand Over): cut over inside PrivateLink VPC with Helm + canary flags, OTel drift alerts, reverse-shadow runbook drill, exec ROI readout + RFC for core platform.',
          'Practice ALL 3 FDE Crisis Sims in the Games Arcade to test your instincts under live fire!',
        ],
        codeSnippet: {
          label: 'rollout-30-60-90.yaml',
          language: 'yaml',
          code: `days_1_to_30:  ["Shadow ops", "Kick off InfoSec/VPC", "48h real-data slice", "Charter & metric lock"]
days_31_to_60: ["Idempotent CDC + DQ gates", "Okta SSO + Postgres RLS", "ACL-trimmed hybrid RAG", "Golden eval CI gate"]
days_61_to_90: ["Zero-egress PrivateLink Helm", "OTel + drift alerts", "Reverse-shadow runbook", "Exec ROI + Platform RFC"]`,
        },
        tradeoffs: [
          'Front-loading security and data contracts makes Days 1–14 feel methodical while guaranteeing smooth Days 60–90 production launch.',
        ],
        pitfalls: [
          'Treating go-live as the finish line instead of building runbooks, monitoring, and the productization handoff.',
        ],
        deliverable: 'Complete 30-60-90 Day Enterprise FDE Deployment Portfolio Document.',
        tags: ['capstone', 'rollout', 'enterprise'],
        linkedGameScenarioId: 'fde-rag-acl-leak',
        check: {
          question: 'Which milestone belongs in Days 1–30 of an enterprise FDE rollout?',
          options: [
            'Decommissioning the legacy team without training them',
            'Operator shadowing, initiating InfoSec/VPC approvals, and shipping a real-data vertical slice tied to one measurable metric',
            'Rewriting the company’s entire ERP from scratch',
          ],
          correctIndex: 1,
          explanation: 'Days 1–30 unlock access, de-risk security lead times, and prove tangible workflow value fast.',
        },
      },
    ],
  },
];

export const FDE_FIELD_SIMULATOR_SCENARIOS: FdeFieldScenario[] = [
  {
    id: 'sim-erp-drift',
    title: 'Corrupted Legacy ERP Sync',
    customer: 'Global Freight Co. (14 hubs)',
    urgency: 'P0',
    situation: 'SAP renamed a CSV header and uploaded yesterday’s file twice. Nightly dashboards are down 18% and ops is escalating.',
    options: [
      {
        id: 'opt-patch-live',
        label: 'Hot-patch parser straight in prod & rerun TRUNCATE',
        detail: 'Fastest keyboard action, skips staging and raw archive.',
        deltas: { trust: -15, velocity: 5, security: -10, productization: -15 },
        outcome: 'Fixing one column broke two others; without staging or raw backups you wiped another hour of live metrics.',
      },
      {
        id: 'opt-quarantine-upsert',
        label: 'Restore raw archive, enable DQ circuit breaker & versioned upsert',
        detail: 'Halt promotion on >15% row delta, map alias in config, replay idempotently.',
        deltas: { trust: 25, velocity: 10, security: 15, productization: 25 },
        outcome: 'Data restored cleanly in 18 minutes, duplicate uploads safely ignored, and the header alias becomes reusable config!',
        isOptimal: true,
      },
      {
        id: 'opt-blame-vendor',
        label: 'Freeze sync and email vendor to revert their format',
        detail: 'Avoids code changes until vendor replies.',
        deltas: { trust: -20, velocity: -15, security: 0, productization: -5 },
        outcome: 'Dashboards stay stale for 3 days while the COO loses faith in your team’s ownership.',
      },
    ],
  },
  {
    id: 'sim-rag-leak',
    title: 'AI Copilot Leaking Executive Docs',
    customer: 'Horizon BioLabs (Pilot)',
    urgency: 'P0',
    situation: 'An intern saw confidential bonus slides in RAG results. The CISO threatens to kill the pilot in 30 minutes.',
    options: [
      {
        id: 'opt-prompt-warn',
        label: 'Add "NEVER reveal executive compensation" to system prompt',
        detail: '5-minute text edit, no index changes.',
        deltas: { trust: -30, velocity: 10, security: -35, productization: -10 },
        outcome: 'Red-team bypasses the prompt in 20 seconds via indirect summarization. Pilot suspended immediately.',
      },
      {
        id: 'opt-killswitch-acl',
        label: 'Disable SharePoint folder kill-switch + add DB-level ACL pre-filter & tenant-scoped cache',
        detail: 'Quarantine untagged docs now, enforce principal overlap before top-K, run leakage eval.',
        deltas: { trust: 30, velocity: 10, security: 35, productization: 20 },
        outcome: 'Bleeding stopped in 60 seconds. CISO reviews the failing→passing leakage eval and approves pilot expansion!',
        isOptimal: true,
      },
      {
        id: 'opt-postfilter-only',
        label: 'Retrieve top-K globally, then strip restricted chunks via regex in the UI',
        detail: 'Keeps vector index untouched while filtering displayed citations.',
        deltas: { trust: -15, velocity: 0, security: -25, productization: -10 },
        outcome: 'The LLM already saw the confidential slide before post-filtering, so its summarized answer still leaked salary figures!',
      },
    ],
  },
  {
    id: 'sim-scope-creep',
    title: 'Last-Minute Scope Creep Before Board Demo',
    customer: 'Meridian Health',
    urgency: 'P1',
    situation: '10 days before launch, the sponsor asks for 3 brand-new executive dashboards while refusing to move the date.',
    options: [
      {
        id: 'opt-silent-yes',
        label: 'Say "sure!" and cut QA/evals to squeeze all 3 in',
        detail: 'Pleases the room today, risks major bugs on stage.',
        deltas: { trust: -15, velocity: -5, security: -20, productization: -15 },
        outcome: 'Demo crashes on live hospital data because skipping evals hid a broken filter.',
      },
      {
        id: 'opt-hard-no',
        label: 'Reject all 3 outright citing the signed statement of work',
        detail: 'Protects engineering sprint capacity with zero compromise.',
        deltas: { trust: -20, velocity: 5, security: 0, productization: -5 },
        outcome: 'Launch happens on time, but the executive sponsor feels unheard and stalls the expansion renewal.',
      },
      {
        id: 'opt-tradeoff-memo',
        label: 'Show ROI baseline + propose "Ship V1 Core on time; add top 1 dashboard in Week 2 OR swap scope"',
        detail: 'Give sponsor clear trade-off ownership backed by operator metrics.',
        deltas: { trust: 25, velocity: 15, security: 15, productization: 20 },
        outcome: 'Sponsor appreciates your realism, picks the single highest-value dashboard for Phase 2, and v1 launches flawlessly!',
        isOptimal: true,
      },
    ],
  },
  {
    id: 'sim-vpc-egress',
    title: 'Zero-Egress Private VPC Cutover',
    customer: 'Apex Capital Bank',
    urgency: 'P1',
    situation: 'Pods hit `ImagePullBackOff` inside the bank’s locked subnet because Docker Hub egress is blocked.',
    options: [
      {
        id: 'opt-open-nat',
        label: 'Ask NetOps to open 0.0.0.0/0 public egress temporarily',
        detail: 'Quick shortcut that violates banking compliance.',
        deltas: { trust: -25, velocity: -10, security: -40, productization: -10 },
        outcome: 'InfoSec immediately rejects the ticket and triggers a 3-week security re-audit.',
      },
      {
        id: 'opt-scp-nodes',
        label: 'SSH into worker nodes and manually `docker load` unsigned tarballs',
        detail: 'Bypasses egress without touching firewall rules.',
        deltas: { trust: -10, velocity: -5, security: -25, productization: -20 },
        outcome: 'Pods start once, then crash immediately on autoscaling or node replacement with zero audit provenance.',
      },
      {
        id: 'opt-private-mirror',
        label: 'Mirror digest-pinned SBOM-scanned images into private ECR via PrivateLink',
        detail: 'Zero public internet required; repeatable offline Helm chart.',
        deltas: { trust: 25, velocity: 15, security: 30, productization: 25 },
        outcome: 'Pods go Ready cleanly in 4 minutes, and the signed offline bundle becomes your standard enterprise installer!',
        isOptimal: true,
      },
    ],
  },
];

export const FDE_FINAL_ASSESSMENT: FdeAssessmentQuestion[] = [
  {
    q: 'Why must document ACL filtering execute inside the retrieval query BEFORE top-K scoring in enterprise RAG?',
    options: ['To save CSS bandwidth', 'Prompt-only instructions can be bypassed; unauthorized chunks must never enter the LLM context', 'To avoid creating indexes'],
    answer: 1,
    explanation: 'Once secret text enters the LLM prompt, prompt injection or indirect summarization can leak it.',
  },
  {
    q: 'Which Postgres setting prevents tenant-context leakage when running RLS behind PgBouncer transaction pooling?',
    options: ['Bare session `SET app.tenant_id`', 'Transaction-local `SET LOCAL` / `set_config(..., true)` inside BEGIN/COMMIT', 'Disabling SSL'],
    answer: 1,
    explanation: 'Pooled connections are reused across tenants; transaction-local settings reset automatically at COMMIT/ROLLBACK.',
  },
  {
    q: 'What is the #1 reason to archive raw customer CSV/webhook payloads unmodified in object storage before parsing?',
    options: ['To reduce CPU speed', 'To allow deterministic replay/backfill after fixing parser bugs or changing business rules', 'To bypass schemas'],
    answer: 1,
    explanation: 'Immutable bronze storage makes recovery and auditing safe when vendor formats drift.',
  },
  {
    q: 'During a P0 latency outage caused by a brand-new release, what comes FIRST?',
    options: ['Debug line-by-line on prod for an hour', 'Rollback or toggle off the feature flag to restore customer service, then diagnose', 'Delete monitoring alerts'],
    answer: 1,
    explanation: 'Stop customer impact first, run root-cause analysis once traffic is healthy.',
  },
  {
    q: 'When should an FDE turn a customer-specific integration into a reusable core platform primitive?',
    options: ['Before talking to any customer', 'When 2–3 real customers share the pattern, driven by declarative config', 'Never'],
    answer: 1,
    explanation: 'The Rule of 2–3 balances velocity against premature abstraction and fork sprawl.',
  },
  {
    q: 'Why does keyset pagination using `(updated_at, id)` beat `WHERE updated_at > last_ts` for incremental ERP sync?',
    options: ['It hides deleted columns', 'It prevents silently skipping rows that share the exact same timestamp across page boundaries', 'It removes indexes'],
    answer: 1,
    explanation: 'Adding a unique tie-breaker `id` guarantees zero gaps and zero duplicates.',
  },
  {
    q: 'Which Kubernetes probe should remove an overloaded pod from load balancer traffic WITHOUT restarting its process?',
    options: ['livenessProbe', 'readinessProbe', 'startupProbe only'],
    answer: 1,
    explanation: 'Readiness gates traffic routing; liveness restarts a deadlocked container.',
  },
  {
    q: 'What proves a customer operations team is truly ready for FDE handoff?',
    options: ['Sending a 60-page PDF manual', 'A reverse-shadow drill where customer engineers recover a staged failure using the runbook', 'Disabling alerts'],
    answer: 1,
    explanation: 'Hands-on reverse shadowing catches missing permissions and unclear steps before you rotate off.',
  },
];
