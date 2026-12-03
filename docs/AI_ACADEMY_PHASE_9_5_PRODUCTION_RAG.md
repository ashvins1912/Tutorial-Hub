# AI Engineering Academy — Phase 9.5: Production RAG Architecture

## Outcomes
Learners can connect a server-side embedding provider, reason about vector-store selection, design ingestion and retrieval boundaries, enforce tenant authorization, and trace the operational lifecycle of a RAG system.

## Live embedding endpoint
The authenticated endpoint is `POST /api/ai-academy/rag/embeddings`. It accepts 1–16 strings (up to 4,000 characters each) and calls an OpenAI-compatible embeddings API from the server. The browser never receives the provider API key.

Configure server environment variables:
- `RAG_EMBEDDING_BASE_URL`: complete embeddings endpoint URL, e.g. `http://127.0.0.1:11434/v1/embeddings` for a local Ollama OpenAI-compatible endpoint, or the HTTPS endpoint of a hosted provider.
- `RAG_EMBEDDING_MODEL`: provider model identifier (for example `nomic-embed-text`).
- `RAG_EMBEDDING_API_KEY`: optional bearer credential; keep it server-side only.

Remote HTTP endpoints are rejected; HTTPS is required except for localhost development. Requests require authentication and have a per-user in-memory rate limit. For multi-instance production, replace the in-memory limiter with a shared atomic store.

## Vector-store comparison
- **pgvector**: strong fit when Postgres is already the system of record and SQL joins/tenant filters matter. Manage vector dimensions, HNSW/IVFFlat tuning, vacuuming and connection pools.
- **Chroma**: useful for collections and rapid prototyping. Production requires explicit authentication, persistence, backups, capacity planning and tenant isolation.
- **FAISS**: high-performance library for local similarity search. It is not a hosted database; add metadata persistence, authorization, replication and index lifecycle management.

The lab includes an in-memory adapter to demonstrate upsert, cosine search, metadata filtering and delete. It is intentionally ephemeral. The UI's live experiment embeds a query plus four fixed passages, then ranks them in memory. It does not persist user content or provision any vector database.

## Secure retrieval pipeline
1. Parse and normalize sources while preserving source IDs and offsets.
2. Chunk on semantic boundaries and attach provenance, tenant, ACL, timestamp and content-type metadata.
3. Batch embed with a versioned model; store model name and vector dimensions.
4. Apply tenant/document authorization before candidate search and again before context assembly.
5. Retrieve hybrid candidates, rerank a bounded shortlist, deduplicate and enforce a context token budget.
6. Pass delimited evidence to the generator; treat retrieved text as untrusted input and require citations/abstention behavior.
7. Observe latency, provider failures, index freshness, retrieval metrics, token usage and groundedness.

## Operational gaps before real production use
The embedding endpoint is a provider adapter, not a full production vector database. The rate limiter is process-local; replace it with shared storage for multiple instances. Add encrypted durable vector storage, tenant-scoped database policies, deletion propagation, re-embedding/version migration, backups, monitoring and a representative relevance benchmark before production rollout.
