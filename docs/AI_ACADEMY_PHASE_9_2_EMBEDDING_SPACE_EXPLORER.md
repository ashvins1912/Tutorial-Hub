# AI Engineering Academy — Phase 9.2: Embedding Space Explorer

## Learning outcomes
Learners can explain how text embeddings represent inputs as dense vectors, calculate cosine similarity, rank nearest neighbours, and distinguish semantic retrieval from lexical matching.

## Interactive lab
- Three deterministic query scenarios explore semantic representation, grounded generation, and ranking quality.
- Five curated passage fixtures expose their four-dimensional vectors.
- Cosine similarity ranks nearest neighbours with deterministic tie-breaking and bounded top-K.
- A side-by-side panel compares dense-vector ranking with the Phase 9.1 TF-IDF lexical baseline.
- Explanations call out the assumptions, failure modes and distinction between similarity and factual correctness.

## Important model-integrity note
All vectors in this lab are hand-authored pedagogical fixtures. They are not produced by an embedding model, are not trained, and do not claim to represent a real model's latent space. A later implementation can add an optional model-backed adapter while preserving this offline exercise.

## Validation
Run `npm run test:ai-academy-embedding-lab`, `npm run lint`, and the full CI workflow.
