export type ModelCapability = 'chat' | 'reasoning' | 'embeddings' | 'vision' | 'json' | 'tool-use';
export type DataClass = 'public' | 'internal' | 'confidential' | 'restricted';
export type ModelProvider = 'provider-a' | 'provider-b' | 'local';
export type ModelProfile = { id:string; provider:ModelProvider; capabilities:ModelCapability[]; maxContextTokens:number; supportsStreaming:boolean; supportsStructuredOutput:boolean; dataClasses:DataClass[]; regions:string[]; enabled:boolean; estimatedLatencyMs:number; qualityScore:number };
export type RoutingRequest = { capability:ModelCapability; estimatedInputTokens:number; maxOutputTokens:number; dataClass:DataClass; region:string; streaming:boolean; structuredOutput:boolean; preferredProvider?:ModelProvider; excludedModelIds?:string[] };
export type RoutingPolicy = { maxLatencyMs:number; minQualityScore:number; allowLocalFallback:boolean; allowedProviders:ModelProvider[] };
export type RoutingDecision = { selected:ModelProfile|null; candidates:string[]; rejected:Array<{modelId:string;reasons:string[]}>; reason:string };
const sensitivity:Record<DataClass,number>={public:0,internal:1,confidential:2,restricted:3};
export const DEFAULT_MODEL_CATALOG:ModelProfile[]=[
{id:'a-chat-balanced',provider:'provider-a',capabilities:['chat','json','tool-use'],maxContextTokens:64000,supportsStreaming:true,supportsStructuredOutput:true,dataClasses:['public','internal'],regions:['us','eu','in'],enabled:true,estimatedLatencyMs:850,qualityScore:86},
{id:'a-reasoner',provider:'provider-a',capabilities:['chat','reasoning','json'],maxContextTokens:128000,supportsStreaming:false,supportsStructuredOutput:true,dataClasses:['public','internal'],regions:['us','eu'],enabled:true,estimatedLatencyMs:2400,qualityScore:96},
{id:'b-vision',provider:'provider-b',capabilities:['chat','vision','json'],maxContextTokens:32000,supportsStreaming:true,supportsStructuredOutput:true,dataClasses:['public','internal'],regions:['us','eu','in'],enabled:true,estimatedLatencyMs:1100,qualityScore:89},
{id:'b-embed',provider:'provider-b',capabilities:['embeddings'],maxContextTokens:8192,supportsStreaming:false,supportsStructuredOutput:false,dataClasses:['public','internal','confidential'],regions:['us','eu','in'],enabled:true,estimatedLatencyMs:180,qualityScore:82},
{id:'local-private',provider:'local',capabilities:['chat','reasoning','embeddings','json'],maxContextTokens:16000,supportsStreaming:true,supportsStructuredOutput:true,dataClasses:['public','internal','confidential','restricted'],regions:['in','eu','us'],enabled:true,estimatedLatencyMs:3200,qualityScore:72}];
export function routeModel(request:RoutingRequest,catalog:ModelProfile[],policy:RoutingPolicy):RoutingDecision{
if(!Number.isInteger(request.estimatedInputTokens)||request.estimatedInputTokens<0||!Number.isInteger(request.maxOutputTokens)||request.maxOutputTokens<1)throw new Error('Token estimates must be non-negative input and positive output integers.');
const rejected:RoutingDecision['rejected']=[];
const eligible=catalog.filter(model=>{const reasons:string[]=[];
if(!model.enabled)reasons.push('Model is disabled.');
if(!policy.allowedProviders.includes(model.provider))reasons.push('Provider is not allowed by policy.');
if(request.excludedModelIds?.includes(model.id))reasons.push('Model is excluded for this request.');
if(!model.capabilities.includes(request.capability))reasons.push('Required capability is not supported.');
if(request.estimatedInputTokens+request.maxOutputTokens>model.maxContextTokens)reasons.push('Requested context exceeds model capacity.');
if(request.streaming&&!model.supportsStreaming)reasons.push('Streaming is not supported.');
if(request.structuredOutput&&!model.supportsStructuredOutput)reasons.push('Structured output is not supported.');
if(sensitivity[request.dataClass]>Math.max(...model.dataClasses.map(x=>sensitivity[x])))reasons.push('Model data classification is insufficient.');
if(!model.regions.includes(request.region))reasons.push('Requested processing region is unavailable.');
if(model.estimatedLatencyMs>policy.maxLatencyMs)reasons.push('Estimated latency exceeds policy.');
if(model.qualityScore<policy.minQualityScore)reasons.push('Quality score is below policy minimum.');
if(request.dataClass==='restricted'&&model.provider!=='local')reasons.push('Restricted data must remain on approved local infrastructure.');
if(reasons.length)rejected.push({modelId:model.id,reasons});return reasons.length===0;});
const sorted=eligible.sort((a,b)=>{const ap=request.preferredProvider&&a.provider===request.preferredProvider?1:0;const bp=request.preferredProvider&&b.provider===request.preferredProvider?1:0;return bp-ap||b.qualityScore-a.qualityScore||a.estimatedLatencyMs-b.estimatedLatencyMs;});
const selected=sorted[0]??null;
if(!selected)return{selected:null,candidates:[],rejected,reason:'No model satisfies all capability, privacy, region and operational constraints. Fail closed; do not silently relax policy.'};
return{selected,candidates:sorted.map(x=>x.id),rejected,reason:request.preferredProvider&&selected.provider===request.preferredProvider?'Selected the preferred provider among policy-compliant candidates.':'Selected the highest-ranked policy-compliant candidate.'};}
export function chooseFallback(primary:ModelProfile,catalog:ModelProfile[],request:RoutingRequest,policy:RoutingPolicy,failedModelIds:string[]=[]){
const decision=routeModel({...request,excludedModelIds:[...(request.excludedModelIds??[]),primary.id,...failedModelIds]},catalog,policy);
if(decision.selected?.provider==='local'&&!policy.allowLocalFallback)return{...decision,selected:null,reason:'Local fallback is disabled by policy.'};return decision;}
export function estimateRequestBudget(input:{inputTokens:number;outputTokens:number;maxCostPerMillionInput:number;maxCostPerMillionOutput:number;requestBudget:number}){
const values=[input.inputTokens,input.outputTokens,input.maxCostPerMillionInput,input.maxCostPerMillionOutput,input.requestBudget];if(values.some(x=>!Number.isFinite(x)||x<0))throw new Error('Budget inputs must be finite and non-negative.');
const estimatedCost=input.inputTokens/1_000_000*input.maxCostPerMillionInput+input.outputTokens/1_000_000*input.maxCostPerMillionOutput;return{estimatedCost,withinBudget:estimatedCost<=input.requestBudget,remaining:Math.max(0,input.requestBudget-estimatedCost)};}
export function buildRoutingTrace(decision:RoutingDecision,request:RoutingRequest){return{capability:request.capability,dataClass:request.dataClass,region:request.region,selectedModelId:decision.selected?.id??null,provider:decision.selected?.provider??null,candidateCount:decision.candidates.length,rejectedCount:decision.rejected.length,reason:decision.reason,capturedAt:'synthetic-lab-event'};}
