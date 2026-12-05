# AI Engineer Mastery: Deep Learning, Transformers, NLP and Inference Systems

This companion guide supports Tutorial Hub's new **Deep Learning, Transformers & NLP** Academy phase. It is an engineering progression: derive the math, implement the operation, verify it, profile it and explain its production trade-offs.

## Learning sequence and evidence

| Stage | Study | Required evidence |
|---|---|---|
| Math and tensors | Linear algebra, tensor shapes, probability, derivatives, chain rule, autograd, cross-entropy, numerical stability | Derive gradients and implement a stable training loop |
| Neural networks | MLPs, activations, embeddings, normalization, residual connections, initialization and generalization | Train and diagnose an MLP; inspect learned representations |
| NLP foundations | Normalization, BPE/WordPiece/Unigram, causal/masked/seq2seq objectives | Train a tokenizer and a character-level language model |
| Transformers | Q/K/V, scaled dot-product attention, multi-head attention, masks, positional encodings, RoPE, MLP and residual blocks | Implement a decoder-only Transformer from scratch |
| Training and adaptation | Pretraining, teacher forcing, AdamW, schedules, checkpoints, evaluation, SFT, LoRA and preferences | Train a small GPT and adapt it with LoRA |
| Systems | FlashAttention, HBM/SRAM IO, prefill/decode, KV cache, PagedAttention, prefix cache, continuous batching, chunked prefill and serving SLOs | Benchmark an inference service and defend memory/latency choices |

## Essential equations

**Linear layer:** for X ∈ R^(B×D), W ∈ R^(D×H), Y=XW+b ∈ R^(B×H).

**Gradient descent:** θ ← θ − η∂L/∂θ.

**Cross-entropy:** H(p,q)=−Σᵢpᵢlog(qᵢ). For a one-hot target, loss is −log probability assigned to the correct class.

**Scaled dot-product attention:** Attention(Q,K,V)=softmax(QKᵀ/√Dh + M)V. Softmax is over key positions; M masks future or invalid positions.

**Causal language modeling:** L=−ΣₜlogP(xₜ|x₍<t₎). Shift labels by one position and ignore padding.

**KV cache:** approximate bytes/token = 2 × layers × KV heads × head dimension × bytes/element. Multiply by cached tokens and active sequences; add allocator/runtime overhead and headroom.

## Resource library

### Visual intuition
- [The Illustrated Transformer — Jay Alammar](https://jalammar.github.io/illustrated-transformer/): Draw the data flow and annotate every tensor shape before coding.
- [3Blue1Brown: Neural Networks](https://www.3blue1brown.com/topics/neural-networks): Build intuition for gradient descent and representation learning.
- [3Blue1Brown: GPT and Transformers](https://www.3blue1brown.com/lessons/gpt): Use as a visual bridge into attention, embeddings and generation.

### Code-first implementations
- [Neural Networks: Zero to Hero — Andrej Karpathy](https://karpathy.ai/zero-to-hero.html): Follow micrograd, makemore, GPT and tokenizer work in order; reproduce experiments.
- [The Annotated Transformer — Harvard NLP](https://nlp.seas.harvard.edu/annotated-transformer/): Map paper equations to PyTorch operations and compare encoder–decoder with decoder-only models.
- [minGPT](https://github.com/karpathy/minGPT): Compact GPT implementation for architectural study.
- [nanoGPT](https://github.com/karpathy/nanoGPT): Practical training and sampling codebase.
- [picoGPT](https://github.com/jaymody/picoGPT): Minimal GPT forward pass for understanding the essential computation.

### NLP and practical engineering
- [Stanford CS224N](https://web.stanford.edu/class/cs224n/): Lectures, notes and assignments for NLP foundations.
- [Hugging Face NLP Course](https://huggingface.co/learn/nlp-course): Tokenizers, Transformers, datasets and fine-tuning workflows.
- [Speech and Language Processing — Jurafsky & Martin](https://web.stanford.edu/~jurafsky/slp3/): Reference textbook for NLP, language modeling and modern LLM concepts.

### Foundational and systems papers
- [Attention Is All You Need (2017)](https://arxiv.org/abs/1706.03762): Original encoder–decoder Transformer.
- [BERT (2018)](https://arxiv.org/abs/1810.04805): Bidirectional encoder and masked language modeling.
- [GPT-3 (2020)](https://arxiv.org/abs/2005.14165): Scaling and in-context learning.
- [FlashAttention (2022)](https://arxiv.org/abs/2205.14135): IO-aware exact attention.
- [FlashAttention-2 (2023)](https://arxiv.org/abs/2307.08691): Improved GPU work partitioning.
- [PagedAttention / vLLM (2023)](https://arxiv.org/abs/2309.06180): Paged KV cache and LLM serving.
- [vLLM documentation](https://docs.vllm.ai/): Production-oriented serving architecture.
- [PyTorch CUDA Graphs](https://pytorch.org/docs/stable/notes/cuda.html#cuda-graphs): GPU launch overhead and graph capture.
- [NVIDIA TensorRT-LLM](https://nvidia.github.io/TensorRT-LLM/): Hardware-aware inference optimization.

## Six portfolio projects

1. **Tensor/autograd lab:** matrix operations, finite-difference gradient checks, MLP and training diagnostics.
2. **Tokenizer lab:** train BPE on domain text; measure vocabulary, token efficiency and rare-term fragmentation.
3. **GPT from scratch:** embeddings, positions, causal mask, multi-head attention, MLP, residuals, loss and sampling.
4. **Training/adaptation:** train a small model with reproducible checkpoints, then LoRA fine-tune it on a held-out task.
5. **Attention benchmark:** compare naive attention and optimized SDPA/FlashAttention paths across sequence lengths, masks and dtypes.
6. **Inference engine capstone:** KV block allocator, prefix reuse, continuous batching, streaming, cancellation, quotas and telemetry.

## Capstone acceptance rubric

- Architecture diagram and tensor-shape table.
- Mathematical derivation for the core operation.
- Reproducible code and pinned dependencies.
- Unit tests, edge cases and numerical correctness checks.
- Baseline and optimized benchmarks with GPU/software details.
- Held-out quality evaluation.
- Memory, latency, throughput and cost analysis.
- Threat model, privacy boundaries and failure/recovery plan.
- Engineering report explaining trade-offs and limitations.

## Important distinctions

- FlashAttention reduces IO and intermediate-memory traffic for exact dense attention; it does not make dense attention arithmetic linear in sequence length.
- KV cache avoids repeated computation during autoregressive decode but consumes memory proportional to cached tokens.
- PagedAttention improves allocation and sharing; it does not remove admission control or tenant isolation.
- Continuous batching can improve utilization, but scheduling must protect TTFT, ITL, fairness and p95/p99 latency.
- Educational simulators are not GPU benchmarks. Capacity claims require measurement on the target model, hardware, runtime and workload.
