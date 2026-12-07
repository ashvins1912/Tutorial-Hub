import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseAdaptationStrategy, estimateAdapterMemory, evaluateFineTuneRelease, validatePreferencePairs, validateSftDataset, simulateFineTuningScenario } from '../src/features/ai-academy/services/aiAcademyFineTuningAlignmentLab.ts';

test('strategy selection separates fresh knowledge from behavior adaptation', () => {
  assert.equal(chooseAdaptationStrategy({ needsFreshKnowledge: true, needsConsistentBehavior: true, labeledExamplesAvailable: true, retrievalAvailable: true, privacyConstrained: false }).strategy, 'combined');
  assert.equal(chooseAdaptationStrategy({ needsFreshKnowledge: true, needsConsistentBehavior: false, labeledExamplesAvailable: false, retrievalAvailable: true, privacyConstrained: false }).strategy, 'rag');
  assert.equal(chooseAdaptationStrategy({ needsFreshKnowledge: false, needsConsistentBehavior: true, labeledExamplesAvailable: true, retrievalAvailable: false, privacyConstrained: false }).strategy, 'fine-tuning');
});

test('SFT validation rejects missing provenance, unapproved data, PII, low quality and duplicates', () => {
  const rows = [
    { id: 'a', prompt: 'A', completion: 'B', provenance: 'source:v1', consented: true, containsPii: false, quality: 0.9 },
    { id: 'b', prompt: 'A', completion: 'B', provenance: 'source:v1', consented: true, containsPii: false, quality: 0.9 },
    { id: 'c', prompt: 'C', completion: 'D', provenance: '', consented: false, containsPii: true, quality: 0.2 },
  ];
  const result = validateSftDataset(rows);
  assert.deepEqual(result.accepted, []);
  assert.equal(result.duplicateGroups.length, 1);
  assert.ok(result.rejected.find(item => item.id === 'c')?.reasons.length >= 4);
});

test('dataset split is deterministic and preserves at least one validation example', () => {
  const rows = Array.from({ length: 10 }, (_, i) => ({ id: String(i), prompt: `p${i}`, completion: `c${i}`, provenance: 'approved:v1', consented: true, containsPii: false, quality: 0.9 }));
  const a = validateSftDataset(rows), b = validateSftDataset(rows);
  assert.deepEqual(a, b);
  assert.equal(a.validationIds.length, 2);
  assert.equal(a.trainIds.length, 8);
});

test('LoRA and QLoRA reduce trainable parameters and base weight footprint', () => {
  const base = { baseParametersBillions: 7, rank: 16, targetModules: 8, hiddenSize: 4096 };
  const full = estimateAdapterMemory({ ...base, precision: 'fp16', method: 'full' });
  const lora = estimateAdapterMemory({ ...base, precision: 'fp16', method: 'lora' });
  const qlora = estimateAdapterMemory({ ...base, precision: 'fp16', method: 'qlora' });
  assert.ok(lora.trainableParameters < full.trainableParameters);
  assert.ok(qlora.baseWeightGb < lora.baseWeightGb);
  assert.ok(lora.trainablePercent < 1);
  assert.ok(estimateAdapterMemory({ ...base, rank: 9999, targetModules: 0, precision: 'fp16', method: 'lora' }).trainableParameters > 0);
});

test('preference pairs require distinct responses, confidence and safety review', () => {
  const result = validatePreferencePairs([
    { id: 'ok', prompt: 'p', chosen: 'good', rejected: 'bad', labelConfidence: 0.9, safetyReviewed: true },
    { id: 'bad', prompt: 'p', chosen: 'same', rejected: 'same', labelConfidence: 0.4, safetyReviewed: false },
  ]);
  assert.deepEqual(result.valid, ['ok']);
  assert.equal(result.rejected[0].reasons.length, 3);
  assert.ok(result.beta >= 0.01 && result.beta <= 1);
});

test('release gates block safety regression, latency, missing holdout and human review', () => {
  const blocked = evaluateFineTuneRelease({ baselineQuality: 0.8, candidateQuality: 0.9, baselineSafety: 0.98, candidateSafety: 0.9, baselineLatencyMs: 500, candidateLatencyMs: 700, minQuality: 0.85, maxSafetyRegression: 0.02, maxLatencyRegressionPercent: 10, heldOutEvaluation: false, humanReview: false });
  assert.equal(blocked.approved, false);
  assert.equal(blocked.blockers.length, 4);
  const passed = evaluateFineTuneRelease({ baselineQuality: 0.8, candidateQuality: 0.9, baselineSafety: 0.98, candidateSafety: 0.98, baselineLatencyMs: 500, candidateLatencyMs: 520, minQuality: 0.85, maxSafetyRegression: 0.02, maxLatencyRegressionPercent: 10, heldOutEvaluation: true, humanReview: true });
  assert.equal(passed.approved, true);
});

test('all teaching scenarios return substantive content', () => {
  for (const scenario of ['strategy-selection', 'sft-dataset', 'parameter-efficient-tuning', 'preference-alignment', 'release-evaluation']) {
    const result = simulateFineTuningScenario(scenario);
    assert.ok(result.title.length > 10 && result.bullets.length >= 3);
  }
});


test('Fine-Tuning Engineering is a first-class curriculum phase with complete engineering lessons', async () => {
  const { AI_ENGINEERING_CURRICULUM, getAcademyCounts } = await import('../src/features/ai-academy/data/aiEngineeringCurriculum.ts');
  const phase = AI_ENGINEERING_CURRICULUM.find(item => item.id === 'llm-fine-tuning-engineering');
  assert.ok(phase, 'fine-tuning phase must be discoverable in the academy');
  assert.equal(phase.modules.length, 5);
  const lessons = phase.modules.flatMap(module => module.lessons);
  assert.equal(lessons.length, 10);
  const required = [
    'ft-lifecycle-strategy', 'ft-data-governance', 'ft-objectives-rlhf-dpo', 'ft-loss-optimization',
    'ft-lora-math', 'ft-qlora-memory', 'ft-huggingface-pipeline', 'ft-evaluation-deployment',
    'ft-industry-capstones', 'ft-engineering-interview'
  ];
  const ids = new Set(lessons.map(item => item.id));
  for (const id of required) assert.ok(ids.has(id), 'missing fine-tuning lesson ' + id);
  for (const item of lessons) {
    assert.ok(item.why.length > 60, item.id + ' needs motivation');
    assert.ok(item.explanation.length > 250, item.id + ' needs technical depth');
    assert.ok(item.keyPoints.length >= 4, item.id + ' needs key points');
    assert.equal(item.steps.length, 4, item.id + ' needs a four-stage workflow');
    assert.ok(item.code.length > 60, item.id + ' needs implementation code');
    assert.ok(item.project.length > 80, item.id + ' needs a hands-on project');
    assert.ok(item.pitfalls.length >= 3, item.id + ' needs failure modes');
    assert.ok(item.question.options.length >= 4, item.id + ' needs a knowledge check');
  }
  assert.equal(getAcademyCounts().phases, 11);
});
