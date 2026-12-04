import test from 'node:test';
import assert from 'node:assert/strict';
import { runMultimodalEngineeringLab } from '../src/features/ai-academy/services/aiAcademyMultimodalEngineeringLab.ts';

test('image document pipeline extracts and grounds visual evidence', () => {
  const result = runMultimodalEngineeringLab('image-document');
  assert.equal(result.status, 'succeeded');
  assert.equal(result.modality, 'image');
  assert.ok(result.stages.some((stage) => /alignment/i.test(stage.name)));
  assert.match(result.output, /₹18,450/);
});

test('audio pipeline segments speech and returns a privacy-safe support intent', () => {
  const result = runMultimodalEngineeringLab('audio-support');
  assert.equal(result.status, 'succeeded');
  assert.equal(result.metrics.segments, 12);
  assert.match(result.output, /password|one-time code/i);
});

test('video pipeline aligns frames and audio on a timeline', () => {
  const result = runMultimodalEngineeringLab('video-summary');
  assert.equal(result.status, 'succeeded');
  assert.equal(result.metrics.segments, 8);
  assert.ok(result.stages.some((stage) => /temporal alignment/i.test(stage.name)));
});

test('invalid MIME type blocks processing before encoder stages', () => {
  const result = runMultimodalEngineeringLab('image-document', { mimeType: 'application/pdf' });
  assert.equal(result.status, 'blocked');
  assert.equal(result.stages.length, 1);
  assert.equal(result.metrics.inputTokens, 0);
});

test('oversized payload is blocked and does not accrue estimated cost', () => {
  const result = runMultimodalEngineeringLab('video-summary', { payloadMb: 100 });
  assert.equal(result.status, 'blocked');
  assert.equal(result.metrics.estimatedCostUsd, 0);
});

test('valid custom image payload remains within enforced bounds', () => {
  const result = runMultimodalEngineeringLab('image-document', { payloadMb: 4.2, mimeType: 'image/jpeg' });
  assert.equal(result.status, 'succeeded');
  assert.equal(result.metrics.payloadMb, 4.2);
  assert.ok(result.guardrails.some((item) => /tenant isolation/i.test(item)));
});
