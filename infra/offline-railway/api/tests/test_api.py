from fastapi.testclient import TestClient
from app.main import app
from uuid import uuid4

client = TestClient(app)

def test_health():
    assert client.get("/healthz").json() == {"status": "ok"}

def test_ingest_is_idempotent():
    event_id = str(uuid4())
    payload = {"event_id": event_id, "device_pseudonym": "device-test-001",
      "consent_version": "v1", "observations": [{"radio":"LTE","observed_at":"2026-12-07T10:00:00Z",
      "mcc":404,"mnc":45,"area_code":100,"cell_id":12345}]}
    headers = {"Idempotency-Key": event_id}
    assert client.post("/v1/telemetry/batches", json=payload, headers=headers).json()["duplicate"] is False
    assert client.post("/v1/telemetry/batches", json=payload, headers=headers).json()["duplicate"] is True

def test_idempotency_key_mismatch_rejected():
    payload = {"event_id": str(uuid4()), "device_pseudonym": "device-test-002",
      "consent_version": "v1", "observations": [{"radio":"LTE","observed_at":"2026-12-07T10:00:00Z"}]}
    assert client.post("/v1/telemetry/batches", json=payload, headers={"Idempotency-Key":"wrong-key-123"}).status_code == 400

def test_unknown_train_is_explicit():
    response = client.get("/v1/trains/12627/live?service_date=2026-12-07")
    assert response.json()["status"] == "UNKNOWN"
    assert response.json()["position"] is None
