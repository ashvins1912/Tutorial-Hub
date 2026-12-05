# AI Engineer Systems Practicum: From Equations to Production

This guide accompanies Academy Phase 10, **AI Engineer Systems Practicum**. It is deliberately an engineering assessment, not a passive tutorial playlist. Learners must derive mechanisms, implement them, test correctness, measure performance, explain failure modes and defend architectural decisions.

## Graduate outcomes

A graduate can:

1. Derive scaled dot-product attention, annotate all tensor dimensions and explain scaling, softmax, causal masking and value aggregation.
2. Implement a multi-head causal attention module and decoder-only Transformer, including next-token loss and residual/normalization paths.
3. Verify gradients, diagnose numerical instability, train a reproducible model and resume from a complete checkpoint.
4. Estimate GPU memory for weights, gradients, optimizer states, activations and KV cache; use profiler evidence to identify bottlenecks.
5. Explain prefill/decode, KV-cache allocation, continuous batching and prefix caching; benchmark serving with TTFT/TPOT and throughput.
6. Produce a capacity plan, failure-mode analysis and oral defense with quantified assumptions and rollback choices.

## Learning sequence and six portfolio artifacts

| Stage | Engineering work | Required artifact | Acceptance evidence |
|---|---|---|---|
| 1. Attention math | Derive QK transpose / sqrt(d), softmax, mask and AV with shapes | Attention derivation and tensor-shape atlas | Hand derivation, causal-mask proof, reference parity and shape tests |
| 2. Transformer implementation | Implement multi-head attention, decoder blocks and next-token objective | Transformer from scratch | Runnable model, parameter count, forward trace, causal non-leakage test |
| 3. Training discipline | Gradient checks, deterministic loop, fine-tuning and held-out evaluation | Autograd and training lab | Finite-difference report, run manifest, resumable checkpoint and evaluation comparison |
| 4. GPU forensics | Memory accounting and profiler-based diagnosis | GPU memory forensic report | Component calculator, trace, root-cause analysis and measured optimization |
| 5. Inference systems | Prefill/decode, KV cache and engine benchmarking | Inference architecture benchmark | Fixed trace, p50/p95/p99 TTFT/TPOT, throughput, memory, error rate and SLO decision |
| 6. Engineering defense | Capacity planning, trade-offs and incident drills | Architecture defense dossier | Design diagram, assumptions, failure runbook and recorded 20-minute defense |

## The equations learners must be able to explain

### Scaled dot-product attention

\[
\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}+M\right)V
\]

For Q [B,H,Tq,D], K [B,H,Tk,D] and V [B,H,Tk,Dv]:

- QK transpose has shape [B,H,Tq,Tk].
- Softmax normalizes along Tk, the key-position axis.
- M is an additive mask. A causal mask prevents a query from attending to future key positions.
- The output has shape [B,H,Tq,Dv].
- sqrt(D) controls logit scale as head width changes; it is not an arbitrary constant.

Learners must explain why the mask is applied before softmax, why future-token leakage invalidates an autoregressive model, and how head concatenation returns [B,T,C].

### Transformer block and objective

A pre-norm decoder block can be written:

\[
x' = x + \mathrm{MHA}(\mathrm{LN}(x)),\qquad
x_{\mathrm{next}}=x'+\mathrm{MLP}(\mathrm{LN}(x'))
\]

The language-model objective shifts targets one token forward and computes cross-entropy only over valid target positions. Learners must trace a token through embeddings, attention, MLP, residuals, vocabulary logits and loss.

### GPU memory

A useful first-order KV-cache estimate is:

\[
M_{\mathrm{KV}}=2\,L\,H_{\mathrm{KV}}\,D_{\mathrm{head}}\,B_{\mathrm{elem}}\,T\,N_{\mathrm{seq}}
\]

This is a planning estimate, not a complete allocator model. Training additionally consumes parameter, gradient, optimizer and activation memory. Inference additionally needs weights, KV cache, runtime/workspace and allocator headroom. Measure allocated, reserved and peak memory under a representative workload.

## Required benchmark protocol

- Pin model/tokenizer revisions, data hash, engine version, driver/CUDA, GPU model and all serving flags.
- Publish prompt/output length distributions, arrival pattern, concurrency and prefix-reuse ratio.
- Warm up, repeat trials and publish sample counts and p50/p95/p99.
- Separate queue delay, prefill, TTFT, TPOT/ITL and end-to-end latency.
- Report output tokens/sec, requests/sec, GPU memory, KV utilization, preemptions, error rate and quality.
- Sweep concurrency and context length. Include cancellation, overload, restart and one-GPU-loss scenarios.
- Change one optimization at a time and preserve raw measurements.

## Assessment rubric

Score each dimension from 0 to 4. A learner passes only with **at least 18/24 overall and no score below 3 in fundamentals, implementation or GPU/inference diagnosis**.

| Dimension | 0–1: Not yet competent | 2: Developing | 3: Engineering-ready | 4: Strong |
|---|---|---|---|---|
| Mathematical reasoning | Formula recitation or incorrect shapes | Mostly correct derivation with gaps | Correct equation, shapes, masks and scaling rationale | Also explains numerical stability and edge cases |
| Implementation | Cannot run or leaks future tokens | Runs but weak tests | Correct Transformer with shape, causal and gradient tests | Reference parity, clean abstractions and performance awareness |
| Training rigor | No reproducibility or valid evaluation | Partial manifest/evaluation | Reproducible run, checkpoint resume and held-out comparison | Statistical uncertainty, ablations and failure analysis |
| GPU diagnosis | Guesses at OOM cause | Basic estimate only | Component budget plus profiler-backed root cause | Predicts scaling and validates optimization trade-offs |
| Inference architecture | Chooses by popularity | Knows components but lacks measurements | Explains prefill/decode, KV, TTFT/TPOT and capacity | Defends SLO trade-offs and overload/failure behavior |
| Technical defense | Cannot explain assumptions | Answers happy-path questions | Clear evidence-backed 20-minute defense | Handles adversarial scenario changes and revises design coherently |

## Mandatory interview defense prompts

1. Derive attention from tensor shapes. What changes if Tq is not equal to Tk? Which axis does softmax normalize?
2. Show how your causal mask prevents a future token from changing an earlier logit.
3. Why can loss decrease even when an implementation is wrong? Show your gradient-check evidence.
4. Estimate training memory and inference KV memory for a model configuration. Which term grows with active sequences?
5. A run OOMs only at long context. What do allocated/reserved memory and a profiler trace tell you?
6. Why can a high-throughput inference configuration violate p95 TTFT?
7. Explain the consequences of enabling quantization, prefix caching, chunked prefill or continuous batching. What evidence justifies each choice?
8. Traffic doubles and one GPU disappears. What queues, admission controls, SLOs and fallback behavior apply?
9. A retrieved document contains a prompt injection. Which security controls are enforced outside the model?
10. Which assumptions would make you reverse your architecture decision?

## Definition of done

The capstone is complete only when all six artifacts are reviewable, reproducible and linked to a single commit/release manifest. Each artifact must include source code, tests, configuration, raw results, environment details, known limitations and a short explanation of failed approaches. A polished diagram or tutorial completion badge is not sufficient evidence.
