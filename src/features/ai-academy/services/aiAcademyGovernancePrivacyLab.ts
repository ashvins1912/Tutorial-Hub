export type DataClass = 'public' | 'internal' | 'confidential' | 'restricted';
export type ProcessingPurpose = 'learning' | 'support' | 'analytics' | 'marketing' | 'automated-decision';
export type GovernanceInput = {
  dataClass: DataClass;
  purpose: ProcessingPurpose;
  consentGranted: boolean;
  consentRequired: boolean;
  retentionDays: number;
  maxRetentionDays: number;
  crossBorderTransfer: boolean;
  transferApproved: boolean;
  humanReviewRequired: boolean;
  humanReviewCompleted: boolean;
};
export type GovernanceDecision = {
  allowed: boolean;
  decision: 'allow' | 'deny' | 'review-required';
  reasons: string[];
  controls: string[];
};
export type AuditEvent = {
  eventType: string;
  actorType: 'user' | 'service' | 'reviewer';
  resourceType: string;
  outcome: 'allowed' | 'denied' | 'reviewed';
  policyVersion: string;
  timestamp: string;
};
export type ModelRiskCard = {
  modelName: string;
  intendedUse: string;
  prohibitedUses: string[];
  knownLimitations: string[];
  evaluationStatus: 'not-evaluated' | 'limited' | 'reviewed';
  owner: string;
};
const restrictedPurposes: ProcessingPurpose[] = ['marketing', 'automated-decision'];
export function evaluateGovernancePolicy(input: GovernanceInput): GovernanceDecision {
  const reasons: string[] = [];
  const controls: string[] = ['Apply least-privilege access and tenant isolation.', 'Record a minimal audit event without raw prompts or personal data.'];
  if (input.consentRequired && !input.consentGranted) reasons.push('Required consent has not been recorded.');
  if (!Number.isFinite(input.retentionDays) || input.retentionDays < 0 || input.retentionDays > input.maxRetentionDays) reasons.push('Requested retention exceeds the approved limit or is invalid.');
  if (input.dataClass === 'restricted' && restrictedPurposes.includes(input.purpose)) reasons.push('Restricted data is not permitted for this processing purpose.');
  if (input.crossBorderTransfer && !input.transferApproved) reasons.push('Cross-border transfer has not been approved for this dataset and destination.');
  if (input.dataClass === 'confidential' || input.dataClass === 'restricted') controls.push('Encrypt data in transit and at rest; restrict access and review access logs.');
  if (input.dataClass === 'restricted') controls.push('Use approved processing environments and prohibit secondary use.');
  if (input.humanReviewRequired && !input.humanReviewCompleted) {
    reasons.push('A required human review is pending.');
  }
  const hardBlock = reasons.some(reason => !reason.includes('human review'));
  if (hardBlock) return { allowed: false, decision: 'deny', reasons, controls };
  if (reasons.length) return { allowed: false, decision: 'review-required', reasons, controls };
  return { allowed: true, decision: 'allow', reasons: [], controls };
}
export function createAuditEvent(input: AuditEvent): AuditEvent {
  if (!input.eventType.trim() || !input.resourceType.trim() || !input.policyVersion.trim()) throw new Error('Audit event requires event type, resource type and policy version.');
  if (!Number.isFinite(Date.parse(input.timestamp))) throw new Error('Audit timestamp must be a valid ISO-compatible date.');
  return { ...input, eventType: input.eventType.trim(), resourceType: input.resourceType.trim(), policyVersion: input.policyVersion.trim() };
}
export function assessModelRisk(card: ModelRiskCard): { readyForRelease: boolean; blockers: string[]; recommendations: string[] } {
  const blockers: string[] = [];
  const recommendations: string[] = [];
  if (!card.modelName.trim() || !card.owner.trim() || !card.intendedUse.trim()) blockers.push('Model name, accountable owner and intended use are required.');
  if (card.evaluationStatus === 'not-evaluated') blockers.push('Evaluation evidence is missing.');
  if (card.prohibitedUses.length === 0) recommendations.push('Document prohibited and high-risk uses.');
  if (card.knownLimitations.length === 0) recommendations.push('Document known limitations and failure modes.');
  if (card.evaluationStatus === 'limited') recommendations.push('Complete risk-based evaluation and independent review before high-impact use.');
  return { readyForRelease: blockers.length === 0, blockers, recommendations };
}
export function retentionAction(input: { ageDays: number; retentionDays: number; legalHold: boolean }): { action: 'retain' | 'delete' | 'hold'; reason: string } {
  if (input.legalHold) return { action: 'hold', reason: 'A legal or investigation hold overrides routine retention expiry.' };
  if (input.ageDays < 0 || input.retentionDays < 0) throw new Error('Age and retention must be non-negative.');
  if (input.ageDays >= input.retentionDays) return { action: 'delete', reason: 'The configured retention period has expired.' };
  return { action: 'retain', reason: 'The record remains within its configured retention period.' };
}
