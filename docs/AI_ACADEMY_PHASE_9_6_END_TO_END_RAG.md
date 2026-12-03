# AI Engineering Academy — Phase 9.6: End-to-End Grounded RAG Application

## What learners build
A local-first RAG application flow: add text/Markdown sources, split them into provenance-preserving chunks, retrieve with BM25-style lexical scoring, optionally fuse a dense ranking, generate an extractive answer only from retrieved evidence, inspect source citations, keep a short in-memory conversation trail, and evaluate retrieval against labeled queries.

## Supported input and limitations
This lab accepts pasted plain text or Markdown. It does not claim to parse PDF, DOCX, HTML or arbitrary uploads. The learner's sources and conversation exist only in component memory and are cleared when the page is reloaded. No durable database or tenant-scoped persistence is provisioned.

The answer composer is deliberately extractive and evidence-constrained. It selects matching sentences from retrieved passages and attaches source IDs. It is not an LLM generation endpoint, does not paraphrase evidence, and abstains when no matching evidence is found. This avoids implying that a language model is configured when Phase 9.5 only provides embeddings.

## Retrieval pipeline
1. Add a source with a stable source ID and title.
2. Chunk text on sentence boundaries with bounded overlap and source word offsets.
3. Retrieve lexical candidates using a BM25-style term-frequency / inverse-document-frequency score.
4. Optionally embed the query and a bounded candidate set through the authenticated Phase 9.5 endpoint; fuse dense and lexical ranks using reciprocal-rank fusion.
5. Return an extractive answer with chunk-level citations. Retrieved text is evidence, not instructions.
6. Keep the last few turns in component memory to support follow-up context; the memory is not persisted.
7. Evaluate Recall@K, Precision@K and MRR on labeled queries.

## Production gaps
This is a teaching application, not a production multi-tenant service. Add durable tenant-scoped storage, source authorization before retrieval and again before context assembly, deletion propagation, background ingestion, robust file parsers, model-version migration, shared rate limiting, observability, and a separately configured LLM generation adapter before production use. Never store secrets in the browser.
