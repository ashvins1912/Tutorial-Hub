# AI Academy Phase 9.14 — AI Inference & Serving Optimization Lab

## Learning outcomes
Estimate serving capacity and understand the trade-offs among model size, precision, accelerator memory, batching, concurrency, caching, latency, throughput, replicas and cost.

## Model memory
A first-order weight-memory estimate is parameter count multiplied by bytes per parameter. FP16 uses roughly two bytes per parameter; INT8 roughly one; INT4 roughly half, before quantization metadata and runtime overhead. Actual memory also includes activations, attention KV cache, temporary workspaces, allocator fragmentation and framework overhead. Sharding distributes model weights across devices but adds communication overhead.

## Quantization
Quantization reduces weight precision and memory footprint. It can improve throughput or allow larger models to fit, but quality impact depends on model, calibration, task and quantization method. Evaluate quality and safety on representative workloads after every precision change.

## Batching and continuous batching
Batching improves accelerator utilization by combining requests. Static batching can increase queue delay while waiting for a batch to fill. Continuous/dynamic batching admits new sequences as others finish and is common in high-throughput inference servers. Measure throughput alongside time-to-first-token, inter-token latency, p95 and p99.

## Concurrency and autoscaling
Concurrency is not throughput. When offered load exceeds service capacity, queues grow and tail latency rises. Scale on queue depth, active sequences, GPU utilization, memory pressure and latency SLOs—not CPU alone. Maintain warm capacity and define overload rejection, backpressure and fallback behavior.

## Caching
Cache deterministic and authorization-scoped outputs only. Include tenant, principal, policy version, prompt/template version and relevant retrieval context in cache keys. Never let a cache hit bypass authorization or return another tenant's data. Semantic caching requires similarity thresholds and evaluation for false matches.

## Cost and capacity planning
Estimate cost per request from accelerator cost, utilization, output length, cache hit rate and idle capacity. Include storage, networking, orchestration and engineering overhead in a real business case. Use representative load tests and measured provider pricing before making decisions.

## Lab scope
The calculator uses simplified fixed assumptions for model sizes, accelerators, throughput and hourly costs. It is not a benchmark, hardware guarantee or cloud quote. Real serving depends on model architecture, context length, KV cache, runtime, kernels, parallelism and workload distribution.

## Practical assignment
Benchmark a 7B and 13B model at FP16, INT8 and INT4. Capture load tests at multiple concurrency levels. Compare throughput, time-to-first-token, p95/p99 latency, memory, quality, safety and cost. Document a capacity plan with autoscaling thresholds, overload behavior, cache isolation and fallback model.

## Completion criteria
- Estimate parameter weight memory at FP16, INT8 and INT4.
- Explain how KV cache and activations change memory needs.
- Demonstrate the throughput/latency trade-off of batching.
- Size replicas for a concurrency target using measured capacity.
- Explain cache-key isolation and why quantization requires quality evaluation.
