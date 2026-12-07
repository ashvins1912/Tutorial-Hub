from datetime import datetime, timezone
from hashlib import sha256
from typing import Any
from uuid import UUID
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Offline Railway Tracking Lab API", version="1.0.0")
events: dict[str, dict[str, Any]] = {}
live_state: dict[str, dict[str, Any]] = {}

class CellObservation(BaseModel):
    mcc: int | None = Field(default=None, ge=1, le=999)
    mnc: int | None = Field(default=None, ge=0, le=999)
    area_code: int | None = Field(default=None, ge=0, le=65535)
    cell_id: int | None = Field(default=None, ge=0)
    radio: str
    observed_at: datetime
    subscription_slot: int | None = Field(default=None, ge=0, le=1)

class TelemetryBatch(BaseModel):
    event_id: UUID
    device_pseudonym: str = Field(min_length=8, max_length=128)
    consent_version: str = Field(min_length=1, max_length=32)
    observations: list[CellObservation] = Field(min_length=1, max_length=100)
    train_hint: str | None = Field(default=None, max_length=20)

@app.get("/healthz")
def health() -> dict[str, str]:
    return {"status": "ok"}

@app.post("/v1/telemetry/batches", status_code=202)
def ingest(batch: TelemetryBatch, idempotency_key: str = Header(min_length=8, max_length=128)) -> dict[str, Any]:
    key = str(batch.event_id)
    if idempotency_key != key:
        raise HTTPException(400, "Idempotency-Key must equal event_id")
    if key in events:
        return {"accepted": True, "duplicate": True, "event_id": key}
    # The teaching scaffold deliberately stores only in memory. Replace with PostgreSQL
    # transaction + unique event_id before exposing this endpoint to real users.
    events[key] = {"batch": batch.model_dump(mode="json"), "received_at": datetime.now(timezone.utc).isoformat()}
    return {"accepted": True, "duplicate": False, "event_id": key}

@app.get("/v1/trains/{train_no}/live")
def get_live(train_no: str, service_date: str) -> dict[str, Any]:
    state = live_state.get(f"{train_no}:{service_date}")
    if not state:
        return {"train_no": train_no, "service_date": service_date, "status": "UNKNOWN",
                "position": None, "reason": "No verified live estimate is available"}
    return state

@app.put("/internal/trains/{train_no}/live")
def publish_live(train_no: str, service_date: str, payload: dict[str, Any], x_lab_key: str | None = Header(default=None)) -> dict[str, bool]:
    if x_lab_key != "local-development-only":
        raise HTTPException(401, "Internal publisher authentication required")
    required = {"status", "observed_at", "confidence", "uncertainty_km", "source"}
    if not required.issubset(payload):
        raise HTTPException(422, f"Missing fields: {sorted(required - payload.keys())}")
    if not 0 <= float(payload["confidence"]) <= 1 or float(payload["uncertainty_km"]) < 0:
        raise HTTPException(422, "Invalid confidence or uncertainty")
    live_state[f"{train_no}:{service_date}"] = payload
    return {"published": True}

@app.get("/v1/maps/manifest")
def map_manifest() -> dict[str, Any]:
    # Replace with a signed object-store manifest in the deployment exercise.
    return {"map_version": "demo-v1", "schema_version": 1, "sha256": sha256(b"demo-map").hexdigest(),
            "download_url": "/fixtures/tower-map.bin", "max_uncompressed_bytes": 10 * 1024 * 1024}
