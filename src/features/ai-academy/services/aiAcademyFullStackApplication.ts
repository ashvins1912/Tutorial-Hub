export type AiMessageRole='user'|'assistant'|'system';
export type AiRequestState='idle'|'connecting'|'streaming'|'completed'|'failed'|'cancelled';
export type AiTransport='sse'|'websocket'|'request-response';
export type AiWorkflowStage='authenticate'|'authorize'|'validate'|'retrieve'|'route'|'generate'|'validate-output'|'persist'|'emit';
export type AiConversationRequest={conversationId?:string;message:string;stream:boolean;metadata?:Record<string,string>};
export type VerifiedPrincipal={subject:string;tenantId:string;roles:string[];scopes:string[]};
export type ServerExecutionContext={requestId:string;principal:VerifiedPrincipal;allowedCollections:string[];modelPolicy:string;maxOutputTokens:number};
export const AI_WORKFLOW_STAGES:AiWorkflowStage[]=['authenticate','authorize','validate','retrieve','route','generate','validate-output','persist','emit'];
export function validateConversationRequest(input:AiConversationRequest){
 const errors:string[]=[];
 if(typeof input.message!=='string'||!input.message.trim())errors.push('Message is required.');
 if(typeof input.message==='string'&&input.message.length>12000)errors.push('Message exceeds the 12,000 character limit.');
 if(input.conversationId!==undefined&&!/^[a-zA-Z0-9_-]{1,80}$/.test(input.conversationId))errors.push('Conversation ID has an invalid format.');
 if(input.metadata&&Object.keys(input.metadata).length>10)errors.push('At most 10 metadata fields are allowed.');
 if(input.metadata&&Object.entries(input.metadata).some(([k,v])=>k.length>40||v.length>160))errors.push('Metadata keys or values exceed their limits.');
 return{valid:errors.length===0,errors,normalizedMessage:typeof input.message==='string'?input.message.trim():''};
}
export function buildServerExecutionContext(input:{principal:VerifiedPrincipal;requestId:string;tenantCollections:Record<string,string[]>;rolePolicies:Record<string,{modelPolicy:string;maxOutputTokens:number}>}):ServerExecutionContext{
 if(!input.principal.subject||!input.principal.tenantId||!input.requestId)throw Error('A verified principal, tenant and request ID are required.');
 const policy=input.principal.roles.map(role=>input.rolePolicies[role]).find(Boolean);
 if(!policy)throw Error('No AI execution policy is assigned to this principal.');
 const allowedCollections=input.tenantCollections[input.principal.tenantId];
 if(!allowedCollections)throw Error('Tenant has no configured retrieval collections.');
 return{requestId:input.requestId,principal:input.principal,allowedCollections:[...allowedCollections],modelPolicy:policy.modelPolicy,maxOutputTokens:policy.maxOutputTokens};
}
export function selectAiTransport(input:{streaming:boolean;bidirectional:boolean;needsPartialTokens:boolean}):AiTransport{
 if(input.bidirectional)return'websocket';
 if(input.streaming||input.needsPartialTokens)return'sse';
 return'request-response';
}
export function transitionAiRequest(state:AiRequestState,event:'connect'|'first-token'|'finish'|'error'|'cancel'){
 const transitions:Record<AiRequestState,Partial<Record<typeof event,AiRequestState>>>={idle:{connect:'connecting'},connecting:{'first-token':'streaming',finish:'completed',error:'failed',cancel:'cancelled'},streaming:{finish:'completed',error:'failed',cancel:'cancelled'},completed:{},failed:{},cancelled:{}};
 const next=transitions[state][event];if(!next)throw Error('Invalid AI request transition: '+state+' → '+event);return next;
}
export function estimateInteractiveRequest(input:{promptTokens:number;outputTokens:number;retrievalMs:number;firstTokenMs:number;generationTokensPerSecond:number;inputCostPerMillion:number;outputCostPerMillion:number}){
 const numbers=[input.promptTokens,input.outputTokens,input.retrievalMs,input.firstTokenMs,input.generationTokensPerSecond,input.inputCostPerMillion,input.outputCostPerMillion];
 if(numbers.some(x=>!Number.isFinite(x)||x<0)||input.generationTokensPerSecond===0)throw Error('Usage, latency and pricing inputs must be non-negative; generation speed must be positive.');
 const generationMs=input.outputTokens/input.generationTokensPerSecond*1000;
 const totalLatencyMs=input.retrievalMs+Math.max(input.firstTokenMs,generationMs);
 const estimatedCost=(input.promptTokens*input.inputCostPerMillion+input.outputTokens*input.outputCostPerMillion)/1_000_000;
 return{generationMs,totalLatencyMs,estimatedCost,costPerThousandRequests:estimatedCost*1000};
}
export function buildAiApplicationPlan(input:{tenantAware:boolean;streaming:boolean;retrieval:boolean;tools:boolean;persistHistory:boolean;humanApproval:boolean}){
 const stages=['Browser UI','BFF / API gateway','Authentication and server-side authorization'];
 if(input.tenantAware)stages.push('Tenant context from verified identity');
 stages.push('Conversation orchestration');
 if(input.retrieval)stages.push('Authorized retrieval and citation assembly');
 if(input.tools)stages.push('Allowlisted tool execution');
 if(input.humanApproval&&input.tools)stages.push('Human approval checkpoint');
 stages.push('Model gateway and generation','Output safety and schema validation');
 if(input.persistHistory)stages.push('Conversation persistence with tenant-scoped access');
 stages.push(input.streaming?'SSE token/event stream':'JSON response');
 return{stages,transport:selectAiTransport({streaming:input.streaming,bidirectional:false,needsPartialTokens:false}),mandatoryControls:['Never trust tenantId or roles supplied in the browser payload','Authorize conversation read/write on every request','Apply server-side input/output limits and request deadlines','Use idempotency keys for retryable mutations','Persist only data permitted by retention policy','Redact prompts, credentials and personal data from logs']};
}
