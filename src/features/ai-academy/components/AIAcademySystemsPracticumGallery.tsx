import React from 'react';

const artifacts = [
  { id:'01', title:'Attention derivation and tensor-shape atlas', tag:'Q · K · V · masks', evidence:'Hand-derived equation, shape ledger, causal-mask proof and reference parity tests.' },
  { id:'02', title:'Transformer from scratch', tag:'Decoder · residuals · loss', evidence:'Runnable decoder-only model, parameter count, forward trace and next-token objective.' },
  { id:'03', title:'Autograd and training lab', tag:'Gradients · checkpoints · eval', evidence:'Finite-difference checks, reproducible run manifest, resumable checkpoint and held-out evaluation.' },
  { id:'04', title:'GPU memory forensic report', tag:'VRAM · profiler · bottlenecks', evidence:'Component memory calculator, profiler trace, OOM root-cause analysis and measured optimization.' },
  { id:'05', title:'Inference architecture benchmark', tag:'Prefill · decode · KV cache', evidence:'Fixed workload benchmark with TTFT/TPOT percentiles, throughput, cache pressure and SLO decision.' },
  { id:'06', title:'Architecture defense dossier', tag:'Capacity · failure drills · review', evidence:'System diagram, capacity model, trade-off record, incident runbook and recorded technical defense.' },
] as const;

function Diagram({ index }: { index: number }) {
  const line = { fill:'none', strokeWidth:2, strokeLinecap:'round' as const, strokeLinejoin:'round' as const };
  return <svg viewBox="0 0 360 150" role="img" aria-label={artifacts[index].title + ' technical diagram'} className="h-36 w-full">
    <rect x="1" y="1" width="358" height="148" rx="14" fill="#0b1220" />
    {index === 0 && <g {...line}>
      <rect x="18" y="24" width="86" height="42" rx="7" stroke="#38bdf8"/><text x="61" y="49" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="12">Q [T,D]</text>
      <rect x="18" y="82" width="86" height="42" rx="7" stroke="#a78bfa"/><text x="61" y="107" fill="#ddd6fe" stroke="none" textAnchor="middle" fontSize="12">Kᵀ [D,T]</text>
      <path d="M104 45h28v28h15M104 103h28V75h15" stroke="#94a3b8"/>
      <rect x="147" y="52" width="72" height="46" rx="7" stroke="#fbbf24"/><text x="183" y="79" fill="#fde68a" stroke="none" textAnchor="middle" fontSize="12">QKᵀ / √D</text>
      <path d="M219 75h24" stroke="#94a3b8"/><rect x="243" y="52" width="48" height="46" rx="7" stroke="#34d399"/><text x="267" y="79" fill="#a7f3d0" stroke="none" textAnchor="middle" fontSize="11">softmax</text>
      <path d="M291 75h22" stroke="#94a3b8"/><circle cx="330" cy="75" r="15" stroke="#38bdf8"/><text x="330" y="79" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="10">AV</text>
    </g>}
    {index === 1 && <g {...line}>
      <rect x="18" y="42" width="65" height="62" rx="8" stroke="#38bdf8"/><text x="50" y="77" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="11">Tokens</text>
      <path d="M83 73h19m-6-6 6 6-6 6" stroke="#94a3b8"/>
      <rect x="104" y="42" width="58" height="62" rx="7" stroke="#34d399"/><text x="133" y="77" fill="#e2e8f0" stroke="none" textAnchor="middle" fontSize="10">Embed</text>
      <rect x="168" y="42" width="58" height="62" rx="7" stroke="#a78bfa"/><text x="197" y="77" fill="#e2e8f0" stroke="none" textAnchor="middle" fontSize="10">Blocks</text>
      <rect x="232" y="42" width="58" height="62" rx="7" stroke="#34d399"/><text x="261" y="77" fill="#e2e8f0" stroke="none" textAnchor="middle" fontSize="10">Norm</text>
      <rect x="296" y="42" width="48" height="62" rx="7" stroke="#fbbf24"/><text x="320" y="77" fill="#fde68a" stroke="none" textAnchor="middle" fontSize="9">Vocab</text>
    </g>}
    {index === 2 && <g {...line}>
      <path d="M25 115V35h82v80z" stroke="#38bdf8"/><path d="M38 98l15-20 14 8 25-34" stroke="#38bdf8"/><text x="66" y="130" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="10">loss curve</text>
      <rect x="132" y="29" width="88" height="35" rx="6" stroke="#a78bfa"/><text x="176" y="51" fill="#ddd6fe" stroke="none" textAnchor="middle" fontSize="11">autograd</text>
      <path d="M176 64v18m-6-6 6 6 6-6" stroke="#94a3b8"/>
      <rect x="132" y="84" width="88" height="35" rx="6" stroke="#34d399"/><text x="176" y="106" fill="#a7f3d0" stroke="none" textAnchor="middle" fontSize="11">optimizer</text>
      <path d="M220 101h25" stroke="#94a3b8"/><rect x="245" y="84" width="90" height="35" rx="6" stroke="#fbbf24"/><text x="290" y="106" fill="#fde68a" stroke="none" textAnchor="middle" fontSize="11">checkpoint</text>
    </g>}
    {index === 3 && <g {...line}>
      <rect x="18" y="91" width="56" height="28" rx="4" stroke="#38bdf8"/><text x="46" y="108" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="8">Weights</text>
      <rect x="86" y="76" width="56" height="43" rx="4" stroke="#a78bfa"/><text x="114" y="101" fill="#ddd6fe" stroke="none" textAnchor="middle" fontSize="8">Gradients</text>
      <rect x="154" y="58" width="56" height="61" rx="4" stroke="#fbbf24"/><text x="182" y="92" fill="#fde68a" stroke="none" textAnchor="middle" fontSize="8">Optimizer</text>
      <rect x="222" y="42" width="56" height="77" rx="4" stroke="#34d399"/><text x="250" y="84" fill="#a7f3d0" stroke="none" textAnchor="middle" fontSize="8">Activations</text>
      <rect x="290" y="26" width="52" height="93" rx="4" stroke="#fb7185"/><text x="316" y="77" fill="#fecdd3" stroke="none" textAnchor="middle" fontSize="8">Workspace</text>
      <path d="M18 22h324" stroke="#64748b" strokeDasharray="4 4"/><text x="180" y="15" fill="#fda4af" stroke="none" textAnchor="middle" fontSize="10">VRAM budget + headroom</text>
    </g>}
    {index === 4 && <g {...line}>
      <rect x="18" y="32" width="78" height="82" rx="8" stroke="#38bdf8"/><text x="57" y="63" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="11">Prefill</text><text x="57" y="81" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="9">prompt</text>
      <path d="M96 73h22m-6-6 6 6-6 6" stroke="#94a3b8"/>
      <rect x="118" y="32" width="98" height="82" rx="8" stroke="#a78bfa"/><text x="167" y="62" fill="#ddd6fe" stroke="none" textAnchor="middle" fontSize="11">KV blocks</text><g stroke="#a78bfa"><rect x="132" y="75" width="14" height="20" rx="2"/><rect x="151" y="75" width="14" height="20" rx="2"/><rect x="170" y="75" width="14" height="20" rx="2"/><rect x="189" y="75" width="14" height="20" rx="2"/></g>
      <path d="M216 73h22m-6-6 6 6-6 6" stroke="#94a3b8"/>
      <rect x="238" y="32" width="104" height="82" rx="8" stroke="#34d399"/><text x="290" y="62" fill="#a7f3d0" stroke="none" textAnchor="middle" fontSize="11">Decode</text><text x="290" y="81" fill="#a7f3d0" stroke="none" textAnchor="middle" fontSize="9">token loop</text>
    </g>}
    {index === 5 && <g {...line}>
      <path d="M26 28h308v92H26z" stroke="#64748b"/><path d="M26 55h308M26 85h308" stroke="#334155"/>
      <rect x="38" y="36" width="82" height="17" rx="4" stroke="#38bdf8"/><text x="79" y="48" fill="#bae6fd" stroke="none" textAnchor="middle" fontSize="9">SLO + traffic</text>
      <rect x="137" y="64" width="84" height="17" rx="4" stroke="#a78bfa"/><text x="179" y="76" fill="#ddd6fe" stroke="none" textAnchor="middle" fontSize="9">capacity model</text>
      <rect x="238" y="94" width="84" height="17" rx="4" stroke="#34d399"/><text x="280" y="106" fill="#a7f3d0" stroke="none" textAnchor="middle" fontSize="9">failure drill</text>
      <path d="M120 45l17 27m84 0 17 27" stroke="#94a3b8" strokeDasharray="3 3"/>
    </g>}
  </svg>;
}

export function AIAcademySystemsPracticumGallery() {
  return <section aria-labelledby="systems-practicum-gallery" className="my-8">
    <div className="mb-4">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-600 dark:text-cyan-400">Engineering proof, not tutorial completion</p>
      <h2 id="systems-practicum-gallery" className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Six capstone artifacts to build and defend</h2>
      <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-400">Each illustration represents a reviewable engineering artifact. A passing submission includes source, tests, raw measurements, assumptions and a short design defense.</p>
    </div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {artifacts.map((item, index) => <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-slate-950 px-3 pt-3"><Diagram index={index}/></div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold tracking-widest text-cyan-700 dark:text-cyan-300">ARTIFACT {item.id}</span><span className="text-[10px] font-semibold text-slate-500">{item.tag}</span></div>
          <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.evidence}</p>
        </div>
      </article>)}
    </div>
  </section>;
}
