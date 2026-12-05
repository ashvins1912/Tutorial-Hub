import React from 'react';

const projects = [
  { number: '01', title: 'Tensor & Autograd Lab', tag: 'Math · PyTorch', description: 'Build tensor operations, verify gradients with finite differences, train an MLP and diagnose optimization.', outcome: 'A tested mini training framework', kind: 'tensor' },
  { number: '02', title: 'Tokenizer Engineering Lab', tag: 'NLP · BPE', description: 'Train a byte-pair tokenizer and measure vocabulary size, token efficiency and rare-term fragmentation.', outcome: 'A tokenizer with an evaluation report', kind: 'tokens' },
  { number: '03', title: 'GPT from Scratch', tag: 'Transformers · PyTorch', description: 'Implement embeddings, positional signals, causal attention, MLP blocks, loss and autoregressive sampling.', outcome: 'A small decoder-only language model', kind: 'transformer' },
  { number: '04', title: 'Training & LoRA Adaptation', tag: 'Training · Fine-tuning', description: 'Train with reproducible checkpoints, then adapt the model with LoRA and evaluate on held-out examples.', outcome: 'A reproducible fine-tuning pipeline', kind: 'training' },
  { number: '05', title: 'Attention Performance Benchmark', tag: 'GPU · FlashAttention', description: 'Compare reference attention with optimized SDPA/FlashAttention across sequence lengths, masks and dtypes.', outcome: 'A benchmark with memory and latency plots', kind: 'attention' },
  { number: '06', title: 'LLM Inference Engine', tag: 'Systems · vLLM concepts', description: 'Build a KV-block allocator simulator with prefix reuse, continuous batching, streaming and telemetry.', outcome: 'A measured serving-system capstone', kind: 'inference' },
] as const;

function ProjectArtwork({ kind }: { kind: (typeof projects)[number]['kind'] }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 320 150" role="img" aria-label={kind + ' project illustration'} className="h-36 w-full">
      <defs>
        <linearGradient id={'glow-' + kind} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#38bdf8" stopOpacity=".3" /><stop offset="100%" stopColor="#8b5cf6" stopOpacity=".16" /></linearGradient>
      </defs>
      <rect x="1" y="1" width="318" height="148" rx="15" fill={'url(#glow-' + kind + ')'} />
      {kind === 'tensor' && <g {...common} stroke="#38bdf8">{Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={r + '-' + c} x={40 + c * 24} y={27 + r * 22} width="17" height="15" rx="3" fill={r === 2 && c === 3 ? '#38bdf8' : 'none'} fillOpacity=".45" />))}<path d="M205 38h70M205 60h52M205 82h62M205 104h42" stroke="#a78bfa" /><path d="M180 73h16m-5-5 5 5-5 5" /></g>}
      {kind === 'tokens' && <g strokeWidth="1.5"><path d="M25 75h270" stroke="#64748b" strokeDasharray="4 5" /><rect x="28" y="48" width="64" height="48" rx="8" fill="#0ea5e9" fillOpacity=".2" stroke="#38bdf8" /><rect x="100" y="48" width="42" height="48" rx="8" fill="#8b5cf6" fillOpacity=".2" stroke="#a78bfa" /><rect x="150" y="48" width="66" height="48" rx="8" fill="#0ea5e9" fillOpacity=".2" stroke="#38bdf8" /><rect x="224" y="48" width="68" height="48" rx="8" fill="#10b981" fillOpacity=".2" stroke="#34d399" /><g fill="currentColor" fontSize="11" textAnchor="middle"><text x="60" y="76">trans</text><text x="121" y="76">form</text><text x="183" y="76">ers</text><text x="258" y="76">tokens</text></g><path d="M60 108v13m61-13v13m62-13v13m75-13v13" stroke="#94a3b8" /></g>}
      {kind === 'transformer' && <g {...common}><g stroke="#38bdf8"><rect x="22" y="53" width="55" height="42" rx="8" /><rect x="100" y="25" width="55" height="42" rx="8" /><rect x="100" y="83" width="55" height="42" rx="8" /><rect x="178" y="53" width="55" height="42" rx="8" /><rect x="256" y="53" width="42" height="42" rx="8" /></g><g stroke="#a78bfa"><path d="M77 74h23M155 46l23 18M155 104l23-18M233 74h23" /><path d="M94 68l6 6-6 6M172 58l6 6-8 2M172 92l6-6-8-2M250 68l6 6-6 6" /></g><g fill="currentColor" fontSize="9" textAnchor="middle"><text x="49" y="78">tokens</text><text x="127" y="50">Q K V</text><text x="127" y="108">MLP</text><text x="205" y="78">residual</text><text x="277" y="78">logits</text></g></g>}
      {kind === 'training' && <g {...common}><path d="M35 110V38h85v72z" stroke="#38bdf8" /><path d="M50 94l18-22 16 9 27-31" stroke="#34d399" /><path d="M145 75h35m-7-7 7 7-7 7" stroke="#a78bfa" /><rect x="190" y="28" width="96" height="94" rx="10" stroke="#a78bfa" /><path d="M205 47h65M205 64h44M205 81h55M205 98h34" stroke="#38bdf8" /><circle cx="263" cy="106" r="5" fill="#34d399" stroke="none" /></g>}
      {kind === 'attention' && <g>{Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={r + '-' + c} x={72 + c * 25} y={18 + r * 20} width="21" height="16" rx="3" fill={c <= r ? '#38bdf8' : '#64748b'} fillOpacity={c <= r ? .2 + ((r + c) % 4) * .17 : .12} stroke={c <= r ? '#38bdf8' : '#64748b'} strokeOpacity=".6" />))}<g fill="currentColor" fontSize="10"><text x="16" y="35">Q</text><text x="16" y="75">K</text><text x="16" y="115">V</text><text x="250" y="138">causal mask ↘</text></g><path d="M44 29h15m-5-5 5 5-5 5M44 69h15m-5-5 5 5-5 5M44 109h15m-5-5 5 5-5 5" stroke="#a78bfa" strokeWidth="2" fill="none" /></g>}
      {kind === 'inference' && <g {...common}><rect x="22" y="28" width="78" height="94" rx="9" stroke="#38bdf8" /><g stroke="#38bdf8">{Array.from({ length: 8 }, (_, i) => <rect key={i} x={32 + (i % 2) * 30} y={39 + Math.floor(i / 2) * 18} width="23" height="12" rx="3" fill={i % 3 === 0 ? '#38bdf8' : 'none'} fillOpacity=".3" />)}</g><path d="M108 75h38m-7-7 7 7-7 7" stroke="#a78bfa" /><rect x="154" y="37" width="62" height="76" rx="9" stroke="#a78bfa" /><path d="M166 54h38m-38 18h38m-38 18h25" stroke="#a78bfa" /><path d="M224 75h27m-7-7 7 7-7 7" stroke="#34d399" /><rect x="258" y="48" width="42" height="54" rx="8" stroke="#34d399" /><path d="M267 62h24m-24 12h24m-24 12h15" stroke="#34d399" /></g>}
    </svg>
  );
}

export function AIAcademyPortfolioGallery() {
  return (
    <section aria-labelledby="ai-portfolio-projects" className="my-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-sky-600 dark:text-sky-400">Build · Measure · Explain</p><h2 id="ai-portfolio-projects" className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Six major AI engineer portfolio projects</h2><p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">Each project includes a custom technical illustration and a concrete portfolio deliverable.</p></div>
        <span className="rounded-full border border-sky-200 px-3 py-1 text-xs font-semibold text-sky-700 dark:border-sky-900 dark:text-sky-300">Portfolio track</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => <article key={project.number} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 bg-slate-50/80 px-3 pt-3 dark:border-slate-800 dark:bg-slate-950/60"><ProjectArtwork kind={project.kind} /></div>
          <div className="p-4"><div className="mb-2 flex items-center justify-between gap-2"><span className="text-[11px] font-bold tracking-widest text-sky-600 dark:text-sky-400">PROJECT {project.number}</span><span className="text-[10px] font-semibold text-slate-500">{project.tag}</span></div><h3 className="font-bold text-slate-900 dark:text-white">{project.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{project.description}</p><div className="mt-3 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900 dark:bg-sky-950/40 dark:text-sky-200"><span className="font-bold">Deliverable: </span>{project.outcome}</div></div>
        </article>)}
      </div>
    </section>
  );
}
