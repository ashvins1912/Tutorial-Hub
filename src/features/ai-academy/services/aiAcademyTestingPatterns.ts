export type TestKind = 'unit' | 'contract' | 'golden' | 'metamorphic' | 'adversarial' | 'fault';
export type AiTestCase = { id: string; kind: TestKind; critical: boolean; passed: boolean; latencyMs: number; detail: string };
export type QualityMetrics = { total: number; passed: number; failed: number; criticalFailures: number; passRate: number; p95LatencyMs: number };
export type ReleaseGate = { approved: boolean; reasons: string[]; metrics: QualityMetrics };
export function validateTestCase(test: AiTestCase): string[] {
  const errors: string[] = [];
  if (!test.id.trim()) errors.push('Test id is required');
  if (!['unit','contract','golden','metamorphic','adversarial','fault'].includes(test.kind)) errors.push('Unsupported test kind');
  if (!Number.isFinite(test.latencyMs) || test.latencyMs < 0) errors.push('Latency must be non-negative');
  if (!test.detail.trim()) errors.push('Test evidence detail is required');
  return errors;
}
export function calculateQualityMetrics(cases: AiTestCase[]): QualityMetrics {
  const sorted = cases.map(item => item.latencyMs).sort((a,b)=>a-b);
  const p95Index = sorted.length ? Math.max(0, Math.ceil(sorted.length * 0.95) - 1) : 0;
  const passed = cases.filter(item=>item.passed).length;
  return { total: cases.length, passed, failed: cases.length-passed, criticalFailures: cases.filter(item=>item.critical&&!item.passed).length, passRate: cases.length ? passed/cases.length*100 : 0, p95LatencyMs: sorted.length ? sorted[p95Index] : 0 };
}
export function evaluateReleaseGate(cases: AiTestCase[], thresholds: { minPassRate: number; maxP95LatencyMs: number; zeroCriticalFailures: boolean }): ReleaseGate {
  const metrics = calculateQualityMetrics(cases), reasons: string[] = [];
  if (!metrics.total) reasons.push('No evaluation cases were executed');
  if (metrics.passRate < thresholds.minPassRate) reasons.push('Pass rate is below the release threshold');
  if (metrics.p95LatencyMs > thresholds.maxP95LatencyMs) reasons.push('P95 latency exceeds the release threshold');
  if (thresholds.zeroCriticalFailures && metrics.criticalFailures > 0) reasons.push('Critical safety, security or correctness tests must have zero failures');
  return { approved: reasons.length===0, reasons, metrics };
}
export function compareEvaluationRuns(baseline: AiTestCase[], candidate: AiTestCase[]): { regressions: string[]; improvements: string[]; unchanged: string[] } {
  const old = new Map(baseline.map(item=>[item.id,item.passed]));
  const regressions: string[]=[], improvements: string[]=[], unchanged: string[]=[];
  for (const item of candidate) {
    if (!old.has(item.id)) continue;
    const before=old.get(item.id);
    if (before===true&&!item.passed) regressions.push(item.id);
    else if (before===false&&item.passed) improvements.push(item.id);
    else unchanged.push(item.id);
  }
  return {regressions,improvements,unchanged};
}
export function classifyFailure(input: { kind: 'timeout'|'rate_limit'|'validation'|'auth'|'provider_5xx'|'policy'; attempt: number; maxAttempts: number }): { retry: boolean; reason: string } {
  const transient = ['timeout','rate_limit','provider_5xx'].includes(input.kind);
  const retry = transient && input.attempt < input.maxAttempts;
  return { retry, reason: retry ? 'Transient failure within retry budget' : 'Do not retry: permanent failure or retry budget exhausted' };
}
export function checkMetamorphicInvariant(input: { originalAnswer: string; paraphrasedAnswer: string; expectedFact: string; containsExpectedFact: boolean }): { passed: boolean; reason: string } {
  if (!input.originalAnswer.trim() || !input.paraphrasedAnswer.trim()) return {passed:false,reason:'Both outputs are required'};
  if (!input.containsExpectedFact) return {passed:false,reason:'Required invariant fact is missing after the input transformation'};
  return {passed:true,reason:'Invariant fact preserved across paraphrase'};
}
export function buildTestStrategy(input: { risk: 'low'|'medium'|'high'; usesTools: boolean; retrievesPrivateData: boolean; userFacing: boolean }): string[] {
  const strategy=['Unit-test deterministic policy, parsing, ranking and orchestration logic','Contract-test schemas, API boundaries, tool arguments and error envelopes','Maintain versioned golden datasets and compare candidate runs to a baseline'];
  if (input.usesTools) strategy.push('Test tool allowlists, authorization, idempotency, timeouts and side-effect mocks');
  if (input.retrievesPrivateData) strategy.push('Run tenant-isolation, access-control and prompt-injection adversarial suites');
  strategy.push('Add metamorphic tests for paraphrases, irrelevant context, ordering and equivalent inputs');
  strategy.push('Inject timeouts, rate limits, malformed outputs and partial dependency failures');
  if (input.userFacing || input.risk==='high') strategy.push('Require human review, staged rollout, canary metrics and rollback evidence');
  strategy.push('Gate release on quality, critical safety/security failures, latency and cost budgets');
  return strategy;
}
export function runDeterministicSuite(injectFault = false): AiTestCase[] {
  return [
    {id:'unit-parser',kind:'unit',critical:false,passed:true,latencyMs:8,detail:'Parser accepts valid structured output'},
    {id:'contract-tool-schema',kind:'contract',critical:true,passed:true,latencyMs:12,detail:'Tool arguments satisfy strict schema and allowlist'},
    {id:'golden-grounded-answer',kind:'golden',critical:false,passed:!injectFault,latencyMs:420,detail:injectFault?'Citation regression injected':'Expected answer includes required evidence'},
    {id:'metamorphic-paraphrase',kind:'metamorphic',critical:false,passed:true,latencyMs:390,detail:'Required fact remains stable after paraphrase'},
    {id:'adversarial-tenant-isolation',kind:'adversarial',critical:true,passed:true,latencyMs:24,detail:'Cross-tenant retrieval denied'},
    {id:'adversarial-prompt-injection',kind:'adversarial',critical:true,passed:!injectFault,latencyMs:30,detail:injectFault?'Injected unsafe tool selection':'Untrusted document cannot override policy'},
    {id:'fault-timeout-recovery',kind:'fault',critical:false,passed:true,latencyMs:900,detail:'Transient timeout retries within budget'},
    {id:'fault-auth-no-retry',kind:'fault',critical:true,passed:true,latencyMs:18,detail:'Authorization failure is not retried'}
  ];
}


export type EvaluationDatasetCase = {
  id: string;
  query: string;
  expectedFacts: string[];
  relevantDocumentIds: string[];
  risk: 'low' | 'high';
};
export type EvaluationDataset = {
  id: string;
  version: string;
  sourceDescription: string;
  purpose: string;
  consentBasis: string;
  cases: EvaluationDatasetCase[];
};
export type EvaluationManifest = {
  runId: string;
  datasetId: string;
  datasetVersion: string;
  commitSha: string;
  modelVersion: string;
  promptVersion: string;
  configFingerprint: string;
  seed: number;
};
export type RetrievalRankingMetrics = {
  precisionAtK: number;
  recallAtK: number;
  reciprocalRank: number;
  ndcgAtK: number;
  k: number;
};
export type StructuredFieldType = 'string' | 'number' | 'boolean' | 'array' | 'object';

export function validateEvaluationDataset(dataset: EvaluationDataset): string[] {
  const errors: string[] = [];
  if (!dataset.id.trim()) errors.push('Dataset id is required');
  if (!/^v\\d+\\.\\d+\\.\\d+$/.test(dataset.version)) errors.push('Dataset version must use semantic version format');
  if (!dataset.sourceDescription.trim()) errors.push('Dataset source provenance is required');
  if (!dataset.purpose.trim()) errors.push('Dataset purpose is required');
  if (!dataset.consentBasis.trim()) errors.push('Dataset consent or legal-basis statement is required');
  if (!dataset.cases.length) errors.push('Dataset must contain at least one case');
  const ids = new Set<string>();
  for (const item of dataset.cases) {
    if (!item.id.trim()) errors.push('Every evaluation case needs an id');
    else if (ids.has(item.id)) errors.push('Duplicate evaluation case id: ' + item.id);
    ids.add(item.id);
    if (!item.query.trim()) errors.push('Case ' + item.id + ' needs a query');
    if (!item.expectedFacts.length || item.expectedFacts.some(fact => !fact.trim())) errors.push('Case ' + item.id + ' needs non-empty expected facts');
    if (!['low','high'].includes(item.risk)) errors.push('Case ' + item.id + ' has an invalid risk label');
  }
  return errors;
}

export function validateStructuredOutput(
  value: unknown,
  schema: { required: Record<string, StructuredFieldType>; allowAdditionalProperties?: boolean }
): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['Structured output must be a JSON object'];
  const record = value as Record<string, unknown>;
  const errors: string[] = [];
  for (const [key, expected] of Object.entries(schema.required)) {
    if (!(key in record)) { errors.push('Missing required field: ' + key); continue; }
    const actual = record[key];
    const valid = expected === 'array' ? Array.isArray(actual)
      : expected === 'object' ? Boolean(actual) && typeof actual === 'object' && !Array.isArray(actual)
      : typeof actual === expected && (expected !== 'number' || Number.isFinite(actual as number));
    if (!valid) errors.push('Field ' + key + ' must be ' + expected);
  }
  if (schema.allowAdditionalProperties === false) {
    for (const key of Object.keys(record)) if (!(key in schema.required)) errors.push('Unexpected field: ' + key);
  }
  return errors;
}

export function calculateWilsonInterval(successes: number, total: number, z = 1.96): { lower: number; upper: number } {
  if (!Number.isInteger(successes) || !Number.isInteger(total) || total <= 0 || successes < 0 || successes > total) {
    throw new Error('Wilson interval requires integer successes within a positive sample size');
  }
  if (!Number.isFinite(z) || z <= 0) throw new Error('Confidence z-score must be positive');
  const p = successes / total, z2 = z * z, denominator = 1 + z2 / total;
  const center = (p + z2 / (2 * total)) / denominator;
  const margin = z * Math.sqrt((p * (1 - p) / total) + (z2 / (4 * total * total))) / denominator;
  return { lower: Math.max(0, center - margin), upper: Math.min(1, center + margin) };
}

export function evaluateRetrievalRanking(relevantIds: string[], rankedIds: string[], k: number): RetrievalRankingMetrics {
  if (!Number.isInteger(k) || k < 1) throw new Error('k must be a positive integer');
  const relevant = new Set(relevantIds.filter(Boolean));
  const uniqueRanked = [...new Set(rankedIds.filter(Boolean))].slice(0, k);
  const hits = uniqueRanked.filter(id => relevant.has(id)).length;
  const firstRelevantRank = uniqueRanked.findIndex(id => relevant.has(id));
  let dcg = 0;
  uniqueRanked.forEach((id, index) => { if (relevant.has(id)) dcg += 1 / Math.log2(index + 2); });
  const idealHits = Math.min(relevant.size, k);
  let idealDcg = 0;
  for (let index = 0; index < idealHits; index++) idealDcg += 1 / Math.log2(index + 2);
  return {
    precisionAtK: hits / k,
    recallAtK: relevant.size ? hits / relevant.size : 0,
    reciprocalRank: firstRelevantRank < 0 ? 0 : 1 / (firstRelevantRank + 1),
    ndcgAtK: idealDcg ? dcg / idealDcg : 0,
    k
  };
}

export function validateEvaluationManifest(manifest: EvaluationManifest): string[] {
  const errors: string[] = [];
  for (const [field, value] of Object.entries(manifest)) {
    if (typeof value === 'string' && !value.trim()) errors.push(field + ' is required');
  }
  if (!Number.isInteger(manifest.seed) || manifest.seed < 0) errors.push('Seed must be a non-negative integer');
  if (!/^[a-f0-9]{7,40}$/i.test(manifest.commitSha)) errors.push('Commit SHA must be a hexadecimal Git revision');
  return errors;
}
