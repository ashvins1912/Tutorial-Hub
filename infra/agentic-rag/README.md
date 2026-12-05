# Self-hosted Agentic RAG deployment

Reference deployment for the Tutorial Hub Phase 9 capstone: vLLM, Qdrant, Redis, a Streamable HTTP MCP tool server, an async FastAPI gateway, Prometheus and Grafana.

> This is a learning/integration baseline, not a turnkey multi-tenant production service. Review GPU compatibility, identity, TLS, storage, network policy, threat model and SLOs before exposing it to users.

## Layout

- `docker-compose.yml`: single-node GPU profile plus data, API and monitoring services.
- `agent_api/`: async API, Redis fixed-window rate limit, Qdrant dense+sparse RRF retrieval, vLLM OpenAI-compatible client, SSE streaming, allowlisted MCP client calls and Prometheus metrics.
- `mcp_server/`: bounded example tools over MCP Streamable HTTP.
- `monitoring/`: Prometheus scrape config/alerts and provisioned Grafana dashboard.
- `k8s/`: GPU inference, persistent Qdrant/Redis, API and MCP services.

## Local start

Requirements: Docker Compose v2, NVIDIA driver + NVIDIA Container Toolkit, compatible GPU/VRAM, and a Hugging Face token with access to the selected model.

1. Copy `.env.example` to `.env` and replace every placeholder with a strong secret. Never commit `.env`.
2. Start non-GPU services:

   ```bash
   docker compose up -d qdrant redis mcp-server agent-api prometheus grafana
   ```

3. Start inference on a GPU host:

   ```bash
   docker compose --profile gpu up -d vllm
   ```

   Or start the complete stack with `docker compose --profile gpu up -d`. The API can start before inference, but chat requests return 502 until vLLM is ready.

4. Check `http://127.0.0.1:8080/health`, Prometheus at `http://127.0.0.1:9090`, Grafana at `http://127.0.0.1:3000`.
5. Send a test request:

   ```bash
   curl -sS http://127.0.0.1:8080/v1/chat \
     -H "content-type: application/json" \
     -H "x-api-key: $API_KEY" \
     -d '{"question":"Explain retrieval augmented generation","top_k":3}'
   ```

Host ports bind to loopback. Add a TLS-terminating reverse proxy, real identity provider and request-size limits before remote access.

## Model and GPU compatibility

The vLLM service uses the `gpu` Compose profile so CPU-only contributors can run the other services. Tune `MODEL_ID`, `MODEL_DTYPE`, `KV_CACHE_DTYPE`, `MAX_MODEL_LEN` and `GPU_MEMORY_UTILIZATION` for your hardware. BF16 requires supported hardware. FP8 KV cache support varies by architecture and vLLM release; start with `KV_CACHE_DTYPE=auto` and benchmark before enabling FP8. Pin the image to a tested version, not `latest`.

Prefix caching helps only when token prefixes are identical. Put stable system instructions and tool schemas before variable user content. Chunked prefill improves scheduling fairness for long prompts; it does not guarantee lower latency for every workload.

## Qdrant collection and ingestion contract

Put UTF-8 `.txt` or `.md` files in `infra/agentic-rag/documents/` (create this local folder; it is mounted read-only into the API container), then run `docker compose exec agent-api python ingest.py /documents`. The utility creates a Qdrant collection with named dense and BM25 sparse vectors, chunks files, embeds them and upserts stable point IDs. The API uses the same embedding models and fuses candidates with reciprocal-rank fusion (RRF). The demo deliberately falls back to no-context answering when the collection is absent; replace that behavior with explicit readiness gating and alerts for production.

Create named `dense` and `sparse` vectors and use the same dense and BM25 embedding models as the API. The API fuses both candidate lists with Qdrant reciprocal-rank fusion (RRF). Tenant payload filters and a cross-encoder reranker remain production extensions. Never mix embedding models or vector dimensions in one collection.

## MCP integration

The MCP server exposes two bounded example tools and serves Streamable HTTP at `/mcp`. The API uses the MCP Python client for `GET /v1/tools` discovery and allowlisted `POST /v1/tools/{tool_name}` calls. Add authorization based on verified caller identity, per-tool timeouts, audit logs and human approval for consequential actions. Do not expose arbitrary shell, filesystem or URL-fetch tools.

## Kubernetes

Apply manifests in numeric order after creating a GPU node pool labelled `accelerator=nvidia-gpu`, installing the NVIDIA device plugin, configuring a default StorageClass and publishing the two container images:

```bash
kubectl apply -f k8s/00-namespace-and-secrets.example.yaml
cp k8s/secrets.env.example .secrets.env
# Fill the file securely; keep .secrets.env out of version control.
kubectl create secret generic agentic-rag-secrets --namespace ai-platform --from-env-file=.secrets.env
kubectl apply -f k8s/10-vllm.yaml
kubectl apply -f k8s/20-data-services.yaml
# Replace VERSION in the API and MCP image references.
kubectl apply -f k8s/30-agent-api.yaml
kubectl apply -f k8s/40-mcp-server.yaml
kubectl apply -f k8s/50-monitoring.yaml
```

Use External Secrets, Sealed Secrets, SOPS or your cloud secret manager for production credentials. The sample namespace file intentionally creates no Secret. PVCs use ReadWriteOnce and require a compatible CSI StorageClass. For production, add PodDisruptionBudgets, NetworkPolicies, TLS ingress, resource quotas, CPU autoscaling, backup/restore tests, topology constraints and separate GPU/CPU node pools. Do not horizontally replicate a single vLLM instance onto the same GPU without capacity planning.

## Metrics and dashboards

Agent metrics are exported at `/metrics`. Prometheus scrapes vLLM's native endpoint and the API. Grafana includes TTFT, TPOT, KV cache usage, preemptions, API throughput/latency and a prefix-cache ratio panel.

vLLM metric names and labels can change between releases. Confirm the exact metric exposition from the pinned image at `/metrics`; prefix-cache counters in particular have changed across releases. If a panel is empty, inspect the live metrics and update its query rather than assuming aliases. Histogram quantiles aggregate buckets with `sum by (le)`.

Recommended operational metrics:
- TTFT and TPOT/ITL p50/p95/p99
- Queue delay, input/output tokens/sec, request errors and cancellations
- KV cache utilization, request preemptions and prefix-cache counters when exported
- Retrieval latency, recall@k, reranker latency and citation precision
- Tool outcomes, retries, timeouts and human approval waits
- GPU utilization, VRAM, power/temperature and node health via NVIDIA DCGM Exporter

## Production checklist

- [ ] Pin/scan images; generate an SBOM and sign release artifacts.
- [ ] Store Hugging Face, API, Redis and Grafana credentials in a secret manager.
- [ ] Add TLS, OIDC/JWT, tenant-aware authorization and per-tenant quotas.
- [ ] Add Qdrant payload indexes and mandatory tenant filters.
- [ ] Add durable LangGraph checkpoints and idempotent tool execution.
- [ ] Add authenticated MCP client sessions, tool allowlists, timeouts and audit logs.
- [ ] Add sparse+dense ingestion, hybrid fusion and cross-encoder reranking.
- [ ] Add OpenTelemetry traces and correlation IDs across API, retrieval, inference and tools.
- [ ] Test overload, cancellation, restart recovery, backup restore and GPU loss.
- [ ] Define SLOs and rollback criteria from representative load tests.

## Explicit starter limitations

This scaffold does not download a model during repository setup, ingest private documents, create a Qdrant collection, implement durable LangGraph checkpoints, configure TLS/identity, or provision cloud infrastructure. The SSE endpoint is a minimal inference stream; wire the same retrieval and agent graph into it before production. Those are deliberate integration tasks for the capstone. The fixed-window Redis limiter is a simple example; production identity must come from a verified auth layer, not an arbitrary client-supplied header.
