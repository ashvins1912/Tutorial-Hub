export type ApplicationRole = 'customer' | 'support-agent' | 'tenant-admin' | 'platform-admin';
export type ObservabilityPlatform = 'langfuse' | 'langsmith';
export type AuthenticatedPrincipal = { subjectId: string; tenantId: string; roles: ApplicationRole[]; groupIds: string[]; authenticated: boolean };
export type TrustedRetrievalScope = { tenantId: string; allowedRoles: ApplicationRole[]; groupIds: string[]; subjectId: string };
export type TracePayload = { traceId: string; tenantId: string; subjectId: string; prompt?: string; retrievedChunks?: string[]; response?: string; metadata: Record<string, string | number | boolean> };
export type SafeTrace = { traceId: string; metadata: Record<string, string | number | boolean>; omittedFields: string[] };
export type RagEvaluation = { retrievalRecall: number; citationValidity: number; groundedness: number; unauthorizedDocumentCount: number; crossTenantDocumentCount: number; latencyMs: number; estimatedCostUsd: number };
export function buildTrustedRetrievalScope(principal: AuthenticatedPrincipal): TrustedRetrievalScope {
  if (!principal.authenticated || !principal.subjectId.trim() || !principal.tenantId.trim()) throw new Error('An authenticated principal with a tenant scope is required.');
  if (!principal.roles.length) throw new Error('At least one server-authorized role is required.');
  return { tenantId: principal.tenantId, allowedRoles: [...new Set(principal.roles)], groupIds: [...new Set(principal.groupIds)], subjectId: principal.subjectId };
}
export function filterRetrievedDocuments<T extends { tenantId: string; allowedRoles: string[]; groupIds: string[] }>(docs: T[], scope: TrustedRetrievalScope): { allowed: T[]; deniedCount: number } {
  const allowed = docs.filter(doc => doc.tenantId === scope.tenantId && doc.allowedRoles.some(role => scope.allowedRoles.includes(role)) && (doc.groupIds.length === 0 || doc.groupIds.some(group => scope.groupIds.includes(group))));
  return { allowed, deniedCount: docs.length - allowed.length };
}
export function buildVectorMetadataFilter(scope: TrustedRetrievalScope) {
  return { tenant_id: scope.tenantId, allowed_roles: { in: scope.allowedRoles }, group_ids: { any: scope.groupIds } };
}
export function sanitizeTrace(payload: TracePayload, options: { capturePrompts: boolean; captureChunks: boolean; captureResponses: boolean }): SafeTrace {
  const metadata = { ...payload.metadata };
  delete metadata.email;
  delete metadata.phone;
  delete metadata.accessToken;
  delete metadata.authorization;
  const omittedFields: string[] = [];
  if (!options.capturePrompts && payload.prompt !== undefined) omittedFields.push('prompt');
  if (!options.captureChunks && payload.retrievedChunks !== undefined) omittedFields.push('retrievedChunks');
  if (!options.captureResponses && payload.response !== undefined) omittedFields.push('response');
  return { traceId: payload.traceId, metadata, omittedFields };
}
export function evaluateRagRelease(metrics: RagEvaluation, thresholds = { minRecall: 0.8, minCitationValidity: 0.98, minGroundedness: 0.85, maxLatencyMs: 5000, maxCostUsd: 0.05 }) {
  const blockers: string[] = [];
  if (metrics.retrievalRecall < thresholds.minRecall) blockers.push('Retrieval recall is below the release threshold.');
  if (metrics.citationValidity < thresholds.minCitationValidity) blockers.push('Citation validity is below the release threshold.');
  if (metrics.groundedness < thresholds.minGroundedness) blockers.push('Groundedness is below the release threshold.');
  if (metrics.unauthorizedDocumentCount > 0) blockers.push('Unauthorized document retrieval detected.');
  if (metrics.crossTenantDocumentCount > 0) blockers.push('Cross-tenant retrieval detected.');
  if (metrics.latencyMs > thresholds.maxLatencyMs) blockers.push('Latency exceeds the release threshold.');
  if (metrics.estimatedCostUsd > thresholds.maxCostUsd) blockers.push('Estimated request cost exceeds the release threshold.');
  return { ready: blockers.length === 0, blockers };
}
export function chooseObservabilityPlatform(input: { privacyStrict: boolean; selfHostingRequired: boolean; enterpriseGovernanceRequired: boolean; langChainLangGraphHeavy: boolean }): { recommendation: ObservabilityPlatform; rationale: string; caveats: string[] } {
  if (input.selfHostingRequired || input.privacyStrict) return { recommendation: 'langfuse', rationale: 'Langfuse OSS can be self-hosted and is framework-agnostic; keep trace collection inside the approved environment.', caveats: ['Confirm operational ownership for upgrades, backups, scaling and access control.', 'Project-level RBAC, audit logs and some governance controls are Enterprise features; OSS self-hosting does not automatically include them.', 'Self-hosting does not by itself make a system compliant.'] };
  if (input.langChainLangGraphHeavy && !input.selfHostingRequired) return { recommendation: 'langsmith', rationale: 'LangSmith offers close LangChain/LangGraph tracing workflows and managed evaluation tooling.', caveats: ['Review data residency, retention, redaction and contractual terms before sending telemetry.', 'Enterprise self-hosting is available for organizations with that requirement; it is not the default SaaS deployment.'] };
  return { recommendation: 'langfuse', rationale: 'Langfuse is a framework-agnostic observability and prompt-management option; LangSmith remains a strong managed alternative.', caveats: ['Choose based on operational capacity, governance features, data residency and existing tooling—not framework alone.'] };
}
export function getPlatformResponsibilities(platform: ObservabilityPlatform) {
  return platform === 'langfuse'
    ? { role: 'Observability, tracing, prompt management and evaluation', enforcement: 'Does not enforce end-user document RBAC in your application', hosting: 'Open-source self-hosting or managed cloud; enterprise governance add-ons are separate', strengths: ['Framework-agnostic SDKs and integrations', 'Self-host core platform under MIT license', 'Prompt versioning, traces, datasets and evaluations'], caveats: ['Self-host operations are your responsibility', 'Project-level RBAC and audit logs require Enterprise self-hosted features'] }
    : { role: 'Observability, tracing, datasets and evaluation', enforcement: 'Does not enforce end-user document RBAC in your application', hosting: 'Managed SaaS by default; enterprise self-hosted option', strengths: ['Tight LangChain and LangGraph integration', 'Dataset-driven offline and online evaluations', 'Managed tracing workflow'], caveats: ['Review telemetry residency and retention before use', 'Self-hosting is an Enterprise deployment option'] };
}
