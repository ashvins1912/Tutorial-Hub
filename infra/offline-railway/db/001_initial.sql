CREATE TABLE track_edges (
  edge_id TEXT PRIMARY KEY, from_node TEXT NOT NULL, to_node TEXT NOT NULL,
  geometry JSONB NOT NULL, directionality TEXT NOT NULL CHECK (directionality IN ('BOTH','FORWARD','REVERSE')),
  source TEXT NOT NULL, version INTEGER NOT NULL, valid_from TIMESTAMPTZ NOT NULL, valid_to TIMESTAMPTZ
);
CREATE TABLE tower_track_clusters (
  tower_key BIGINT NOT NULL, edge_id TEXT NOT NULL REFERENCES track_edges(edge_id),
  cluster_id SMALLINT NOT NULL, start_km REAL NOT NULL, end_km REAL NOT NULL,
  confidence REAL NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  independent_devices INTEGER NOT NULL, independent_days INTEGER NOT NULL,
  map_version INTEGER NOT NULL, PRIMARY KEY(tower_key, edge_id, cluster_id, map_version),
  CHECK(start_km <= end_km)
);
CREATE TABLE service_journeys (
  train_no TEXT NOT NULL, service_date DATE NOT NULL, path_version INTEGER NOT NULL,
  edge_sequence JSONB NOT NULL, schedule_version TEXT NOT NULL,
  PRIMARY KEY(train_no, service_date, path_version)
);
CREATE TABLE schedule_events (
  train_no TEXT NOT NULL, service_date DATE NOT NULL, sequence_no INTEGER NOT NULL,
  station_code TEXT NOT NULL, event_type TEXT NOT NULL, scheduled_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY(train_no, service_date, sequence_no, event_type)
);
CREATE TABLE telemetry_events (
  event_id UUID PRIMARY KEY, device_pseudonym TEXT NOT NULL, consent_version TEXT NOT NULL,
  observed_at TIMESTAMPTZ NOT NULL, received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  schema_version INTEGER NOT NULL, payload JSONB NOT NULL
);
CREATE INDEX telemetry_observed_at_idx ON telemetry_events(observed_at);
CREATE INDEX telemetry_device_time_idx ON telemetry_events(device_pseudonym, observed_at DESC);
CREATE TABLE train_live_state (
  train_no TEXT NOT NULL, service_date DATE NOT NULL, status TEXT NOT NULL,
  edge_id TEXT, track_km REAL, uncertainty_km REAL, confidence REAL NOT NULL,
  observed_at TIMESTAMPTZ, generated_at TIMESTAMPTZ NOT NULL,
  source_mix JSONB NOT NULL, PRIMARY KEY(train_no, service_date)
);
