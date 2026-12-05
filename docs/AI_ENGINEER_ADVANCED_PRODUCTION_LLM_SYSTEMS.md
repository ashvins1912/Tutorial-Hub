# Advanced AI Engineering & Production LLM Systems

This guide accompanies Academy Phase 9. The goal is to build and explain a self-hosted Agentic RAG service, not merely call a hosted chat endpoint. Work from reproducible model/data artifacts toward measured serving, backend reliability, evaluation and security.

## Learning map

| Module | Core topics | Evidence |
|---|---|---|
| Post-training | SFT data contracts, LoRA/QLoRA, DPO, RLHF/GRPO, synthetic data and distillation | Versioned dataset, adapter and preference report |
| Advanced RAG | Embeddings, BM25, hybrid search, HNSW/IVF, semantic chunks, reranking, GraphRAG, PDF/OCR | Ingestion pipeline and retrieval benchmark |
| Agentic workflows | JSON Schema, constrained decoding, MCP, state graphs, memory and prefix caching | Bounded agent graph and safe tool registry |
| Inference systems | FP8/INT8/INT4, AWQ/GPTQ, KV cache, speculative decoding, batching, TP/PP | Capacity model and serving benchmark |
| Backend | asyncio, FastAPI, SSE/WebSockets, token-aware limits, Redis/PostgreSQL, resilience | Streaming API and load test |
| LLMOps/security | Retrieval and answer evals, LLM judges, TTFT/TPOT, OpenTelemetry, guardrails | SLO dashboard and security report |

## Essential mental models

- LoRA update: W' = W + (alpha/r)BA, with frozen base weights and trainable low-rank matrices A and B.
- KV cache estimate per token: 2 x layers x KV heads x head dimension x bytes per element. Multiply by cached tokens and active sequences; include allocator overhead and headroom.
- Reciprocal Rank Fusion: score(d) = sum over rankings of 1/(k + rank(d)). It combines rankings without assuming BM25 and embedding scores share a scale.
- Attention: softmax(QK^T / sqrt(head_dim) + mask)V. KV caching stores prior keys/values; PagedAttention manages blocks; prefix caching reuses identical token prefixes.
- TTFT is arrival-to-first-token. TPOT is average time per output token after generation begins. Report percentiles and separate queue, retrieval, prefill, decode and network time.

## Recommended resources

### Post-training and alignment
- [Hugging Face PEFT](https://huggingface.co/docs/peft/index) — LoRA and parameter-efficient adaptation.
- [TRL](https://huggingface.co/docs/trl/index) — SFT and preference optimization.
- [QLoRA paper](https://arxiv.org/abs/2305.14314) — 4-bit base model adaptation.
- [Direct Preference Optimization](https://arxiv.org/abs/2305.18290) — direct preference learning.
- [InstructGPT / RLHF](https://arxiv.org/abs/2203.02155) — reward modeling and policy optimization.
- [DeepSeekMath / GRPO](https://arxiv.org/abs/2402.03300) — group-relative policy optimization.

### Retrieval and document engineering
- [Qdrant](https://qdrant.tech/documentation/) and [pgvector](https://github.com/pgvector/pgvector) — vector indexing and filtering.
- [Sentence Transformers](https://www.sbert.net/) — embeddings and cross-encoder reranking.
- [Elasticsearch BM25](https://www.elastic.co/guide/en/elasticsearch/reference/current/index-modules-similarity.html) — lexical retrieval.
- [RAGAS](https://docs.ragas.io/) — RAG evaluation.
- [Unstructured](https://docs.unstructured.io/) — document parsing.
- [Microsoft GraphRAG](https://github.com/microsoft/graphrag) — graph-based retrieval.

### Agents and protocols
- [Model Context Protocol](https://modelcontextprotocol.io/docs/) — protocol concepts, servers, tools and transports.
- [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) — stateful graph orchestration.
- [Pydantic](https://docs.pydantic.dev/latest/) — runtime validation and schemas.
- [Outlines](https://github.com/dottxt-ai/outlines) — constrained structured generation.

### Inference, backend and operations
- [vLLM](https://docs.vllm.ai/), [SGLang](https://docs.sglang.ai/) and [TensorRT-LLM](https://nvidia.github.io/TensorRT-LLM/) — serving engines.
- [FlashAttention](https://arxiv.org/abs/2205.14135) and [PagedAttention/vLLM paper](https://arxiv.org/abs/2309.06180) — attention and KV management.
- [FastAPI](https://fastapi.tiangolo.com/) and [Python asyncio](https://docs.python.org/3/library/asyncio.html) — async APIs.
- [OpenTelemetry](https://opentelemetry.io/docs/), [Prometheus](https://prometheus.io/docs/introduction/overview/) and [Grafana](https://grafana.com/docs/) — observability.
- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) — threat categories.
- [Locust](https://docs.locust.io/) and [k6](https://grafana.com/docs/k6/latest/) — load testing.

## Capstone: self-hosted Agentic RAG service

Build six independently testable workstreams:

1. **Model adaptation:** curate SFT data, train LoRA/QLoRA adapters and compare against a frozen baseline. Pin dataset, model and tokenizer revisions.
2. **Retrieval:** parse technical PDFs, preserve page/table provenance, chunk semantically, index dense vectors and BM25, fuse with RRF and rerank with a cross-encoder.
3. **Agent and MCP:** expose bounded route/retrieve/grade/tool/approval/synthesis states. Validate tool schemas, enforce authorization in backend code and checkpoint state.
4. **Inference:** deploy with vLLM or SGLang. Test quantization, prefix caching, chunked prefill, continuous batching and speculative decoding only where supported.
5. **API:** expose an OpenAI-compatible contract and SSE streaming. Apply token-aware quotas, bounded concurrency, deadlines, cancellation, idempotency and circuit breakers.
6. **Evaluation and operations:** benchmark retrieval/faithfulness, measure TTFT/TPOT, trace every stage, red-team injection and tenant boundaries, and document rollback.

## Example serving configuration

Start with a working BF16 baseline, then change one variable at a time. The following is illustrative; verify every option against the installed engine version and GPU:

    vllm serve Qwen/Qwen3-8B --dtype bfloat16 --enable-prefix-caching --enable-chunked-prefill --max-num-batched-tokens 2048 --max-model-len 8192 --gpu-memory-utilization 0.88

KV-cache FP8, tensor parallelism and other optimization flags are hardware/version dependent. Do not assume a model fits a GPU before measuring weights, KV cache, workspace and runtime headroom.

## Benchmark protocol

- Pin model revision, tokenizer, engine version, GPU, driver/CUDA and serving flags.
- Use a fixed prompt set with short/long contexts and short/long completions.
- Warm up, report p50/p95/p99 and include sample counts.
- Measure TTFT, TPOT/ITL, output tokens/sec, requests/sec, queue delay, GPU memory/utilization, prefix-cache hit rate and cost per successful task.
- Sweep concurrency and test cancellation, overload, timeouts and recovery.
- Evaluate answer correctness, faithfulness, citation precision, retrieval recall and security behavior.
- Publish workload definitions and scripts so another engineer can reproduce the result.

## Six portfolio deliverables

1. **Post-training lab:** SFT data card, LoRA/QLoRA checkpoint and preference comparison report.
2. **Advanced RAG pipeline:** PDF/table parser, hybrid index, reranker and citation-preserving API.
3. **Agent orchestration service:** MCP registry, durable state graph, typed tool contracts and approval gate.
4. **Inference benchmark:** KV memory calculator, quantization comparison and vLLM/SGLang throughput report.
5. **Async streaming gateway:** FastAPI/SSE endpoint with token quotas, cancellation, circuit breakers and load tests.
6. **LLMOps security suite:** evaluation set, judge rubric, telemetry dashboard and red-team regression tests.

## Definition of done

- Architecture diagram, threat model and explicit trust boundaries.
- Pinned dependencies, model/tokenizer revisions and reproducible data manifests.
- Unit, integration, retrieval, load and security regression tests.
- Baseline and optimized quality, latency, memory, throughput and cost measurements.
- SLOs for TTFT, TPOT, error rate, availability and cost.
- Documented capacity limits, failure modes, rollback and operational runbook.
