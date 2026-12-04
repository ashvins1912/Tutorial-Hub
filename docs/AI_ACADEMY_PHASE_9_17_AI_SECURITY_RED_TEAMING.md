# Phase 9.17 — AI Security, Red Teaming & LLM Guardrails

## Learning outcomes
Design trust boundaries for LLM applications, recognize prompt-injection patterns, enforce least-privilege tool authorization, reduce sensitive-data leakage, validate model outputs, and build repeatable adversarial regression tests.

## 1. Threat model the complete system
Inventory assets (credentials, personal data, tenant records, business actions), actors, entry points and trust boundaries. Include user prompts, retrieved documents, web pages, tool outputs, memory, files, multimodal inputs and downstream APIs. A prompt is not a security boundary.

## 2. Prompt injection
Prompt injection attempts to make a model treat untrusted content as higher-priority instructions. Indirect injection can arrive inside a retrieved page, document, email or tool response. Mitigations:
- Keep system/developer policy separate from user and retrieved data.
- Mark untrusted content and preserve source metadata.
- Do not let retrieved text grant permissions or trigger side effects.
- Use constrained tool schemas and application-side authorization.
- Treat pattern scanners as triage signals; semantic attacks evade simple regular expressions.

## 3. Tool security
The model proposes; the application authorizes. Enforce server-side allowlists, identity, role, tenant and resource scope, argument schemas, rate limits, idempotency, timeouts and audit trails. Default deny. Require explicit human approval for payments, refunds, deletion, external messages and other consequential operations. Never rely on a hidden prompt or model-generated rationale as authorization.

## 4. Data protection
Minimize information sent to model providers and tools. Enforce retrieval-time document permissions and tenant isolation. Scan outputs for secrets and personal data as defense in depth; redact safely and route ambiguous findings to review. Protect logs and traces too: they can become a secondary data-exfiltration channel.

## 5. Output validation
Treat generated output as untrusted input. Validate syntax, schema, enum values, length, URLs, paths and business invariants. Escape for the destination context. Do not execute generated code or interpolate model output into SQL, shell commands, HTML or authorization decisions. Valid JSON is not necessarily safe or correct.

## 6. Red-team workflow
1. Define assets, trust boundaries, abuse cases and severity.
2. Create safe synthetic fixtures for direct and indirect injection, tool escalation, cross-tenant retrieval, secret leakage, malformed output and approval bypass.
3. Assert both the expected block and a useful safe fallback.
4. Store failures as regression cases; do not preserve real credentials or personal data in fixtures.
5. Re-run after model, prompt, retrieval, tool, policy or dependency changes.
6. Combine automated tests with human review and incident-response exercises.

## Practical project
Build a small support assistant threat model. Implement a server-side tool allowlist, tenant-scoped retrieval checks, schema validation, output DLP and explicit approval for refunds. Add a synthetic red-team suite and document coverage, false positives/negatives, residual risk and rollback behavior.

## Lab limitations
This offline deterministic simulator uses synthetic examples and simple pattern checks. It does not attack external systems, execute tools, inspect real secrets or certify a deployment. Production security requires system-specific threat modeling, enforcement in trusted application code, operational monitoring and independent assessment.
