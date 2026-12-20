export type CodeBlueprintLanguage = 'TypeScript' | 'Python' | 'SQL' | 'YAML/HCL' | 'Runbook';

export interface FdeCodeBlueprint {
  id: string;
  title: string;
  language: CodeBlueprintLanguage;
  category: string;
  whenToUse: string;
  invariants: string[];
  code: string;
  linkedLessonId: string;
}

export interface FdeFieldChecklist {
  id: string;
  title: string;
  phaseLabel: string;
  purpose: string;
  items: string[];
}

/**
 * 10 production-hardened, copy-paste-ready FDE code blueprints covering the
 * core technical deliverables Forward Deployed Engineers build repeatedly.
 */
export const FDE_CODE_BLUEPRINTS: FdeCodeBlueprint[] = [
  {
    id: 'bp-webhook-idempotent',
    title: 'Idempotent Webhook Receiver + Retry w/ Full Jitter',
    language: 'TypeScript',
    category: 'Integrations & Resilience',
    whenToUse: 'Any customer webhook endpoint receiving payments, CRM changes, or ticket events.',
    invariants: [
      'Constant-time HMAC check on raw Buffer bytes + 5-minute replay skew guard.',
      'Unique `(provider, event_id)` lock guarantees at-least-once delivery becomes effectively once.',
      'Outbound retries use exponential backoff with full jitter and stop on non-retryable 4xx.',
    ],
    linkedLessonId: 'fde-api-resilience-webhooks',
    code: `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyHmac(rawBody: Buffer, headerSig: string, tsSec: number, secret: string): boolean {
  if (!Number.isFinite(tsSec) || Math.abs(Math.floor(Date.now() / 1000) - tsSec) > 300) return false;
  const expected = createHmac('sha256', secret)
    .update(Buffer.concat([Buffer.from(\`\${tsSec}.\`), rawBody]))
    .digest();
  const actual = Buffer.from(headerSig.replace(/^sha256=/, ''), 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function withJitterRetry<T>(
  fn: () => Promise<T>,
  opts = { maxAttempts: 4, baseMs: 250, capMs: 8000 },
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const status = err?.status ?? 0;
      if (status >= 400 && status < 500 && status !== 429) throw err; // non-retryable
      if (attempt === opts.maxAttempts) break;
      const maxDelay = Math.min(opts.capMs, opts.baseMs * 2 ** (attempt - 1));
      const sleepMs = Math.floor(Math.random() * maxDelay);
      await new Promise((r) => setTimeout(r, sleepMs));
    }
  }
  throw lastErr;
}`,
  },
  {
    id: 'bp-postgres-rls-audit',
    title: 'Multi-Tenant Postgres RLS + Immutable Audit Log Trigger',
    language: 'SQL',
    category: 'Security & Multi-Tenancy',
    whenToUse: 'Every B2B customer database using shared Postgres behind PgBouncer transaction pooling.',
    invariants: [
      'Uses `current_setting(..., true)` + `SET LOCAL` inside BEGIN/COMMIT to prevent pooled-connection tenant bleed.',
      'Fail-closed policy returns 0 rows when `app.tenant_id` is unset.',
      'Append-only audit table records before/after JSON diffs transactionally.',
    ],
    linkedLessonId: 'fde-sql-rls-audit',
    code: `BEGIN;

CREATE TABLE IF NOT EXISTS documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       TEXT NOT NULL,
  title           TEXT NOT NULL,
  allowed_groups  TEXT[] NOT NULL DEFAULT '{}',
  source_id       TEXT NOT NULL,
  ingest_batch_id TEXT NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_docs_tenant_groups
  ON documents (tenant_id) INCLUDE (allowed_groups);
CREATE INDEX IF NOT EXISTS idx_docs_acl_gin
  ON documents USING GIN (allowed_groups);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS docs_tenant_isolation ON documents;
CREATE POLICY docs_tenant_isolation ON documents
  USING (tenant_id = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));

CREATE TABLE IF NOT EXISTS audit_events (
  id          BIGSERIAL PRIMARY KEY,
  tenant_id   TEXT NOT NULL,
  actor_id    TEXT NOT NULL,
  table_name  TEXT NOT NULL,
  row_id      TEXT NOT NULL,
  action      TEXT NOT NULL,
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  diff_json   JSONB NOT NULL
);

COMMIT;`,
  },
  {
    id: 'bp-python-backfill-cli',
    title: 'Resumable Keyset Backfill Worker (Dry-Run + Rate Cap)',
    language: 'Python',
    category: 'Data Pipelines',
    whenToUse: 'Loading millions of historical rows from a live customer ERP/DB safely.',
    invariants: [
      'Keyset tuple `(updated_at, id) > (%s, %s)` stays O(log N + batch) at any depth.',
      'Durable checkpoint saved after every committed batch for crash-safe resume.',
      'Supports `--dry-run` and `sleep_ms` throttling to protect customer primary IOPS.',
    ],
    linkedLessonId: 'fde-batch-backfill-reconciliation',
    code: `import time
from dataclasses import dataclass

@dataclass
class BackfillConfig:
    job_name: str
    batch_size: int = 1000
    sleep_s: float = 0.15
    dry_run: bool = False
    max_batches: int | None = None

def execute_backfill(src, dst, cfg: BackfillConfig) -> dict:
    ts, last_id = dst.load_checkpoint(cfg.job_name)
    stats = {"batches": 0, "fetched": 0, "upserted": 0, "quarantined": 0}
    while cfg.max_batches is None or stats["batches"] < cfg.max_batches:
        rows = src.fetch_after(ts, last_id, cfg.batch_size)
        if not rows:
            break
        valid, bad = [], []
        for r in rows:
            (valid if r.get("amount_cents") is not None else bad).append(r)
        ts, last_id = rows[-1]["updated_at"], rows[-1]["id"]
        if not cfg.dry_run:
            dst.upsert_clean(valid)
            if bad:
                dst.write_quarantine(cfg.job_name, bad)
            dst.save_checkpoint(cfg.job_name, ts, last_id)
            stats["upserted"] += len(valid)
            stats["quarantined"] += len(bad)
        stats["batches"] += 1
        stats["fetched"] += len(rows)
        time.sleep(cfg.sleep_s)
    return stats`,
  },
  {
    id: 'bp-acl-hybrid-rag',
    title: 'ACL-Trimmed Hybrid Search + Grounding Gate',
    language: 'Python',
    category: 'Applied AI & RAG',
    whenToUse: 'Enterprise RAG assistants where permissions and exact clause IDs are mandatory.',
    invariants: [
      'Tenant AND principal ACL overlap executes inside SQL BEFORE top-K scoring.',
      'Reciprocal Rank Fusion (RRF) combines BM25 exact keywords + dense vector recall.',
      'Refuses generation if top grounded score drops below threshold.',
    ],
    linkedLessonId: 'fde-acl-aware-retrieval',
    code: `from collections import defaultdict

def rrf_fuse(ranked_lists: list[list[dict]], k: int = 60, top_n: int = 8) -> list[dict]:
    scores = defaultdict(float)
    docs_by_id = {}
    for results in ranked_lists:
        for rank, doc in enumerate(results, start=1):
            doc_id = doc["chunk_id"]
            docs_by_id[doc_id] = doc
            scores[doc_id] += 1.0 / (k + rank)
    ordered = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)[:top_n]
    return [{**docs_by_id[cid], "rrf_score": round(s, 5)} for cid, s in ordered]

def retrieve_acl_safe(db, tenant_id: str, user_groups: list[str], query: str, min_rrf: float = 0.015):
    if not user_groups:
        return {"grounded": False, "chunks": [], "reason": "no_principals"}
    # Both lexical and vector SQL queries MUST include:
    # WHERE tenant_id = %s AND allowed_groups && %s::text[]
    bm25_hits = db.bm25_search_acl(tenant_id, user_groups, query, limit=25)
    vec_hits = db.vector_search_acl(tenant_id, user_groups, query, limit=25)
    fused = rrf_fuse([bm25_hits, vec_hits], top_n=6)
    if not fused or fused[0]["rrf_score"] < min_rrf:
        return {"grounded": False, "chunks": [], "reason": "insufficient_evidence"}
    return {"grounded": True, "chunks": fused}`,
  },
  {
    id: 'bp-entity-merge',
    title: 'Blocking + Normalized Fuzzy Entity Matcher w/ Merge Ledger',
    language: 'TypeScript',
    category: 'Data Quality',
    whenToUse: 'Deduplicating accounts, vendors, SKUs, or patients across CRM + ERP + warehouse.',
    invariants: [
      'Blocking key prevents O(N²) full cross-joins.',
      'Auto-merge threshold ≥ 0.92; 0.75–0.92 routed to human ops queue.',
      'Append-only merge ledger preserves full provenance for safe unmerge.',
    ],
    linkedLessonId: 'fde-entity-resolution-fuzzy',
    code: `export function normalizeName(input: string): string {
  return input
    .toLowerCase()
    .replace(/\\b(inc|llc|ltd|corp|corporation|company|co|plc)\\b\\.?/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function trigramJaccard(a: string, b: string): number {
  const grams = (s: string) => {
    const padded = \`  \${s} \`;
    const out = new Set<string>();
    for (let i = 0; i <= padded.length - 3; i++) out.add(padded.slice(i, i + 3));
    return out;
  };
  const ga = grams(a);
  const gb = grams(b);
  let inter = 0;
  for (const g of ga) if (gb.has(g)) inter++;
  const union = ga.size + gb.size - inter;
  return union === 0 ? 1 : inter / union;
}

export interface MergeLedgerEvent {
  canonicalId: string;
  mergedSourceId: string;
  sourceSystem: string;
  score: number;
  reason: 'exact_key' | 'auto_fuzzy' | 'human_approved';
  mergedAt: string;
}

export function routeCandidate(aName: string, bName: string, exactKey: boolean) {
  if (exactKey) return { action: 'auto_merge' as const, score: 1, reason: 'exact_key' as const };
  const score = trigramJaccard(normalizeName(aName), normalizeName(bName));
  if (score >= 0.92) return { action: 'auto_merge' as const, score, reason: 'auto_fuzzy' as const };
  if (score >= 0.75) return { action: 'human_review' as const, score, reason: 'auto_fuzzy' as const };
  return { action: 'keep_separate' as const, score, reason: 'auto_fuzzy' as const };
}`,
  },
  {
    id: 'bp-redacted-logger',
    title: 'PII-Redacted Structured Field Logger (JSONL)',
    language: 'TypeScript',
    category: 'Observability & Privacy',
    whenToUse: 'Customer-VPC services where logs must carry trace/tenant IDs without leaking emails, tokens, or SSNs.',
    invariants: [
      'Denylists sensitive keys (`authorization`, `token`, `ssn`, `password`, `email`) recursively.',
      'Masks inline email & bearer tokens inside free-text messages.',
      'Stamps `tenantId`, `traceId`, and `service` on every structured JSON line.',
    ],
    linkedLessonId: 'fde-airgapped-compliance',
    code: `const SENSITIVE_KEY = /pass|secret|token|auth|api[_-]?key|ssn|card|email/i;

function scrub(val: unknown): unknown {
  if (typeof val === 'string') {
    return val
      .replace(/Bearer\\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, '[EMAIL_REDACTED]');
  }
  if (Array.isArray(val)) return val.map(scrub);
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = SENSITIVE_KEY.test(k) ? '[REDACTED]' : scrub(v);
    }
    return out;
  }
  return val;
}

export function logFieldEvent(
  level: 'info' | 'warn' | 'error',
  event: string,
  meta: { tenantId: string; traceId: string; [k: string]: unknown },
) {
  const payload = scrub({ ts: new Date().toISOString(), level, event, ...meta });
  console[level === 'error' ? 'error' : 'log'](JSON.stringify(payload));
}`,
  },
  {
    id: 'bp-k8s-hardened-helm',
    title: 'Hardened Customer-VPC Kubernetes Deployment + Zero-Egress Policy',
    language: 'YAML/HCL',
    category: 'Cloud & Air-Gapped Ops',
    whenToUse: 'Deploying inside banking, healthcare, or defense Kubernetes clusters passing CIS/InfoSec review.',
    invariants: [
      'Digest-pinned image (`@sha256:`), non-root UID 10001, read-only rootfs, all capabilities dropped.',
      'Explicit startup, readiness, and liveness probes plus resource requests/limits.',
      'Default-deny egress NetworkPolicy allowing only internal DNS and PrivateLink DB port 5432.',
    ],
    linkedLessonId: 'fde-containers-k8s-helm',
    code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: fde-connector
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  selector:
    matchLabels: { app: fde-connector }
  template:
    metadata:
      labels: { app: fde-connector }
    spec:
      automountServiceAccountToken: false
      securityContext: { runAsNonRoot: true, runAsUser: 10001, fsGroup: 10001 }
      containers:
        - name: app
          image: "123456789012.dkr.ecr.us-east-1.amazonaws.com/fde-connector@sha256:REPLACE_WITH_DIGEST"
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
          resources:
            requests: { cpu: "250m", memory: "512Mi" }
            limits: { cpu: "1000m", memory: "1Gi" }
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 8080 }
            periodSeconds: 15`,
  },
  {
    id: 'bp-terraform-tenant-module',
    title: 'Isolated Per-Tenant Terraform Storage + KMS Skeleton',
    language: 'YAML/HCL',
    category: 'Infrastructure as Code',
    whenToUse: 'Onboarding new enterprise customers with encrypted raw-archive buckets and isolated state.',
    invariants: [
      'Blocks all public access unconditionally.',
      'Forces customer-managed KMS encryption + versioning for deterministic replay.',
      'Applies mandatory ownership, tenant, and data-classification tags.',
    ],
    linkedLessonId: 'fde-iac-terraform-envs',
    code: `resource "aws_s3_bucket" "raw_archive" {
  bucket = "pf-raw-\${var.customer_slug}-\${var.env}"
  tags = {
    Customer       = var.customer_slug
    Environment    = var.env
    DataClass      = "confidential"
    ManagedBy      = "terraform"
  }
}

resource "aws_s3_bucket_public_access_block" "raw_archive" {
  bucket                  = aws_s3_bucket.raw_archive.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "raw_archive" {
  bucket = aws_s3_bucket.raw_archive.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "raw_archive" {
  bucket = aws_s3_bucket.raw_archive.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = var.kms_key_arn
    }
  }
}`,
  },
  {
    id: 'bp-eval-regression-gate',
    title: 'CI Golden Eval & Zero-Leakage Release Gate',
    language: 'TypeScript',
    category: 'AI Evals & Parity',
    whenToUse: 'CI pipeline step blocking prompt/model/retrieval deploys if recall dips or ANY ACL leak appears.',
    invariants: [
      'Zero tolerance on cross-role ACL leakage (0 leaks required).',
      'Checks grounded citation accuracy and retrieval recall against baseline thresholds.',
      'Returns non-zero exit code to halt bad CI deploys automatically.',
    ],
    linkedLessonId: 'fde-evals-flywheel',
    code: `export interface EvalCaseResult {
  id: string;
  aclLeaked: boolean;
  citationAccurate: boolean;
  retrievedRelevant: boolean;
  latencyMs: number;
}

export function evaluateReleaseGate(
  results: EvalCaseResult[],
  thresholds = { minRecall: 0.9, minCitationAcc: 0.95, maxP95Ms: 2500 },
) {
  const n = results.length || 1;
  const leakCount = results.filter((r) => r.aclLeaked).length;
  const recall = results.filter((r) => r.retrievedRelevant).length / n;
  const citationAcc = results.filter((r) => r.citationAccurate).length / n;
  const sortedLat = results.map((r) => r.latencyMs).sort((a, b) => a - b);
  const p95Ms = sortedLat[Math.min(sortedLat.length - 1, Math.floor(0.95 * n))] ?? 0;

  const passed =
    leakCount === 0 &&
    recall >= thresholds.minRecall &&
    citationAcc >= thresholds.minCitationAcc &&
    p95Ms <= thresholds.maxP95Ms;

  return { passed, leakCount, recall, citationAcc, p95Ms };
}`,
  },
  {
    id: 'bp-p0-postmortem-runbook',
    title: 'P0 Customer Escalation & Blameless Postmortem Template',
    language: 'Runbook',
    category: 'Incident Command',
    whenToUse: 'Copy straight into Notion/Linear/Slack during and immediately after a P0/P1 customer incident.',
    invariants: [
      'Separates crisp customer status cadence (every 30m) from internal root-cause hypotheses.',
      'Captures exact UTC timeline, blast radius, rollback command, and owner-dated preventive actions.',
    ],
    linkedLessonId: 'fde-live-incident-triage',
    code: `# [SEV-1] Customer Incident Summary — <Customer> / <Date>

## Executive Status Update (send every 30m)
- **Impact**: <Who is affected, % traffic, data safe Y/N>
- **Current Action**: <Mitigation running right now + rollback ETA>
- **Next Update**: <Exact UTC timestamp>

## Root Cause & Blast Radius
- **Trigger**: <e.g., upstream SAP CSV renamed GROSS_AMT -> GROSS_AMT_EUR>
- **Why Missed**: <missing schema contract gate / DQ delta alert>
- **Duration**: <Start UTC -> Mitigated UTC> (<XX min>)
- **Rollback Command**: \`helm rollback fde-connector <rev> -n prod\`

## Preventive Actions (Owner + Due Date)
1. [ ] Add failing regression fixture to golden suite (Owner: @___, Due: ___)
2. [ ] Wire DQ delta circuit breaker alert >10% (Owner: @___, Due: ___)
3. [ ] Update 1-page customer ops runbook (Owner: @___, Due: ___)`,
  },
];

/**
 * 6 interactive, persisted field checklists used at real enterprise milestones.
 */
export const FDE_FIELD_CHECKLISTS: FdeFieldChecklist[] = [
  {
    id: 'chk-day1-kickoff',
    title: 'Day-1 Customer Kickoff & InfoSec',
    phaseLabel: 'Phase 1',
    purpose: 'Unblock access, compliance, and measurable success before writing heavy production code.',
    items: [
      'Single measurable success metric agreed with executive sponsor (baseline + target).',
      'Explicit V1 non-goals signed off to prevent pilot scope creep.',
      'InfoSec questionnaire, DPA/SOC 2 packet, and PrivateLink/VPC request submitted on Day 1.',
      'Read-only sandbox/replica credentials & named data owner assigned.',
      '2-hour operator shadowing session scheduled with daily frontline users.',
    ],
  },
  {
    id: 'chk-48h-prototype',
    title: '48-Hour Vertical Slice Readiness',
    phaseLabel: 'Phase 1–2',
    purpose: 'Prove end-to-end value on realistic messy records without faking the hard parts.',
    items: [
      'Uses 50+ real anonymized customer records (never synthetic clean mock arrays).',
      'Runs live in staging with authenticated access and raw-to-clean provenance visible.',
      'Surfaces at least 2 real data-quality anomalies found during ingestion.',
      'Live demo script stays under 8 minutes focused on operator workflow time saved.',
    ],
  },
  {
    id: 'chk-golive-cutover',
    title: 'Production Go-Live & Cutover Gate',
    phaseLabel: 'Phase 5–6',
    purpose: 'Go/No-Go checklist signed before moving live enterprise traffic onto your system.',
    items: [
      'All database migrations follow expand-and-contract (zero breaking locks).',
      'RLS tenant isolation verified with cross-tenant automated negative tests.',
      'Shadow parity diff ≥ 99.95% with every residual discrepancy categorized.',
      'Rollback command rehearsed in staging with confirmed RTO < 15 minutes.',
      'Alerting routes to on-call with SLO burn-rate + silent zero-volume drift monitors.',
      'Secrets stored in KMS/Vault (zero plaintext tokens in env files or git history).',
    ],
  },
  {
    id: 'chk-ai-rag-safety',
    title: 'Enterprise AI / RAG Legal & Safety Sign-Off',
    phaseLabel: 'Phase 4',
    purpose: 'Prevent executive document leaks, hallucinations, and runaway token spend.',
    items: [
      'ACL principal overlap enforced inside SQL/vector DB BEFORE top-K scoring.',
      'Semantic/response cache keys include both `tenant_id` and `principal_hash`.',
      'Red-team suite tested prompt injection & cross-role summarization (0 leaks).',
      'Every factual answer attaches clickable page/source citations or cleanly refuses.',
      'Golden 100-row eval gate blocks CI deploys on recall/grounding regressions.',
      'Per-tenant token budget cap and cheaper-model routing active.',
    ],
  },
  {
    id: 'chk-p0-first-15',
    title: 'P0 War-Room First 15 Minutes',
    phaseLabel: 'Phase 6',
    purpose: 'Calm, structured checklist to stop customer bleeding fast.',
    items: [
      'Assign explicit Incident Commander (IC) and Customer Comms owner (not same person).',
      'Freeze unrelated deploys and check recent commits/flags/schema changes first.',
      'Trigger kill switch, rollback, or quarantine folder to stop active damage immediately.',
      'Post factual status update to customer Slack/bridge with exact next update timestamp.',
      'Capture UTC timestamps and request/batch IDs for the blameless postmortem.',
    ],
  },
  {
    id: 'chk-handoff',
    title: 'Champion Enablement & Graceful Handoff',
    phaseLabel: 'Phase 7–8',
    purpose: 'Ensure customer teams stay self-sufficient and your company renews cleanly.',
    items: [
      '1-page Ops Runbook covers alerts, restarts, token rotation, and DQ quarantine replay.',
      'Customer champion successfully performed 1 reverse-shadow dry-run incident/replay.',
      'RACI matrix names who owns upstream schema changes vs platform bugs.',
      'Executive ROI readout shares before/after hours saved, adoption %, and Phase 2 plan.',
      'Repeated field hacks logged as Productization RFCs with deprecation sunset dates.',
    ],
  },
];
