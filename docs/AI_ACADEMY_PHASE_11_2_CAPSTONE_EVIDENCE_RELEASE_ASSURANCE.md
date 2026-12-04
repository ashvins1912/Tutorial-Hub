# AI Academy Phase 11.2 — Capstone Evidence Validation & Release Assurance

## Why this phase exists
Phase 11.1 turns industry capstones into milestone plans and asks learners to collect reproducible artifacts. This phase adds a deterministic evidence contract and release review so a checkbox or a high rubric score cannot stand in for proof.

## Evidence contract
Each evidence record contains a stable evidence ID and milestone ID; kind (commit, automated test report, evaluation, security/privacy review, runbook, rollback, SLO report or demo); human-readable title; HTTPS artifact URI; full source commit SHA; named owner/reviewer; capture time; optional expiry; tenant scope; and explicit review status.

A record is accepted only when identity fields are present, its URI is HTTPS, its commit provenance is a full 40-character SHA when required, its tenant matches the release, its capture time is valid and not in the future, it is fresh under policy, it has not expired and a reviewer marked it verified. Duplicate IDs are rejected. Required evidence kinds are checked against accepted records only.

## Release assurance
The reviewer reports accepted and rejected records, coverage across required evidence kinds, and blockers. Release readiness requires complete required-kind coverage and zero rejected records. The manifest is versioned and contains accepted evidence only, together with the policy and blocker summary.

## Architecture for a real implementation
- React: evidence intake, reviewer workflow, release gate and manifest inspection.
- Spring Boot: authenticate the actor, derive tenant and project scope server-side, authorize evidence submission/review, persist immutable review events and issue signed manifest references.
- Python workers: ingest CI/test/evaluation artifacts, normalize metadata, verify signatures and compute evaluation summaries.
- Storage: immutable object storage for artifacts, relational metadata and append-only audit events.
- CI/CD: bind test and build reports to the exact commit SHA; block promotion when required evidence is missing, stale, rejected or cross-tenant.

Never trust a tenant ID supplied by a browser. The server derives scope from authenticated identity. Use signed artifact attestations or trusted CI identities in production; an HTTPS URL and a 40-character SHA are only format checks, not proof that an artifact exists or is authentic.

## Hands-on exercises
1. Add a required demo artifact and prove the release blocks until verified.
2. Change an artifact tenant and observe rejection.
3. Age an artifact beyond the policy freshness window.
4. Submit duplicate IDs and an unverified report.
5. Extend the manifest with signature metadata and a schema migration strategy.
6. Design an append-only reviewer audit trail and a separation-of-duties policy.

## Limitations
The lab uses fixed synthetic evidence and a fixed demonstration clock. It does not fetch URLs, inspect GitHub Actions, verify signatures, persist evidence, authenticate reviewers or deploy software. Learners must implement those controls in a real backend before treating a release as approved.
