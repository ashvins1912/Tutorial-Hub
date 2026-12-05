# Phase 12.1 — Role-Based Career Evidence & Project Defense

## Why this increment

Phase 12 introduced a useful learner checklist, but its checkboxes are self-reported and stored only in local component state. They must not be presented as verified mastery. The roadmap's Phase 12 acceptance criteria require role-specific skill maps and traceability to completed projects and assessed objectives.

## Role pathways

- AI Engineer: product engineering, LLM fundamentals, RAG, bounded agents, architecture, security and portfolio defense.
- LLM Application Engineer: context/prompt engineering, RAG, evaluation, agent safety, reliability and product integration.
- ML Engineer: problem solving, software quality, systems, model evaluation, architecture and lifecycle operations.
- AI Platform / Infrastructure Engineer: systems foundations, serving architecture, reliability, security, observability and cost controls.

## Evidence contract

The evidence mapper accepts existing Phase 11 capstone evidence records and reviewed assessment-attempt records. A capstone artifact only counts when its status is explicitly verified, its identity is complete, its URI is HTTPS, its commit SHA is 40 hexadecimal characters and it has an owner. An assessment only counts when it is passing, within the 0–100 score range, explicitly reviewer-verified and has a reviewer and stable attempt/objective IDs.

Each competency result returns the source IDs and labels that support it. Pending, failed, unreviewed, malformed and self-reported records do not count. The mapper is pure and deterministic; it does not claim to authenticate a reviewer, fetch an artifact, verify a Git signature or persist records. The calling application must supply records from an authorized server-side source before presenting them as verified.

## Project walkthrough

A seven-part defense template guides the learner through problem context, architecture decisions, personal implementation, evaluation, security, operations and reflection. It requires concrete links to artifacts rather than invented metrics or accomplishments.

## Limitations and next integration step

- No assessment or capstone record is fabricated or automatically imported.
- The current Academy UI does not yet have a server adapter that supplies the authenticated learner's verified records; until that adapter exists, verified coverage remains zero/unknown rather than inferred from checkboxes.
- Self-assessment, practice completion, quiz results and reviewer-verified evidence remain distinct dimensions.
- This increment is a traceability contract and role-path foundation, not a hiring score, credential or employment guarantee.
