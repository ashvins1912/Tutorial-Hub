export type WorkloadProfile = 'development' | 'pilot' | 'production';
export type RolloutStrategy = 'rolling' | 'canary' | 'blue-green';
export type PlatformComponent = 'api-gateway' | 'auth-policy' | 'rag-orchestrator' | 'model-adapter' | 'vector-store' | 'cache' | 'queue' | 'worker' | 'observability';
export type PlatformConfig = { profile: WorkloadProfile; expectedConcurrentRequests: number; targetRequestsPerReplica: number; modelCallsExternal: boolean; vectorStoreManaged: boolean; enableWorkers: boolean };
export type DeploymentPlan = { replicas: number; minReplicas: number; maxReplicas: number; components: PlatformComponent[]; rollout: RolloutStrategy; deploymentOrder: PlatformComponent[]; notes: string[] };
export type ReadinessInput = { authenticatedIngress: boolean; networkPolicies: boolean; readinessProbe: boolean; livenessProbe: boolean; resourceRequests: boolean; resourceLimits: boolean; secretManager: boolean; hpaMetrics: boolean; podDisruptionBudget: boolean; modelTimeouts: boolean; retryBudget: boolean; observability: boolean };
export function buildDeploymentPlan(config: PlatformConfig): DeploymentPlan {
  if (!Number.isInteger(config.expectedConcurrentRequests) || config.expectedConcurrentRequests < 0) throw new Error('Expected concurrency must be a non-negative integer.');
  if (!Number.isInteger(config.targetRequestsPerReplica) || config.targetRequestsPerReplica < 1) throw new Error('Target requests per replica must be a positive integer.');
  const base = Math.max(1, Math.ceil(config.expectedConcurrentRequests / config.targetRequestsPerReplica));
  const replicas = config.profile === 'development' ? 1 : config.profile === 'pilot' ? Math.max(2, base) : Math.max(3, base);
  const components: PlatformComponent[] = ['api-gateway', 'auth-policy', 'rag-orchestrator', 'model-adapter', 'vector-store', 'observability'];
  if (config.profile !== 'development') components.push('cache');
  if (config.enableWorkers) components.push('queue', 'worker');
  const rollout: RolloutStrategy = config.profile === 'production' ? 'canary' : config.profile === 'pilot' ? 'rolling' : 'rolling';
  const deploymentOrder: PlatformComponent[] = ['auth-policy', 'vector-store', 'model-adapter', ...(config.enableWorkers ? ['queue' as const, 'worker' as const] : []), ...(config.profile !== 'development' ? ['cache' as const] : []), 'rag-orchestrator', 'api-gateway', 'observability'];
  const notes = ['Keep model credentials in a secret manager; inject short-lived workload identity where supported.', 'Enforce authorization in the API and retrieval service, not in the model prompt.', 'Use readiness probes for traffic admission and liveness probes only for process recovery.'];
  if (!config.vectorStoreManaged) notes.push('Self-managed vector storage requires backup, restore, capacity and index-rebuild runbooks.');
  if (config.modelCallsExternal) notes.push('External model calls require approved egress, provider data-processing review, timeout budgets and redaction.');
  if (config.enableWorkers) notes.push('Workers need idempotent jobs, bounded retries, dead-letter handling and queue-age alerts.');
  if (config.profile === 'production') notes.push('Use staged rollout, automated rollback signals, multi-zone placement and tested disaster recovery.');
  return { replicas, minReplicas: config.profile === 'development' ? 1 : config.profile === 'pilot' ? 2 : 3, maxReplicas: Math.max(replicas, config.profile === 'production' ? replicas * 4 : replicas * 2), components, rollout, deploymentOrder, notes };
}
export function evaluatePlatformReadiness(input: ReadinessInput) {
  const checks: Array<[keyof ReadinessInput, string]> = [
    ['authenticatedIngress', 'Ingress must authenticate requests and pass a verified principal.'],
    ['networkPolicies', 'Apply default-deny network policies and explicit service-to-service access.'],
    ['readinessProbe', 'Configure readiness probes before routing traffic.'],
    ['livenessProbe', 'Configure liveness probes for recoverable process failures.'],
    ['resourceRequests', 'Set CPU and memory requests for scheduler capacity planning.'],
    ['resourceLimits', 'Set tested CPU and memory limits to constrain noisy workloads.'],
    ['secretManager', 'Use a secret manager or workload identity; do not store credentials in images or ConfigMaps.'],
    ['hpaMetrics', 'Configure reliable metrics and HPA scaling signals.'],
    ['podDisruptionBudget', 'Protect minimum availability during voluntary disruptions.'],
    ['modelTimeouts', 'Set model-call deadlines and cancellation propagation.'],
    ['retryBudget', 'Use bounded retries, jitter and an overall retry budget.'],
    ['observability', 'Export traces, metrics, logs and service-level indicators.'],
  ];
  const blockers = checks.filter(([key]) => !input[key]).map(([, message]) => message);
  return { ready: blockers.length === 0, passed: checks.length - blockers.length, total: checks.length, blockers };
}
export function calculateAutoscaling(input: { currentReplicas: number; observedConcurrentRequests: number; targetRequestsPerReplica: number; minReplicas: number; maxReplicas: number }) {
  if (input.targetRequestsPerReplica < 1 || input.minReplicas < 1 || input.maxReplicas < input.minReplicas || input.currentReplicas < 1) throw new Error('Invalid autoscaling bounds or target.');
  const desired = Math.ceil(Math.max(0, input.observedConcurrentRequests) / input.targetRequestsPerReplica);
  const replicas = Math.min(input.maxReplicas, Math.max(input.minReplicas, desired));
  return { desiredReplicas: replicas, scale: replicas > input.currentReplicas ? 'scale-out' as const : replicas < input.currentReplicas ? 'scale-in' as const : 'steady' as const, capacityAtTarget: replicas * input.targetRequestsPerReplica };
}
export function assessRollout(input: { strategy: RolloutStrategy; errorRatePercent: number; latencyP95Ms: number; maxErrorRatePercent: number; maxLatencyP95Ms: number; healthChecksPassing: boolean }) {
  const reasons: string[] = [];
  if (!input.healthChecksPassing) reasons.push('Health checks failed.');
  if (input.errorRatePercent > input.maxErrorRatePercent) reasons.push('Error rate breached the rollout threshold.');
  if (input.latencyP95Ms > input.maxLatencyP95Ms) reasons.push('p95 latency breached the rollout threshold.');
  return { action: reasons.length ? 'pause-and-rollback' as const : 'continue' as const, strategy: input.strategy, reasons };
}
