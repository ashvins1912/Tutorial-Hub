import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTrustedRetrievalScope, chooseObservabilityPlatform, evaluateRagRelease, filterRetrievedDocuments, getPlatformResponsibilities, sanitizeTrace } from '../src/features/ai-academy/services/aiAcademySecureRagObservability.ts';

const principal = { subjectId: 'u-1', tenantId: 'tenant-a', roles: ['support-agent'], groupIds: ['support'], authenticated: true };
const docs = [
  { id: 'a', tenantId: 'tenant-a', allowedRoles: ['support-agent'], groupIds: ['support'] },
  { id: 'b', tenantId: 'tenant-b', allowedRoles: ['support-agent'], groupIds: ['support'] },
  { id: 'c', tenantId: 'tenant-a', allowedRoles: ['tenant-admin'], groupIds: [] },
  { id: 'd', tenantId: 'tenant-a', allowedRoles: ['support-agent'], groupIds: ['finance'] },
];

test('retrieval scope requires authenticated tenant-bound server principal', () => {
  assert.throws(() => buildTrustedRetrievalScope({ ...principal, authenticated: false }));
  assert.throws(() => buildTrustedRetrievalScope({ ...principal, tenantId: '' }));
  assert.deepEqual(buildTrustedRetrievalScope(principal).allowedRoles, ['support-agent']);
});
test('retrieval filters tenant, role and group before documents reach the prompt', () => {
  const scope = buildTrustedRetrievalScope(principal);
  const result = filterRetrievedDocuments(docs, scope);
  assert.deepEqual(result.allowed.map(x => x.id), ['a']);
  assert.equal(result.deniedCount, 3);
});
test('trace sanitizer omits raw prompt, chunks and response by default and strips identifiers', () => {
  const safe = sanitizeTrace({ traceId: 't1', tenantId: 'tenant-a', subjectId: 'u1', prompt: 'private', retrievedChunks: ['secret'], response: 'private answer', metadata: { email: 'a@b.com', feature: 'rag' } }, { capturePrompts: false, captureChunks: false, captureResponses: false });
  assert.deepEqual(safe.omittedFields, ['prompt', 'retrievedChunks', 'response']);
  assert.equal('email' in safe.metadata, false);
});
test('RAG release gate blocks any unauthorized or cross-tenant retrieval even when quality scores are high', () => {
  const report = evaluateRagRelease({ retrievalRecall: 0.99, citationValidity: 1, groundedness: 0.99, unauthorizedDocumentCount: 1, crossTenantDocumentCount: 0, latencyMs: 100, estimatedCostUsd: 0.001 });
  assert.equal(report.ready, false);
  assert.ok(report.blockers.some(x => x.includes('Unauthorized')));
});
test('platform guidance reflects hosting and governance caveats', () => {
  assert.equal(chooseObservabilityPlatform({ privacyStrict: true, selfHostingRequired: true, enterpriseGovernanceRequired: false, langChainLangGraphHeavy: true }).recommendation, 'langfuse');
  assert.equal(chooseObservabilityPlatform({ privacyStrict: false, selfHostingRequired: false, enterpriseGovernanceRequired: false, langChainLangGraphHeavy: true }).recommendation, 'langsmith');
  assert.ok(getPlatformResponsibilities('langfuse').caveats.some(x => x.includes('Enterprise')));
  assert.ok(getPlatformResponsibilities('langsmith').caveats.some(x => x.includes('Enterprise')));
});
