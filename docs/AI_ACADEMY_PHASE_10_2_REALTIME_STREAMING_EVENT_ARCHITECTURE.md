# AI Academy Phase 10.2 — Real-Time AI Streaming & Event Architecture

## Learning outcomes
Choose the right interaction transport; design typed events; implement reconnect and replay; reason about duplicate/out-of-order delivery; bound slow-consumer queues; and explain voice and multimodal session boundaries.

## Transport selection
- JSON request/response: simplest when a complete response is acceptable.
- Server-Sent Events (SSE): one-way incremental server-to-client text/status over HTTP. Use event IDs, heartbeats, Last-Event-ID, bounded stream duration and terminal events.
- WebSocket: bidirectional application messages. Authenticate the handshake and authorize every message; handle expiry, ping/pong, schema validation, rate limits and reconnect.
- WebRTC: continuous audio/video media. Keep signaling and application authorization separate; a peer connection is not an identity boundary.
Choose based on interaction semantics, not fashion.

## Event envelope
Include event id, monotonic per-conversation sequence, conversation id, kind, timestamp, schema version, trace correlation and typed payload. Common kinds are started, delta, citation, usage, completed, error and heartbeat. Validate schema and payload size. Never expose provider credentials or hidden reasoning in client events.

## Reconnect and delivery
Assume at-least-once delivery: a server may commit an event before the client receives its acknowledgement. Make consumers idempotent. Track a cursor and replay strictly after it. Detect sequence gaps and request replay instead of silently concatenating incomplete output. Define behavior for unknown/expired cursors. Scope cursors by tenant and conversation.

## Backpressure and cancellation
Never buffer without a limit. Use bounded queues, pause/read throttling, coalescing, durable spillover or explicit drop policies. Token deltas may be coalesced; authorization, audit and terminal events must not be silently dropped. Enforce concurrency, output budgets, idle timeout, maximum duration, cancellation propagation and disconnect cleanup.

## Event-driven reliability
A transactional outbox atomically records business state and an event. Consumers use inbox/deduplication keys. Delivery is generally at-least-once, not magically exactly-once end-to-end. Partition by conversation when ordering matters. Define retry budgets, exponential backoff with jitter, dead-letter handling, poison-message policy and replay operations. Multi-instance fanout requires shared broker/pub-sub, not process memory.

## Voice architecture
Permission and consent → audio capture → voice activity detection → streaming speech-to-text partials → finalized user turn → model/tool orchestration → streaming text-to-speech → playback. Define turn ownership, interruption/barge-in, echo handling, silence timeout and cancellation. Keep media transport separate from application events. Simulations do not replace real device, codec, network and accessibility testing.

## Multimodal events
Carry media type, MIME type, byte length, timestamp/frame index and opaque storage reference. Validate size, codec, duration and ownership. Prefer short-lived signed references over raw media in event buses. Preserve video timestamps and sampling policy. Apply consent, retention, redaction and deletion requirements to transcripts and derived artifacts.

## Spring Boot + React reference implementation
1. React requests a short-lived stream ticket from the authenticated Spring Boot API.
2. Spring Boot derives user, tenant and conversation scope from trusted identity; never trust client-supplied tenant IDs.
3. API creates a stream session and forwards a scoped request to the AI service.
4. Python emits typed domain events; gateway maps only approved public events to SSE/WebSocket.
5. Persist replay cursor/outbox where durability is required; use a broker for multiple instances.
6. Propagate cancellation to model/tool work and release resources on disconnect.
7. Record correlation IDs, event counts, first-token and completion latency, reconnects, dropped/coalesced events and queue depth. Redact prompts and transcripts.

## Acceptance tests
- Reconnect after event N returns N+1 onward without duplicate visible text.
- Duplicate IDs do not apply side effects twice; gaps trigger replay or snapshot reset.
- Slow consumers cannot grow memory beyond configured limits.
- Cancellation stops upstream work and reaches a terminal state.
- Retry policy respects error classification and max attempts.
- Tenant A cannot resume tenant B's cursor.
- Audio/video metadata and payload limits are enforced.
- Logs contain no credentials, transcripts or hidden reasoning.

## Scope
Deterministic educational simulator only. It does not open microphones, send network traffic, call providers, provision brokers or certify a production deployment.
