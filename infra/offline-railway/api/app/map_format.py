"""Versioned binary map record prototype. Header/index are deliberately separate."""
import struct
from dataclasses import dataclass
from pathlib import Path

RECORD = struct.Struct(">QHff")
MAGIC = b"RMAP"
HEADER = struct.Struct(">4sHII")  # magic, schema, record_count, payload_bytes

@dataclass(frozen=True)
class MapRecord:
    tower_key: int
    route_id: int
    start_km: float
    end_km: float

def write_map(path: str | Path, records: list[MapRecord]) -> int:
    ordered = sorted(records, key=lambda r: (r.tower_key, r.route_id, r.start_km))
    if any(r.start_km > r.end_km for r in ordered):
        raise ValueError("start_km must be <= end_km")
    payload = b"".join(RECORD.pack(r.tower_key, r.route_id, r.start_km, r.end_km) for r in ordered)
    Path(path).write_bytes(HEADER.pack(MAGIC, 1, len(ordered), len(payload)) + payload)
    return HEADER.size + len(payload)

def read_map(path: str | Path) -> list[MapRecord]:
    raw = Path(path).read_bytes()
    if len(raw) < HEADER.size:
        raise ValueError("truncated map header")
    magic, schema, count, payload_bytes = HEADER.unpack_from(raw)
    if magic != MAGIC or schema != 1:
        raise ValueError("unsupported map format")
    if len(raw) != HEADER.size + payload_bytes or payload_bytes != count * RECORD.size:
        raise ValueError("map length/count mismatch")
    return [MapRecord(*RECORD.unpack_from(raw, HEADER.size + i * RECORD.size)) for i in range(count)]
