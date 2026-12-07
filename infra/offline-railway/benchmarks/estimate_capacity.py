"""Transparent scenario arithmetic; values are assumptions, not measurements."""
DAU = 50_000_000
READS_PER_USER_DAY = 10
PEAK_MULTIPLIER = 3
BATCHES_PER_ACTIVE_RIDER_DAY = 120
ACTIVE_RIDERS = 5_000_000
BATCH_BYTES = 250
RETENTION_DAYS = 30

avg_read_qps = DAU * READS_PER_USER_DAY / 86_400
peak_read_qps = avg_read_qps * PEAK_MULTIPLIER
avg_write_qps = ACTIVE_RIDERS * BATCHES_PER_ACTIVE_RIDER_DAY / 86_400
raw_gb_day = ACTIVE_RIDERS * BATCHES_PER_ACTIVE_RIDER_DAY * BATCH_BYTES / 1_000_000_000
print(f"average_read_qps={avg_read_qps:,.0f}")
print(f"scenario_peak_read_qps={peak_read_qps:,.0f}")
print(f"average_write_qps={avg_write_qps:,.0f}")
print(f"raw_ingest_GB_per_day={raw_gb_day:,.1f}")
print(f"raw_retention_TB_30d={raw_gb_day * RETENTION_DAYS / 1000:,.2f}")
print("NOTE: synthetic assumptions only; validate with measured payloads and traffic distributions.")
