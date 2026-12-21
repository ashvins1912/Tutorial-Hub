import { useMemo, useState } from 'react';
import { labs, sample } from '../engine/advanced';
const button =
  'rounded-lg border border-indigo-400 px-3 py-2 text-sm font-bold hover:bg-indigo-100 dark:hover:bg-indigo-950';
export function AdvancedLab({ review }: { review: (id: string) => void }) {
  const [index, setIndex] = useState(0);
  const [seed, setSeed] = useState(0);
  const [entry, setEntry] = useState('');
  const [graded, setGraded] = useState(false);
  const lab = labs[index];
  const run = useMemo(() => sample(lab, seed), [lab, seed]);
  function start(i: number, n: number) {
    setIndex(i);
    setSeed(n);
    setEntry('');
    setGraded(false);
  }
  return (
    <section className="space-y-4 rounded-xl border border-slate-300 bg-white p-5 dark:bg-slate-900 dark:text-white">
      <h2 className="text-xl font-bold">Advanced interview lab</h2>
      <p className="text-sm">
        Predict the output, trace how the state changes, then explain why a simpler approach can fail. This
        practice is separate from your coach scores.
      </p>
      <div className="flex flex-wrap gap-2">
        {labs.map((x, i) => (
          <button
            key={x.title}
            aria-pressed={index === i}
            className={button + ' aria-pressed:bg-indigo-600 aria-pressed:text-white'}
            onClick={() => start(i, 0)}
          >
            {x.title}
          </button>
        ))}
      </div>
      {run ? (
        <>
          <p className="font-semibold">{run.prompt}</p>
          <form
            className="flex flex-wrap gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setGraded(true);
            }}
          >
            <input
              className="w-44 rounded-lg border bg-transparent p-2"
              required
              pattern="-?[0-9]+"
              aria-label="Predicted value"
              placeholder="Integer result"
              value={entry}
              readOnly={graded}
              onChange={(e) => setEntry(e.target.value)}
            />
            <button className={button} disabled={graded}>
              Check prediction
            </button>
          </form>
          <details>
            <summary className="cursor-pointer">Hint · what stays true?</summary>
            {lab.signal}
          </details>
          {graded && (
            <div className="space-y-3">
              <strong role="status">
                {Number(entry) === run.answer ? 'Correct' : 'Try again on the next case'} · Result{' '}
                {run.answer}
              </strong>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                {run.trace.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
              <p>{lab.trap}</p>
              <p>
                Solver cost · {lab.cost}. The teaching trace and independent cross-check use additional work.
              </p>
            </div>
          )}
        </>
      ) : (
        <p role="alert">The solvers disagree. This example is unavailable.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={() => start(index, seed + 1)}>
          New input
        </button>
        <button className={button} onClick={() => review(lab.topic)}>
          Review related concept
        </button>
      </div>
    </section>
  );
}
