# AI Hardware & Accelerator Architecture

This curriculum phase teaches workload-based processor selection rather than memorizing product labels.

## Heterogeneous AI request path

```mermaid
flowchart LR
  A[Client / Device] --> B[CPU: API, auth, tokenization]
  B --> C[Retrieval / data services]
  C --> D[GPU or tensor accelerator: prefill and decode]
  D --> E[CPU: post-process and stream]
  B -. infrastructure data plane .-> F[DPU / SmartNIC]
  G[Mobile / Edge] --> H[NPU: supported quantized inference]
```

## Processor decision matrix

| Processor | Typical responsibility | Optimize for | Validate before adoption |
|---|---|---|---|
| CPU | Control flow, orchestration, preprocessing, APIs | Flexibility, branch-heavy work | Core utilization, queueing, worker memory |
| GPU | Parallel tensor math, training, batched inference | Throughput and flexible accelerator software | VRAM, bandwidth, occupancy, kernel support, power |
| TPU-class tensor accelerator | Matrix/tensor workloads | Efficient tensor dataflow | Compiler/operator coverage, shape utilization, interconnect |
| NPU | On-device neural inference | Performance per watt, privacy, low-power edge | Quantized operator coverage, fallback, thermal behavior |
| LPU-class inference system | Vendor-specific low-latency LLM inference | TTFT / inter-token latency | Exact product architecture, model limits, concurrency and cost |
| DPU / SmartNIC | Networking, storage, security and infrastructure offload | Host CPU savings and data-plane predictability | Firmware, drivers, policy, isolation and protocol support |

> Terminology note: TPU is a Google product-family name; NPU is a broad industry category; DPU/SmartNIC capabilities vary by vendor. “LPU” is not a universally standardized processor class. Compare actual products and measured workloads.

## Benchmark contract

Every hardware comparison must hold constant:
- Model weights, tokenizer, prompt/output distributions and quality threshold.
- Precision/quantization and decoding settings.
- Batch size, concurrency, arrival pattern and context-length distribution.
- Warm-up, compilation and cache policy.

Record:
- TTFT and inter-token latency p50/p95/p99.
- Requests/s and output tokens/s, including per-request fairness.
- Peak host RAM, device memory, KV-cache use and transfer volume.
- CPU/GPU/NPU utilization, memory bandwidth and queue depth.
- Power/energy, cost per successful task, cold-start and sustained thermal behavior.

## Required capstone artifacts

1. Workload inventory and request-path diagram.
2. CPU/GPU profiler report with a compute-vs-memory-bound diagnosis.
3. Tensor/edge accelerator compatibility and quantization report.
4. LLM serving benchmark with TTFT/ITL distributions.
5. DPU/SmartNIC offload and isolation evaluation.
6. Architecture Decision Record with capacity estimates, SLOs, cost/power assumptions, fallback, vendor risks and oral defense.

## Definition of done

A learner can explain the six processor roles, identify where each is and is not appropriate, demonstrate a reproducible benchmark, diagnose data-movement bottlenecks, quantify model/runtime memory, and defend a heterogeneous design with evidence rather than peak-spec claims.
