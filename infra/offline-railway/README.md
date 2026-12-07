# Offline-first railway tracking lab

This is an educational, runnable vertical slice—not a production train-location service. It contains a FastAPI ingestion/read API, a deterministic binary-map prototype, a beam-search sequence matcher, SQL schema, synthetic fixtures, tests and an Android integration blueprint. The API currently uses in-memory state; wire PostgreSQL, Redis, Kafka/Flink, authentication, signed map storage and retention jobs before any real deployment.

## Run locally

```bash
cd infra/offline-railway
python -m venv .venv && source .venv/bin/activate
pip install -r api/requirements.txt
cd api && uvicorn app.main:app --reload
```

In another terminal: `cd infra/offline-railway/api && pytest -q`. API docs: http://localhost:8000/docs.

Optional infrastructure: `cd infra/offline-railway && docker compose up --build`. PostgreSQL is exposed on 5433 and Redis on 6380 to avoid common local port conflicts. The current API process does not yet persist to these services.

## Android implementation boundary

Open `android/` as an Android Studio project/module. The Kotlin adapter is an integration skeleton: wire the manifest permissions and lifecycle to the target SDK, implement Room persistence and test on physical devices/carriers. Do not infer continuous background sampling guarantees from the skeleton.

## Important engineering truth

* Cellular observations identify a serving cell/sector, not a coordinate or guaranteed tower location.
* Four exact distinct towers are not guaranteed; use probabilistic matching and an explicit UNKNOWN/AMBIGUOUS result.
* The supplied matcher is a deterministic teaching baseline, not a complete HMM/particle filter or railway-graph router.
* The 18-byte record arithmetic excludes headers, indexes, route dictionaries and metadata. Measure the whole installed footprint.
* The synthetic fixture is not real Indian railway or telecom data.
* Do not scrape or redistribute official feeds without permission. Do not collect IMEI/IMSI or precise passenger traces without informed consent and a lawful retention basis.

## Production deployment checklist

1. Replace in-memory dictionaries with PostgreSQL transactions and Redis TTL state.
2. Add OIDC/JWT for users and mTLS/service identity for internal publishers; store secrets in a secret manager.
3. Add Kafka topic schema registry, partitioning, event-time watermarks, idempotent sinks and dead-letter queues.
4. Build map artifacts in an isolated batch job; require contributor diversity, accuracy holdout and signed approval.
5. Publish manifests and artifacts through object storage + CDN with checksums/signatures and staged rollout.
6. Deploy stateless API containers behind TLS ingress; configure autoscaling, rate limits, WAF, network policy and non-root containers.
7. Add OpenTelemetry traces, Prometheus metrics, structured redacted logs and alerts for freshness, lag, cache hit ratio and map validation.
8. Define SLOs for API availability, p95 latency, train-state age, map publication delay and localization coverage.
9. Run load and chaos tests for Redis loss, Kafka lag, region loss, corrupt map, clock skew, tunnel outage and contributor fraud.
10. Complete privacy impact assessment, consent UX, retention/deletion workflow and security review before collecting real data.

## Benchmarks

Run `python benchmarks/estimate_capacity.py` for transparent assumption-based arithmetic. It is not a measured load test. For a real benchmark, generate skewed train IDs and replay the fixture with Locust/k6; record p50/p95/p99, throughput, error rate, CPU, memory, cache hit ratio and Kafka consumer lag. Never publish a performance claim without hardware, dataset, concurrency and command details.
