import { matchesOutput, pythonDownload } from './predictions';
import { useState } from 'react';
import examples from './interviewPrograms.json';
import traces from './interviewTraces.json';

type Program = { prompt: string; lines: string[]; cases: string[][]; cost: string };
const programs: Record<string, Program> = examples.programs;
const aliases: Record<string, string> = examples.aliases;
const snapshots: Record<string, (number | string)[][]> = traces;

function Prediction({ call, answer }: { call: string; answer: string }) {
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  return (
    <form
      className="my-3"
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(true);
      }}
    >
      <label>
        <code>{call}</code>
        <input
          className="block w-full border rounded-lg p-2 my-2 bg-transparent"
          value={value}
          placeholder="Your predicted output"
          maxLength={200}
          required
          onChange={(e) => {
            setValue(e.target.value);
            setChecked(false);
          }}
        />
      </label>
      <button className="border rounded-lg py-1 px-3" type="submit" disabled={!value.trim()}>
        Check output
      </button>
      <span role="status" className="block mt-1">
        {checked &&
          (matchesOutput(value, answer)
            ? 'Correct. Can you explain the step that gave this result?'
            : 'Try again. Check the order, brackets and quotes. Open the hint or compare the answer below.')}
      </span>
    </form>
  );
}

export default function InterviewPractice({ slug, hint }: { slug: string; hint: string }) {
  const id = aliases[slug] ?? slug;
  const example = programs[id];
  const frames = snapshots[id];
  const [step, setStep] = useState(0);
  if (!example || !frames?.length) return <p>{hint}</p>;
  const [line, fn, locals] = frames[step];
  const script = pythonDownload(example);
  return (
    <div className="space-y-4 py-4 min-w-0 leading-relaxed" style={{ overflowWrap: 'anywhere' }}>
      <p>{example.prompt}</p>
      <p>
        Predict what each call returns. Values inside the parentheses are the inputs to <code>solve</code>.
        Use Python notation like <code>[1, 2]</code>, <code>True</code> or <code>'hi'</code>. This checks the
        displayed output locally without running your input.
      </p>
      <ol className="list-decimal pl-5">
        {example.cases.map(([call, answer]) => (
          <li key={call}>
            <Prediction call={call} answer={answer} />
          </li>
        ))}
      </ol>
      <details>
        <summary className="cursor-pointer font-semibold">Reveal a hint</summary>
        <p className="my-2">{hint}</p>
      </details>
      <details>
        <summary className="cursor-pointer font-semibold">Check your predictions</summary>
        {example.cases.map(([call, answer]) => (
          <p key={call} className="my-2">
            <code>{call}</code> returns{' '}
            <strong>
              <code>{answer}</code>
            </strong>
          </p>
        ))}
      </details>
      <details>
        <summary className="cursor-pointer font-semibold">Walk through the Python solution</summary>
        <p className="my-3">
          The first example was recorded in Python 3.12. Each step shows selected local values just before the
          highlighted line runs. A loop may visit the same line many times. Some hints suggest a different way
          to solve the problem.
        </p>
        <pre
          tabIndex={0}
          aria-label="Python solution"
          className="rounded-lg bg-slate-950 text-slate-100 py-3 overflow-auto"
        >
          {example.lines.map((text, i) => (
            <span
              className={'block px-3 w-max min-w-full ' + (line === i + 1 ? 'bg-teal-800 font-bold' : '')}
              key={i}
            >
              <span aria-hidden="true" className="text-slate-300 mr-3">
                {String(i + 1).padStart(2)}
              </span>
              {text}
              {'\n'}
            </span>
          ))}
        </pre>
        <div className="flex flex-wrap gap-2 my-3">
          <button
            type="button"
            className="border px-3 py-2 rounded disabled:opacity-50"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
          >
            Previous step
          </button>
          <button
            type="button"
            className="bg-teal-800 text-white px-3 py-2 rounded disabled:opacity-50"
            disabled={step === frames.length - 1}
            onClick={() => setStep(step + 1)}
          >
            Next step
          </button>
          <button type="button" className="border px-3 py-2 rounded" onClick={() => setStep(0)}>
            Restart trace
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <strong>
            Step {step + 1} of {frames.length} · {fn} · Line {line}
          </strong>
          <pre className="whitespace-pre-wrap mt-1 rounded-lg p-3 bg-slate-100 dark:bg-slate-800">
            {locals || 'No simple values to display yet.'}
          </pre>
          <p className="mt-1">
            Next instruction · <code>{example.lines[Number(line) - 1].trim()}</code>
          </p>
        </div>
        {frames.length === 24 && (
          <p>This replay shows the first 24 steps. Run the download to see the final results.</p>
        )}
        <p className="my-3">
          <b>Time cost</b> · {example.cost}. Here n usually counts input items. Arithmetic assumes fixed-size
          numbers.
        </p>
        <p>
          Change one input, predict the new output and explain which line accounts for the change. Run small
          examples in IDLE using F5. Recursive examples can reach Python’s depth limit on large inputs.
        </p>
        <a
          className="underline font-semibold inline-block my-3"
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(script)}
          download={slug + '.py'}
        >
          Download Python example
        </a>
      </details>
    </div>
  );
}
