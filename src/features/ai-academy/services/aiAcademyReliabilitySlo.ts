export type SloMetric='availability'|'latency'|'groundedness'|'retrieval_success'|'queue_age'|'provider_success';
export type SloDefinition={metric:SloMetric;targetPercent:number;windowDays:number;critical:boolean};
export type IncidentSignal={availabilityPercent:number;latencyP95Ms:number;groundednessPercent:number;retrievalSuccessPercent:number;queueAgeSeconds:number;providerSuccessPercent:number};
export type IncidentSeverity='SEV1'|'SEV2'|'SEV3'|'SEV4';
export type IncidentAction='rollback-model'|'failover-provider'|'pause-ingestion'|'shed-load'|'disable-feature'|'restore-vector-store'|'page-oncall'|'monitor';
export function calculateErrorBudget(input:{sloPercent:number;observedPercent:number;totalEvents:number}){
 if(!Number.isFinite(input.sloPercent)||input.sloPercent<=0||input.sloPercent>=100||!Number.isFinite(input.observedPercent)||input.observedPercent<0||input.observedPercent>100||!Number.isInteger(input.totalEvents)||input.totalEvents<0)throw Error('SLO and observed percentages must be within 0–100 and event count must be a non-negative integer.');
 const allowedFailureRate=(100-input.sloPercent)/100;const observedFailureRate=(100-input.observedPercent)/100;const budgetEvents=input.totalEvents*allowedFailureRate;const consumedEvents=input.totalEvents*observedFailureRate;const remainingEvents=Math.max(0,budgetEvents-consumedEvents);const consumedPercent=budgetEvents===0?(observedFailureRate===0?0:100):consumedEvents/budgetEvents*100;
 return{allowedFailureRate,observedFailureRate,budgetEvents,consumedEvents,remainingEvents,consumedPercent:Math.min(100,consumedPercent),exhausted:consumedEvents>=budgetEvents&&budgetEvents>0};
}
export function calculateBurnRate(input:{sloPercent:number;observedPercent:number;windowHours:number;periodHours:number}){
 if(input.sloPercent<=0||input.sloPercent>=100||input.observedPercent<0||input.observedPercent>100||input.windowHours<=0||input.periodHours<=0)throw Error('Invalid SLO burn-rate inputs.');
 const budgetFailureRate=(100-input.sloPercent)/100;const observedFailureRate=(100-input.observedPercent)/100;const burnRate=budgetFailureRate===0?0:observedFailureRate/budgetFailureRate;const budgetConsumedPercent=burnRate*input.windowHours/input.periodHours*100;
 return{burnRate,budgetConsumedPercent,fastBurn:burnRate>=14.4&&input.windowHours<=1,slowBurn:burnRate>=6&&input.windowHours<=6};
}
export function evaluateAiReliability(signals:IncidentSignal,thresholds:{minAvailability:number;maxLatencyP95Ms:number;minGroundedness:number;minRetrievalSuccess:number;maxQueueAgeSeconds:number;minProviderSuccess:number}){
 const breaches:Array<{metric:keyof IncidentSignal;actual:number;threshold:number;direction:'min'|'max'}>=[];
 if(signals.availabilityPercent<thresholds.minAvailability)breaches.push({metric:'availabilityPercent',actual:signals.availabilityPercent,threshold:thresholds.minAvailability,direction:'min'});
 if(signals.latencyP95Ms>thresholds.maxLatencyP95Ms)breaches.push({metric:'latencyP95Ms',actual:signals.latencyP95Ms,threshold:thresholds.maxLatencyP95Ms,direction:'max'});
 if(signals.groundednessPercent<thresholds.minGroundedness)breaches.push({metric:'groundednessPercent',actual:signals.groundednessPercent,threshold:thresholds.minGroundedness,direction:'min'});
 if(signals.retrievalSuccessPercent<thresholds.minRetrievalSuccess)breaches.push({metric:'retrievalSuccessPercent',actual:signals.retrievalSuccessPercent,threshold:thresholds.minRetrievalSuccess,direction:'min'});
 if(signals.queueAgeSeconds>thresholds.maxQueueAgeSeconds)breaches.push({metric:'queueAgeSeconds',actual:signals.queueAgeSeconds,threshold:thresholds.maxQueueAgeSeconds,direction:'max'});
 if(signals.providerSuccessPercent<thresholds.minProviderSuccess)breaches.push({metric:'providerSuccessPercent',actual:signals.providerSuccessPercent,threshold:thresholds.minProviderSuccess,direction:'min'});
 return{healthy:breaches.length===0,breaches,priority:breaches.some(x=>x.metric==='availabilityPercent'||x.metric==='groundednessPercent')?'critical' as const:breaches.length?'degraded' as const:'normal' as const};
}
export function recommendIncidentActions(input:{signals:IncidentSignal;breaches:ReturnType<typeof evaluateAiReliability>['breaches'];providerFailure:boolean;modelQualityRegression:boolean;vectorStoreUnavailable:boolean;queueBacklog:boolean}){
 const actions:IncidentAction[]=[];
 if(input.vectorStoreUnavailable)actions.push('restore-vector-store','disable-feature');
 if(input.modelQualityRegression)actions.push('rollback-model');
 if(input.providerFailure)actions.push('failover-provider');
 if(input.queueBacklog)actions.push('pause-ingestion','shed-load');
 if(input.breaches.length)actions.push('page-oncall');
 if(!actions.length)actions.push('monitor');
 const severity:IncidentSeverity=input.vectorStoreUnavailable||input.modelQualityRegression||input.breaches.some(x=>x.metric==='availabilityPercent'&&x.actual<95)?'SEV1':input.providerFailure||input.queueBacklog||input.breaches.length>=2?'SEV2':input.breaches.length?'SEV3':'SEV4';
 return{severity,actions:[...new Set(actions)],requiresHumanApproval:actions.some(x=>['rollback-model','failover-provider','restore-vector-store'].includes(x)),summary:severity==='SEV1'?'Major user or data-quality impact: activate incident commander and protect users.':severity==='SEV2'?'Material degradation: assign service owner and execute mitigation runbook.':severity==='SEV3'?'Limited impact: investigate and monitor against SLO.':'No active reliability breach detected.'};
}
export function evaluateRecovery(input:{before:IncidentSignal;after:IncidentSignal;thresholds:{minAvailability:number;maxLatencyP95Ms:number;minGroundedness:number;minRetrievalSuccess:number;maxQueueAgeSeconds:number;minProviderSuccess:number}}){
 const before=evaluateAiReliability(input.before,input.thresholds);const after=evaluateAiReliability(input.after,input.thresholds);
 return{recovered:after.healthy,improved:after.breaches.length<before.breaches.length,remainingBreaches:after.breaches,closeIncident:after.healthy,closureNote:after.healthy?'Close only after sustained recovery and evidence capture.':'Keep incident open; continue mitigation and monitor.'};
}
