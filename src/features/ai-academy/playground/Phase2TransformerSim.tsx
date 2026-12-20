import { useMemo, useState } from 'react';
import { computeSelfAttentionMatrix, tokenizeSubwordPreview } from './aiPlaygroundEngine';

const SAMPLE_SENTENCES = [
  {
    label: 'Pronoun resolution',
    tokens: ['The', 'model', 'checked', 'its', 'weights'],
    q: [
      [0.4, 0.2],
      [1.2, 0.3],
      [0.6, 1.4],
      [1.3, 0.4],
      [0.9, 1.0],
    ],
    k: [
      [0.5, 0.1],
      [1.4, 0.2],
      [0.5, 1.3],
      [0.7, 0.6],
      [1.0, 1.1],
    ],
    v: [
      [0.1, 0.4],
      [0.9, 0.2],
      [0.3, 0.8],
      [0.7, 0.5],
      [0.4, 0.9],
    ],
  },
  {
    label: 'RAG citation flow',
    tokens: ['Query', 'fetches', 'chunks', 'before', 'answer'],
    q: [
      [1.1, 0.2],
      [0.8, 1.1],
      [0.9, 0.9],
      [0.4, 0.7],
      [1.2, 1.2],
    ],
    k: [
      [1.0, 0.3],
      [0.9, 1.0],
      [1.2, 1.0],
      [0.3, 0.5],
      [0.7, 0.9],
    ],
    v: [
      [0.8, 0.2],
      [0.4, 0.7],
      [0.6, 0.9],
      [0.2, 0.4],
      [0.9, 0.6],
    ],
  },
];

export function Phase2TransformerSim() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [queryIdx, setQueryIdx] = useState(3);
  const [causalMask, setCausalMask] = useState(true);
  const [temperature, setTemperature] = useState(1.0);
  const [rawText, setRawText] = useState('Transformers tokenize embeddings and compute attention.');

  const preset = SAMPLE_SENTENCES[presetIdx];
  const rows = useMemo(
    () =>
      computeSelfAttentionMatrix({
        queries: preset.q,
        keys: preset.k,
        values: preset.v,
        causalMask,
        temperature,
      }),
    [preset, causalMask, temperature]
  );
  const activeRow = rows[Math.min(queryIdx, rows.length - 1)];
  const tokens = useMemo(() => tokenizeSubwordPreview(rawText), [rawText]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        {/* Interactive Attention Matrix + Token Flow */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Self-attention flow · select a query token
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5 dark:bg-slate-800">
              {SAMPLE_SENTENCES.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setPresetIdx(idx);
                    setQueryIdx(Math.min(queryIdx, s.tokens.length - 1));
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    presetIdx === idx
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clickable Query Tokens */}
          <div className="flex flex-wrap gap-2 mb-4">
            {preset.tokens.map((tok, i) => (
              <button
                key={`${tok}-${i}`}
                type="button"
                aria-pressed={queryIdx === i}
                onClick={() => setQueryIdx(i)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                  queryIdx === i
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                }`}
              >
                {tok}
              </button>
            ))}
          </div>

          {/* Attention Bars for Selected Token */}
          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                Query: <strong className="text-slate-900 dark:text-white">{preset.tokens[queryIdx]}</strong>
              </span>
              <span className="font-mono">
                {causalMask ? 'Decoder (Causal Mask ON)' : 'Encoder (Bidirectional)'}
              </span>
            </div>
            {preset.tokens.map((tok, ki) => {
              const weight = activeRow.weights[ki] ?? 0;
              const isMasked = causalMask && ki > queryIdx;
              return (
                <div key={`att-${tok}-${ki}`} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={isMasked ? 'text-slate-400 line-through' : 'font-medium'}>
                      {tok} {isMasked ? '(future masked)' : ''}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                      score {isMasked ? '-∞' : activeRow.scaledScores[ki].toFixed(2)} · weight {(weight * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isMasked ? 'bg-slate-300 dark:bg-slate-700' : 'bg-sky-600 dark:bg-sky-500'
                      }`}
                      style={{ width: `${weight * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="border-t border-slate-200 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs dark:border-slate-800">
              <span className="text-slate-500">Row probability sum</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {activeRow.weights.reduce((a, b) => a + b, 0).toFixed(4)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">Context vector (weighted V)</span>
              <span className="font-mono font-semibold tabular-nums">
                [{activeRow.contextVector.map((x) => x.toFixed(3)).join(', ')}]
              </span>
            </div>
          </div>
        </div>

        {/* Controls + Mini Attention Heatmap */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-3">
            <div className="text-xs font-semibold">Architecture mode</div>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setCausalMask(true)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                  causalMask
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Decoder (GPT)
              </button>
              <button
                type="button"
                onClick={() => setCausalMask(false)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                  !causalMask
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Encoder (BERT)
              </button>
            </div>
          </div>

          <label className="block text-xs">
            <span className="flex justify-between font-semibold">
              <span>Softmax temperature</span>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">
                {temperature.toFixed(2)}
              </span>
            </span>
            <input
              type="range"
              min={0.2}
              max={2.4}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="mt-2 w-full accent-sky-600"
            />
            <span className="mt-1 block text-[11px] text-slate-500">
              Lower = sharper focus on top key; higher = flatter spread.
            </span>
          </label>

          {/* Compact 5x5 attention heatmap */}
          <div>
            <div className="mb-1.5 text-xs font-semibold">Attention matrix (Q rows × K cols)</div>
            <div className="grid grid-cols-5 gap-1">
              {rows.map((r, ri) =>
                r.weights.map((w, ci) => (
                  <button
                    key={`${ri}-${ci}`}
                    type="button"
                    aria-label={`${preset.tokens[ri]} attending to ${preset.tokens[ci]}: ${(w * 100).toFixed(0)}%`}
                    onClick={() => setQueryIdx(ri)}
                    className={`aspect-square rounded text-[10px] font-mono font-semibold tabular-nums transition ${
                      ri === queryIdx ? 'ring-1 ring-slate-900 dark:ring-white' : ''
                    }`}
                    style={{
                      backgroundColor:
                        causalMask && ci > ri
                          ? 'rgba(148,163,184,0.14)'
                          : `rgba(2,132,199,${0.12 + w * 0.88})`,
                      color: w > 0.42 ? '#ffffff' : undefined,
                    }}
                  >
                    {causalMask && ci > ri ? '0' : Math.round(w * 100)}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive BPE-style Subword Tokenizer */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <label htmlFor="bpe-input" className="block text-xs font-semibold mb-1.5">
          BPE-style subword tokenizer explorer ({tokens.length} tokens)
        </label>
        <input
          id="bpe-input"
          type="text"
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Type technical words to inspect subword splits..."
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tokens.map((t, idx) => (
            <span
              key={`${t.id}-${idx}`}
              className="inline-flex items-baseline gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <span className="font-semibold text-slate-900 dark:text-slate-100">{t.text}</span>
              <span className="text-[10px] text-slate-500">{t.id}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
