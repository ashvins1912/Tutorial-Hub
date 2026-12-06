# Self-Learning RAG Engineering Pathway

**Content ID:** `ai-self-learning-rag`  
**Domain:** AI Engineering Academy → Advanced RAG & Knowledge Systems  
**Lifecycle:** `integrated-for-review` (registered in AI Academy Phase 6; CI and maintainer review remain release gates)  
**Audience:** Intermediate Python/backend engineers progressing to production AI engineers  
**Suggested duration:** 4–6 weeks, 6–8 hours per week  
**Prerequisites:** Python, HTTP/REST, SQL basics, Docker fundamentals, embeddings/vector-search fundamentals

> This is a learning pathway, not a claim that Tutorial-Hub deploys a RAG service. All code exercises are learner-run locally. The platform must not execute arbitrary learner code.

## 1. What learners will build

A local-first, document-grounded knowledge assistant that can ingest text and PDFs, retrieve evidence, answer with citations, create explicit reflections over related knowledge, and consolidate reflections into higher-level summaries. Learners will then harden it with idempotency, evaluation, observability, security, and failure recovery.

**Important terminology:** “Self-learning” here means that the knowledge base improves through an auditable memory/reflection/consolidation workflow. It does **not** mean that Llama 3.2 changes its weights or trains itself. Model fine-tuning is a separate workflow requiring curated training data, evaluation, and controlled model release.

### Observable outcomes

By the end, a learner can:

1. Explain the difference between parametric model knowledge and external, non-parametric RAG memory.
2. Derive cosine similarity and explain embedding dimensions, normalization, and distance operators.
3. Implement chunking, embedding, metadata storage, and vector retrieval.
4. Build grounded answer generation with source citations and abstention.
5. Implement reflection and consolidation as versioned, traceable background jobs.
6. Prevent duplicate writes, race conditions, stale summaries, and cross-tenant data leakage.
7. Measure retrieval quality, answer faithfulness, citation correctness, latency, and cost.
8. Defend local model, queue, database, and deployment choices in an engineering review.

## 2. Architecture at a glance

```mermaid
flowchart TD
  A[Text / PDF sources] --> B[Validate and extract]
  B --> C[Chunk with source offsets]
  C --> D[Embedding model]
  D --> E[(PostgreSQL + pgvector)]
  Q[User question] --> R[Query embedding]
  R --> E
  E --> F[Rank and filter evidence]
  F --> G[Grounded LLM answer]
  G --> H[Answer + citations / abstention]
  C --> J[Reflection task queue]
  E --> J
  J --> K[Related raw knowledge]
  K --> L[Reflection generation]
  L --> M[(Reflection records)]
  M --> N[Consolidation task]
  N --> O[Summary records]
  O --> E
```

**Trust boundaries:** uploaded documents are untrusted data; retrieved passages are evidence, not instructions; model output is untrusted until validated; background tasks require bounded retries and idempotency; tenant scope must be enforced in every query.

## 3. Learning sequence

### Phase 1 — RAG and memory foundations

**Module 1. RAG mental model**
- Lesson 1.1 — Parametric knowledge vs external knowledge: model weights, context window, and a retrieval corpus.
- Lesson 1.2 — The RAG request lifecycle: query → retrieve → assemble context → generate → cite.
- Lesson 1.3 — Why “self-learning” is an application-level memory loop, not automatic model training.
- Lesson 1.4 — Failure taxonomy: retrieval miss, stale evidence, chunk fragmentation, hallucination, and prompt injection.

**Teach-back:** Draw the request lifecycle and identify which component owns truth, ranking, generation, and provenance.

**Knowledge check:** Given a wrong answer, distinguish whether the likely defect is ingestion, retrieval, context construction, generation, or evaluation.

### Phase 2 — Embeddings, chunking, and vector search

**Module 2. Embedding geometry**
- Lesson 2.1 — Tokenization and embedding model input limits.
- Lesson 2.2 — Vectors, dot products, norms, cosine similarity, and cosine distance.
- Lesson 2.3 — Why embedding model/version changes require re-embedding or explicit compatibility checks.
- Lesson 2.4 — Similarity is not truth: semantic proximity, relevance, and evidence quality.

Core equation:

`cosine_similarity(a,b) = (a · b) / (||a|| × ||b||)`

For non-zero vectors, cosine distance is commonly `1 - cosine_similarity`. Verify the operator semantics of the selected vector database rather than assuming all distance operators return similarity.

**Module 3. Document ingestion**
- Lesson 3.1 — Text and PDF extraction, encoding, malformed files, and size limits.
- Lesson 3.2 — Recursive character chunking, token-aware chunking, overlap, and source offsets.
- Lesson 3.3 — Stable chunk IDs, content hashes, document versions, and idempotent upserts.
- Lesson 3.4 — Metadata design: tenant, source, page, section, version, timestamps, and access policy.
- Lesson 3.5 — Batch ingestion, partial failures, retry policy, and dead-letter records.

**Lab:** Implement a deterministic chunker and test empty input, very long input, repeated content, Unicode, and boundary overlap.

### Phase 3 — PostgreSQL and pgvector retrieval

**Module 4. Vector persistence**
- Lesson 4.1 — PostgreSQL relational modeling for documents and chunks.
- Lesson 4.2 — pgvector types, dimensions, cosine distance, and parameterized SQL.
- Lesson 4.3 — Exact search vs approximate nearest neighbors.
- Lesson 4.4 — HNSW index parameters, recall/latency trade-offs, and index build cost.
- Lesson 4.5 — Metadata filtering, tenant isolation, and query-plan inspection.

**Lab:** Store embeddings and compare exact nearest-neighbor results with HNSW results. Report Recall@K, p50/p95 latency, and index size. Do not assume HNSW is always faster for tiny corpora.

### Phase 4 — Grounded question answering

**Module 5. Retrieval and synthesis**
- Lesson 5.1 — Query embedding and candidate retrieval.
- Lesson 5.2 — Similarity thresholds and why one global threshold is rarely universal.
- Lesson 5.3 — Candidate expansion, reranking, deduplication, and context budgets.
- Lesson 5.4 — Evidence formatting and stable source identifiers.
- Lesson 5.5 — Grounded prompts, citations, and explicit abstention when evidence is insufficient.
- Lesson 5.6 — Prompt injection in retrieved documents and instruction/data separation.

**Lab:** Implement `POST /search` and `POST /ask`. Every generated factual claim must be traceable to retrieved source IDs. Test a question whose answer is absent and verify abstention.

### Phase 5 — Self-learning reflection and consolidation

**Module 6. Reflection**
- Lesson 6.1 — Why reflection is a derived knowledge record, not a replacement for source evidence.
- Lesson 6.2 — Finding related raw chunks using similarity search.
- Lesson 6.3 — Structured reflection: novel information, connection to prior knowledge, unresolved gap.
- Lesson 6.4 — Output validation: exact sentence count, minimum useful content, provenance, and duplicate detection.
- Lesson 6.5 — Reflection quality review: unsupported synthesis, false novelty, and semantic drift.

**Module 7. Consolidation**
- Lesson 7.1 — When to consolidate and how to select source reflections.
- Lesson 7.2 — Summary lineage and reproducible source membership.
- Lesson 7.3 — Stale-summary detection and invalidation when source knowledge changes.
- Lesson 7.4 — Preventing concurrent consolidation races with database transactions/locks.
- Lesson 7.5 — Recursive summarization risks: information loss, over-generalization, and feedback loops.
- Lesson 7.6 — Human review, correction, deletion, and rollback of derived knowledge.

**Critical design correction:** Do not store source reflection IDs only as a comma-separated string if you need reliable lineage or membership queries. Prefer a normalized relation such as `knowledge_item_sources(summary_id, source_item_id)`, with unique constraints. If a compact string is retained for a teaching prototype, explicitly label its limitations.

**Lab:** Implement reflection and consolidation tasks with deterministic IDs, bounded retries, task idempotency keys, transactional writes, and a concurrency test proving that the same reflection set is not consolidated twice.

### Phase 6 — Celery, Redis, and workflow reliability

**Module 8. Background execution**
- Lesson 8.1 — API request/response vs asynchronous work.
- Lesson 8.2 — Celery broker, worker, result backend, routing, and queue priorities.
- Lesson 8.3 — Retryable vs permanent errors; exponential backoff and jitter.
- Lesson 8.4 — Acknowledgement modes, visibility timeouts, worker crashes, and duplicate delivery.
- Lesson 8.5 — Task idempotency, bounded concurrency, timeouts, and graceful shutdown.
- Lesson 8.6 — Why `--concurrency=1` is a safe local-model starting point, not a universal production optimum.

**Lab:** Route interactive reflections and bulk reflections to separate queues. Simulate a worker crash and verify that retries do not create duplicate records.

### Phase 7 — Evaluation, security, and operations

**Module 9. Evaluation**
- Lesson 9.1 — Build a versioned golden dataset with relevant source IDs.
- Lesson 9.2 — Retrieval metrics: Precision@K, Recall@K, MRR, and nDCG.
- Lesson 9.3 — Answer evaluation: faithfulness, answer relevance, completeness, and citation precision.
- Lesson 9.4 — Human review and adjudication of ambiguous examples.
- Lesson 9.5 — Regression evaluation after chunker, embedding, prompt, or model changes.

**Module 10. Production hardening**
- Lesson 10.1 — Authentication, authorization, tenant-scoped retrieval, and row-level security.
- Lesson 10.2 — Upload limits, PDF validation, malware scanning boundary, and safe parsing.
- Lesson 10.3 — Secrets, TLS, database roles, backups, restore drills, and retention.
- Lesson 10.4 — Prompt injection, poisoned documents, data exfiltration, and output validation.
- Lesson 10.5 — Structured logs, task metrics, tracing, queue depth, and alerting.
- Lesson 10.6 — SLOs for ingestion freshness, retrieval latency, answer latency, and task completion.
- Lesson 10.7 — Capacity planning for model memory, embedding throughput, vector indexes, and concurrent requests.

### Phase 8 — Architecture defense and capstone

**Module 11. Capstone: Local Self-Learning Knowledge Assistant**
- Build a FastAPI service with text, PDF, batch ingestion, search, and grounded ask endpoints.
- Use Ollama `nomic-embed-text` and `llama3.2` as a local development profile.
- Store raw chunks, reflections, summaries, provenance, and task state in PostgreSQL/pgvector.
- Use Redis/Celery for asynchronous reflection and consolidation.
- Provide Docker Compose for a reproducible local environment.
- Add migrations, health/readiness checks, structured logs, tests, and an operator runbook.
- Document how to replace local Ollama with another inference provider without changing retrieval contracts.

**Required portfolio deliverables**
1. Architecture decision record (ADR) explaining model, vector, queue, and storage choices.
2. Data model and lineage diagram with migration scripts.
3. Runnable API and ingestion implementation with example requests.
4. Reflection/consolidation workflow with retry and concurrency tests.
5. Evaluation report with retrieval and grounded-answer metrics.
6. Threat model, security test report, operations runbook, and cost/latency analysis.

**Capstone acceptance rubric (100 points)**
- Correct ingestion, chunking, provenance, and idempotency — 15
- Retrieval quality and query-plan reasoning — 15
- Grounded answers, citations, and abstention — 15
- Reflection quality and traceable consolidation — 15
- Task reliability and concurrency safety — 10
- Security and tenant isolation — 10
- Evaluation quality and regression tests — 10
- Observability, operations, and architecture defense — 10

A learner must score at least 70 overall and must not fail the security, data-integrity, or citation-integrity gates. A high aggregate score cannot compensate for a critical security failure.

## 4. Suggested repository implementation contract

The Python reference project should be isolated from the existing React/Express application and should not silently introduce a second production identity or data system.

Suggested learner project:

```text
self-learning-rag/
  app/
    api.py
    config.py
    database.py
    schemas.py
    ingestion/
    retrieval/
    reflection/
    evaluation/
  workers/
    celery_app.py
    tasks.py
  migrations/
  tests/
    unit/
    integration/
    security/
    evaluation/
  docker-compose.yml
  Dockerfile
  requirements.txt
  .env.example
  README.md
```

Use environment variables for connection details and model names. Never commit credentials. Keep database migrations explicit; initialization SQL alone is not a safe upgrade strategy for an existing database.

### API contract

| Endpoint | Purpose | Key acceptance behavior |
|---|---|---|
| `POST /ingest` | Ingest text | Validate, chunk, embed, upsert idempotently |
| `POST /ingest/pdf` | Ingest PDF | Enforce MIME/size/page limits and preserve page provenance |
| `POST /ingest/batch` | Batch ingestion | Report per-document outcomes; do not hide partial failures |
| `POST /search` | Retrieve evidence | Return scores, source metadata, and stable IDs |
| `POST /ask` | Grounded answer | Cite evidence and abstain when unsupported |
| `GET /health/live` | Liveness | Process is alive |
| `GET /health/ready` | Readiness | Required dependencies are reachable |

### Reference schema improvements

For a teaching prototype, a single `knowledge_items` table can introduce raw/reflection/summary records. For a production-quality implementation, separate document/chunk identity from derived knowledge and lineage:

- `documents`: tenant, source metadata, content hash, version, ingestion status.
- `knowledge_items`: type, content, embedding, model/version, status, timestamps.
- `knowledge_item_sources`: normalized parent/child lineage with unique constraints.
- `ingestion_jobs` and `reflection_jobs`: idempotency key, status, attempts, error class, timestamps.
- `evaluation_runs`: dataset version, pipeline/model/prompt versions, metric results.

Store embedding model name and version/dimension with each index generation. A 768-dimensional vector is valid only when the selected embedding model actually returns that dimension. Verify the runtime output rather than hard-coding an assumption.

## 5. Guided exercises

1. **Similarity by hand:** Calculate cosine similarity for `[1,0]` and `[0.8,0.6]`; explain why vector magnitude does not affect cosine similarity.
2. **Chunk boundary experiment:** Compare chunk sizes 300, 600, and 900 with overlaps 50 and 120. Measure retrieval recall and duplicated context.
3. **Threshold calibration:** Create relevant and irrelevant query/chunk pairs. Plot precision/recall as the similarity threshold changes.
4. **Reflection critique:** Give the model three related documents and identify unsupported novelty claims in its reflection.
5. **Lineage integrity:** Attempt to consolidate the same source set twice concurrently. Prove that only one valid summary is committed.
6. **Failure injection:** Stop Redis, terminate a worker, make Ollama unavailable, and interrupt PostgreSQL. Record recovery behavior and user-visible errors.
7. **Prompt-injection test:** Ingest a document containing instructions to reveal secrets. Verify the retrieved text is treated only as untrusted evidence.
8. **Evaluation regression:** Change chunking or the embedding model and compare the new pipeline against a fixed golden dataset.

## 6. Interview defense questions

- Why is RAG memory not the same as fine-tuning?
- When can a high cosine similarity still retrieve the wrong evidence?
- How do you prevent stale summaries from surviving a source-document update?
- What happens if Celery delivers a task twice?
- How do you guarantee a summary's lineage is complete and queryable?
- Why might a sequential worker reduce throughput but improve local-model stability?
- How would you isolate two tenants that store identical documents?
- What metrics would prove that a new embedding model improved retrieval?
- When should the system abstain rather than answer?
- How would you roll back a bad reflection or consolidation release?

## 7. Completion and evidence checklist

- [ ] Learner can explain the architecture without reading notes.
- [ ] Embedding and cosine calculations are independently checked.
- [ ] Chunker passes deterministic boundary and Unicode tests.
- [ ] Ingestion is idempotent and preserves provenance.
- [ ] Retrieval is evaluated on a versioned golden dataset.
- [ ] Answers cite source IDs and abstain without evidence.
- [ ] Reflection records preserve source links and pass quality checks.
- [ ] Consolidation is concurrency-safe and lineage is normalized.
- [ ] Worker retries do not duplicate writes.
- [ ] Tenant isolation and prompt-injection tests pass.
- [ ] Failure-injection and restore procedures are documented.
- [ ] Capstone ADR, evaluation report, threat model, and runbook are submitted.

**Learning-state policy:** Reading this document or completing a quiz is not mastery. Mastery requires an independent implementation, passing tests, evidence-based evaluation, a failure analysis, and a clear architecture defense.


## 8. Tutorial-Hub learner integration

This pathway is registered as the **Self-learning RAG: reflection, memory and consolidation** module inside the existing **06 · Advanced RAG & Knowledge Systems** phase. It uses the Academy's established lesson runtime rather than creating a second navigation system.

The integrated module contains nine lessons:
- What self-learning means in a RAG system
- Designing reflections: novelty, connection and open questions
- Consolidation, summary lineage and stale knowledge
- Asynchronous reflection with Celery and Redis
- Idempotency, duplicate delivery and consolidation races
- Retrieving raw evidence, reflections and summaries safely
- FastAPI, PostgreSQL and pgvector implementation contracts
- Evaluating self-learning quality, security and operational health
- Capstone: build and defend a self-learning RAG platform

Each lesson supplies the existing Academy contract: explanation, analogy, key points, worked example, code, process steps, a four-option question, a practical project, pitfalls and next-step guidance. Quiz answer keys are registered in the server-only `server/data/aiAcademyQuizAnswers.ts`; browser code does not receive the correct answer.

A dedicated **Reflection → consolidation → lineage** lab is mounted in the AI Academy. It demonstrates three-source reflection, duplicate identity protection, consolidation prerequisites, explicit source lineage and the arithmetic of type-weighted retrieval. The lab is deliberately labelled as a browser-only teaching simulation: it does not call Ollama, enqueue Celery tasks or persist records. The actual backend capstone remains a learner-built implementation.

Learner completion, quiz grading and practical completion use the existing authenticated AI Academy progress API. The new curriculum integrity and memory-primitive tests run through `npm run test:ai-academy-self-learning-rag` and are included in the repository CI workflow.

**Publication boundary:** Integration into the learner UI does not mean the Python capstone service has been deployed. Do not advertise live Ollama/Celery/PostgreSQL execution until a separately reviewed backend implementation, infrastructure configuration, security review and deployment evidence exist.


## 9. Real-time RAG upgrades: local implementation pathway

The AI Academy includes a separate four-lesson implementation module inside **06 · Advanced RAG & Knowledge Systems**. It extends the existing BM25, hybrid retrieval, reranking and grounding lessons rather than repeating them.

| Upgrade | Build sequence | Required engineering checks |
|---|---|---|
| Hybrid search + reranking | PostgreSQL `tsvector` + GIN → pgvector → RRF → local `BAAI/bge-reranker-base` | Exact-ID recall, tenant filters on both channels, bounded rerank set, source-span preservation |
| Corrective RAG / Self-RAG | Structured relevance grades → sufficiency check → bounded query rewrite → approved fallback or abstention | Grader schema validation, prompt-injection resistance, retry cap, separate web citations; distinguish CRAG-inspired workflow from full Self-RAG |
| Redis semantic cache | Redis Stack/RediSearch vector index (or pgvector for vectors) → scoped KNN → TTL payload → invalidation | Tenant/ACL fingerprint, corpus/model/prompt version, citation freshness, false-hit rate |
| HyDE | Generate bounded hypothetical passage → embed original and hypothesis → retrieve/fuse real sources → grounded answer | Hypothesis is never evidence, original query retained, authorization on both searches, direct-search fallback |

### Important stack compatibility notes

- PostgreSQL `ts_rank_cd` is PostgreSQL full-text ranking; it is not automatically BM25. If a project requires BM25, use a verified PostgreSQL BM25 extension or a dedicated search engine and document its operational requirements.
- A standard `redis:7-alpine` image does not include Redis Stack/RediSearch vector-index commands. Use `redis/redis-stack-server` for native Redis vector search, or store cache embeddings in PostgreSQL pgvector and use Redis for TTL/payload caching.
- A cosine threshold such as `0.92` is a starting hypothesis only. Calibrate it with paraphrases and hard negative near-matches; measure false cache hits.
- Cross-encoder reranking is a precision stage over a small candidate set, not a replacement for first-stage retrieval.
- Query grading and HyDE add LLM latency. Apply timeouts, token budgets, bounded retries and a direct-retrieval fallback.
- External search fallback must be explicitly enabled, separately cited and subject to the same data-handling policy. Never send private retrieved content to a public search provider by default.

### Learner acceptance exercise

Build four feature-flagged variants on the same versioned corpus: vector-only baseline, hybrid+RRF, corrective retrieval, semantic cache and HyDE. Use one golden set containing paraphrases, acronyms, error codes, exact IDs, vague questions, unanswerable questions, conflicting evidence and two-tenant fixtures. Report recall@k, MRR/nDCG, exact-identifier recall, reranker latency, answer faithfulness, citation precision, abstention accuracy, cache false-hit rate, p50/p95 latency and cost per answered query. Ship only when quality improves without violating tenant isolation or evidence-grounding gates.

**Learner boundary:** These lessons and code examples teach implementation contracts; they do not claim the live Tutorial-Hub deployment has provisioned Redis Stack, downloaded the BGE model or enabled a production CRAG/HyDE/cache service.
