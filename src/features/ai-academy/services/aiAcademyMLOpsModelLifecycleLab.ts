export type LifecycleScenario = 'experiment-comparison' | 'registry-promotion' | 'drift-retraining' | 'rollback';
export type ModelStage = 'development' | 'staging' | 'production' | 'archived';
export type ExperimentRun = { id: string; modelVersion: string; datasetVersion: string; datasetHash: string; configVersion: string; score: number; latencyMs: number; costPerThousandUsd: number; safetyPassed: boolean; tags: string[] };
export type PromotionDecision = { allowed: boolean; reasons: string[]; target: ModelStage };
export type DriftReport = { featureDrift: number; predictionDrift: number; qualityDrop: number; alert: 'normal' | 'watch' | 'triggered'; retrainingRecommended: boolean };
export type LifecycleReport = { scenario: LifecycleScenario; title: string; summary: string; metrics: { championScore: number; challengerScore: number; driftIndex: number; estimatedCostUsd: number }; timeline: string[]; guardrails: string[]; decision: string };

const runs: ExperimentRun[] = [
  { id: 'run-104', modelVersion: 'support-assistant:v4.2.0', datasetVersion: 'support-clean:v12', datasetHash: 'sha256:8e21c4a9', configVersion: 'prompt:v7|retrieval:v3', score: 0.914, latencyMs: 820, costPerThousandUsd: 1.42, safetyPassed: true, tags: ['baseline', 'reproducible'] },
  { id: 'run-105', modelVersion: 'support-assistant:v4.3.0-rc1', datasetVersion: 'support-clean:v12', datasetHash: 'sha256:8e21c4a9', configVersion: 'prompt:v8|retrieval:v3', score: 0.936, latencyMs: 760, costPerThousandUsd: 1.31, safetyPassed: true, tags: ['challenger', 'reproducible'] },
  { id: 'run-106', modelVersion: 'support-assistant:v4.3.0-rc2', datasetVersion: 'support-clean:v13', datasetHash: 'sha256:91b7d2f0', configVersion: 'prompt:v8|retrieval:v4', score: 0.948, latencyMs: 690, costPerThousandUsd: 1.18, safetyPassed: false, tags: ['candidate', 'safety-regression'] },
];

export function compareExperimentRuns(): { champion: ExperimentRun; challenger: ExperimentRun; reproducible: boolean; recommendation: string } {
  const champion = runs[0], challenger = runs[1];
  const reproducible = champion.datasetHash === challenger.datasetHash && champion.configVersion !== challenger.configVersion;
  return { champion, challenger, reproducible, recommendation: challenger.score > champion.score && challenger.latencyMs < champion.latencyMs && challenger.safetyPassed ? 'Advance challenger to staging after approval.' : 'Keep champion; investigate regressions.' };
}

export function evaluatePromotion(input: { score: number; safetyPassed: boolean; lineageComplete: boolean; approved: boolean; target?: ModelStage }): PromotionDecision {
  const reasons: string[] = [];
  if (input.score < 0.92) reasons.push('Evaluation score is below the 0.92 release threshold.');
  if (!input.safetyPassed) reasons.push('Safety evaluation did not pass.');
  if (!input.lineageComplete) reasons.push('Dataset, preprocessing and configuration lineage is incomplete.');
  if (!input.approved) reasons.push('Required human approval is missing.');
  return { allowed: reasons.length === 0, reasons, target: input.target ?? 'production' };
}

export function assessModelDrift(input: { featureDrift: number; predictionDrift: number; qualityDrop: number }): DriftReport {
  const featureDrift = clamp(input.featureDrift), predictionDrift = clamp(input.predictionDrift), qualityDrop = clamp(input.qualityDrop);
  const alert = featureDrift >= 0.3 || predictionDrift >= 0.3 || qualityDrop >= 0.08 ? 'triggered' : featureDrift >= 0.15 || predictionDrift >= 0.15 || qualityDrop >= 0.04 ? 'watch' : 'normal';
  return { featureDrift, predictionDrift, qualityDrop, alert, retrainingRecommended: alert === 'triggered' };
}

export function simulateModelLifecycle(scenario: LifecycleScenario): LifecycleReport {
  const comparison = compareExperimentRuns();
  const drift = assessModelDrift({ featureDrift: 0.34, predictionDrift: 0.27, qualityDrop: 0.09 });
  const common = ['Pin model artifact, dataset snapshot/hash, preprocessing code, prompt/config and evaluation suite.', 'Treat registry promotion as a gated state transition; never equate a successful training run with production readiness.', 'Keep PII consent, retention, access policy and tenant scope in dataset lineage.'];
  if (scenario === 'experiment-comparison') return { scenario, title: 'Experiment tracking & reproducibility', summary: 'Compare a champion and challenger while holding the dataset snapshot constant.', metrics: { championScore: comparison.champion.score, challengerScore: comparison.challenger.score, driftIndex: 0, estimatedCostUsd: comparison.challenger.costPerThousandUsd }, timeline: ['Capture immutable run metadata and code/config versions.', 'Compare quality, safety, latency and cost on the same evaluation set.', 'Record the selected candidate and rationale.'], guardrails: [...common, 'A run is reproducible only when all relevant inputs and artifacts are versioned.'], decision: comparison.recommendation };
  if (scenario === 'registry-promotion') { const gate = evaluatePromotion({ score: 0.948, safetyPassed: false, lineageComplete: true, approved: false }); return { scenario, title: 'Model registry & promotion gates', summary: 'A high aggregate score cannot bypass a failed safety suite or missing approval.', metrics: { championScore: 0.914, challengerScore: 0.948, driftIndex: 0, estimatedCostUsd: 1.18 }, timeline: ['Register immutable candidate artifact and lineage.', 'Run offline evaluation and security/safety gates.', 'Request human approval before staging-to-production transition.'], guardrails: [...common, ...gate.reasons], decision: 'Promotion blocked. Candidate remains in staging until every gate passes.' }; }
  if (scenario === 'drift-retraining') return { scenario, title: 'Drift monitoring & retraining', summary: 'Monitor input, prediction and outcome-quality signals; retraining is a controlled response, not an automatic deployment.', metrics: { championScore: 0.914, challengerScore: 0.932, driftIndex: Number(((drift.featureDrift + drift.predictionDrift + drift.qualityDrop) / 3).toFixed(3)), estimatedCostUsd: 2.6 }, timeline: ['Monitor feature distributions, prediction behavior and delayed quality labels.', 'Trigger investigation when drift or quality thresholds are crossed.', 'Build a versioned dataset snapshot and train a challenger in isolation.', 'Run evaluation, bias/safety checks and champion-vs-challenger analysis.', 'Require approval before any rollout.'], guardrails: [...common, 'Do not retrain blindly on unreviewed feedback or contaminated labels.', 'Use time-aware splits and prevent train/evaluation leakage.'], decision: drift.retrainingRecommended ? 'Drift threshold crossed: investigate and launch an isolated retraining candidate.' : 'Continue monitoring.' };
  return { scenario, title: 'Safe rollback & recovery', summary: 'Rollback points to a known-good immutable artifact and verifies service health after the switch.', metrics: { championScore: 0.914, challengerScore: 0.948, driftIndex: 0.34, estimatedCostUsd: 0.22 }, timeline: ['Detect release regression from quality, safety or latency signals.', 'Freeze promotion and preserve traces/evidence.', 'Route traffic back to the last known-good model version.', 'Verify health, policy behavior and representative evaluations.', 'Open an incident review and retain the failed artifact for analysis.'], guardrails: [...common, 'Never overwrite registry artifacts; rollback changes the active pointer, not model history.', 'Keep schema and feature compatibility across the rollback boundary.'], decision: 'Rollback to support-assistant:v4.2.0; verify health before resuming normal rollout.' };
}
function clamp(value: number): number { return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0; }
