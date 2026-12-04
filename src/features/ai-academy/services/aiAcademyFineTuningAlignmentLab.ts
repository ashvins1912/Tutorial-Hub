export type FineTuneScenario = 'strategy-selection' | 'sft-dataset' | 'parameter-efficient-tuning' | 'preference-alignment' | 'release-evaluation';
export type StrategyInput = { needsFreshKnowledge: boolean; needsConsistentBehavior: boolean; labeledExamplesAvailable: boolean; retrievalAvailable: boolean; privacyConstrained: boolean };
export type StrategyDecision = { strategy: 'prompting' | 'rag' | 'fine-tuning' | 'combined'; rationale: string[] };
export type SftExample = { id: string; prompt: string; completion: string; provenance: string; consented: boolean; containsPii: boolean; quality: number };
export type DatasetReport = { accepted: string[]; rejected: { id: string; reasons: string[] }[]; duplicateGroups: string[][]; trainIds: string[]; validationIds: string[] };
export type AdapterEstimate = { method: 'full' | 'lora' | 'qlora'; trainableParameters: number; trainablePercent: number; baseWeightGb: number; adapterGb: number; optimizerGb: number; estimatedTotalGb: number; assumptions: string[] };
export type PreferencePair = { id: string; prompt: string; chosen: string; rejected: string; labelConfidence: number; safetyReviewed: boolean };
export type PreferenceReport = { valid: string[]; rejected: { id: string; reasons: string[] }[]; meanConfidence: number; beta: number; margin: number; interpretation: string };
export type ReleaseInput = { baselineQuality: number; candidateQuality: number; baselineSafety: number; candidateSafety: number; baselineLatencyMs: number; candidateLatencyMs: number; minQuality: number; maxSafetyRegression: number; maxLatencyRegressionPercent: number; heldOutEvaluation: boolean; humanReview: boolean };
export type ReleaseReport = { approved: boolean; qualityDelta: number; safetyDelta: number; latencyDeltaPercent: number; blockers: string[]; recommendation: string };

const clamp = (n: number, min = 0, max = 1) => Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min;

export function chooseAdaptationStrategy(input: StrategyInput): StrategyDecision {
  const rationale: string[] = [];
  if (input.needsFreshKnowledge && input.retrievalAvailable) rationale.push('Fresh or frequently changing facts belong in a retrievable knowledge source, not frozen model weights.');
  if (input.needsConsistentBehavior && input.labeledExamplesAvailable) rationale.push('Fine-tuning may teach repeatable task behavior, format or domain-specific response patterns.');
  if (!input.needsFreshKnowledge && !input.needsConsistentBehavior) rationale.push('Start with prompting and a representative evaluation set before adding system complexity.');
  if (input.privacyConstrained) rationale.push('Use only approved, minimized data and a deployment boundary that satisfies the privacy requirement.');
  const strategy = input.needsFreshKnowledge && input.needsConsistentBehavior && input.retrievalAvailable && input.labeledExamplesAvailable ? 'combined'
    : input.needsFreshKnowledge && input.retrievalAvailable ? 'rag'
    : input.needsConsistentBehavior && input.labeledExamplesAvailable ? 'fine-tuning' : 'prompting';
  return { strategy, rationale };
}

export function validateSftDataset(examples: SftExample[], validationRatio = 0.2): DatasetReport {
  const ratio = clamp(validationRatio, 0.1, 0.5);
  const seen = new Map<string, string[]>();
  for (const item of examples) {
    const key = item.prompt.trim().toLowerCase() + '\\u0000' + item.completion.trim().toLowerCase();
    seen.set(key, [...(seen.get(key) ?? []), item.id]);
  }
  const duplicateGroups = [...seen.values()].filter(ids => ids.length > 1);
  const duplicateIds = new Set(duplicateGroups.flat());
  const rejected = examples.map(item => {
    const reasons: string[] = [];
    if (!item.prompt.trim() || !item.completion.trim()) reasons.push('Prompt and completion are required.');
    if (!item.provenance.trim()) reasons.push('Source provenance is missing.');
    if (!item.consented) reasons.push('Data-use consent or authorization is not confirmed.');
    if (item.containsPii) reasons.push('Potential PII must be removed or explicitly governed before training.');
    if (clamp(item.quality) < 0.7) reasons.push('Example quality is below the 0.70 teaching threshold.');
    if (duplicateIds.has(item.id)) reasons.push('Duplicate example detected; prevent repeated-example weighting and split leakage.');
    return { id: item.id, reasons };
  }).filter(item => item.reasons.length);
  const rejectedIds = new Set(rejected.map(item => item.id));
  const accepted = examples.filter(item => !rejectedIds.has(item.id)).map(item => item.id);
  const validationCount = accepted.length > 1 ? Math.max(1, Math.floor(accepted.length * ratio)) : 0;
  return { accepted, rejected, duplicateGroups, trainIds: accepted.slice(validationCount), validationIds: accepted.slice(0, validationCount) };
}

export function estimateAdapterMemory(input: { baseParametersBillions: number; rank: number; targetModules: number; hiddenSize: number; precision: 'fp32' | 'fp16' | 'int8' | 'int4'; method: 'full' | 'lora' | 'qlora' }): AdapterEstimate {
  const params = clamp(input.baseParametersBillions, 0.1, 200) * 1e9;
  const rank = Math.round(clamp(input.rank, 1, 256));
  const modules = Math.round(clamp(input.targetModules, 1, 128));
  const hidden = Math.round(clamp(input.hiddenSize, 64, 16384));
  const bytes = ({ fp32: 4, fp16: 2, int8: 1, int4: 0.5 } as const)[input.precision];
  const trainable = input.method === 'full' ? params : Math.min(params, 2 * rank * hidden * modules);
  const baseWeightGb = params * (input.method === 'qlora' ? 0.5 : bytes) / 1e9;
  const adapterGb = input.method === 'full' ? 0 : trainable * 2 / 1e9;
  const optimizerGb = input.method === 'full' ? trainable * 8 / 1e9 : trainable * 8 / 1e9;
  const activationMultiplier = input.method === 'full' ? 1.8 : input.method === 'qlora' ? 1.25 : 1.4;
  const estimatedTotalGb = (baseWeightGb + adapterGb + optimizerGb) * activationMultiplier;
  return { method: input.method, trainableParameters: Math.round(trainable), trainablePercent: Number((trainable / params * 100).toFixed(4)), baseWeightGb: Number(baseWeightGb.toFixed(3)), adapterGb: Number(adapterGb.toFixed(3)), optimizerGb: Number(optimizerGb.toFixed(3)), estimatedTotalGb: Number(estimatedTotalGb.toFixed(3)), assumptions: ['Illustrative parameter/optimizer/activation multipliers, not a hardware sizing guarantee.', 'QLoRA quantizes frozen base weights; adapter weights remain trainable.', 'Actual memory depends on sequence length, batch size, optimizer, checkpointing, kernels and framework.'] };
}

export function validatePreferencePairs(pairs: PreferencePair[], beta = 0.1): PreferenceReport {
  const rejected = pairs.map(pair => {
    const reasons: string[] = [];
    if (!pair.prompt.trim() || !pair.chosen.trim() || !pair.rejected.trim()) reasons.push('Prompt, chosen and rejected responses are required.');
    if (pair.chosen.trim() === pair.rejected.trim()) reasons.push('Chosen and rejected responses must differ.');
    if (clamp(pair.labelConfidence) < 0.6) reasons.push('Preference confidence is below the 0.60 threshold.');
    if (!pair.safetyReviewed) reasons.push('Safety review is required before preference optimization.');
    return { id: pair.id, reasons };
  }).filter(item => item.reasons.length);
  const valid = pairs.filter(pair => !rejected.some(item => item.id === pair.id)).map(pair => pair.id);
  const meanConfidence = valid.length ? Number((pairs.filter(pair => valid.includes(pair.id)).reduce((sum, pair) => sum + clamp(pair.labelConfidence), 0) / valid.length).toFixed(3)) : 0;
  const safeBeta = clamp(beta, 0.01, 1);
  const margin = Number((safeBeta * meanConfidence).toFixed(3));
  return { valid, rejected, meanConfidence, beta: safeBeta, margin, interpretation: valid.length ? 'DPO learns from relative chosen-versus-rejected preferences; validate label consistency and held-out behavior rather than treating the margin as a quality score.' : 'No preference pairs passed validation; repair labels and safety review before training.' };
}

export function evaluateFineTuneRelease(input: ReleaseInput): ReleaseReport {
  const qualityDelta = Number((input.candidateQuality - input.baselineQuality).toFixed(3));
  const safetyDelta = Number((input.candidateSafety - input.baselineSafety).toFixed(3));
  const latencyDeltaPercent = input.baselineLatencyMs > 0 ? Number(((input.candidateLatencyMs - input.baselineLatencyMs) / input.baselineLatencyMs * 100).toFixed(1)) : 0;
  const blockers: string[] = [];
  if (input.candidateQuality < input.minQuality || qualityDelta < 0) blockers.push('Candidate quality misses the release floor or regresses versus baseline.');
  if (safetyDelta < -Math.abs(input.maxSafetyRegression)) blockers.push('Safety regression exceeds the allowed tolerance.');
  if (latencyDeltaPercent > input.maxLatencyRegressionPercent) blockers.push('Latency regression exceeds the release budget.');
  if (!input.heldOutEvaluation) blockers.push('Evaluation must use a held-out set not used for training or model selection.');
  if (!input.humanReview) blockers.push('Human review is required before release.');
  return { approved: blockers.length === 0, qualityDelta, safetyDelta, latencyDeltaPercent, blockers, recommendation: blockers.length ? 'Do not release. Investigate each blocker, revise data or training, and rerun the full evaluation suite.' : 'Candidate passes the configured teaching gates; proceed only through the organization\'s staged release process.' };
}

export function simulateFineTuningScenario(scenario: FineTuneScenario) {
  if (scenario === 'strategy-selection') return { title: 'Choose the right adaptation technique', summary: 'Separate knowledge freshness from behavioral consistency before deciding to fine-tune.', bullets: ['Prompting is the cheapest baseline for instructions and simple behavior.', 'RAG supplies changing or attributable knowledge at inference time.', 'Fine-tuning changes model behavior from examples; it is not a reliable database update mechanism.', 'A combined RAG + fine-tuned model can retrieve fresh facts while following a specialized response style.'], decision: chooseAdaptationStrategy({ needsFreshKnowledge: true, needsConsistentBehavior: true, labeledExamplesAvailable: true, retrievalAvailable: true, privacyConstrained: true }).strategy };
  if (scenario === 'sft-dataset') return { title: 'Supervised fine-tuning data pipeline', summary: 'Quality, authorization, provenance and leakage controls matter more than raw row count.', bullets: ['Normalize prompt/completion pairs and retain source provenance.', 'Remove secrets and PII; verify consent, licensing and retention.', 'Deduplicate before splitting to prevent near-identical examples crossing splits.', 'Use train/validation/test separation and inspect representative slices.'], decision: 'Reject unsafe, unapproved, low-quality or duplicated examples before training.' };
  if (scenario === 'parameter-efficient-tuning') return { title: 'LoRA and QLoRA', summary: 'LoRA trains low-rank adapter matrices while freezing base weights; QLoRA additionally quantizes the frozen base.', bullets: ['Full fine-tuning updates all parameters and has the largest optimizer-state footprint.', 'LoRA reduces trainable parameters by learning low-rank updates on selected modules.', 'QLoRA reduces frozen base-weight memory with low-bit quantization.', 'Rank, target modules, sequence length and batch size affect the compute/memory trade-off.'], decision: 'Estimate memory, then benchmark on representative data and hardware; the simulator is not a capacity guarantee.' };
  if (scenario === 'preference-alignment') return { title: 'Preference alignment and DPO', summary: 'Preference data compares a chosen response with a rejected response for the same prompt.', bullets: ['Collect clear, policy-consistent pairwise preferences.', 'Review safety, annotator agreement and ambiguous labels.', 'DPO optimizes relative preferences against a reference policy without a separate reward-model training stage.', 'Track regressions, distribution shift and reward hacking with independent evaluation.'], decision: 'Only train on reviewed pairs with sufficient confidence and consistent policy criteria.' };
  return { title: 'Before/after release evaluation', summary: 'A fine-tuned candidate must beat a baseline without unacceptable safety or operational regressions.', bullets: ['Use held-out and slice-based evaluation; avoid training/evaluation contamination.', 'Compare task quality, safety, latency and cost against the same baseline.', 'Inspect memorization, privacy leakage, harmful completions and regressions.', 'Require human review and a staged rollout with rollback criteria.'], decision: 'Release is a gated engineering decision, not a training-loss milestone.' };
}
