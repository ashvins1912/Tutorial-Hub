# AI Engineering Academy — Phase 9.7: Secure Persistent RAG Generation

## Learning outcomes
By the end of this lab, learners can explain and implement authenticated ingestion, chunking, embedding persistence, tenant-scoped retrieval, grounded generation, citation handling, deletion and operational guardrails.

## Runtime architecture
1. The browser sends source text or a question through the authenticated API client. It never receives provider credentials.
2. The server verifies the Supabase session and derives the owner ID from the verified identity. Client-supplied owner IDs are ignored.
3. Ingestion validates title and size, chunks the source, requests embeddings from the configured OpenAI-compatible embedding endpoint, and persists source metadata, chunk text, offsets and vectors in MongoDB.
4. Retrieval loads only the authenticated user's bounded document set, embeds the question, ranks stored vectors with cosine similarity and selects a small evidence context.
5. The server calls the configured OpenAI-compatible chat-completions endpoint. The system instruction treats retrieved passages as untrusted data, requires citations and instructs the model to abstain when evidence is insufficient.
6. The API returns the answer and only citation records that correspond to source labels in the retrieved context.
7. Deletion removes the user's source record and its embedded chunks together.

## Environment configuration
Set these variables only on the backend:
- `RAG_EMBEDDING_BASE_URL`: OpenAI-compatible embeddings endpoint; HTTPS in hosted environments, localhost HTTP permitted for local development.
- `RAG_EMBEDDING_MODEL`: embedding model identifier.
- `RAG_EMBEDDING_API_KEY`: optional for local providers; secret for hosted providers.
- `RAG_GENERATION_BASE_URL`: OpenAI-compatible chat completions endpoint, for example `https://provider.example/v1/chat/completions` or a local Ollama-compatible endpoint.
- `RAG_GENERATION_MODEL`: chat model identifier.
- `RAG_GENERATION_API_KEY`: server-side API key; required for hosted providers and optional for localhost development providers.

## Current implementation limits
- Persistent records are stored in MongoDB with a user ID ownership boundary and per-user indexes. The application currently loads at most 50 documents and ranks their stored vectors in application memory. This is suitable for a bounded learning prototype, not a large-scale vector database.
- The current retrieval is dense cosine ranking. Hybrid lexical/dense ranking, managed vector indexes, pagination, background ingestion and shared observability are next improvements.
- A document is capped at 30,000 characters and 100 chunks. Only pasted text/Markdown is accepted; there is no PDF/DOCX parser in this phase.
- Prompt instructions and citation filtering reduce risk but do not prove factual correctness or eliminate prompt injection. Evaluate outputs, treat source text as untrusted, and never use model output as authorization.
- Per-user AI requests use the existing persistent system-design AI rate limiter. Tune limits for your deployment and provider budget.
- Deletion removes the MongoDB source and its chunks. External provider logs, backups and any future caches need their own retention/deletion policy.
- This implementation does not create a MongoDB Atlas Vector Search index, provision infrastructure, or deploy the application.

## Production hardening checklist
Before production rollout, add an Atlas Vector Search index or dedicated vector database, hybrid retrieval and reranking, ingestion jobs, source versioning, document-level ACLs, audit events, retention controls, backup/restore tests, prompt-injection evaluation, per-tenant quotas, cost/latency telemetry and human review for high-impact use cases.
