import React from 'react';

const workstreams = [
  { n:'01', title:'Model adaptation', tag:'SFT · LoRA · DPO', copy:'Curate preference-ready data, fine-tune an open model and compare adapter quality against a frozen baseline.', deliverable:'Reproducible model and data card' },
  { n:'02', title:'Hybrid knowledge retrieval', tag:'BM25 · Vectors · Reranking', copy:'Parse technical PDFs, index dense and sparse signals, rerank candidates and preserve page-level citations.', deliverable:'Versioned ingestion and retrieval service' },
  { n:'03', title:'Agent orchestration', tag:'MCP · State graphs · Memory', copy:'Build bounded route/retrieve/grade/tool/approval/synthesis transitions with durable checkpoints.', deliverable:'Recoverable, auditable agent workflow' },
  { n:'04', title:'GPU inference engine', tag:'vLLM · SGLang · KV cache', copy:'Deploy quantized open weights and tune prefix caching, chunked prefill, batching and KV allocation.', deliverable:'Measured serving configuration' },
  { n:'05', title:'Async backend and streaming', tag:'FastAPI · SSE · Redis', copy:'Expose token streams with token-aware quotas, cancellation, idempotency, timeouts and circuit breakers.', deliverable:'Resilient OpenAI-compatible API' },
  { n:'06', title:'Evaluation and security', tag:'Evals · OTel · Guardrails', copy:'Benchmark retrieval/faithfulness, trace TTFT and TPOT, and red-team injection, privacy and tool boundaries.', deliverable:'SLO dashboard and security report' },
] as const;

function Artwork({ index }: { index: number }) {
  const stroke = { fill:'none', strokeWidth:2, strokeLinecap:'round' as const, strokeLinejoin:'round' as const };
  return <svg viewBox="0 0 320 128" role="img" aria-label={workstreams[index].title + ' architecture illustration'} className="h-32 w-full">
    <rect x="1" y="1" width="318" height="126" rx="14" fill="#0f172a" />
    {index === 0 && <g {...stroke}><rect x="22" y="30" width="66" height="66" rx="9" stroke="#38bdf8"/><path d="M34 48h42M34 62h32M34 76h24" stroke="#38bdf8"/><path d="M105 63h38m-8-8 8 8-8 8" stroke="#a78bfa"/><rect x="153" y="24" width="64" height="78" rx="9" stroke="#a78bfa"/><path d="M166 43h38M166 60h28M166 77h34" stroke="#a78bfa"/><path d="M234 63h30m-8-8 8 8-8 8" stroke="#34d399"/><circle cx="284" cy="63" r="18" stroke="#34d399"/><path d="m275 63 6 6 12-14" stroke="#34d399"/></g>}
    {index === 1 && <g {...stroke}><path d="M22 38h276M22 64h276M22 90h276" stroke="#334155"/><rect x="30" y="24" width="72" height="28" rx="6" stroke="#38bdf8"/><rect x="112" y="50" width="82" height="28" rx="6" stroke="#a78bfa"/><rect x="205" y="76" width="82" height="28" rx="6" stroke="#34d399"/><path d="M102 38h10m-5-5 5 5-5 5M194 64h11m-5-5 5 5-5 5" stroke="#e2e8f0"/></g>}
    {index === 2 && <g {...stroke}><rect x="18" y="42" width="64" height="42" rx="7" stroke="#38bdf8"/><rect x="126" y="16" width="70" height="36" rx="7" stroke="#a78bfa"/><rect x="126" y="76" width="70" height="36" rx="7" stroke="#a78bfa"/><rect x="238" y="42" width="64" height="42" rx="7" stroke="#34d399"/><path d="M82 63h44M196 34l42 29-42 29M119 57l7 6-7 6M231 57l7 6-7 6" stroke="#e2e8f0"/><circle cx="161" cy="64" r="5" fill="#a78bfa" stroke="none"/></g>}
    {index === 3 && <g {...stroke}><rect x="22" y="22" width="82" height="84" rx="8" stroke="#38bdf8"/>{Array.from({length:8},(_,i)=><rect key={i} x={32+(i%2)*32} y={32+Math.floor(i/2)*17} width="24" height="11" rx="2" fill={i%3===0?'#38bdf8':'none'} fillOpacity=".35" stroke="#38bdf8"/>)}<path d="M113 64h37m-8-8 8 8-8 8" stroke="#a78bfa"/><rect x="158" y="32" width="64" height="64" rx="8" stroke="#a78bfa"/><path d="M171 48h38M171 64h38M171 80h24" stroke="#a78bfa"/><path d="M230 64h28m-8-8 8 8-8 8" stroke="#34d399"/><rect x="265" y="43" width="38" height="42" rx="6" stroke="#34d399"/></g>}
    {index === 4 && <g {...stroke}><rect x="20" y="34" width="76" height="60" rx="8" stroke="#38bdf8"/><path d="M32 51h52M32 66h38M32 81h44" stroke="#38bdf8"/><path d="M103 64h35m-8-8 8 8-8 8" stroke="#a78bfa"/><path d="M150 31v66m20-66v66m20-66v66" stroke="#334155"/><rect x="210" y="24" width="90" height="80" rx="9" stroke="#34d399"/><path d="M223 44h64M223 61h46M223 78h54" stroke="#34d399"/></g>}
    {index === 5 && <g {...stroke}><path d="M24 98V30h116v68z" stroke="#38bdf8"/><path d="M36 82l20-18 19 7 24-28 25 10" stroke="#38bdf8"/><path d="M157 64h30m-8-8 8 8-8 8" stroke="#a78bfa"/><rect x="196" y="24" width="105" height="80" rx="9" stroke="#a78bfa"/><path d="M210 43h76M210 60h55M210 77h66" stroke="#34d399"/><circle cx="279" cy="89" r="5" fill="#34d399" stroke="none"/></g>}
  </svg>;
}

export function AIAcademyProductionStackGallery() {
  return <section aria-labelledby="production-capstone" className="my-8">
    <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[.18em] text-violet-600 dark:text-violet-400">Advanced portfolio capstone</p><h2 id="production-capstone" className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Build a self-hosted Agentic RAG platform</h2><p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-400">Six connected engineering workstreams, each with a custom architecture illustration and a reviewable deliverable.</p></div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {workstreams.map((item, index) => <article key={item.n} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-slate-950 px-3 pt-3"><Artwork index={index}/></div>
        <div className="p-4"><div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold tracking-widest text-violet-600 dark:text-violet-400">WORKSTREAM {item.n}</span><span className="text-[10px] font-semibold text-slate-500">{item.tag}</span></div><h3 className="mt-2 font-bold text-slate-900 dark:text-white">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.copy}</p><div className="mt-3 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-900 dark:bg-violet-950/40 dark:text-violet-200"><strong>Deliverable: </strong>{item.deliverable}</div></div>
      </article>)}
    </div>
  </section>;
}
