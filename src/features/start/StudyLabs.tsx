import { useState } from 'react';
import { binaryTrace, cosine, simulateRetry } from './trace';

export function SearchLab() {
  const [numbers, setNumbers] = useState('3, 7, 11, 15, 19, 23, 27');
  const [target, setTarget] = useState('23');
  const [step, setStep] = useState(0);
  const [reveal, setReveal] = useState(false);
  let trace: ReturnType<typeof binaryTrace> | undefined;
  let error = '';
  try {
    trace = binaryTrace(numbers, target);
  } catch (e) {
    error = (e as Error).message;
  }
  const frame = trace?.frames[step];
  function move(i: number) {
    setStep(i);
    setReveal(false);
  }
  return (
    <section>
      <h3>Try your own search</h3>
      <div className="flex flex-wrap gap-3">
        <label className="flex-1">
          Sorted values
          <input
            value={numbers}
            onChange={(e) => {
              setNumbers(e.target.value);
              move(0);
            }}
          />
        </label>
        <label className="w-24">
          Find
          <input
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              move(0);
            }}
          />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {trace && frame && (
        <>
          <div className="flex gap-1 flex-wrap my-4" aria-label="Array positions">
            {trace.values.map((x, i) => (
              <div
                key={i}
                className={
                  'p-2 text-center rounded-lg border ' +
                  (reveal && i === frame.mid
                    ? 'bg-teal-700 text-white'
                    : i < frame.left || i > frame.right
                      ? 'line-through opacity-60'
                      : '')
                }
              >
                <small>i={i}</small>
                <br />
                <strong>{x}</strong>
              </div>
            ))}
          </div>
          <p aria-live="polite">
            Left {frame.left}, right {frame.right}.{' '}
            {reveal
              ? (frame.mid >= 0 ? 'Middle ' + frame.mid + '. ' : '') + frame.message
              : 'Which index would you inspect, or are there no candidates?'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button disabled={!step} onClick={() => move(step - 1)}>
              Back
            </button>
            {!reveal ? (
              <button className="primary" onClick={() => setReveal(true)}>
                Reveal decision
              </button>
            ) : (
              step + 1 < trace.frames.length && (
                <button className="primary" onClick={() => move(step + 1)}>
                  Next interval
                </button>
              )
            )}
            <button onClick={() => move(0)}>Restart</button>
          </div>
        </>
      )}
    </section>
  );
}

export function CartLab() {
  const [prices, setPrices] = useState('20, 5, 10');
  const [step, setStep] = useState(0);
  const entries = prices.trim() ? prices.split(',').map((x) => x.trim()) : [];
  const valid = entries.length <= 20 && entries.every((s) => /^\d{1,6}$/.test(s));
  const total = entries.slice(0, step).reduce((a, b) => a + Number(b), 0);
  return (
    <section>
      <h3>Run the checkout</h3>
      <label>
        Prices in whole units
        <input
          value={prices}
          onChange={(e) => {
            setPrices(e.target.value);
            setStep(0);
          }}
        />
      </label>
      {valid ? (
        <>
          <p aria-live="polite">
            After {step} of {entries.length} items, the total is <strong>{total}</strong>.{' '}
            {step < entries.length
              ? 'Next price is ' + entries[step] + '. Predict the new total.'
              : 'Delivery fee is ' +
                (total >= 100 ? 0 : 10) +
                '. Final bill is ' +
                (total + (total >= 100 ? 0 : 10)) +
                '.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button disabled={!step} onClick={() => setStep(step - 1)}>
              Undo last item
            </button>
            <button className="primary" disabled={step === entries.length} onClick={() => setStep(step + 1)}>
              Add next price
            </button>
            <button onClick={() => setStep(0)}>Restart</button>
          </div>
          <p className="text-sm">
            This model applies the fee rule even to an empty cart. Would you allow that order? Write a condition to
            prevent it.
          </p>
        </>
      ) : (
        <p role="alert">Enter up to 20 comma-separated prices, each from 0 to 999999.</p>
      )}
    </section>
  );
}

export function VectorLab() {
  const [values, setValues] = useState([3, 4, 6, 8]);
  const [a, b, c, d] = values;
  const { dot, lengthA, lengthB, score } = cosine(a, b, c, d);
  return (
    <section>
      <h3>Compare two arrows</h3>
      <p>Move an endpoint. Predict whether the angle changes before looking at the score.</p>
      <div className="grid sm:grid-cols-2 items-center gap-4">
        <svg
          viewBox="-12 -12 24 24"
          className="w-full max-w-72 mx-auto"
          role="img"
          aria-label={'Vector A ends at ' + a + ', ' + b + '. Vector B ends at ' + c + ', ' + d}
        >
          <path d="M -11 0 H 11 M 0 -11 V 11" stroke="currentColor" opacity=".5" strokeWidth=".12" />
          {[
            [c, d, 'B', '#db8321'],
            [a, b, 'A', '#0d9688'],
          ].map(([x, y, label, color]) => (
            <g key={label} fill={String(color)}>
              <line
                x1="0"
                y1="0"
                x2={x}
                y2={-Number(y)}
                stroke={String(color)}
                strokeWidth=".32"
                strokeDasharray={label === 'B' ? '.8 .3' : undefined}
              />
              <circle cx={x} cy={-Number(y)} r=".42" />
              <text x={x} y={-Number(y) + (label === 'B' ? 1.7 : -0.7)} fontSize="1.6" textAnchor="middle">
                {label}
              </text>
            </g>
          ))}
        </svg>
        <div>
          {values.map((v, i) => (
            <label key={i}>
              {['A horizontal', 'A vertical', 'B horizontal', 'B vertical'][i]} · {v}
              <input
                type="range"
                min={-9}
                max={9}
                value={v}
                onChange={(e) => setValues(values.map((n, j) => (j === i ? Number(e.target.value) : n)))}
              />
            </label>
          ))}
        </div>
      </div>
      <p aria-live="polite">
        Dot product = ({a} × {c}) + ({b} × {d}) = {dot}. Lengths ≈ {lengthA.toFixed(2)} and {lengthB.toFixed(2)}.{' '}
        <strong>
          {score === null ? 'No score. A zero vector has no direction.' : 'Cosine ≈ ' + score.toFixed(3)}
        </strong>
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setValues([3, 4, 6, 8])}>Same direction</button>
        <button onClick={() => setValues([3, 4, -4, 3])}>Right angle</button>
        <button onClick={() => setValues([3, 4, 0, 0])}>Zero vector</button>
      </div>
    </section>
  );
}

export function RetryLab() {
  const [commit, setCommit] = useState(true);
  const [reuse, setReuse] = useState(true);
  const [change, setChange] = useState(false);
  const [reveal, setReveal] = useState(false);
  const result = simulateRetry(commit, reuse, change);
  return (
    <section>
      <h3>Replay a lost reply</h3>
      <p>
        One customer submits an order and sees a timeout. Pick what happened and how the customer retries, within
        the time the server keeps keys.
      </p>
      <div className="grid gap-3" onChange={() => setReveal(false)}>
        <label>
          First attempt{' '}
          <select value={String(commit)} onChange={(e) => setCommit(e.target.value === 'true')}>
            <option value="true">Committed</option>
            <option value="false">Rolled back</option>
          </select>
        </label>
        <label>
          Retry key{' '}
          <select value={String(reuse)} onChange={(e) => setReuse(e.target.value === 'true')}>
            <option value="true">Reuse A</option>
            <option value="false">New key B</option>
          </select>
        </label>
        <label>
          Basket{' '}
          <select value={String(change)} onChange={(e) => setChange(e.target.value === 'true')}>
            <option value="false">Same items</option>
            <option value="true">Changed items</option>
          </select>
        </label>
        <button onClick={() => setReveal(true)}>How many orders?</button>
      </div>
      <div role="status">
        {reveal && (
          <p>
            {result.first} {result.outcome} <strong>Orders stored · {result.count}</strong>
          </p>
        )}
      </div>
    </section>
  );
}

export function JoinLab() {
  const [left, setLeft] = useState(false);
  const [owner, setOwner] = useState(1);
  const orders = [
    { id: 10, customer: 1 },
    { id: 11, customer: owner },
  ];
  const rows = ['Mira', 'Sam'].flatMap((name, i) => {
    const matches = orders.filter((order) => order.customer === i + 1);
    if (!matches.length && left) return [{ name, id: 'NULL' }];
    return matches.map((order) => ({ name, id: String(order.id) }));
  });
  return (
    <section>
      <h3>Make a matching pair</h3>
      <p>
        Order 10 belongs to Mira. Change who owns order 11, then compare the two joins. Results are shown by
        customer.
      </p>
      <div className="flex gap-3 flex-wrap">
        <label>
          Customer on order 11{' '}
          <select value={owner} onChange={(e) => setOwner(+e.target.value)}>
            <option value={1}>1 · Mira</option>
            <option value={2}>2 · Sam</option>
          </select>
        </label>
        <label>
          Join{' '}
          <select
            aria-label="Join type"
            value={left ? 'LEFT' : 'INNER'}
            onChange={(e) => setLeft(e.target.value === 'LEFT')}
          >
            <option>INNER</option>
            <option>LEFT</option>
          </select>
        </label>
      </div>
      <table className="w-full my-4 text-left">
        <caption className="text-left" aria-live="polite">
          {rows.length} result rows
        </caption>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Order ID</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t">
              <td>{row.name}</td>
              <td>{row.id}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {owner === 2
          ? 'Both customers have a match. The two join types now agree.'
          : left
            ? 'NULL marks the missing order for Sam. It does not create an order.'
            : 'Mira has two matches. Sam has none and is left out.'}
      </p>
    </section>
  );
}
