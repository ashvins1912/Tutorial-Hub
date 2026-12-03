# AI Engineering Academy — Phase 9.4: Advanced RAG Engineering

## Learning outcomes
Learners can choose chunk boundaries and overlap deliberately, explain dense versus lexical retrieval, combine rankings with reciprocal rank fusion, apply metadata constraints before ranking, understand a cross-encoder reranking stage, and calculate retrieval metrics from relevance judgments.

## Lab workflow
1. Inspect sentence-aware chunking and stable chunk IDs.
2. Search the deterministic local corpus with lexical, concept-vector dense, or hybrid reciprocal-rank fusion.
3. Filter by topic and content level before ranking.
4. Compare first-stage candidate rankings and optionally rerank a bounded shortlist.
5. Evaluate five labeled scenarios using Recall@K, Precision@K, MRR and NDCG@K.

## Important implementation boundaries
- The corpus and relevance labels are hand-authored teaching fixtures, not a representative production benchmark.
- The dense path uses transparent concept-feature vectors, not a learned embedding model.
- The reranker is a deterministic query-passage heuristic, not a trained cross-encoder.
- The component does not call a hosted model, vector database or external API.
- Metadata filtering is demonstrated before candidate ranking. Real applications must enforce tenant/document authorization at every retrieval and context-assembly boundary.
- Retrieved passages are untrusted data. They must not override system instructions or access policy.

## Validation
Run `npm run test:ai-academy-advanced-rag`, `npm run lint`, and the repository CI workflow.
