import { useMemo, useState } from 'react';
import { ArrowRight, BrainCircuit, Layers3, Sigma } from 'lucide-react';
import { ATTENTION_HEAD_FIXTURES, calculateAttention, TRANSFORMER_TOKENS } from '../services/aiAcademyTransformerLab';

const STEPS = [
  { title: 'Tokenize and embed', detail: 'Text is split into tokens. Each token is represented by an embedding vector enriched with positional information.' },
  { title: 'Project to Q, K and V', detail: 'Learned linear projections create a query, key and value vector for each token. Queries ask; keys describe what can be matched; values carry information to mix.' },
  { title: 'Scaled dot-product scores', detail: 'Each query is compared with every key using a dot product. Scores are divided by the square root of the key dimension to control scale.' },
  { title: 'Softmax attention weights', detail: 'Softmax converts scores into non-negative weights that sum to one. Larger weights mean more influence on this token’s context.' },
  { title: 'Weighted value sum', detail: 'The attention output is the weighted sum of value vectors. Each head builds a different contextual representation.' },
  { title: 'Combine multiple heads', detail: 'Head outputs are concatenated and passed through an output projection in a standard multi-head attention block.' },
];

export function AIAcademyTransformerAttentionLab() {
  const [tokenIndex, setTokenIndex] = useState(1);
  const [headIndex, setHeadIndex] = useState(0);
  const [step, setStep] = useState(0);
  const head = ATTENTION_HEAD_FIXTURES[headIndex];
  const result = useMemo(() => calculateAttention(head, tokenIndex), [head, tokenIndex]);
  const combined = useMemo(() => ATTENTION_HEAD_FIXTURES.map((item) => calculateAttention(item, tokenIndex).context), [tokenIndex]);

  return (
    <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900/70 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-transformer-lab-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300"><BrainCircuit className="w-4 h-4"/> Interactive AI lab · Phase 9.3</div>
          <h2 id="ai-academy-transformer-lab-title" className="text-xl font-bold mt-1">Transformer attention visualizer</h2>
          <p className="text-xs text-slate-500 mt-1">Trace one token through scaled dot-product and multi-head attention.</p>
        </div>
        <span className="rounded-xl border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-[10px] text-slate-500"><Layers3 className="w-3.5 h-3.5 inline mr-1"/>2 illustrative heads</span>
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
        <div className="text-[10px] uppercase tracking-wide font-bold text-slate-500">Input sentence · choose the query token</div>
        <div className="flex flex-wrap gap-2 mt-2">{TRANSFORMER_TOKENS.map((token, index) => <button key={token} type="button" onClick={() => setTokenIndex(index)} aria-pressed={tokenIndex === index} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${tokenIndex === index ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500'}`}>{token}</button>)}</div>
        <div className="text-[10px] text-slate-500 mt-2">Selected query token: <strong>{TRANSFORMER_TOKENS[tokenIndex]}</strong> · scores are calculated against all three keys.</div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">Transformer pipeline</h3><span className="text-[10px] text-slate-500">Step {step + 1} / {STEPS.length}</span></div>
          <div className="space-y-1.5 mt-3">{STEPS.map((item, index) => <button key={item.title} type="button" onClick={() => setStep(index)} className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs ${step === index ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-300 dark:ring-emerald-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}><span className="w-5 h-5 rounded-full border border-current/30 flex items-center justify-center text-[10px] shrink-0">{index + 1}</span><span className="font-semibold">{item.title}</span>{index < STEPS.length - 1 && <ArrowRight className="w-3 h-3 ml-auto opacity-40"/>}</button>)}</div>
          <div className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-950 p-3"><div className="text-xs font-bold">{STEPS[step].title}</div><p className="text-xs leading-5 text-slate-600 dark:text-slate-300 mt-1">{STEPS[step].detail}</p></div>
          <div className="flex justify-between gap-2 mt-3"><button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0} className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs disabled:opacity-40">Previous</button><button type="button" onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))} disabled={step === STEPS.length - 1} className="rounded-lg bg-emerald-700 text-white px-3 py-2 text-xs disabled:opacity-40">Next step</button></div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Q · K · V projections</h3><select value={headIndex} onChange={(event) => setHeadIndex(Number(event.target.value))} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"><option value={0}>Head 1</option><option value={1}>Head 2</option></select></div>
            <p className="text-[10px] text-slate-500 mt-1">{head.description}</p>
            <div className="grid grid-cols-3 gap-2 mt-3">{[['Q', head.queries[tokenIndex]], ['K', head.keys[tokenIndex]], ['V', head.values[tokenIndex]]].map(([label, vector]) => <div key={label as string} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="text-[10px] font-bold">{label as string} · {TRANSFORMER_TOKENS[tokenIndex]}</div><div className="font-mono text-[10px] mt-1">[{(vector as number[]).map((value) => value.toFixed(2)).join(', ')}]</div></div>)}</div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">Attention score → softmax</h3><span className="text-[10px] text-slate-500">dₖ = 2</span></div>
            <div className="space-y-2 mt-3">{TRANSFORMER_TOKENS.map((token, index) => <div key={token}><div className="flex justify-between text-[10px] gap-2"><span className="font-semibold">{token} key</span><span className="font-mono text-slate-500">score {result.scaledScores[index].toFixed(3)} · weight {result.weights[index].toFixed(3)}</span></div><div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden"><div className="h-full bg-emerald-600 rounded-full" style={{ width: `${result.weights[index] * 100}%` }}/></div></div>)}</div>
            <div className="mt-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-2"><div className="text-[10px] font-bold">Context vector · weighted sum of V</div><div className="font-mono text-xs mt-1">[{result.context.map((value) => value.toFixed(4)).join(', ')}]</div></div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-center gap-2 text-xs font-bold"><Sigma className="w-4 h-4 text-emerald-600"/> Multi-head output (before output projection)</div>
            <div className="grid grid-cols-2 gap-2 mt-2">{combined.map((vector, index) => <div key={index} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="text-[10px] font-semibold">Head {index + 1}</div><div className="font-mono text-[10px] mt-1">[{vector.map((value) => value.toFixed(3)).join(', ')}]</div></div>)}</div>
            <p className="text-[10px] leading-5 text-slate-500 mt-2">A real transformer concatenates head outputs and applies a learned output projection. This fixture displays the concatenated head contexts but does not train weights or model a complete transformer layer.</p>
          </div>
        </div>
      </div>
      <div className="mt-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-[10px] leading-5 text-amber-900 dark:text-amber-200">Teaching fixture: Q/K/V values are hand-authored and intentionally small. Production transformer weights are learned from data; attention weights are context-dependent and are not explanations of model reasoning.</div>
    </section>
  );
}
