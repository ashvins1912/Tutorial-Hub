export type EvidenceKind = 'commit' | 'test_report' | 'evaluation' | 'security_review' | 'runbook' | 'rollback' | 'slo_report' | 'demo';
export type EvidenceStatus = 'draft' | 'verified' | 'rejected';
export type CapstoneEvidence = { id: string; milestoneId: string; kind: EvidenceKind; title: string; uri: string; commitSha: string; owner: string; capturedAt: string; expiresAt?: string; tenantId: string; status: EvidenceStatus };
export type EvidencePolicy = { requiredKinds: EvidenceKind[]; maxAgeDays: number; tenantId: string; requireCommitLink: boolean };
export type EvidenceReview = { accepted: CapstoneEvidence[]; rejected: { evidence: CapstoneEvidence; reasons: string[] }[]; coverage: number; releaseReady: boolean; blockers: string[] };
const kinds: EvidenceKind[] = ['commit','test_report','evaluation','security_review','runbook','rollback','slo_report','demo'];
const shaPattern = /^[a-f0-9]{40}$/i;
export function validateEvidenceRecord(e: CapstoneEvidence, policy: EvidencePolicy, now: string): string[] {
 const errors:string[]=[];
 if(!e.id.trim()||!e.milestoneId.trim()||!e.title.trim()||!e.owner.trim()) errors.push('Evidence identity, milestone, title and owner are required');
 if(!kinds.includes(e.kind)) errors.push('Unsupported evidence kind');
 if(!/^https:\/\//i.test(e.uri)||/[\r\n]/.test(e.uri)) errors.push('Evidence URI must be a safe HTTPS link');
 if(policy.requireCommitLink&&!shaPattern.test(e.commitSha)) errors.push('A full 40-character commit SHA is required');
 if(!e.tenantId||e.tenantId!==policy.tenantId) errors.push('Evidence tenant scope does not match the release');
 if(!Number.isFinite(Date.parse(e.capturedAt))||Date.parse(e.capturedAt)>Date.parse(now)) errors.push('Evidence capture time must be valid and not in the future');
 if(e.expiresAt&&(!Number.isFinite(Date.parse(e.expiresAt))||Date.parse(e.expiresAt)<=Date.parse(now))) errors.push('Evidence has expired or has an invalid expiry');
 if(!['draft','verified','rejected'].includes(e.status)) errors.push('Unsupported evidence status');
 if(e.status!=='verified') errors.push('Evidence must be explicitly verified by a reviewer');
 if(Number.isFinite(Date.parse(e.capturedAt))&&(Date.parse(now)-Date.parse(e.capturedAt))/86400000>policy.maxAgeDays) errors.push('Evidence is older than the freshness policy');
 return errors;
}
export function reviewEvidenceBundle(records:CapstoneEvidence[],policy:EvidencePolicy,now:string):EvidenceReview{
 const accepted:CapstoneEvidence[]=[],rejected:{evidence:CapstoneEvidence;reasons:string[]}[]=[],seen=new Set<string>();
 for(const evidence of records){const reasons=validateEvidenceRecord(evidence,policy,now);if(seen.has(evidence.id))reasons.push('Duplicate evidence id');seen.add(evidence.id);if(reasons.length)rejected.push({evidence,reasons});else accepted.push(evidence);}
 const covered=new Set(accepted.map(x=>x.kind)),missing=policy.requiredKinds.filter(kind=>!covered.has(kind));
 const blockers=[...missing.map(kind=>'Missing verified evidence: '+kind),...rejected.map(x=>x.evidence.id+': '+x.reasons.join(', '))];
 const coverage=policy.requiredKinds.length?Math.round(policy.requiredKinds.filter(x=>covered.has(x)).length/policy.requiredKinds.length*10000)/100:100;
 return{accepted,rejected,coverage,releaseReady:blockers.length===0,blockers};
}
export function buildEvidenceManifest(records:CapstoneEvidence[],policy:EvidencePolicy,now:string){
 const review=reviewEvidenceBundle(records,policy,now);
 return{schemaVersion:1,generatedAt:now,tenantId:policy.tenantId,policy:{requiredKinds:policy.requiredKinds,maxAgeDays:policy.maxAgeDays,requireCommitLink:policy.requireCommitLink},evidence:review.accepted.map(({id,milestoneId,kind,title,uri,commitSha,owner,capturedAt,expiresAt})=>({id,milestoneId,kind,title,uri,commitSha,owner,capturedAt,expiresAt:expiresAt??null})),coverage:review.coverage,releaseReady:review.releaseReady,blockers:review.blockers};
}
