import test from 'node:test';
import assert from 'node:assert/strict';
import { assessModelRisk, createAuditEvent, evaluateGovernancePolicy, retentionAction } from '../src/features/ai-academy/services/aiAcademyGovernancePrivacyLab.ts';

const base = { dataClass: 'confidential', purpose: 'support', consentGranted: true, consentRequired: true, retentionDays: 30, maxRetentionDays: 90, crossBorderTransfer: false, transferApproved: false, humanReviewRequired: false, humanReviewCompleted: false };

test('policy allows a bounded purpose with consent and valid retention', () => {
  assert.equal(evaluateGovernancePolicy(base).decision, 'allow');
});
test('policy denies missing consent, excessive retention and restricted-purpose combinations', () => {
  assert.equal(evaluateGovernancePolicy({ ...base, consentGranted: false }).decision, 'deny');
  assert.equal(evaluateGovernancePolicy({ ...base, retentionDays: 120 }).decision, 'deny');
  assert.equal(evaluateGovernancePolicy({ ...base, dataClass: 'restricted', purpose: 'marketing' }).decision, 'deny');
});
test('cross-border processing requires approval and human review pauses release', () => {
  assert.equal(evaluateGovernancePolicy({ ...base, crossBorderTransfer: true }).decision, 'deny');
  assert.equal(evaluateGovernancePolicy({ ...base, humanReviewRequired: true }).decision, 'review-required');
  assert.equal(evaluateGovernancePolicy({ ...base, humanReviewRequired: true, humanReviewCompleted: true }).decision, 'allow');
});
test('audit events require valid metadata and timestamp', () => {
  assert.throws(() => createAuditEvent({ eventType: '', actorType: 'service', resourceType: 'model', outcome: 'allowed', policyVersion: '1', timestamp: '2026-12-04' }));
  assert.equal(createAuditEvent({ eventType: 'inference', actorType: 'service', resourceType: 'model', outcome: 'allowed', policyVersion: '1.0', timestamp: '2026-12-04T10:00:00Z' }).eventType, 'inference');
});
test('model risk assessment blocks release without ownership and evaluation evidence', () => {
  const result = assessModelRisk({ modelName: 'Assistant', intendedUse: 'Draft support answers', prohibitedUses: [], knownLimitations: [], evaluationStatus: 'not-evaluated', owner: '' });
  assert.equal(result.readyForRelease, false);
  assert.ok(result.blockers.length >= 2);
  assert.ok(result.recommendations.length >= 2);
});
test('retention respects expiry and legal hold precedence', () => {
  assert.equal(retentionAction({ ageDays: 45, retentionDays: 30, legalHold: false }).action, 'delete');
  assert.equal(retentionAction({ ageDays: 45, retentionDays: 30, legalHold: true }).action, 'hold');
  assert.equal(retentionAction({ ageDays: 10, retentionDays: 30, legalHold: false }).action, 'retain');
  assert.throws(() => retentionAction({ ageDays: -1, retentionDays: 30, legalHold: false }));
});
