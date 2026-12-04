export type Transport = 'json' | 'sse' | 'websocket' | 'webrtc';
export type EventKind = 'started' | 'delta' | 'citation' | 'usage' | 'completed' | 'error' | 'heartbeat';
export type StreamEvent = { id: string; sequence: number; conversationId: string; kind: EventKind; occurredAt: string; payload: unknown };
export type StreamState = 'idle' | 'connecting' | 'streaming' | 'reconnecting' | 'completed' | 'cancelled' | 'failed';

export function selectTransport(input: { bidirectional: boolean; media: boolean; incremental: boolean }): Transport {
  if (input.media) return 'webrtc';
  if (input.bidirectional) return 'websocket';
  if (input.incremental) return 'sse';
  return 'json';
}
export function validateEvent(event: StreamEvent): string[] {
  const errors: string[] = [];
  if (!event.id.trim() || !event.conversationId.trim()) errors.push('Event and conversation ids are required');
  if (!Number.isInteger(event.sequence) || event.sequence < 1) errors.push('Sequence must be a positive integer');
  if (!Number.isFinite(Date.parse(event.occurredAt))) errors.push('Timestamp must be valid');
  if (!['started','delta','citation','usage','completed','error','heartbeat'].includes(event.kind)) errors.push('Unsupported event kind');
  if (event.kind === 'delta' && (typeof event.payload !== 'string' || !event.payload)) errors.push('Delta payload must be non-empty text');
  return errors;
}
export function classifyDelivery(event: StreamEvent, lastSequence: number, seenIds: string[] = []) {
  if (validateEvent(event).length) throw new Error(validateEvent(event).join('; '));
  if (seenIds.includes(event.id) || event.sequence <= lastSequence) return { accepted: false, duplicate: true, gap: false };
  return { accepted: event.sequence === lastSequence + 1, duplicate: false, gap: event.sequence > lastSequence + 1 };
}
const allowed: Record<StreamState, StreamState[]> = {
  idle:['connecting','cancelled'], connecting:['streaming','reconnecting','failed','cancelled'],
  streaming:['reconnecting','completed','failed','cancelled'], reconnecting:['streaming','failed','cancelled'],
  completed:[], cancelled:[], failed:[]
};
export function transition(current: StreamState, next: StreamState): StreamState {
  if (!allowed[current].includes(next)) throw new Error('Invalid stream transition: ' + current + ' -> ' + next);
  return next;
}
export function replayAfter(cursor: string | null, events: StreamEvent[]): StreamEvent[] {
  if (!cursor) return events;
  const index = events.findIndex((event) => event.id === cursor);
  return index < 0 ? events : events.slice(index + 1);
}
export function boundConsumer(input: { count: number; capacity: number; paused: boolean }) {
  const capacity = Math.max(0, Math.floor(input.capacity));
  if (input.paused) return { delivered: 0, queued: Math.min(input.count, capacity), dropped: Math.max(0, input.count - capacity) };
  return { delivered: Math.min(input.count, capacity), queued: 0, dropped: Math.max(0, input.count - capacity) };
}
export function retryAllowed(input: { attempt: number; maxAttempts: number; retryable: boolean; state: StreamState }) {
  return input.retryable && input.attempt < input.maxAttempts && ['connecting','streaming','reconnecting'].includes(input.state);
}
export function buildArchitecturePlan(input: { transport: Transport; voice: boolean; durable: boolean; multiInstance: boolean }): string[] {
  const plan = ['Authenticate caller and derive tenant/conversation scope server-side', 'Create bounded stream session with quotas, timeout and cancellation'];
  if (input.transport === 'sse') plan.push('Emit typed events with sequence ids, heartbeat and Last-Event-ID replay');
  if (input.transport === 'websocket') plan.push('Authorize every message; validate schema and rate-limit each connection');
  if (input.transport === 'webrtc' || input.voice) plan.push('Separate media signaling, consent, VAD, turn-taking, interruption and retention');
  if (input.durable) plan.push('Persist events with transactional outbox and consumer inbox/deduplication');
  if (input.multiInstance) plan.push('Use shared broker/pub-sub; partition by conversation and preserve ordering');
  plan.push('Apply bounded queues, backpressure, disconnect cleanup and terminal-state guarantees');
  plan.push('Redact traces and never expose hidden reasoning, credentials or secrets');
  return plan;
}
export function validateMediaEnvelope(input: { mediaType: 'text'|'image'|'audio'|'video'; conversationId: string; sequence: number; mimeType: string; bytes: number }) {
  if (!input.conversationId.trim() || !Number.isInteger(input.sequence) || input.sequence < 1) throw new Error('Conversation id and positive sequence are required');
  if (!input.mimeType.includes('/') || !Number.isFinite(input.bytes) || input.bytes < 0) throw new Error('Valid MIME type and non-negative byte length are required');
  if (input.mediaType === 'text' && input.bytes > 64000) throw new Error('Text event exceeds 64 KB');
  return { ...input };
}
