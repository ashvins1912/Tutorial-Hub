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


## End-to-end system architecture

The platform is heterogeneous: the CPU/runtime controls the workflow, specialized processors execute supported numerical work, memory holds model and inference state, and the DPU/SmartNIC may offload infrastructure data-plane operations. The exact device placement is capability- and benchmark-driven.

```mermaid
flowchart TB
  U[Client / Mobile / Batch caller] --> G[API Gateway: auth, quotas, request ID]
  G --> S[CPU Control Plane: scheduler and admission]
  S --> P[CPU Workers: tokenize, validate, preprocess]
  P --> R[Runtime Router: workload and capability policy]
  R -->|Dense tensor work| A[GPU or TPU-class accelerator]
  R -->|Supported edge inference| N[NPU]
  R -->|Measured low-latency decode| L[Specific LPU-class system]
  S -->|Network, storage, crypto offload| D[DPU / SmartNIC]
  A <--> M[Host RAM, HBM / VRAM, cache, KV cache]
  N <--> E[Edge RAM / local model storage]
  L <--> LM[On-chip SRAM / product memory]
  A --> O[CPU post-processing and response stream]
  N --> O
  L --> O
  O --> T[Telemetry, tracing, cost and SLO evaluator]
  T --> S
  D -. packet / storage data plane .-> G
```

## Level-1 data-flow diagram (DFD)

The DFD distinguishes external entities, processes and persistent stores. It is not a network topology: arrows represent information flows and the labels identify the data crossing each boundary.

```mermaid
flowchart LR
  subgraph External[External entities]
    C[User / Client]
    MOD[Model registry]
    OPS[Operator / SRE]
  end
  subgraph Platform[AI compute platform]
    P1((P1 Authenticate and admit))
    P2((P2 Prepare and route workload))
    P3((P3 Execute model workload))
    P4((P4 Post-process and stream))
    P5((P5 Observe and optimize))
    DS1[(D1 Request and policy store)]
    DS2[(D2 Model and tokenizer registry)]
    DS3[(D3 Telemetry and benchmark store)]
    DS4[(D4 Cache and KV state)]
  end
  C -->|prompt, input, SLO| P1
  P1 -->|identity, quota, trace ID| DS1
  DS1 -->|policy and tenant limits| P1
  P1 -->|authorized request| P2
  MOD -->|model manifest, weights, tokenizer| DS2
  DS2 -->|model metadata and artifact refs| P2
  P2 -->|tokens, tensors, route plan| P3
  DS4 <-->|prefix / KV cache state| P3
  P3 -->|logits, embeddings or inference result| P4
  P4 -->|response chunks and usage| C
  P1 -->|admission and errors| P5
  P2 -->|queue, route, transfer metrics| P5
  P3 -->|kernel, memory, latency metrics| P5
  P4 -->|TTFT, ITL, completion and token counts| P5
  P5 -->|SLO alerts and capacity recommendations| OPS
  OPS -->|approved policy and rollout change| DS1
  P5 -->|aggregated metrics| DS3
  DS3 -->|history and baselines| P5
```

## Component contracts: what each part owns

| Component | Responsibility | Inputs | Outputs | Critical boundary / failure modes |
|---|---|---|---|---|
| API gateway and identity | Authentication, tenant authorization, quotas, payload limits, idempotency and trace context | HTTPS payload, identity, tenant and SLO | Authorized request envelope or rejection | Never trust tenant IDs or permissions supplied by prompts; test replay and cross-tenant access |
| CPU control plane / scheduler | Admission, queueing, batching, deadlines, cancellation, retries and device selection | Authorized request, model metadata, queue and device health | Execution plan, reservation and deadline | Backpressure and fairness; avoid retry storms and stale device state |
| CPU preprocessing workers | Tokenization, validation, image transforms, retrieval orchestration, tensor layout and batch preparation | Validated input, tokenizer and source data | Token IDs, tensors and batch descriptors | CPU starvation, excessive copies and tokenizer/model mismatch |
| Runtime capability router | Match graph operators, dtype, shapes, memory and SLO to supported device/runtime | Model graph and device capability metadata | Placement, precision and fallback plan | Unsupported kernels, compilation errors and invisible CPU fallback |
| GPU / TPU / NPU / LPU-class engines | Execute supported model operations | Compiled graph, weights, inputs and runtime parameters | Activations, logits, embeddings or tokens | OOM, low occupancy, bandwidth saturation, thermal throttling and numerical drift |
| Memory and state hierarchy | Store weights, activations, workspaces, staging buffers and KV cache | Model artifacts, tensors, context and concurrency | Resident model, buffers and cache state | Fragmentation, KV exhaustion, transfer bottlenecks and tenant-safe cache scoping |
| DPU / SmartNIC | Offload supported networking, storage, encryption, firewall and isolation work | Packets, I/O and security policy | Routed/encrypted flows and offload telemetry | Firmware/driver mismatch, policy drift and isolation failures; not transformer math |
| Response and observability | Post-process, stream, trace and measure SLO/cost/power | Model output, timestamps and device telemetry | Client chunks, traces, metrics, alerts and recommendations | Redact sensitive data; measure tail latency and trace completeness |

### Persistent stores

- **D1 Request and policy store:** tenant policy, quota configuration, routing policy versions and rollout state. Sensitive identity data stays behind access-controlled services.
- **D2 Model and tokenizer registry:** immutable model/version manifests, tokenizer version, artifact references, supported precision, operator requirements and checksums.
- **D3 Telemetry and benchmark store:** low-cardinality aggregated metrics, trace references, benchmark baselines and deployment metadata. Do not store raw prompts by default.
- **D4 Cache and KV state:** prefix/KV cache metadata and blocks. Keys must be scoped by tenant, model version and relevant decoding context; enforce TTL, memory budgets and safe eviction.

## Runtime sequence: seven detailed stages

1. **Request admission:** Client sends prompt or tensor input, identity and target SLO. Gateway authenticates, authorizes tenant, checks payload bounds, quota and idempotency, then attaches request and trace IDs. Invalid requests stop here.
2. **Scheduling and classification:** CPU scheduler estimates model, sequence length, concurrency, deadline and memory. It applies fairness and backpressure, reserves capacity and creates an execution plan based on observed device capability.
3. **Preprocessing and staging:** CPU workers tokenize or normalize input, retrieve required features, create tensors and stage buffers. Avoid repeated host/device copies; overlap transfers only where supported and measured.
4. **Runtime routing and execution:** Runtime validates graph/operator/dtype support, compiles or loads kernels, then dispatches dense tensor work to GPU/TPU, supported edge inference to NPU, or a specific benchmark-qualified low-latency product. Unsupported operations and fallback are observable.
5. **Memory and iterative state:** Model weights are kept resident when possible. Activations and workspaces are allocated for the execution. Autoregressive decode updates KV cache; cache scope and eviction must preserve tenant isolation.
6. **Post-processing and streaming:** CPU workers detokenize/format output, apply output policy and stream chunks. DPU may offload network, encryption or storage traffic, but does not execute transformer matrix multiplication.
7. **Observability and feedback:** Correlate traces with queue, CPU, device, memory, network, power and cost metrics. SLO evaluation drives alerts and controlled capacity/routing experiments; approved policy changes return to the scheduler.

## Control plane versus data plane

- **Control plane:** API admission, authorization, scheduling, model selection, runtime placement, cancellation, policy and telemetry feedback. Primarily CPU services and orchestration.
- **AI compute data plane:** tensor transfers and model kernels on GPU/TPU/NPU or the selected inference accelerator.
- **Infrastructure data plane:** packet, storage and security operations that may be offloaded to DPU/SmartNIC.
- **State plane:** model registry, policy store, cache/KV state and telemetry stores.

Do not conflate these planes. For example, DPU offload may reduce host CPU consumption or improve network predictability; it does not directly accelerate attention or matrix multiplication.

## Failure handling and observability requirements

| Failure | Detection | Response |
|---|---|---|
| Unauthorized tenant or invalid token | Gateway authz decision and audit event | Reject before retrieval/model access; do not retry |
| Queue saturation | Queue age, depth, admission rejection and deadline misses | Backpressure, shed low-priority work, scale or queue with bounded deadlines |
| Unsupported accelerator operator | Compiler/runtime placement and fallback counters | Fail fast or route to a tested compatible backend |
| GPU/NPU OOM | Allocator metrics, device error and peak memory | Stop request safely; reduce batch/context or route to an approved smaller model |
| KV cache pressure | KV blocks, eviction and cache-hit metrics | Enforce per-tenant budgets, evict safely or reduce concurrency/context |
| Device thermal throttling | Sustained clocks, temperature and latency drift | Rate-limit, rebalance or move workload to a qualified pool |
| DPU/SmartNIC failure | Link/offload health and policy parity checks | Use a tested host path where safe; alert on performance/security degradation |
| Telemetry loss | Missing spans, exporter errors and metric gaps | Preserve request correctness; buffer bounded telemetry and alert |

## SLO and benchmark instrumentation

Capture at least:
- Admission rejection rate, queue wait and scheduler delay.
- Preprocessing p50/p95 and host-to-device transfer time.
- TTFT, inter-token latency (ITL), end-to-end p50/p95/p99 and timeout rate.
- Requests/s and output tokens/s at a stated concurrency and prompt/output distribution.
- Host CPU/RAM, device utilization, VRAM/HBM/SRAM, KV-cache occupancy and transfer volume.
- Power/energy, thermal behavior and cost per successful request.
- Fallback rate, compilation time, cache hit rate and per-tenant fairness.

Compare backends with identical model weights, tokenizer, quality threshold, precision, decoding settings and traffic. Separate cold-start/compile time from steady-state results.

## Learner implementation sequence

1. Draw the system architecture and DFD; label trust boundaries, data stores and processor responsibilities.
2. Implement a CPU-only baseline inference path with request IDs, validation, metrics and bounded queues.
3. Add a GPU backend; profile preprocessing, transfer, kernel and post-processing time separately.
4. Add a tensor-accelerator compatibility experiment and document compiler/operator constraints.
5. Quantize and deploy a supported model to an NPU-capable edge runtime; measure accuracy and thermal behavior.
6. Benchmark a specific low-latency inference product only if the workload needs it; compare TTFT and ITL under matched traffic.
7. Simulate or deploy DPU/SmartNIC offload; prove host CPU savings and preserve network/security policy.
8. Add failure injection, dashboards, cost model and an Architecture Decision Record. Defend the final design with measured evidence.

