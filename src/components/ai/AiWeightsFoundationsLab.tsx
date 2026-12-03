import { useState } from 'react';
import { Cpu, RotateCcw, Sliders, Sparkles } from 'lucide-react';
import {
  KNOWLEDGE_CIRCUIT_CASES,
  WEIGHT_DOMAIN_SPECTRUM,
} from '../../data/aiWeightsAndOpsData';

type ActivationKind = 'linear' | 'relu' | 'sigmoid' | 'gelu';

function applyActivation(z: number, kind: ActivationKind): number {
  if (kind === 'linear') return z;
  if (kind === 'relu') return Math.max(0, z);
  if (kind === 'sigmoid') return 1 / (1 + Math.exp(-z));
  // Smooth GELU approximation
  return 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z * z * z)));
}

export function AiWeightsFoundationsLab() {
  const [activeDomainId, setActiveDomainId] = useState<'ai' | 'ml' | 'dl' | 'nlp' | 'llm'>('llm');

  // Interactive Neuron Weight Transformation Playground
  const [x1, setX1] = useState(1.2);
  const [x2, setX2] = useState(0.8);
  const [w1, setW1] = useState(1.4);
  const [w2, setW2] = useState(-0.9);
  const [bias, setBias] = useState(0.2);
  const [activation, setActivation] = useState<ActivationKind>('sigmoid');
  const [targetY, setTargetY] = useState(0.85);
  const [stepCount, setStepCount] = useState(0);

  // Knowledge Circuit Inspector
  const [circuitId, setCircuitId] = useState(KNOWLEDGE_CIRCUIT_CASES[0].id);

  const activeDomain =
    WEIGHT_DOMAIN_SPECTRUM.find((d) => d.id === activeDomainId) ?? WEIGHT_DOMAIN_SPECTRUM[4];
  const activeCircuit =
    KNOWLEDGE_CIRCUIT_CASES.find((c) => c.id === circuitId) ?? KNOWLEDGE_CIRCUIT_CASES[0];

  const z = w1 * x1 + w2 * x2 + bias;
  const output = applyActivation(z, activation);
  const mseLoss = 0.5 * Math.pow(output - targetY, 2);

  // One real gradient descent update step on (w1, w2, b)
  const handleGradientStep = () => {
    const lr = 0.35;
    const err = output - targetY;
    let dAct = 1;
    if (activation === 'relu') dAct = z > 0 ? 1 : 0.05;
    else if (activation === 'sigmoid') dAct = output * (1 - output);
    else if (activation === 'gelu') {
      const eps = 0.001;
      dAct = (applyActivation(z + eps, 'gelu') - applyActivation(z - eps, 'gelu')) / (2 * eps);
    }
    const dz = err * dAct;
    setW1((prev) => Number(Math.max(-3, Math.min(3, prev - lr * dz * x1)).toFixed(2)));
    setW2((prev) => Number(Math.max(-3, Math.min(3, prev - lr * dz * x2)).toFixed(2)));
    setBias((prev) => Number(Math.max(-3, Math.min(3, prev - lr * dz)).toFixed(2)));
    setStepCount((c) => c + 1);
  };

  // Compute decision line w1*x + w2*y + b = 0 in [-2, 2] x [-2, 2] SVG coords (220x180)
  const toSvgX = (vx: number) => 110 + vx * 45;
  const toSvgY = (vy: number) => 90 - vy * 38;
  const linePts = (() => {
    if (Math.abs(w2) > 0.08) {
      const yLeft = (-bias - w1 * -2) / w2;
      const yRight = (-bias - w1 * 2) / w2;
      return { x1: toSvgX(-2), y1: toSvgY(yLeft), x2: toSvgX(2), y2: toSvgY(yRight) };
    }
    const xVert = Math.abs(w1) > 0.08 ? -bias / w1 : 0;
    return { x1: toSvgX(xVert), y1: 8, x2: toSvgX(xVert), y2: 172 };
  })();

  return (
    <div className="space-y-8">
      {/* 1. What Do "Weights" Mean across AI, ML, DL, NLP, and LLMs */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              1. What Do "Weights" Mean Across AI, ML, DL, NLP &amp; LLMs?
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              A weight is a learned number that controls how much influence an input, feature, or intermediate concept exerts on the next decision.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="AI weight domains">
            {WEIGHT_DOMAIN_SPECTRUM.map((dom) => (
              <button
                key={dom.id}
                type="button"
                role="tab"
                aria-selected={activeDomainId === dom.id}
                onClick={() => setActiveDomainId(dom.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeDomainId === dom.id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {dom.acronym}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{activeDomain.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-sky-700 dark:text-sky-400">{activeDomain.scale}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeDomain.whatWeightsAre}
            </p>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-sky-800 dark:text-sky-300">
              Core Equation: {activeDomain.mathForm}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">Concrete Example</div>
                <p className="text-slate-600 dark:text-slate-300 mt-0.5">{activeDomain.concreteExample}</p>
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">How Weights Are Obtained</div>
                <p className="text-slate-600 dark:text-slate-300 mt-0.5">{activeDomain.howLearned}</p>
              </div>
            </div>
          </div>

          {/* Progression Ladder Summary */}
          <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 text-xs overflow-hidden">
            {WEIGHT_DOMAIN_SPECTRUM.map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => setActiveDomainId(dom.id)}
                className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${
                  dom.id === activeDomainId
                    ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 font-semibold'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span>{dom.acronym} · {dom.name}</span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  {dom.scale.split(' ')[0]}..
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Interactive Playground: How Weights Transform Inputs */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              2. Explore How Weights Transform Inputs (Linear Projection + Non-Linearity)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Weights rotate and scale input space; bias shifts the decision boundary; activation bends space so layers can express non-linear logic.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['linear', 'relu', 'sigmoid', 'gelu'] as const).map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setActivation(act)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                  activation === act
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sliders Control Deck */}
          <div className="lg:col-span-5 space-y-3 text-xs">
            {[
              { id: 'x1', label: 'Input x1 (Feature A)', val: x1, set: setX1, min: -2, max: 2 },
              { id: 'x2', label: 'Input x2 (Feature B)', val: x2, set: setX2, min: -2, max: 2 },
              { id: 'w1', label: 'Weight w1 (Slope on x1)', val: w1, set: setW1, min: -3, max: 3 },
              { id: 'w2', label: 'Weight w2 (Slope on x2)', val: w2, set: setW2, min: -3, max: 3 },
              { id: 'b', label: 'Bias b (Threshold Shift)', val: bias, set: setBias, min: -3, max: 3 },
            ].map((ctl) => (
              <div key={ctl.id}>
                <div className="flex justify-between mb-1">
                  <label htmlFor={`weight-ctl-${ctl.id}`} className="text-slate-600 dark:text-slate-300">
                    {ctl.label}
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {ctl.val.toFixed(2)}
                  </span>
                </div>
                <input
                  id={`weight-ctl-${ctl.id}`}
                  type="range"
                  min={ctl.min}
                  max={ctl.max}
                  step={0.1}
                  value={ctl.val}
                  onChange={(e) => ctl.set(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            ))}

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs">
                <span className="text-slate-500">Target y:</span>
                <input
                  type="number"
                  step={0.05}
                  min={0}
                  max={1}
                  value={targetY}
                  onChange={(e) => setTargetY(Math.max(0, Math.min(1, Number(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </label>
              <button
                type="button"
                onClick={handleGradientStep}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Train 1 Gradient Step
              </button>
              <button
                type="button"
                onClick={() => {
                  setX1(1.2);
                  setX2(0.8);
                  setW1(1.4);
                  setW2(-0.9);
                  setBias(0.2);
                  setStepCount(0);
                }}
                aria-label="Reset weights"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Geometric Hyperplane & Calculation Stage */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
              <svg viewBox="0 0 220 180" className="w-full h-44 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800" role="img" aria-label="2D weight hyperplane and input point">
                {/* Axes */}
                <line x1="110" y1="8" x2="110" y2="172" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
                <line x1="12" y1="90" x2="208" y2="90" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
                {/* Weight normal vector from origin */}
                <line
                  x1="110"
                  y1="90"
                  x2={toSvgX(Math.max(-1.8, Math.min(1.8, w1 * 0.6)))}
                  y2={toSvgY(Math.max(-1.8, Math.min(1.8, w2 * 0.6)))}
                  className="stroke-amber-600 dark:stroke-amber-400"
                  strokeWidth="2"
                />
                {/* Decision boundary w1*x1 + w2*x2 + b = 0 */}
                <line
                  x1={linePts.x1}
                  y1={linePts.y1}
                  x2={linePts.x2}
                  y2={linePts.y2}
                  className="stroke-sky-600 dark:stroke-sky-400"
                  strokeWidth="2.5"
                />
                {/* Input point (x1, x2) */}
                <circle cx={toSvgX(x1)} cy={toSvgY(x2)} r="5.5" className="fill-emerald-600 dark:fill-emerald-400" />
                <text x={toSvgX(x1) + 8} y={toSvgY(x2) + 3} className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono">
                  x({x1.toFixed(1)}, {x2.toFixed(1)})
                </text>
                <text x="14" y="18" className="fill-sky-700 dark:fill-sky-400 text-[9px] font-mono">
                  Boundary: w·x + b = 0
                </text>
                <text x="14" y="170" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-mono">
                  Amber arrow: Weight vector w
                </text>
              </svg>

              <div className="space-y-2.5 font-mono tabular-nums text-xs">
                <div className="text-slate-500 dark:text-slate-400 font-sans font-semibold">
                  Forward Pass Computation
                </div>
                <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div>z = ({w1.toFixed(2)} * {x1.toFixed(2)}) + ({w2.toFixed(2)} * {x2.toFixed(2)}) + {bias.toFixed(2)}</div>
                  <div>Pre-activation z = <strong className="text-sky-700 dark:text-sky-400">{z.toFixed(3)}</strong></div>
                  <div>{activation.toUpperCase()}(z) = <strong className="text-emerald-700 dark:text-emerald-400">{output.toFixed(3)}</strong></div>
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                  <span>MSE Loss vs Target ({targetY}):</span>
                  <strong className="text-amber-700 dark:text-amber-400">{mseLoss.toFixed(4)}</strong>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                  Gradient Steps Applied: <strong className="font-mono">{stepCount}</strong> — click "Train 1 Gradient Step" repeatedly to watch weights rotate the boundary until output converges to y.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How Weights Store Knowledge & Logic */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              3. How Weights Store Knowledge &amp; Logic (FFN Key-Value Memories &amp; Circuits)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              LLMs do not store a SQL database of strings. Factual associations live in MLP/FFN weight matrices acting as soft Key-Value memories, while logic emerges from attention-head circuits.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {KNOWLEDGE_CIRCUIT_CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCircuitId(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  circuitId === c.id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {c.subject}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Prompt Context -&gt; {activeCircuit.relation}
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
              "{activeCircuit.prompt}"
            </div>
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {activeCircuit.activatedNeuron}
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                W_in Key Match: {activeCircuit.ffnKeyPattern}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                {activeCircuit.explanation}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              W_out Value Vector Write to Residual Stream (Logit Delta)
            </div>
            <div className="space-y-2.5">
              {activeCircuit.ffnValueBoost.map((item) => {
                const positive = item.logitDelta >= 0;
                const widthPct = Math.min(100, Math.abs(item.logitDelta) * 10);
                return (
                  <div key={item.token} className="space-y-1 text-xs font-mono tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-900 dark:text-slate-100 font-semibold">"{item.token}"</span>
                      <span className={positive ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                        {positive ? '+' : ''}{item.logitDelta.toFixed(1)} logit
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${positive ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              Superposition insight: Because models represent more concepts than neurons, features are encoded as nearly orthogonal directions in high-dimensional space rather than 1-concept-per-neuron.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
