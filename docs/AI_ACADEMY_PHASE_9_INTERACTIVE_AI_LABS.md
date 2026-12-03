# AI Engineering Academy — Phase 9: Interactive AI Labs

## Outcome
Turn the AI Engineering Academy's conceptual material into hands-on, inspectable experiments with deterministic offline fixtures.

## Increment 1 — RAG retrieval workbench
- Search a local corpus of five curated passages.
- Inspect normalized query terms, per-passage TF-IDF scores, matched terms and ranked results.
- Adjust top-K and observe how candidate selection changes.
- Follow the retrieval trace from query parsing through ranking and grounding checks.
- Explicitly distinguish this lexical baseline from dense embedding retrieval and production vector databases.

## Next lab increments
1. Tokenization and context-window visualizer with clearly labelled tokenizer approximations and model-specific notes.
2. Embedding-space explorer with cosine similarity, nearest-neighbour retrieval and failure cases.
3. Transformer attention and inference-flow visualizer.
4. Dense RAG retrieval, reranking, chunking trade-offs and evaluation metrics.
5. Agent tool-calling state machine, retries, tool permissions and trace inspection.
6. MCP client/server protocol lab with resource, tool and prompt discovery.

## Engineering principles
- Labs work offline with deterministic fixtures; external model APIs are optional, never required for the core exercise.
- Each lab exposes inputs, intermediate steps, outputs, failure modes and a reset path.
- Scores and visualizations explain their assumptions and must not imply that lexical similarity guarantees factual correctness.
- Interactive controls must be keyboard accessible and usable with reduced motion.

## Validation
Run npm run test:ai-academy-rag-lab, npm run lint, the learning-surface inventory audits and the full CI workflow.