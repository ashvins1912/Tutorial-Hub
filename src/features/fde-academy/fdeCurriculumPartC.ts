import type {
  FdeAssessmentQuestion,
  FdeFieldScenario,
  FdeLesson,
  FdePhase,
} from './fdeCurriculumTypes';

/**
 * Extra gap-filling lessons inserted into existing Phases 1, 2, 5, and 8
 * so every single phase covers theory → execution → edge-case recovery.
 */
export const FDE_EXTRA_LESSONS_BY_PHASE: Record<string, FdeLesson[]> = {
  'fde-phase-1': [
    {
      id: 'fde-stakeholder-shadowing-notes',
      title: 'Operator Shadowing & Tribal-Knowledge Extraction',
      level: 'Beginner',
      durationMin: 25,
      summary:
        'Turn messy spreadsheets, Slack rituals, and unwritten operator exceptions into clear, testable system specifications.',
      customerScenario:
        'A regional operations manager swears their routing workflow is "simple 3-step triage," yet watching two coordinators for 90 minutes reveals 14 color-coded Excel rules, two phone escalations, and a Friday cutoff override.',
      whyItMatters:
        'Enterprise requirements rarely fail because of missing syntax—they fail because specs describe how leadership wishes the process worked instead of how operators actually keep the lights on.',
      architectureFlow:
        'Observe Live Task (no leading Qs) → Capture Input/Rule/Exception → Map Decision Table → Rank by Cost/Frequency → Validate with 10 Real Historical Cases',
      practicalSteps: [
        'Record concrete artifacts (redacted screenshots, real ticket IDs, Excel formulas) rather than paraphrases.',
        'Ask "what happened the last time this broke on Friday afternoon?" to surface hidden edge cases immediately.',
        'Write rules as deterministic `IF condition THEN action ELSE escalate_to` rows with an explicit owner per row.',
        'Quantify volume and minutes spent per exception so V1 automates the top 80% and routes the messy 20% cleanly to humans.',
      ],
      codeSnippet: {
        label: 'Structured Shadowing Log (YAML spec)',
        language: 'yaml',
        code: `workflow: freight_exception_triage
observed_role: Regional Dispatcher
volume_per_day: 140
rules:
  - id: R01_temperature_breach
    when: "cargo_class == 'cold_chain' && temp_delta_c > 2.0"
    action: page_on_call_qa
    sla_minutes: 15
    source_artifact: "sheet_red_highlight_col_G"
  - id: R02_missing_customs_code
    when: "is_international && hs_code == null"
    action: hold_dispatch_queue_broker
    frequency_pct: 18
  - id: R03_unknown_edge_case
    when: "fallback"
    action: route_human_review_with_raw_payload`,
      },
      tradeoffs: [
        'Shadowing costs 1–2 half-days up front but eliminates weeks of rework after demo day.',
        'Over-documenting rare 0.1% exceptions slows V1; route them to a safe human queue first.',
      ],
      pitfalls: [
        'Building solely off a VP’s whiteboard diagram without watching the frontline operator click through real work.',
        'Forgetting to record who owns approvals when two departments disagree on a business rule.',
      ],
      deliverable: 'Observed Decision Table + Exception Frequency Sheet signed off by the lead operator.',
      tags: ['discovery', 'shadowing', 'specs', 'requirements'],
      check: {
        question: 'Which question most reliably uncovers hidden tribal-knowledge exceptions during operator shadowing?',
        options: [
          'Do you like our UI colors?',
          'Walk me through the last messy case that forced you to bend the usual rule on a Friday.',
          'Can you email us a high-level vision slide deck?',
        ],
        correctIndex: 1,
        explanation:
          'Concrete recent exceptions immediately reveal undocumented overrides, spreadsheets, and escalation paths.',
      },
    },
  ],
  'fde-phase-2': [
    {
      id: 'fde-batch-backfill-reconciliation',
      title: 'Resumable Historical Backfills & Production-Safe Throttling',
      level: 'Intermediate',
      durationMin: 35,
      summary:
        'Load years of customer history safely without crashing production databases, losing progress mid-run, or duplicating rows.',
      customerScenario:
        'To launch your anomaly detector, you must backfill 48 million historical invoices from the customer’s live Oracle/Postgres primary during business hours without raising DB CPU above 10%.',
      whyItMatters:
        'A naive `SELECT * FROM invoices` locks pages, saturates read IOPS, and fails 6 hours in with zero checkpoint—forcing you to restart from row 1 and angering their DBA.',
      architectureFlow:
        'Read Replica (preferred) → Keyset Cursor `(updated_at, id)` → Bounded Chunk (500–2k) → Dry-Run Parity Check → Upsert + Save Checkpoint → Throttle Sleep',
      practicalSteps: [
        'Use keyset pagination (`WHERE (updated_at, id) > (:ts, :id)`) instead of `OFFSET`, which degrades linearly to O(N²).',
        'Persist the last committed cursor in a durable `backfill_checkpoints` table after every single chunk.',
        'Support `--dry-run` and `--max-rps` / `--chunk-size` CLI flags so DBAs can approve and dial throughput live.',
        'Track `fetched_count`, `inserted_count`, `skipped_count`, and `quarantined_count`, then reconcile source vs target sums.',
      ],
      codeSnippet: {
        label: 'Resumable Keyset Backfill Loop (Python)',
        language: 'python',
        code: `import time

def run_backfill(src_conn, dst_conn, batch_size=1000, sleep_s=0.15, dry_run=False):
    cursor_ts, cursor_id = load_checkpoint(dst_conn, job_name="invoices_v1")
    totals = {"fetched": 0, "upserted": 0}
    while True:
        rows = src_conn.execute(
            """
            SELECT id, updated_at, tenant_id, amount_cents, status
            FROM invoices
            WHERE (updated_at, id) > (%s, %s)
            ORDER BY updated_at ASC, id ASC
            LIMIT %s
            """,
            (cursor_ts, cursor_id, batch_size),
        ).fetchall()
        if not rows:
            break
        totals["fetched"] += len(rows)
        cursor_ts, cursor_id = rows[-1]["updated_at"], rows[-1]["id"]
        if not dry_run:
            upsert_batch(dst_conn, rows)
            save_checkpoint(dst_conn, "invoices_v1", cursor_ts, cursor_id)
            totals["upserted"] += len(rows)
        time.sleep(sleep_s)  # Protect customer DB IOPS
    return totals`,
      },
      tradeoffs: [
        'Smaller throttled chunks take longer wall-clock time but keep customer production latency flat.',
        'Keyset pagination requires a matching composite index `(updated_at, id)` on the source or replica.',
      ],
      pitfalls: [
        'Using `LIMIT 1000 OFFSET 20000000` which forces the source DB to scan and discard millions of rows per batch.',
        'Skipping reconciliation sums (`COUNT(*)` and `SUM(amount_cents)`) after the backfill finishes.',
      ],
      deliverable: 'Resumable Backfill CLI with `--dry-run`, Checkpoint Table, Rate Cap, and Parity Report.',
      tags: ['backfill', 'keyset-pagination', 'etl', 'reconciliation'],
      check: {
        question: 'Why must FDEs use keyset pagination `(updated_at, id) > (:ts, :id)` instead of `OFFSET` for 48M-row backfills?',
        options: [
          'OFFSET is not valid SQL syntax',
          'OFFSET scans and discards every prior row per page, spiking source DB CPU and IOPS',
          'Keyset pagination removes the need for checkpoints',
        ],
        correctIndex: 1,
        explanation:
          'Keyset pagination seeks straight to the next index tuple in O(log N + batch_size) time regardless of backfill depth.',
      },
    },
  ],
  'fde-phase-5': [
    {
      id: 'fde-disaster-recovery-backups',
      title: 'Disaster Recovery Drills, RTO/RPO & Safe Cutover Rehearsals',
      level: 'Advanced',
      durationMin: 35,
      summary:
        'Prove your customer deployment can actually recover from corruption, bad migrations, or regional loss before signing the SLA.',
      customerScenario:
        'Enterprise legal signs off only after your team demonstrates RTO < 30 minutes and RPO < 5 minutes in writing—and their CISO asks for timestamped evidence of a real restore drill.',
      whyItMatters:
        'An untested backup is just optimism. Running a timed restore rehearsal catches missing KMS permissions, stale schema scripts, and broken DNS cutovers before a real outage does.',
      architectureFlow:
        'Continuous WAL/PITR Snapshots + Encrypted Cross-Region Copy → Restore to Clean Staging VPC → Run Smoke/Integrity Checks → Measure Actual RTO/RPO → Record Evidence',
      practicalSteps: [
        'Define numeric RPO (max acceptable data loss) and RTO (max downtime) with the customer sponsor before launch.',
        'Encrypt snapshots with customer-managed KMS keys and test cross-account/role restore permissions quarterly.',
        'Script an automated post-restore smoke test checking login, row counts, RLS isolation, and RAG ACL enforcement.',
        'Practice the rollback path for every release before cutting production DNS or traffic weights.',
      ],
      codeSnippet: {
        label: 'DR Restore Verification Script (Bash)',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
TARGET_DB="\${1:?Provide restored staging DB URL}"
echo "[1/4] Checking Postgres connectivity & PITR timestamp..."
psql "$TARGET_DB" -c "SELECT pg_last_xact_replay_timestamp();"
echo "[2/4] Verifying core row counts & no negative balances..."
psql "$TARGET_DB" -v ON_ERROR_STOP=1 -c "
  DO \$\$ BEGIN
    IF (SELECT count(*) FROM tenants) = 0 THEN RAISE EXCEPTION 'tenants empty'; END IF;
    IF EXISTS (SELECT 1 FROM invoices WHERE amount_cents < 0) THEN RAISE EXCEPTION 'corrupt amount'; END IF;
  END \$\$;
"
echo "[3/4] Checking RLS is enabled on tenant tables..."
psql "$TARGET_DB" -c "SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname='public' AND tablename IN ('documents','invoices');"
echo "[4/4] DR smoke suite PASSED."`,
      },
      tradeoffs: [
        'Multi-region active-active dramatically lowers RTO but multiplies cost and split-brain complexity; warm standby + PITR satisfies most B2B SLAs.',
        'Frequent automated drills add modest staging spend but cut real P0 recovery time from hours to minutes.',
      ],
      pitfalls: [
        'Backing up Postgres while forgetting object-storage PDFs, vector indexes, or encryption key aliases.',
        'Assuming `restore` succeeded just because the cloud console turned green without running app-level integrity checks.',
      ],
      deliverable: 'Signed RTO/RPO Sheet + Automated Post-Restore Smoke Script + Timed Drill Evidence Log.',
      tags: ['dr', 'rto-rpo', 'backups', 'cutover', 'sre'],
      check: {
        question: 'What proves a customer backup meets a 30-minute RTO SLA?',
        options: [
          'Turning on automatic nightly snapshots in the console',
          'Completing a timed restore into a clean environment and passing app/data integrity smoke tests in under 30 minutes',
          'Storing CSV copies on an engineer’s laptop',
        ],
        correctIndex: 1,
        explanation:
          'Only an end-to-end timed restore with verified data, permissions, and app connectivity proves real RTO/RPO compliance.',
      },
    },
  ],
  'fde-phase-8': [
    {
      id: 'fde-live-coding-field-kit',
      title: 'Live Debugging & Safe Patching in Unfamiliar Customer Repos',
      level: 'Intermediate',
      durationMin: 30,
      summary:
        'Navigate a 200k-line legacy codebase fast, reproduce bugs deterministically, and ship minimal reversible patches under pressure.',
      customerScenario:
        'You join a customer screen-share with a 500 error in their custom Python/TS connector repo that you have never seen before. You have 45 minutes to isolate root cause and ship a safe fix.',
      whyItMatters:
        'Unlike greenfield interviews, FDE coding happens inside inherited repos with partial tests, pinned legacy packages, and tight blast-radius constraints.',
      architectureFlow:
        'Reproduce via Minimal Failing Input → Binary-Search Logs/Traces → Write Regression Test First → Apply Smallest Safe Patch → Feature-Flag + Rollback Plan',
      practicalSteps: [
        'Start from the failing request ID/error stack and locate entry route → service → external boundary in under 5 minutes.',
        'Write a standalone unit/CLI reproduction fixture before touching production logic.',
        'Keep diffs surgical: do not reformat unrelated files or upgrade dependencies during a hotfix.',
        'Document root cause, blast radius, and exact rollback command directly inside the PR description.',
      ],
      codeSnippet: {
        label: 'Fast Unfamiliar-Repo Triage Commands (Bash)',
        language: 'bash',
        code: `# 1. Find route / error origin fast (ignoring vendor & build artifacts)
rg -n "sync_invoice_batch|InvalidSignatureError" --glob '!node_modules' --glob '!dist'

# 2. Check recent risky commits touching the failing file
git log -n 10 --stat -- path/to/failing_file.py

# 3. Bisect quickly when a known-good commit exists
git bisect start HEAD v2.4.0
git bisect run pytest tests/test_invoice_sync.py -k test_duplicate_header

# 4. Inspect surgical diff before shipping
git diff --stat && git diff -- path/to/failing_file.py`,
      },
      tradeoffs: [
        'Surgical patches minimize hotfix risk today, but log a follow-up ticket to pay down structural debt cleanly.',
        'Writing a reproduction test takes 5 extra minutes and prevents shipping a guess that breaks a second edge case.',
      ],
      pitfalls: [
        'Speculatively refactoring 600 lines of unfamiliar legacy code during a live customer escalation.',
        'Skipping `git diff` review and accidentally committing debug logs, hardcoded tokens, or test fixtures containing real PII.',
      ],
      deliverable: 'Minimal Reproduction Test + Surgical Hotfix PR Template + Rollback One-Liner.',
      tags: ['debugging', 'legacy-code', 'git-bisect', 'live-coding'],
      check: {
        question: 'When shipping a hotfix inside an unfamiliar legacy customer repo, what should you do FIRST before editing business logic?',
        options: [
          'Upgrade all packages to latest major versions',
          'Reproduce the failure deterministically with a minimal test/fixture and inspect recent commits touching that path',
          'Rewrite the entire module in a new framework',
        ],
        correctIndex: 1,
        explanation:
          'Deterministic reproduction prevents guesswork and keeps the hotfix patch minimal, verifiable, and safe to roll back.',
      },
    },
  ],
};

/**
 * 2 brand-new phases (Phase 9 & Phase 10, 8 lessons total) turning the FDE Academy
 * into a 10-Phase, 36-Lesson complete mastery curriculum.
 */
export const FDE_PHASES_PART_C: FdePhase[] = [
  {
    id: 'fde-phase-9',
    number: 9,
    title: 'Code-Ready Integration, Testing & IaC',
    subtitle: 'Production-grade webhooks, entity resolution, shadow parity, and per-tenant Terraform.',
    levelBand: 'Intermediate → Advanced',
    outcome: 'Ship rock-solid integration code that handles retries, duplicates, drift, and multi-tenant infra cleanly.',
    lessons: [
      {
        id: 'fde-api-resilience-webhooks',
        title: 'Webhooks, HMAC Signatures, Bounded Retries & DLQ Replay',
        level: 'Intermediate',
        durationMin: 35,
        summary:
          'Receive and send enterprise webhooks safely against tampering, replay attacks, network timeouts, and duplicate deliveries.',
        customerScenario:
          'A fintech customer’s webhook endpoint timed out for 4 minutes. When it came back, retried payment events arrived out of order and charged three accounts twice while a spoofed test curl hit your staging URL.',
        whyItMatters:
          'Webhooks are guaranteed at-least-once and never strictly ordered. Every FDE needs battle-tested signature verification, idempotent event deduplication, jittered backoff, and replayable DLQs.',
        architectureFlow:
          'Verify HMAC + Timestamp (≤5m) → Dedupe `event_id` in DB → Ack 202 Fast → Process Async Queue → Retry w/ Full Jitter → Quarantine Poison Events in DLQ',
        practicalSteps: [
          'Verify the raw request body bytes (not re-serialized JSON) with constant-time `timingSafeEqual` against the HMAC-SHA256 header.',
          'Reject timestamps older than 5 minutes to block replay attacks.',
          'Insert `(provider, event_id)` with a UNIQUE constraint inside the processing transaction so duplicate deliveries become no-ops.',
          'Never hold the webhook HTTP socket open during heavy LLM/ETL work—persist, return `202 Accepted`, and process asynchronously.',
        ],
        codeSnippet: {
          label: 'Constant-Time HMAC Webhook Verifier (TypeScript)',
          language: 'ts',
          code: `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyWebhookSignature(
  rawBody: Buffer,
  sigHeader: string,
  timestampHeader: string,
  secret: string,
  maxSkewSec = 300,
): { ok: boolean; reason?: string } {
  const ts = Number(timestampHeader);
  if (!Number.isFinite(ts) || Math.abs(Math.floor(Date.now() / 1000) - ts) > maxSkewSec) {
    return { ok: false, reason: 'expired_or_invalid_timestamp' };
  }
  const signedPayload = Buffer.concat([Buffer.from(\`\${ts}.\`), rawBody]);
  const expected = createHmac('sha256', secret).update(signedPayload).digest();
  const received = Buffer.from(sigHeader.replace(/^sha256=/, ''), 'hex');
  if (expected.length !== received.length) {
    return { ok: false, reason: 'signature_length_mismatch' };
  }
  return timingSafeEqual(expected, received)
    ? { ok: true }
    : { ok: false, reason: 'signature_mismatch' };
}`,
        },
        tradeoffs: [
          'Async queueing adds 100–300ms processing lag but completely prevents provider retry storms.',
          'Strict 5-minute replay windows require NTP-synced servers on both sender and receiver.',
        ],
        pitfalls: [
          'Running `JSON.stringify(req.body)` before verifying the HMAC signature—whitespace or key order changes break verification.',
          'Using plain `===` string comparison instead of constant-time `timingSafeEqual`.',
        ],
        deliverable: 'HMAC Middleware + Idempotent `webhook_events` Table + DLQ Replay Endpoint.',
        tags: ['webhooks', 'hmac', 'idempotency', 'dlq', 'resilience'],
        linkedGameScenarioId: 'fde-webhook-replay-storm',
        check: {
          question: 'Why must webhook HMAC verification run against raw request body bytes instead of parsed JSON?',
          options: [
            'Raw bytes are smaller over TCP',
            'Re-serializing JSON can alter whitespace or key order, invalidating the sender’s signature',
            'Parsed JSON cannot be hashed with SHA-256',
          ],
          correctIndex: 1,
          explanation:
            'HMACs authenticate the exact byte sequence sent; any parsing/re-serialization difference breaks the digest.',
        },
      },
      {
        id: 'fde-entity-resolution-fuzzy',
        title: 'Entity Resolution, Fuzzy Matching & Reversible Merge Ledgers',
        level: 'Advanced',
        durationMin: 40,
        summary:
          'Link fragmented customer records across CRMs, ERPs, and warehouses cleanly without corrupting golden records.',
        customerScenario:
          '"Acme Corp.", "ACME Corporation US", and "Acme Mfg LLC" appear as three separate accounts across Salesforce, NetSuite, and Zendesk—breaking executive ARR rollups and duplicate outreach alerts.',
        whyItMatters:
          'Almost every real enterprise ontology breaks on dirty foreign keys. FDEs combine deterministic blocking, normalized edit-distance/trigram scoring, confidence bands, and reversible merge history.',
        architectureFlow:
          'Normalize Text (strip suffixes/punct) → Blocking Key (domain/country/zip) → Multi-Signal Score (exact ID, trigram, Levenshtein) → ≥0.92 Auto-Merge | 0.75–0.92 Human Queue | <0.75 Separate',
        practicalSteps: [
          'Always apply blocking keys (email domain, tax ID prefix, postal code) first to avoid O(N²) pairwise comparisons.',
          'Score candidates deterministically using normalized name similarity + address/domain agreement.',
          'Auto-merge only high-confidence pairs (≥ 0.92); route borderline pairs (0.75–0.92) to a lightweight human review queue.',
          'Store every merge in an append-only `entity_merge_ledger` table so analysts can unmerge false positives cleanly.',
        ],
        codeSnippet: {
          label: 'Deterministic Blocking + Fuzzy Match Decision (TypeScript)',
          language: 'ts',
          code: `export function normalizeOrgName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\\b(inc|llc|ltd|corp|corporation|co|plc)\\b\\.?/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function classifyMatch(score: number, exactTaxOrDomain: boolean): 'auto_merge' | 'review' | 'separate' {
  if (exactTaxOrDomain || score >= 0.92) return 'auto_merge';
  if (score >= 0.75) return 'review';
  return 'separate';
}`,
        },
        tradeoffs: [
          'Lower auto-merge thresholds reduce manual review work but risk catastrophically fusing two unrelated customers.',
          'Append-only merge ledgers add one join layer yet turn bad merges into a 5-second reversible operation.',
        ],
        pitfalls: [
          'Hard-deleting duplicate source rows during a merge, erasing provenance and making unmerge impossible.',
          'Running pairwise Levenshtein across 500k accounts without blocking keys (250B comparisons).',
        ],
        deliverable: 'Normalization + Blocking Pipeline + Review Queue Thresholds + Reversible Merge Ledger.',
        tags: ['entity-resolution', 'fuzzy-search', 'levenshtein', 'data-quality'],
        check: {
          question: 'Why must entity-resolution pipelines store merges in an append-only merge ledger instead of deleting duplicate rows?',
          options: [
            'Postgres cannot DELETE rows with foreign keys',
            'So false-positive merges can be audited and cleanly reversed without losing source provenance',
            'To make indexes slower',
          ],
          correctIndex: 1,
          explanation:
            'Reversible merge ledgers preserve every source record and let ops undo accidental merges safely.',
        },
      },
      {
        id: 'fde-contract-testing-shadow',
        title: 'API Contract Tests, Golden Fixtures & Shadow-Mode Cutovers',
        level: 'Advanced',
        durationMin: 35,
        summary:
          'Verify new pipelines and migrations against real production traffic in shadow mode before flipping a single live user.',
        customerScenario:
          'You rebuilt a legacy Java billing calculation engine in TypeScript. Leadership refuses to switch over until you prove zero unexplained discrepancies across 100,000 real invoices.',
        whyItMatters:
          'Unit tests validate what you remembered to imagine; shadow parity compares your new system against reality on 100% of live traffic with zero blast radius.',
        architectureFlow:
          'Incoming Request → Primary (serves user) + Shadow Copy (async, non-blocking) → Normalize & Diff JSON → Alert on Unexplained Drift → Cut Over at 99.99% Parity',
        practicalSteps: [
          'Lock customer API shapes with schema contract tests (Zod/JSON Schema/OpenAPI) running on every PR.',
          'Replay anonymized golden fixtures in CI covering nulls, DST boundaries, negative credits, and unicode.',
          'Run dual-read shadow traffic asynchronously, capping shadow timeouts so slow shadow runs never hurt live P99.',
          'Categorize every parity diff (`rounding`, `stale_cache`, `legacy_bug`, `new_bug`) and keep cutting over behind a reversible flag.',
        ],
        codeSnippet: {
          label: 'Non-Blocking Shadow Parity Runner (TypeScript)',
          language: 'ts',
          code: `export async function executeWithShadow<T>(
  primary: () => Promise<T>,
  shadow: () => Promise<T>,
  onDiff: (diff: { primary: T; shadow: T }) => void,
  equal: (a: T, b: T) => boolean,
): Promise<T> {
  const result = await primary(); // Live response never waits on shadow
  void Promise.resolve()
    .then(shadow)
    .then((shadowResult) => {
      if (!equal(result, shadowResult)) onDiff({ primary: result, shadow: shadowResult });
    })
    .catch(() => {
      /* emit shadow_error metric without impacting live caller */
    });
  return result;
}`,
        },
        tradeoffs: [
          'Shadow mode temporarily doubles read compute cost, but virtually eliminates cutover rollbacks.',
          'Only dual-run *side-effect-free* reads or dry-run calculations—never duplicate external charges or emails.',
        ],
        pitfalls: [
          'Letting a shadow call throw an unhandled rejection that crashes the live request handler.',
          'Forgetting to strip volatile fields (`request_id`, `generated_at`) before diffing, creating noisy false diffs.',
        ],
        deliverable: 'Contract Test Suite + 50-Case Golden Fixture Set + Shadow Parity Diff Dashboard.',
        tags: ['shadow-mode', 'contract-testing', 'parity', 'migration'],
        check: {
          question: 'Which operations are safe to mirror directly in live dual-execution shadow mode?',
          options: [
            'Sending customer invoice emails and charging credit cards',
            'Side-effect-free reads, ranking, and dry-run calculations comparing normalized outputs',
            'Running DROP TABLE migrations',
          ],
          correctIndex: 1,
          explanation:
            'Shadow traffic must never trigger duplicate real-world side effects; mirror reads or dry-run calculations only.',
        },
      },
      {
        id: 'fde-iac-terraform-envs',
        title: 'Multi-Customer Terraform Modules, State Isolation & Secret Hygiene',
        level: 'Advanced',
        durationMin: 35,
        summary:
          'Provision reproducible, isolated customer cloud environments in minutes using parameterized IaC instead of click-ops.',
        customerScenario:
          'Customer #7 needs the exact same VPC, KMS, Postgres, and PrivateLink stack as Customer #6—except in `eu-central-1` with GDPR-scoped retention and a customer-managed key.',
        whyItMatters:
          'Click-ops provisioning turns every new enterprise contract into a 3-week bespoke snowflake that nobody can rebuild or audit.',
        architectureFlow:
          'Versioned Terraform Module → Per-Customer `tfvars` + Isolated Remote State → OIDC Short-Lived CI Creds → KMS Secrets Manager → Automated Drift Plan Check',
        practicalSteps: [
          'Isolate state files strictly per customer and environment (`customers/acme-prod/terraform.tfstate`)—never share one giant state.',
          'Use keyless OIDC federation from CI to AWS/GCP instead of long-lived IAM access keys.',
          'Parameterize region, CIDR, KMS key ARN, and retention days in typed `variables.tf` with validation blocks.',
          'Run scheduled read-only `terraform plan` drift checks to catch manual console edits early.',
        ],
        codeSnippet: {
          label: 'Validated Per-Tenant Terraform Variables (HCL)',
          language: 'bash',
          code: `variable "customer_slug" {
  type = string
  validation {
    condition     = can(regex("^[a-z0-9-]{3,24}$", var.customer_slug))
    error_message = "customer_slug must be 3-24 lowercase alphanumeric/hyphen chars."
  }
}

variable "data_retention_days" {
  type    = number
  default = 90
  validation {
    condition     = var.data_retention_days >= 30 && var.data_retention_days <= 2555
    error_message = "Retention must be between 30 days and 7 years."
  }
}`,
        },
        tradeoffs: [
          'Strict IaC slows the first 2-hour prototype slightly, yet cuts onboarding of customers #2–#50 from weeks to under 30 minutes.',
          'Per-customer state reduces blast radius while requiring a lightweight orchestrator loop to apply upgrades across fleets.',
        ],
        pitfalls: [
          'Passing plaintext API keys or DB passwords inside `.tfvars` committed to Git.',
          'Putting 15 customers inside a single Terraform state so one bad apply touches everyone.',
        ],
        deliverable: 'Versioned Tenant Terraform Module + Isolated Backend Config + CI Drift Check Job.',
        tags: ['terraform', 'iac', 'multi-tenant', 'kms', 'oidc'],
        check: {
          question: 'Why should each enterprise customer have an isolated Terraform remote state file?',
          options: [
            'To bypass cloud pricing',
            'To limit blast radius, allow independent upgrade cadences, and simplify offboarding/compliance',
            'Because Terraform only supports one resource per state',
          ],
          correctIndex: 1,
          explanation:
            'State isolation guarantees a change or destroy for one customer can never accidentally impact another tenant.',
        },
      },
    ],
  },
  {
    id: 'fde-phase-10',
    number: 10,
    title: 'Governance, Tool Connectors & Fleet Craft',
    subtitle: 'Lineage reconciliation, feature flags, enterprise MCP connectors, and anti-fork fleet operations.',
    levelBand: 'Intermediate → Staff/Lead',
    outcome: 'Operate dozens of heterogeneous enterprise deployments safely with clear auditability and minimal divergence.',
    lessons: [
      {
        id: 'fde-data-lineage-reconciliation',
        title: 'End-to-End Record Lineage & Automated Reconciliation',
        level: 'Intermediate',
        durationMin: 30,
        summary:
          'Answer "where did this number come from?" in 5 seconds and prove financial/operational parity automatically every hour.',
        customerScenario:
          'The CFO interrupts a live steering call asking why Q3 backlog is $4.2M in your app but $4.35M in NetSuite—and who changed row #8821 last Tuesday.',
        whyItMatters:
          'Executive trust collapses instantly when you cannot explain a discrepancy. Column-level lineage and automated reconciliation turn tense arguments into crisp 30-second answers.',
        architectureFlow:
          'Stamp `(source_system, source_record_id, ingest_batch_id, transform_version)` → Compute Source vs Target Totals Hourly → Emit Variance Report → Surface "View Source" Provenance in UI',
        practicalSteps: [
          'Stamp every transformed record with `source_system`, `source_record_id`, `source_updated_at`, `ingest_batch_id`, and `transform_version`.',
          'Schedule automated reconciliation SQL comparing row counts, null rates, and monetary sums against the system of record.',
          'Expose a "Data Freshness & Source" badge right inside executive dashboards showing exact sync timestamp and lag.',
          'Log unexplained deltas > 0.5% straight into an exception table with clickable row-level diff inspection.',
        ],
        codeSnippet: {
          label: 'Hourly Source vs Target Reconciliation SQL (SQL)',
          language: 'sql',
          code: `WITH src AS (
  SELECT tenant_id, date_trunc('day', posted_at) AS day, COUNT(*) AS cnt, SUM(amount_cents) AS amt
  FROM raw_erp_invoices WHERE status = 'POSTED' GROUP BY 1, 2
),
dst AS (
  SELECT tenant_id, date_trunc('day', posted_at) AS day, COUNT(*) AS cnt, SUM(amount_cents) AS amt
  FROM canonical_invoices WHERE status = 'POSTED' GROUP BY 1, 2
)
SELECT
  COALESCE(src.tenant_id, dst.tenant_id) AS tenant_id,
  COALESCE(src.day, dst.day) AS day,
  COALESCE(src.cnt, 0) - COALESCE(dst.cnt, 0) AS row_delta,
  COALESCE(src.amt, 0) - COALESCE(dst.amt, 0) AS cents_delta
FROM src FULL OUTER JOIN dst USING (tenant_id, day)
WHERE COALESCE(src.cnt, 0) <> COALESCE(dst.cnt, 0)
   OR COALESCE(src.amt, 0) <> COALESCE(dst.amt, 0);`,
        },
        tradeoffs: [
          'Storing lineage columns adds ~10–15% storage overhead but saves dozens of debugging hours during every executive review.',
          'Exact reconciliation checks are best scoped to hot rolling windows (e.g., last 30 days) to stay fast.',
        ],
        pitfalls: [
          'Comparing timezone-naive ERP timestamps against UTC canonical timestamps, producing fake daily mismatches.',
          'Hiding sync lag behind cached UI views without showing "last updated at" provenance.',
        ],
        deliverable: 'Lineage Column Standard + Hourly Reconciliation SQL + UI Provenance Metadata.',
        tags: ['lineage', 'reconciliation', 'governance', 'sql', 'provenance'],
        check: {
          question: 'Which metadata fields let an FDE explain any suspicious dashboard number in seconds?',
          options: [
            'CSS class name and browser user agent',
            'source_system, source_record_id, ingest_batch_id, source_updated_at, and transform_version',
            'Only a random UUID with no timestamps',
          ],
          correctIndex: 1,
          explanation:
            'Full lineage traces any UI metric directly back to the exact raw payload, batch run, and code version that created it.',
        },
      },
      {
        id: 'fde-feature-flags-rollouts',
        title: 'Per-Tenant Feature Flags, Kill Switches & Safe Config Toggles',
        level: 'Intermediate',
        durationMin: 25,
        summary:
          'Decouple code deploys from customer launches so risky features roll out one cohort at a time and shut off in 1 second.',
        customerScenario:
          'Enterprise Bank A insists on staying on V1 approval rules until Q2 audit closes, while Startup B wants the new AI auto-categorizer today—from the exact same production codebase.',
        whyItMatters:
          'Feature flags eliminate customer-specific release branches and give on-call FDEs an instant, zero-deploy emergency brake when a single customer’s data hits a bug.',
        architectureFlow:
          'Shared Main Branch Deploy → Typed Tenant Flag Config (with defaults & expiry) → Cohort Rollout (Internal → Pilot → 10% → 100%) → Instant Kill Switch + Audit Log',
        practicalSteps: [
          'Default every new risky integration or AI capability to `false` for existing enterprise tenants until explicitly opted in.',
          'Type-check flag keys and attach an `owner` and `sunset_date` so dead flags get cleaned up quarterly.',
          'Support instant server-side kill switches for external connectors, LLM writes, and high-cost jobs.',
          'Audit every flag toggle (`who`, `tenant_id`, `old_val`, `new_val`, `reason`) for SOC 2 change tracking.',
        ],
        codeSnippet: {
          label: 'Typed Per-Tenant Flag Evaluator with Safe Defaults (TypeScript)',
          language: 'ts',
          code: `export type TenantFlagKey = 'ai_auto_categorize' | 'erp_cdc_v2' | 'strict_citation_gate';

const DEFAULT_FLAGS: Record<TenantFlagKey, boolean> = {
  ai_auto_categorize: false,
  erp_cdc_v2: false,
  strict_citation_gate: true, // fail-closed security default
};

export function isFlagEnabled(
  key: TenantFlagKey,
  tenantOverrides: Partial<Record<TenantFlagKey, boolean>>,
  globalKillSwitch: Partial<Record<TenantFlagKey, boolean>>,
): boolean {
  if (globalKillSwitch[key] === true) return false;
  return tenantOverrides[key] ?? DEFAULT_FLAGS[key];
}`,
        },
        tradeoffs: [
          'Flags add small branching complexity, which is far safer than maintaining 12 diverged customer forks.',
          'Security invariants should default fail-closed (`true`), never rely on opt-in flags to stay safe.',
        ],
        pitfalls: [
          'Letting stale flags accumulate for years until nobody knows which code paths run in production.',
          'Evaluating flags only on the frontend while leaving write API endpoints unprotected.',
        ],
        deliverable: 'Typed Flag Registry + Kill-Switch Override Hook + SOC 2 Flag Change Audit Log.',
        tags: ['feature-flags', 'kill-switch', 'rollouts', 'progressive-delivery'],
        check: {
          question: 'How should a security control like `strict_citation_gate` or `acl_prefilter` default in a tenant flag registry?',
          options: [
            'false so pilots run slightly faster',
            'true (fail-closed) and enforced server-side regardless of UI flags',
            'Randomly 50/50 per request',
          ],
          correctIndex: 1,
          explanation:
            'Security guarantees must fail closed by default and be enforced at the backend data layer.',
        },
      },
      {
        id: 'fde-mcp-connector-patterns',
        title: 'Enterprise MCP & Tool Connectors with Least-Privilege Scopes',
        level: 'Advanced',
        durationMin: 35,
        summary:
          'Expose internal customer ERPs, ticket trackers, and SQL warehouses safely to AI agents using typed, audited tool servers.',
        customerScenario:
          'The customer asks to connect their AI Copilot directly to Jira, Snowflake, and Zendesk via MCP so analysts can look up incidents and draft tickets without copying data manually.',
        whyItMatters:
          'AI agents become truly useful when wired to real tools—but one over-scoped token or unbounded SQL tool can leak every tenant table or mass-close tickets.',
        architectureFlow:
          'User OAuth Delegation (no shared admin PAT) → Typed Tool Schema (read vs write split) → Input Guard + Row Limit + Timeout → Structured Error Reply → Immutable Tool Audit Log',
        practicalSteps: [
          'Split read-only lookup tools (`list_open_tickets`) from mutating tools (`update_ticket_status`), gating mutations with explicit HITL confirmation.',
          'Forward the calling user’s scoped identity (OAuth/JWT) instead of using a single god-mode service account.',
          'Cap row counts (`max 50 rows`), timeouts (`≤ 5s`), and per-user rate budgets on every connector call.',
          'Return structured, actionable error JSON (`{ code, retryable, safeMessage }`) so agents recover gracefully instead of hallucinating.',
        ],
        codeSnippet: {
          label: 'Scoped Read-Only Tool Handler Contract (TypeScript)',
          language: 'ts',
          code: `export interface ToolContext {
  tenantId: string;
  userId: string;
  scopes: string[];
  traceId: string;
}

export async function searchTicketsTool(
  ctx: ToolContext,
  input: { query: string; limit?: number },
  repo: { search: (t: string, u: string, q: string, lim: number) => Promise<unknown[]> },
) {
  if (!ctx.scopes.includes('tickets:read')) {
    return { ok: false, error: { code: 'FORBIDDEN', retryable: false, safeMessage: 'Missing tickets:read scope.' } };
  }
  const safeLimit = Math.min(Math.max(input.limit ?? 10, 1), 25);
  const rows = await repo.search(ctx.tenantId, ctx.userId, input.query.slice(0, 200), safeLimit);
  return { ok: true, count: rows.length, rows, traceId: ctx.traceId };
}`,
        },
        tradeoffs: [
          'Per-user OAuth forwarding takes more initial setup than a shared service token, yet eliminates horizontal privilege escalation.',
          'Explicit small row limits keep LLM context lean and prevent accidental full-table exfiltration.',
        ],
        pitfalls: [
          'Exposing a raw `execute_sql(query: string)` tool connected to a write-capable DB role.',
          'Returning raw stack traces or secret upstream credentials inside tool error strings fed back to the model.',
        ],
        deliverable: 'Typed MCP/Tool Registry + Read/Write Scope Matrix + Per-User Audit Logging.',
        tags: ['mcp', 'ai-agents', 'oauth', 'least-privilege', 'connectors'],
        check: {
          question: 'Why should an enterprise MCP tool server forward the calling user’s scoped identity rather than a shared admin API key?',
          options: [
            'Admin keys do not support HTTPS',
            'To enforce the user’s real permissions and maintain accurate per-user audit attribution',
            'To disable rate limiting',
          ],
          correctIndex: 1,
          explanation:
            'Delegating the user’s scopes guarantees agents can only see or act on data that the human themselves is allowed to access.',
        },
      },
      {
        id: 'fde-multi-customer-branching',
        title: 'Fleet Operations: Managing 20+ Enterprise Deployments Without Fork Hell',
        level: 'Staff/Lead',
        durationMin: 35,
        summary:
          'Keep dozens of unique enterprise deployments on one upgradeable codebase using declarative adapters and strict deprecation ladders.',
        customerScenario:
          'Your team grew from 3 pilots to 22 paying enterprises. A critical CVE fix now takes 9 days because six customers run custom Git branches that drifted 400 commits behind `main`.',
        whyItMatters:
          'Scaling an FDE org fails fastest when custom code forks multiply faster than headcount. Staff FDEs enforce configuration-over-forks and clear sunset contracts.',
        architectureFlow:
          'One Core Release Artifact → Declarative Customer Config/Adapter Layer → Ring-Based Fleet Rollout (Ring 0 Internal → Ring 1 Design Partners → Ring 2 Enterprise) → Deprecation Window',
        practicalSteps: [
          'Enforce the golden rule: zero long-lived customer forks of core services; isolate quirks behind typed adapter plugins or config schemas.',
          'Deploy upgrades in concentric rings with automated health/eval soak timers before advancing to the next ring.',
          'Publish an explicit `version_matrix.md` tracking which version, flag overrides, and contract SLA each customer runs.',
          'Assign a sunset date and migration script to every legacy adapter so technical debt shrinks every quarter.',
        ],
        codeSnippet: {
          label: 'Declarative Customer Overlay Config (YAML)',
          language: 'yaml',
          code: `customer: acme-bank-eu
core_image_tag: "v3.14.2@sha256:9ab1f3..."
rollout_ring: 2
region: eu-central-1
adapters:
  erp_connector:
    type: sap_sftp_csv
    column_aliases:
      inv_total: "GROSS_AMT_EUR"
      inv_id: "DOC_NUM"
flags:
  strict_citation_gate: true
  ai_auto_categorize: false
deprecation_notices:
  - id: legacy_csv_v1
    sunset_date: "2027-03-31"
    replacement: sap_cdc_v2`,
        },
        tradeoffs: [
          'Building clean extension points takes 2× longer for Customer #1, yet slashes upgrade toil 10× by Customer #10.',
          'Ring-based rollouts delay newest features for conservative banks by a week while shielding them from regressions.',
        ],
        pitfalls: [
          'Approving "just this one quick customer branch" without a signed merge-back or sunset date.',
          'Upgrading all 22 customer clusters simultaneously on a Friday afternoon with no ring canary.',
        ],
        deliverable: 'No-Fork Policy RFC + Declarative Overlay Schema + Ring-Based Upgrade Runbook.',
        tags: ['gitops', 'fleet-ops', 'staff-fde', 'architecture', 'anti-forks'],
        check: {
          question: 'When a critical security patch ships across 22 enterprise customers, what architecture lets you patch everyone in hours instead of weeks?',
          options: [
            '18 customer-specific Git branches maintained by separate engineers',
            'One core image artifact customized strictly via declarative tenant configs/adapters with ring-based rollouts',
            'Manual SSH patching on every VM',
          ],
          correctIndex: 1,
          explanation:
            'Keeping all customer differences in declarative configs and bounded adapters lets one tested build patch the whole fleet rapidly.',
        },
      },
    ],
  },
];

export const FDE_EXTRA_SIMULATOR_SCENARIOS: FdeFieldScenario[] = [
  {
    id: 'sim-webhook-storm',
    title: 'Unverified Webhook Replay & Duplicate Billing',
    customer: 'NovaPay Treasury',
    urgency: 'P0',
    situation:
      'A partner payment gateway retried 18,000 events after a 5-minute network blip. Because your endpoint parses JSON before HMAC checks and lacks event deduplication, 42 invoices posted twice.',
    options: [
      {
        id: 'opt-disable-sig',
        label: 'Temporarily disable signature checks & process inline to clear backlog fast',
        detail: 'Unblocks queue quickly while risking forged payloads and timeouts.',
        deltas: { trust: -30, velocity: 5, security: -40, productization: -15 },
        outcome: 'An attacker script hits your open endpoint during recovery and triggers fake settlement alerts. Total outage escalates.',
      },
      {
        id: 'opt-raw-hmac-idempotent',
        label: 'Verify raw-byte HMAC + timestamp, dedupe `(provider, event_id)` in DB, ack 202 async + DLQ',
        detail: 'Reconciles the 42 duplicates cleanly and stops any further double posting.',
        deltas: { trust: 30, velocity: 10, security: 35, productization: 25 },
        outcome: 'Duplicate events safely become no-ops, spoofed requests return 401 immediately, and the backlog drains cleanly in 4 minutes!',
        isOptimal: true,
      },
      {
        id: 'opt-ip-allowlist-only',
        label: 'Add sender IP allowlist and keep synchronous processing',
        detail: 'Blocks unknown IPs without changing retry/dedup code.',
        deltas: { trust: -10, velocity: 0, security: -10, productization: -5 },
        outcome: 'Retries from legitimate partner IPs continue timing out and double-posting invoices.',
      },
    ],
  },
  {
    id: 'sim-entity-dup',
    title: 'Accidental Customer Account Merge',
    customer: 'MedCore Systems',
    urgency: 'P1',
    situation:
      'Your nightly fuzzy matcher merged two similarly named hospital clinics ("Mercy East Clinic" and "Mercy West Clinic") at threshold 0.72 and deleted the old IDs.',
    options: [
      {
        id: 'opt-guess-split',
        label: 'Manually edit rows in prod DB based on memory to split records back',
        detail: 'Fast patch with zero audit trail or root-cause guard.',
        deltas: { trust: -20, velocity: 5, security: -15, productization: -15 },
        outcome: 'Six appointments end up attached to the wrong clinic; compliance opens a formal audit incident.',
      },
      {
        id: 'opt-ledger-bands',
        label: 'Restore from PITR, introduce append-only merge ledger & raise auto-merge threshold to 0.92 with review queue',
        detail: 'Recovers clean provenance and stops borderline names from auto-merging ever again.',
        deltas: { trust: 25, velocity: 10, security: 20, productization: 25 },
        outcome: 'Both clinics are restored with 100% accuracy and future 0.75–0.92 matches route cleanly to human ops review!',
        isOptimal: true,
      },
      {
        id: 'opt-exact-only-forever',
        label: 'Disable all matching forever and leave duplicates unlinked',
        detail: 'Zero false merges at the cost of permanently broken reporting.',
        deltas: { trust: -10, velocity: -10, security: 5, productization: -10 },
        outcome: 'Hospital executives lose consolidated reporting across Salesforce and Epic and threaten churn.',
      },
    ],
  },
  {
    id: 'sim-shadow-mismatch',
    title: 'Shadow Mode Parity Flags 4% Financial Drift',
    customer: 'NorthStar Insurance',
    urgency: 'P1',
    situation:
      'Two days before cutting over to your rebuilt premium calculator, shadow parity shows 4% of policies differ by $12–$85.',
    options: [
      {
        id: 'opt-ship-anyway',
        label: 'Ignore the 4% diff and cut over on schedule, fixing bugs in Week 2',
        detail: 'Meets the calendar date at the expense of customer billing accuracy.',
        deltas: { trust: -35, velocity: 5, security: -10, productization: -15 },
        outcome: 'Overbilled policyholders flood support within 2 hours, forcing an embarrassing public rollback.',
      },
      {
        id: 'opt-triage-buckets',
        label: 'Hold cutover 48h, bucket diffs (rounding/DST/legacy-bug/new-bug), add golden tests & re-verify 99.99% parity',
        detail: 'Turns an alarming metric into a crisp executive sign-off decision.',
        deltas: { trust: 30, velocity: 10, security: 15, productization: 25 },
        outcome: '3% turned out to be a documented legacy rounding bug and 1% was fixed with 3 lines of code. Sponsor signs off with total confidence!',
        isOptimal: true,
      },
      {
        id: 'opt-cancel-project',
        label: 'Abort the rewrite completely and return to the legacy system',
        detail: 'Avoids near-term risk by throwing away 3 months of work.',
        deltas: { trust: -25, velocity: -20, security: 0, productization: -20 },
        outcome: 'The sponsor loses confidence in your team’s engineering rigor and freezes future expansion.',
      },
    ],
  },
  {
    id: 'sim-fork-hell',
    title: '18 Custom Customer Branches Blocking a Critical CVE Patch',
    customer: 'All 18 Enterprise Accounts',
    urgency: 'P0',
    situation:
      'A high-severity auth CVE drops today. Your team realizes 18 customer deployments run custom forked branches with incompatible configs, making manual backports take ~2 weeks.',
    options: [
      {
        id: 'opt-hotfix-loop',
        label: 'Keep forking forever and cherry-pick patches onto all 18 branches manually',
        detail: 'Solves today slowly while guaranteeing the next CVE hurts even worse.',
        deltas: { trust: -15, velocity: -25, security: -20, productization: -30 },
        outcome: 'Half the branches miss subtle merge conflicts, leaving 4 customers exposed for 11 extra days.',
      },
      {
        id: 'opt-mitigate-unify',
        label: 'Apply immediate WAF/gateway mitigation + ship one patched core build using declarative overlays & ring rollouts',
        detail: 'Eliminates CVE risk today while permanently retiring customer fork debt.',
        deltas: { trust: 30, velocity: 15, security: 35, productization: 30 },
        outcome: 'Exposure drops to zero within 1 hour, all 18 tenants unify onto Ring 0–2 configs, and future CVEs patch in 20 minutes!',
        isOptimal: true,
      },
      {
        id: 'opt-tell-customers-wait',
        label: 'Ask all 18 CISOs to wait 3 weeks silently until Q2 sprint opens',
        detail: 'Protects roadmap focus while exposing production enterprise data.',
        deltas: { trust: -40, velocity: 0, security: -40, productization: -15 },
        outcome: 'Multiple enterprise security teams pause renewals citing unacceptable vulnerability response SLAs.',
      },
    ],
  },
];

export const FDE_EXTRA_ASSESSMENT: FdeAssessmentQuestion[] = [
  {
    q: 'Why must webhook HMAC verification hash the raw request body bytes rather than re-serialized JSON?',
    options: [
      'JSON cannot be stored in memory',
      'Whitespace or key-order changes during re-serialization break the cryptographic digest',
      'Raw bytes disable TLS',
    ],
    answer: 1,
    explanation: 'HMAC authenticates the exact byte sequence signed by the sender.',
  },
  {
    q: 'In shadow-mode cutover testing, what should happen if the shadow service throws an error or runs slowly?',
    options: [
      'Fail the live customer request immediately',
      'Emit a shadow_error metric asynchronously without blocking or breaking the primary response',
      'Disable all monitoring alerts',
    ],
    answer: 1,
    explanation: 'Shadow execution must remain non-blocking and completely isolated from live user traffic.',
  },
  {
    q: 'What prevents accidental false-positive merges from permanently corrupting customer records during entity resolution?',
    options: [
      'Hard-deleting duplicate source rows immediately',
      'High auto-merge threshold (e.g., ≥ 0.92), human review band, and an append-only reversible merge ledger',
      'Turning off primary keys',
    ],
    answer: 1,
    explanation: 'A reversible merge ledger retains every source record and enables instant unmerge/audit.',
  },
  {
    q: 'Which architecture lets a 5-person FDE team patch a critical CVE across 20+ unique enterprise customers in under an hour?',
    options: [
      'Maintaining 20 long-lived custom Git branches',
      'One core build customized via declarative tenant configs/adapters and rolled out in concentric rings',
      'Manual SSH hot-edits on production containers',
    ],
    answer: 1,
    explanation: 'Config-over-forks keeps every tenant upgradeable from one tested artifact.',
  },
];
