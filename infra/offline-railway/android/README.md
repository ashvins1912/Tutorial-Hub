# Android client integration skeleton

This folder contains platform-neutral Kotlin contracts only. Add it to an Android application module and implement a TelephonyManager adapter for the app's target SDK.

Implementation sequence:
1. Add runtime permission rationale and explicit opt-in. Re-check permission on resume.
2. Implement TelephonyCallback/CellInfo adapters for supported radio types; retain null for unavailable fields.
3. Bind observer registration to a foreground, user-visible tracking session when continuous observation is genuinely needed and permitted by current Android policy.
4. Persist normalized observations in Room with event ID, observed wall time, elapsed realtime, permission state and expiry.
5. Keep WorkManager limited to deferrable upload/map-sync tasks.
6. Add a local map repository backed by read-only mmap or SQLite, plus checksum-verified atomic map activation.
7. Test on multiple OEMs, SIM configurations, API levels and real carrier networks. The emulator does not reproduce modem behavior.

Do not collect IMEI, IMSI, phone number or contacts. A dual-SIM device may expose subscription-specific cell information, but does not guarantee two independent simultaneous observations. Force-stop, battery saver, permission revocation and OEM background policies can suspend callbacks.
