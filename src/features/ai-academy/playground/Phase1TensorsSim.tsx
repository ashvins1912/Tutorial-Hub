import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  classifyGradientRegime,
  cosineAngleDegrees,
  cosineSimilarity,
  dotProduct,
  matMul2x2,
  runGradientDescent,
  type Matrix2x2,
} from './aiPlaygroundEngine';

type SubLab = 'gradient' | 'matmul' | 'cosine';

export function Phase1TensorsSim() {
  const [subLab, setSubLab] = useState<SubLab>('gradient');

  // Gradient Descent state
  const [lr, setLr] = useState(0.18);
  const [startW, setStartW] = useState(-3.5);
  const [targetW] = useState(2.0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const history = useMemo(
    () => runGradientDescent(startW, targetW, lr, 18),
    [startW, targetW, lr]
  );
  const regime = useMemo(() => classifyGradientRegime(lr), [lr]);
  const current = history[Math.min(stepIdx, history.length - 1)];

  useEffect(() => {
    if (subLab !== 'gradient' || !isPlaying) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev >= history.length - 1 ? 0 : prev + 1));
    }, reduced ? 1200 : 520);
    return () => window.clearInterval(id);
  }, [subLab, isPlaying, history.length]);

  // Matrix multiplication state
  const [matA, setMatA] = useState<Matrix2x2>([
    [2, 1],
    [0, 3],
  ]);
  const [matB, setMatB] = useState<Matrix2x2>([
    [4, -1],
    [2, 5],
  ]);
  const [activeCell, setActiveCell] = useState<[number, number]>([0, 0]);
  const matC = useMemo(() => matMul2x2(matA, matB), [matA, matB]);

  // Cosine similarity state
  const [vecAX, setVecAX] = useState(3.2);
  const [vecAY, setVecAY] = useState(1.2);
  const [vecBX, setVecBX] = useState(2.0);
  const [vecBY, setVecBY] = useState(2.8);
  const cosSim = useMemo(() => cosineSimilarity([vecAX, vecAY], [vecBX, vecBY]), [vecAX, vecAY, vecBX, vecBY]);
  const angleDeg = useMemo(() => cosineAngleDegrees([vecAX, vecAY], [vecBX, vecBY]), [vecAX, vecAY, vecBX, vecBY]);
  const dot = useMemo(() => dotProduct([vecAX, vecAY], [vecBX, vecBY]), [vecAX, vecAY, vecBX, vecBY]);

  // Coordinate mapping for gradient curve SVG
  const minX = -5;
  const maxX = 8;
  const maxLoss = 55;
  const toSvgX = (w: number) => 42 + ((Math.max(minX, Math.min(maxX, w)) - minX) / (maxX - minX)) * 476;
  const toSvgY = (loss: number) => 228 - (Math.min(maxLoss, loss) / maxLoss) * 194;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const w = minX + ((maxX - minX) * i) / 80;
      const loss = (w - targetW) * (w - targetW);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(w).toFixed(1)} ${toSvgY(loss).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [targetW]);

  const updateCell = (which: 'A' | 'B', r: number, c: number, value: number) => {
    const safe = Number.isFinite(value) ? Math.max(-9, Math.min(9, value)) : 0;
    const setter = which === 'A' ? setMatA : setMatB;
    setter((prev) => {
      const next: Matrix2x2 = [
        [prev[0][0], prev[0][1]],
        [prev[1][0], prev[1][1]],
      ];
      next[r][c] = safe;
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80 max-w-full">
          {(
            [
              ['gradient', 'Gradient Descent'],
              ['matmul', 'Matrix Multiply (X @ W)'],
              ['cosine', 'Cosine Similarity'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubLab(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                subLab === id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Interactive math kernel · live browser computation
        </span>
      </div>

      {subLab === 'gradient' && (
        <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Loss bowl L(w) = (w − {targetW.toFixed(1)})²
              </span>
              <span
                className={`font-mono font-semibold ${
                  regime.tone === 'optimal'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : regime.tone === 'diverging'
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {regime.label}
              </span>
            </div>
            <svg
              viewBox="0 0 540 260"
              className="w-full h-auto rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
              role="img"
              aria-label="Animated gradient descent loss curve"
            >
              {/* Grid lines */}
              {[0, 15, 30, 45].map((l) => (
                <g key={l}>
                  <line
                    x1="42"
                    x2="518"
                    y1={toSvgY(l)}
                    y2={toSvgY(l)}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="3 4"
                  />
                  <text
                    x="34"
                    y={toSvgY(l) + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {l}
                  </text>
                </g>
              ))}
              {/* Target minimum vertical marker */}
              <line
                x1={toSvgX(targetW)}
                x2={toSvgX(targetW)}
                y1="26"
                y2="232"
                stroke="#059669"
                strokeDasharray="4 4"
                strokeOpacity="0.6"
              />
              <text
                x={toSvgX(targetW)}
                y="20"
                textAnchor="middle"
                className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-mono font-semibold"
              >
                min w={targetW.toFixed(1)}
              </text>
              {/* Parabola */}
              <path
                d={curvePath}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Trail segments up to current step */}
              {history.slice(0, stepIdx).map((pt, i) => {
                const next = history[i + 1];
                if (!next) return null;
                return (
                  <line
                    key={pt.step}
                    x1={toSvgX(pt.weight)}
                    y1={toSvgY(pt.loss)}
                    x2={toSvgX(next.weight)}
                    y2={toSvgY(next.loss)}
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeOpacity={0.35 + (i / Math.max(1, stepIdx)) * 0.65}
                  />
                );
              })}
              {/* Current ball */}
              <circle
                cx={toSvgX(current.weight)}
                cy={toSvgY(current.loss)}
                r="8"
                fill="#0ea5e9"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <text
                x="280"
                y="250"
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-mono"
              >
                weight w (step {current.step} of {history.length - 1})
              </text>
            </svg>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((s) => (s + 1) % history.length);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                Step
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepIdx(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-4">
              <div>
                <label htmlFor="lr-slider" className="flex justify-between text-xs font-semibold">
                  <span>Learning rate (η)</span>
                  <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">
                    {lr.toFixed(2)}
                  </span>
                </label>
                <input
                  id="lr-slider"
                  type="range"
                  min={0.02}
                  max={1.08}
                  step={0.02}
                  value={lr}
                  onChange={(e) => {
                    setLr(Number(e.target.value));
                    setStepIdx(0);
                  }}
                  className="mt-2 w-full accent-sky-600"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>0.02 slow</span>
                  <span>0.50 exact</span>
                  <span>1.08 diverge</span>
                </div>
              </div>

              <div>
                <label htmlFor="start-w-slider" className="flex justify-between text-xs font-semibold">
                  <span>Starting weight (w₀)</span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {startW.toFixed(1)}
                  </span>
                </label>
                <input
                  id="start-w-slider"
                  type="range"
                  min={-4.5}
                  max={7.5}
                  step={0.5}
                  value={startW}
                  onChange={(e) => {
                    setStartW(Number(e.target.value));
                    setStepIdx(0);
                  }}
                  className="mt-2 w-full accent-sky-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <div>
                  <div className="text-[11px] text-slate-500">Weight w</div>
                  <div className="font-mono text-sm font-bold tabular-nums">
                    {current.weight.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Loss L</div>
                  <div className="font-mono text-sm font-bold tabular-nums">
                    {Math.min(999, current.loss).toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Grad ∂L/∂w</div>
                  <div className="font-mono text-sm font-bold tabular-nums">
                    {Math.max(-999, Math.min(999, current.gradient)).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {regime.explanation}
            </p>
          </div>
        </div>
      )}

      {subLab === 'matmul' && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-center gap-4">
            {/* Matrix A */}
            <div>
              <div className="mb-1.5 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                Input X [2×2]
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {matA.map((row, r) =>
                  row.map((val, c) => (
                    <input
                      key={`a-${r}-${c}`}
                      type="number"
                      aria-label={`Matrix A row ${r + 1} col ${c + 1}`}
                      value={val}
                      onChange={(e) => updateCell('A', r, c, Number(e.target.value))}
                      className={`h-11 w-14 rounded-lg border text-center font-mono text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        activeCell[0] === r
                          ? 'border-sky-500 bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
                      }`}
                    />
                  ))
                )}
              </div>
            </div>

            <span className="font-mono text-lg font-bold text-slate-400">@</span>

            {/* Matrix B */}
            <div>
              <div className="mb-1.5 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                Weights W [2×2]
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {matB.map((row, r) =>
                  row.map((val, c) => (
                    <input
                      key={`b-${r}-${c}`}
                      type="number"
                      aria-label={`Matrix B row ${r + 1} col ${c + 1}`}
                      value={val}
                      onChange={(e) => updateCell('B', r, c, Number(e.target.value))}
                      className={`h-11 w-14 rounded-lg border text-center font-mono text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        activeCell[1] === c
                          ? 'border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
                      }`}
                    />
                  ))
                )}
              </div>
            </div>

            <span className="font-mono text-lg font-bold text-slate-400">=</span>

            {/* Output C */}
            <div>
              <div className="mb-1.5 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                Output Y [2×2] (click cell)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {matC.map((row, r) =>
                  row.map((val, c) => (
                    <button
                      key={`c-${r}-${c}`}
                      type="button"
                      onClick={() => setActiveCell([r, c])}
                      className={`h-11 w-14 rounded-lg border font-mono text-sm font-bold tabular-nums transition ${
                        activeCell[0] === r && activeCell[1] === c
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-slate-900 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {val}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3 text-center font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            Y[{activeCell[0]},{activeCell[1]}] = ({matA[activeCell[0]][0]} × {matB[0][activeCell[1]]}) + ({matA[activeCell[0]][1]} × {matB[1][activeCell[1]]}) ={' '}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {matC[activeCell[0]][activeCell[1]]}
            </strong>
          </div>
        </div>
      )}

      {subLab === 'cosine' && (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <svg
              viewBox="0 0 320 240"
              className="w-full max-w-md mx-auto h-auto"
              role="img"
              aria-label="Vector cosine similarity plot"
            >
              <line x1="160" x2="160" y1="15" y2="225" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
              <line x1="20" x2="300" y1="190" y2="190" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
              {/* Vector A */}
              <line
                x1="160"
                y1="190"
                x2={160 + vecAX * 32}
                y2={190 - vecAY * 32}
                stroke="#0284c7"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx={160 + vecAX * 32} cy={190 - vecAY * 32} r="5" fill="#0284c7" />
              <text
                x={166 + vecAX * 32}
                y={188 - vecAY * 32}
                className="fill-sky-700 dark:fill-sky-400 text-[11px] font-mono font-bold"
              >
                Query A
              </text>
              {/* Vector B */}
              <line
                x1="160"
                y1="190"
                x2={160 + vecBX * 32}
                y2={190 - vecBY * 32}
                stroke="#059669"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx={160 + vecBX * 32} cy={190 - vecBY * 32} r="5" fill="#059669" />
              <text
                x={166 + vecBX * 32}
                y={188 - vecBY * 32}
                className="fill-emerald-700 dark:fill-emerald-400 text-[11px] font-mono font-bold"
              >
                Doc B
              </text>
            </svg>
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-3 gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <div className="text-[11px] text-slate-500">Cosine sim</div>
                <div className="font-mono text-lg font-bold tabular-nums text-sky-700 dark:text-sky-400">
                  {cosSim.toFixed(3)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Angle θ</div>
                <div className="font-mono text-lg font-bold tabular-nums">
                  {angleDeg.toFixed(1)}°
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Dot A·B</div>
                <div className="font-mono text-lg font-bold tabular-nums">
                  {dot.toFixed(2)}
                </div>
              </div>
            </div>
            {(
              [
                ['Query A (x)', vecAX, setVecAX],
                ['Query A (y)', vecAY, setVecAY],
                ['Doc B (x)', vecBX, setVecBX],
                ['Doc B (y)', vecBY, setVecBY],
              ] as const
            ).map(([label, val, setter]) => (
              <label key={label} className="block text-xs">
                <span className="flex justify-between font-medium">
                  <span>{label}</span>
                  <span className="font-mono tabular-nums">{val.toFixed(1)}</span>
                </span>
                <input
                  type="range"
                  min={-3.5}
                  max={4.0}
                  step={0.2}
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-600"
                />
              </label>
            ))}
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Notice how scaling Doc B without rotating it changes the dot product while cosine similarity stays locked.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
