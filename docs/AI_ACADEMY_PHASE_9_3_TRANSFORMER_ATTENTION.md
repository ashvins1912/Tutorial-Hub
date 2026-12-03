# AI Engineering Academy — Phase 9.3: Transformer Attention Visualizer

## Learning outcomes
Learners can describe token-to-vector processing, explain query/key/value projections, derive scaled dot-product attention, interpret softmax weights, compute a weighted value sum, and explain why multiple heads are concatenated and projected.

## Interactive lab
- Select a query token and compare its query against every token key.
- Switch between two deterministic attention-head fixtures.
- Inspect Q, K and V vectors, raw/scaled score outputs, normalized attention weights and the weighted context vector.
- Step through tokenization/embedding, projections, scoring, softmax, value aggregation and multi-head combination.
- Observe that changing the query token changes the attention distribution.

## Formula
`Attention(Q,K,V) = softmax(QK^T / sqrt(d_k)) V`

## Model-integrity note
All Q/K/V values are hand-authored teaching fixtures. They are not learned model parameters and do not represent a trained transformer. The lab illustrates the computation, not training, residual/normalization blocks, positional encoding implementation or a complete transformer layer.

## Validation
Run `npm run test:ai-academy-transformer-lab`, `npm run lint` and the full CI workflow.
