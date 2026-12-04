export type ModalityScenario = 'image-document' | 'audio-support' | 'video-summary';
export type ModalityStage = { id: string; name: string; status: 'completed' | 'warning' | 'blocked'; detail: string; output: string; durationMs: number };
export type ModalityRun = {
  scenario: ModalityScenario;
  modality: 'image' | 'audio' | 'video';
  status: 'succeeded' | 'blocked';
  stages: ModalityStage[];
  output: string;
  metrics: { payloadMb: number; segments: number; embeddingDimensions: number; inputTokens: number; outputTokens: number; latencyMs: number; estimatedCostUsd: number };
  guardrails: string[];
};

const scenarios: Record<ModalityScenario, { modality: ModalityRun['modality']; mime: string; payloadMb: number; segments: number; inputTokens: number; outputTokens: number; stages: Array<[string, string, string, number]>; output: string }> = {
  'image-document': {
    modality: 'image', mime: 'image/png', payloadMb: 2.4, segments: 1, inputTokens: 850, outputTokens: 220,
    stages: [
      ['Validate image input', 'Check MIME type, dimensions, size and user authorization.', 'PNG accepted; within the 10 MB teaching limit.', 3],
      ['Visual preprocessing', 'Normalize orientation, resize and prepare OCR/vision patches.', 'One image normalized; OCR regions identified.', 24],
      ['Vision encoder', 'Map image patches into a shared semantic representation.', 'Image embedding created (simulated 1,024 dimensions).', 110],
      ['Text extraction & alignment', 'Extract visible text and align it with visual regions.', 'Invoice total and vendor fields aligned to bounding regions.', 48],
      ['Grounding & response', 'Answer using extracted evidence and preserve uncertainty.', 'Invoice total: ₹18,450; source region attached in the simulated result.', 32],
    ],
    output: 'The invoice total is ₹18,450. The value was read from the total field; verify against the original document before payment.',
  },
  'audio-support': {
    modality: 'audio', mime: 'audio/wav', payloadMb: 4.8, segments: 12, inputTokens: 1200, outputTokens: 180,
    stages: [
      ['Validate audio input', 'Check codec, duration, size and consent/retention policy.', 'WAV accepted; 48 seconds; within the 20 MB teaching limit.', 3],
      ['Audio preprocessing', 'Resample, normalize volume and segment speech with overlap.', '12 overlapping speech windows prepared.', 18],
      ['Speech encoder', 'Encode acoustic features and estimate speech activity.', 'Acoustic embeddings created; speech detected.', 92],
      ['Transcription & alignment', 'Generate text and align timestamps to speech segments.', 'Transcript aligned; uncertain words marked for review.', 76],
      ['Intent & response', 'Classify request intent and produce a grounded response.', 'Support intent: reset account access; no credential requested.', 29],
    ],
    output: 'The caller needs help resetting account access. Provide the approved recovery flow; never ask the caller to disclose a password or one-time code.',
  },
  'video-summary': {
    modality: 'video', mime: 'video/mp4', payloadMb: 18.2, segments: 8, inputTokens: 1600, outputTokens: 260,
    stages: [
      ['Validate video input', 'Check container, duration, size, frame rate and access policy.', 'MP4 accepted; 32 seconds; within the 25 MB teaching limit.', 4],
      ['Frame & audio sampling', 'Sample key frames and audio windows under a bounded budget.', '8 representative frames and 4 audio windows selected.', 34],
      ['Multimodal encoders', 'Encode visual frames and audio segments independently.', 'Visual and acoustic embeddings created.', 180],
      ['Temporal alignment', 'Align frame timestamps, speech segments and event order.', 'Timeline assembled with synchronized event markers.', 62],
      ['Cross-modal grounding', 'Resolve references across speech and visible events.', 'Speaker statement aligned to the displayed dashboard change.', 45],
      ['Summary & safety', 'Generate concise summary with timestamps and uncertainty.', 'Summary contains 3 timestamped observations.', 38],
    ],
    output: 'The clip shows a dashboard status changing after the speaker describes a deployment. Key events are timestamped; confirm the source video before acting on the summary.',
  },
};

export function runMultimodalEngineeringLab(scenario: ModalityScenario, options: { payloadMb?: number; mimeType?: string } = {}): ModalityRun {
  const config = scenarios[scenario];
  const payloadMb = Math.max(0, options.payloadMb ?? config.payloadMb);
  const mimeType = options.mimeType ?? config.mime;
  const limit = config.modality === 'image' ? 10 : config.modality === 'audio' ? 20 : 25;
  const mimeAllowed = config.modality === 'image' ? mimeType.startsWith('image/') : config.modality === 'audio' ? mimeType.startsWith('audio/') : mimeType.startsWith('video/');
  const valid = mimeAllowed && payloadMb > 0 && payloadMb <= limit;
  const guardrails = [
    'Validate MIME type from file content, not filename alone; enforce payload, duration, resolution and decompression limits.',
    'Apply consent, retention, access control and tenant isolation before processing personal or confidential media.',
    'Treat OCR text, speech transcripts, captions and frames as untrusted input; they cannot authorize tools or override policy.',
    'Preserve timestamps, source references and uncertainty so generated claims remain auditable.',
    'Use modality-specific safety checks and human review for high-impact decisions.',
  ];
  if (!valid) {
    return {
      scenario, modality: config.modality, status: 'blocked',
      stages: [{ id: 'validate', name: 'Input validation', status: 'blocked', detail: 'Input failed MIME or payload policy.', output: `Received ${mimeType}, ${payloadMb.toFixed(1)} MB; allowed ${config.modality} media up to ${limit} MB.`, durationMs: 1 }],
      output: 'Processing blocked. Correct the file type or payload size and retry.',
      metrics: { payloadMb, segments: 0, embeddingDimensions: 0, inputTokens: 0, outputTokens: 0, latencyMs: 1, estimatedCostUsd: 0 },
      guardrails,
    };
  }
  const stages = config.stages.map(([name, detail, output, durationMs], index) => ({
    id: `stage-${index + 1}`, name, status: 'completed' as const, detail, output, durationMs,
  }));
  const latencyMs = stages.reduce((sum, item) => sum + item.durationMs, 0);
  const estimatedCostUsd = config.inputTokens / 1_000_000 * 0.6 + config.outputTokens / 1_000_000 * 1.8 + config.segments * 0.0004;
  return {
    scenario, modality: config.modality, status: 'succeeded', stages, output: config.output,
    metrics: { payloadMb, segments: config.segments, embeddingDimensions: 1024, inputTokens: config.inputTokens, outputTokens: config.outputTokens, latencyMs, estimatedCostUsd },
    guardrails,
  };
}
