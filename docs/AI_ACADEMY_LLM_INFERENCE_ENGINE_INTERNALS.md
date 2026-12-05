# AI Academy — LLM Inference Engine Internals

This extension deepens Phase 9.14's capacity calculator with a deterministic, interactive request-path and KV-cache simulator. It is inspired by the architecture topics in [Inside an LLM Inference Engine](https://hemantkr11.substack.com/p/inside-an-llm-inference-engine), while keeping the implementation self-contained and offline.

## Learning path

1. **Request lifecycle:** tokenize → prefill → schedule → decode → stream.
2. **Prefill vs decode:** prefill processes the prompt in parallel across positions; autoregressive decode advances token by token while reusing prior K/V state.
3. **KV cache:** each layer stores key and value vectors for cached tokens. A first-order estimate is:

   `KV bytes/token = 2 × layers × KV heads × head dimension × bytes/element`

4. **Paged KV allocation:** sequence state is allocated in fixed-size blocks. This avoids requiring one contiguous maximum-length buffer per request; the final block can still contain unused slots.
5. **Prefix caching:** identical, policy-compatible prefixes can reuse computed K/V state and reduce repeated prefill. Cache identity must include tenant and authorization/policy scope.
6. **Continuous batching:** new requests can join the running batch as other sequences finish.
7. **Chunked prefill:** long prompt work is split into chunks so it can share scheduling opportunities with decode work.
8. **CUDA Graphs:** stable execution shapes can reduce CPU launch overhead, subject to graph capture, memory and shape constraints.

## Simulator controls

- Prompt/output token counts and concurrency.
- KV-cache memory budget and page/block size.
- Reusable prefix length.
- Continuous batching, chunked prefill and CUDA Graph toggles.

The simulator reports KV bytes/token, stored and allocated token slots, block waste, KV-cache demand, effective prefill work, estimated TTFT, aggregate decode throughput, simplified p95 and active/queued sequences.

## Important boundaries

This is an educational model, not a vLLM implementation, GPU benchmark or production capacity guarantee. It assumes an illustrative 8B-class architecture (36 layers, 8 KV heads, head dimension 128, FP16 K/V), uniform concurrent requests and shared prefix identity. Real engines vary by architecture, tensor parallelism, KV dtype, block metadata, allocator behavior, kernel implementation, scheduler policy and workload distribution. FlashAttention, speculative decoding, network transport and distributed coordination are described as concepts but are not benchmarked by this simulator.

## Practical exercise

Run the same prompt/output mix at concurrency 1, 8, 16 and 32. Compare continuous batching on/off, prefix reuse at 0% and 50%, and block sizes 16/32/64. Record KV-cache pressure, block waste, TTFT and p95. Explain which changes reduce prefill work, which reduce memory waste, and which change scheduling behavior.

## Further reading

- [vLLM documentation](https://docs.vllm.ai/)
- [PagedAttention paper](https://arxiv.org/abs/2309.06180)
- [FlashAttention paper](https://arxiv.org/abs/2205.14135)
- [FlashAttention-2 paper](https://arxiv.org/abs/2307.08691)
- [PyTorch CUDA Graphs](https://pytorch.org/docs/stable/notes/cuda.html#cuda-graphs)
- [NVIDIA TensorRT-LLM documentation](https://nvidia.github.io/TensorRT-LLM/)
- [Inside an LLM Inference Engine — Hemant Kumar](https://hemantkr11.substack.com/p/inside-an-llm-inference-engine)
