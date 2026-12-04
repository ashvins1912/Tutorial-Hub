# Phase 9.18 — AI Governance, Privacy & Compliance Engineering

## Outcomes
Design practical governance controls for AI systems: data classification, purpose limitation, consent, retention, transfer approval, human oversight, model accountability and audit evidence.

## 1. Governance operating model
Assign accountable owners for the product, model, data, security and operational controls. Maintain an inventory of AI use cases, model versions, datasets, vendors, intended users, decision impact and deployment locations. Governance must be part of design, release and incident workflows—not a final checklist.

## 2. Data classification and purpose limitation
Classify information using the organization's approved taxonomy (for example public, internal, confidential and restricted). Define allowed purposes for each class. Apply data minimization, access controls, tenant isolation and retrieval-time authorization. Do not assume that removing names makes a dataset anonymous.

## 3. Consent and lawful processing
Record the purpose, scope, source, timestamp, notice/version and withdrawal state where consent is the applicable basis. Consent is not a universal substitute for determining the correct legal basis. A production system must use jurisdiction-specific policy approved by qualified counsel and privacy professionals.

## 4. Retention and deletion
Set purpose-based retention periods for source data, embeddings, caches, prompts, outputs, backups and observability traces. Implement deletion propagation and verify downstream copies. Legal holds and investigation requirements may override routine expiry. Keep deletion evidence without retaining the deleted content.

## 5. Cross-border and vendor controls
Inventory where prompts, files, embeddings, logs and backups are processed. Review transfer mechanisms, vendor terms, subprocessors, residency, access and incident commitments before enabling a route. Do not infer approval from a provider's availability.

## 6. Human oversight and model accountability
Document intended use, prohibited use, limitations, evaluation evidence, owner, escalation route, override authority and monitoring. High-impact decisions need appropriately qualified human oversight and a meaningful ability to challenge or reverse outcomes.

## 7. Auditability
Capture actor, action, resource, policy version, outcome and timestamp. Avoid logging raw prompts, secrets or unnecessary personal data. Protect audit logs from tampering, restrict access and define retention for the logs themselves.

## Practical project
Create a governance pack for a customer-support assistant: data inventory, classification matrix, purpose register, retention schedule, vendor/transfer review, model risk card, human-review procedure and an auditable release decision. Add automated policy tests for denied and review-required paths.

## Lab limitations
The lab is deterministic educational logic, not a legal rules engine, privacy assessment, certification or jurisdiction-specific interpretation. Adapt controls to applicable laws and organizational policy with qualified privacy, security and legal review.
