export type CapstoneGate='identityAndTenantIsolation'|'retrievalAuthorization'|'secretManagement'|'dataPrivacy'|'safetyAndToolControls'|'evaluationAndGroundedness'|'modelRoutingPolicy'|'costBudgets'|'sloAndObservability'|'incidentRunbooks'|'backupAndRestore'|'rollbackAndReleaseEvidence'|'governanceApproval'|'auditTrail';
export type CapstoneEvidence=Record<CapstoneGate,boolean>;
export const CAPSTONE_GATES:{key:CapstoneGate;label:string;critical:boolean;phase:string}[]=[
{key:'identityAndTenantIsolation',label:'Verified identity and tenant isolation',critical:true,phase:'Security'},
{key:'retrievalAuthorization',label:'Server-side retrieval authorization',critical:true,phase:'RAG security'},
{key:'secretManagement',label:'Secret management and workload identity',critical:true,phase:'Platform'},
{key:'dataPrivacy',label:'Data classification, consent and retention',critical:true,phase:'Governance'},
{key:'safetyAndToolControls',label:'Safety filters and allowlisted tool controls',critical:true,phase:'Agent security'},
{key:'evaluationAndGroundedness',label:'Evaluation set, groundedness and regression gates',critical:true,phase:'Evaluation'},
{key:'modelRoutingPolicy',label:'Capability, region and provider routing policy',critical:false,phase:'Model gateway'},
{key:'costBudgets',label:'Tenant budgets and cost attribution',critical:false,phase:'FinOps'},
{key:'sloAndObservability',label:'AI-specific SLOs and privacy-safe telemetry',critical:true,phase:'Reliability'},
{key:'incidentRunbooks',label:'Incident response and escalation runbooks',critical:false,phase:'Operations'},
{key:'backupAndRestore',label:'Verified backup and restore drill',critical:true,phase:'Resilience'},
{key:'rollbackAndReleaseEvidence',label:'Tested rollback and release evidence',critical:true,phase:'Delivery'},
{key:'governanceApproval',label:'Model risk and governance approval',critical:false,phase:'Governance'},
{key:'auditTrail',label:'Tamper-resistant audit trail and access review',critical:true,phase:'Governance'}];
export function assessEnterpriseCapstone(evidence:CapstoneEvidence){
 const completed=CAPSTONE_GATES.filter(g=>evidence[g.key]);const missing=CAPSTONE_GATES.filter(g=>!evidence[g.key]);const blockers=missing.filter(g=>g.critical);const warnings=missing.filter(g=>!g.critical);const score=Math.round(completed.length/CAPSTONE_GATES.length*100);
 return{score,completed:completed.length,total:CAPSTONE_GATES.length,blockers:blockers.map(g=>g.label),warnings:warnings.map(g=>g.label),ready:blockers.length===0&&warnings.length===0,canaryEligible:blockers.length===0,releaseEligible:blockers.length===0&&warnings.length===0,phaseCoverage:[...new Set(completed.map(g=>g.phase))]};
}
export function createCapstoneArchitecture(input:{tenantCount:number;expectedConcurrentUsers:number;requiresLocalProcessing:boolean;usesRag:boolean;usesAgents:boolean;hasAsyncIngestion:boolean}){
 if(!Number.isInteger(input.tenantCount)||input.tenantCount<1||!Number.isInteger(input.expectedConcurrentUsers)||input.expectedConcurrentUsers<1)throw Error('Tenant and concurrency estimates must be positive integers.');
 const services=['web-client','api-gateway','identity-and-policy','ai-orchestrator','model-gateway','observability'];
 if(input.usesRag)services.push('retrieval-service','vector-store','document-ingestion');
 if(input.usesAgents)services.push('tool-registry','agent-runtime','approval-service');
 if(input.hasAsyncIngestion)services.push('message-queue','worker-pool','dead-letter-queue');
 if(input.requiresLocalProcessing)services.push('local-model-runtime');
 return{services,tenantCount:input.tenantCount,expectedConcurrentUsers:input.expectedConcurrentUsers,scaleOutRecommended:input.expectedConcurrentUsers>50||input.tenantCount>20,securityBoundaries:['authenticated edge','tenant-scoped authorization','service identity and least privilege','data-plane network isolation','audited privileged operations'],flow:['client request','gateway authenticates and resolves tenant context','policy service authorizes operation','orchestrator applies routing and data policy','retrieval and/or tools execute within scoped permissions','model gateway calls approved model','response safety and groundedness checks','privacy-safe telemetry and audit event']};
}
export function scoreCapstoneReview(input:{architectureScore:number;securityScore:number;evaluationScore:number;operationsScore:number;documentationScore:number}){
 const dimensions=[input.architectureScore,input.securityScore,input.evaluationScore,input.operationsScore,input.documentationScore];
 if(dimensions.some(x=>!Number.isFinite(x)||x<0||x>100))throw Error('Review scores must be between 0 and 100.');
 const weighted=input.architectureScore*.2+input.securityScore*.3+input.evaluationScore*.2+input.operationsScore*.2+input.documentationScore*.1;
 return{weightedScore:Math.round(weighted*10)/10,passed:input.securityScore>=90&&input.evaluationScore>=80&&input.operationsScore>=80&&weighted>=85,criticalReview:'Security must score at least 90; overall weighted score alone cannot override a failed security gate.'};
}
