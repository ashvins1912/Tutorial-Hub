# Phase 13 — Offline-first railway tracking engineering capstone

## Learning contract

Build a train-tracking platform that continues to provide a clearly labelled estimate without internet or GPS, while using consented online observations to improve the map and publish shared live status. The goal is not to claim impossible precision: every output carries source, observation age, confidence and uncertainty.

## Architecture

```mermaid
flowchart LR
  subgraph Device[Android offline client]
    OS[Telephony / optional GPS] --> N[Normalize CellObservation]
    N --> Q[Room event queue]
    N --> L[Local map + sequence matcher]
    L --> F[Motion filter + schedule]
    F --> UI[Position, speed, delay, confidence]
    Q --> SY[Consent-gated sync]
    MAP[Signed map manifest] --> V[Verify + atomic swap]
    V --> L
  end
  subgraph Cloud[Cloud platform]
    SY --> GW[Ingestion API]
    GW --> K[Kafka]
    K --> FL[Flink event-time validation]
    FL --> AG[Journey assignment + robust consensus]
    AG --> R[(Redis live state)]
    R --> API[Read API + CDN]
    K --> DL[Privacy-filtered data lake]
    DL --> MM[HMM map matching]
    MM --> CL[Robust spatial clustering]
    CL --> QA[Quality gate + holdout]
    QA --> PK[Deterministic map packer + signer]
    PK --> OBJ[Object storage + CDN]
    OBJ --> MAP
  end
  GIS[Versioned rail graph + schedules] --> L
  GIS --> MM
  API --> APP[Online train status clients]
```

## Key design correction

The original 4-distinct-tower exact-intersection algorithm is brittle. Production localization should score candidate states over a graph and allow skipped, repeated or missing observations. A candidate state includes physical edge, chainage, direction and service-path hypothesis. Emission evidence comes from empirical tower/edge coverage; transitions use graph connectivity, elapsed monotonic time and feasible speed. Keep an UNKNOWN state and report ambiguity when posterior separation is insufficient. A Kalman filter is suitable for a locally linear single-route state; a particle filter or beam/Viterbi model is safer around junctions and parallel tracks.

## Data model

The SQL migration in `infra/offline-railway/db/001_initial.sql` separates:
- `track_edges`: versioned physical railway graph.
- `tower_track_clusters`: one or more disjoint chainage clusters per tower/edge/map version.
- `service_journeys`: dated train service path and schedule version.
- `schedule_events`: station arrival/departure events.
- `telemetry_events`: consented, idempotent observations with event and ingestion time.
- `train_live_state`: current estimate, uncertainty, provenance and generation time.

Do not collapse physical tracks, timetable routes and dated train journeys into one route_id.

## Binary format and 10 MiB budget

The prototype record uses `struct.Struct(">QHff")`, exactly 18 bytes with explicit big-endian encoding. At 400,000 records, payload = 7,200,000 bytes (decimal). This is not the installed footprint: header, lookup index, route metadata, signatures, checksums and app-side copies must be included. The prototype header contains magic, schema version, count and payload length; production must add schema fingerprint, build metadata, cryptographic signature and index sections. The release pipeline fails if the complete uncompressed installed artifact exceeds the product budget.

## API contract

See `infra/offline-railway/openapi.yaml`. The vertical slice implements:
- `GET /healthz`
- `POST /v1/telemetry/batches` with an idempotency key and bounded payload
- `GET /v1/trains/{train_no}/live?service_date=YYYY-MM-DD`
- `GET /v1/maps/manifest`
- `PUT /internal/trains/{train_no}/live` for a local-only publisher demonstration

The internal endpoint's fixed development key is intentionally unsafe for production. Replace it with service identity/mTLS and managed secrets. The current API is in-memory and is not horizontally consistent; PostgreSQL/Redis/Kafka wiring is a required deployment exercise.

## Capacity worksheet

The script `infra/offline-railway/benchmarks/estimate_capacity.py` reproduces scenario math from the lesson assumptions. 50M DAU × 10 reads/day yields about 5,787 average reads/s; a 3× scenario yields about 17,361 reads/s. 5M active riders × 120 batches/day yields about 6,944 average batches/s. These are not measured requirements. Recompute using real concurrent rider fractions, payload sizes, retries, train-key skew, CDN hit ratio, regional distribution and retention compression.

## Failure simulation matrix

| Failure | Expected behavior | Evidence |
|---|---|---|
| Tunnel/no cell | Dead reckon with widening uncertainty; eventually UNKNOWN | Filter trace and freshness |
| Tower ping-pong | Preserve time-ordered evidence; matcher avoids false direction flips | Fixture regression |
| Parallel track | Keep multiple hypotheses until topology or service evidence separates them | Candidate posterior |
| Missing cell fields | Mark incomplete; do not synthesize IDs | Android adapter tests |
| Clock tampering | Use elapsed realtime for motion; flag wall-clock anomaly for schedule | Clock-skew test |
| Duplicate upload | Idempotency key returns duplicate without double count | API test |
| Late event | Event-time watermark and bounded correction policy | Stream replay |
| GPS spoof/outlier | Robust consensus, contributor caps and trajectory validation | Fraud fixture |
| Diversion | Activate dated service path version and invalidate incompatible candidates | Route-change test |
| Corrupt map/patch | Reject candidate, retain previous map | Checksum/rollback test |
| Redis unavailable | Serve bounded stale state with explicit stale status or fail closed | Chaos drill |
| Kafka lag | Alert on freshness SLO; do not label old state live | Lag dashboard |

## Privacy and security

Use explicit opt-in for crowdsourced mapping and live status contribution. Generate rotating pseudonymous device identifiers; never ingest IMEI/IMSI, phone numbers or contacts. Minimize GPS precision and upload cadence, encrypt in transit/at rest, enforce short retention and deletion lineage, rate-limit devices, cap contributor influence, and document lawful basis and purpose. Treat train hints as untrusted. Separate passenger identity from telemetry and restrict internal map access.

## Test and benchmark commands

```bash
cd infra/offline-railway/api
pip install -r requirements.txt
pytest -q
uvicorn app.main:app --reload
python ../benchmarks/estimate_capacity.py
```

The synthetic fixtures are deliberately non-operational. Do not use them to claim Indian railway coverage or accuracy. Real field validation requires consented labelled trips across carriers, OEMs, seasons, tunnels, stations, parallel tracks and diversions.

## Deployment path

Local: `docker compose up --build` starts API, PostgreSQL and Redis. The API remains in-memory until repository adapters are implemented. Production: stateless API on Kubernetes or managed containers; PostgreSQL for durable metadata; Kafka for event log; Flink for event-time aggregation; Redis for short-lived live state; object storage + CDN for signed map artifacts; KMS for signing keys; OIDC/mTLS for identity; OpenTelemetry/Prometheus/Grafana for observability. Use private networking, non-root images, read-only filesystems, resource limits, secrets manager, staged map rollout, multi-zone databases and tested backup/restore.

## Capstone acceptance gates

1. Offline lookup returns a candidate or explicit UNKNOWN without network access.
2. The complete map artifact and indexes are measured under the chosen device budget.
3. Parallel-track and junction tests retain ambiguity rather than selecting arbitrary first match.
4. Position estimates expose uncertainty and age; no metre-accuracy claim from coarse tower intervals.
5. Android permission denial, force-stop and background suspension degrade safely.
6. API ingestion is validated and idempotent; real persistence replaces in-memory dictionaries.
7. Map generation has minimum independent-contributor gates and holdout evaluation.
8. Failure drills demonstrate rollback, stale-state labeling and recovery.
9. Privacy, security and retention reviews are signed off before real passenger data is collected.
10. A portfolio defense explains the measured trade-offs and limitations.
