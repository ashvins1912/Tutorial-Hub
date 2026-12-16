import { useRef, useState } from 'react';
import { apiFetch } from '../../lib/apiFetch';

type Progress = { attempts: number; last: number; best: number; due: number };
type Question = {
  token: string;
  prompt: string;
  options: string[];
  progress?: Progress;
  persistent: boolean;
};
type Mark = {
  progress: Progress;
  prediction: boolean;
  reasoning: boolean;
  answer: number;
  calculation: string;
  principle: string;
  explanation: string;
  persistent: boolean;
};

export function WorkshopCheck({ id }: { id: string }) {
  const [question, setQuestion] = useState<Question>();
  const [mark, setMark] = useState<Mark>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const focus = useRef<HTMLHeadingElement>(null);
  const progress = mark?.progress ?? question?.progress;

  async function submit(data?: FormData) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const r = await apiFetch(
        '/api/learning/workshops/' + encodeURIComponent(id) + (data ? '/grade' : '/open'),
        {
          method: 'POST',
          body: JSON.stringify(
            data
              ? {
                  token: question?.token,
                  value: Number(data.get('value')),
                  choice: Number(data.get('choice')),
                }
              : {},
          ),
        },
      );
      if (r.status === 409) {
        setQuestion(undefined);
        setMark(undefined);
        setError('This round has changed. Open the current round to see the saved score.');
      } else if (r.status === 401) setError('Sign in again to use scored practice.');
      else if (!r.ok) throw Error();
      else if (data) setMark(await r.json());
      else {
        setQuestion(await r.json());
        setMark(undefined);
      }
    } catch {
      setError('Scoring is unavailable. Retry when connected or use the self-check above.');
    } finally {
      setBusy(false);
      requestAnimationFrame(() => focus.current?.focus());
    }
  }
  return (
    <div className="rounded-xl border border-slate-300 dark:border-slate-700 p-4 space-y-3">
      <h4 className="font-semibold scroll-mt-52" ref={focus} tabIndex={-1}>
        Scored practice{mark && ' · ' + mark.progress.last + ' / 2'}
      </h4>
      <p>
        One point for the result and one for the rule. These practice scores are separate from exam credit.
      </p>
      {progress && (
        <p>
          Attempts · {progress.attempts} · Last {progress.last}/2 · Best {progress.best}/2
          <br />
          {progress.due <= Date.now()
            ? 'Review due now'
            : 'Review again on ' + new Date(progress.due).toLocaleDateString()}
        </p>
      )}
      {question && !question.persistent && (
        <p>Temporary session. Scores last until the development server restarts.</p>
      )}
      {question && <p>{question.prompt}</p>}
      {question && !mark ? (
        <form
          key={question.token}
          onSubmit={(e) => {
            e.preventDefault();
            void submit(new FormData(e.currentTarget));
          }}
        >
          <fieldset disabled={busy} className="space-y-3 min-w-0">
            <legend className="sr-only">Answer both questions</legend>
            <label>
              1. Your result as a whole number
              <input
                className="block p-2 border rounded-lg bg-transparent"
                type="number"
                min="0"
                step="1"
                name="value"
                required
              />
            </label>
            <fieldset className="space-y-2">
              <legend>2. Which rule works in general?</legend>
              {question.options.map((option, i) => (
                <label key={option} className="cursor-pointer block p-3 border rounded-lg">
                  <input
                    type="radio"
                    name="choice"
                    value={i}
                    required
                    style={{ width: 'auto', display: 'inline', marginRight: 8 }}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
            <button type="submit" className="primary rounded-lg bg-teal-800 px-3 py-2 text-white">
              Check both answers
            </button>
          </fieldset>
        </form>
      ) : (
        <>
          {mark && (
            <div role="status">
              <p>
                <b>
                  {mark.prediction ? 'Correct result' : 'Review the result'} · {mark.answer}
                </b>{' '}
                · {mark.calculation}
              </p>
              <p>
                <b>{mark.reasoning ? 'Correct rule' : 'Review the rule'}</b> · {mark.principle}{' '}
                {mark.explanation}
              </p>
            </div>
          )}
          <button
            type="button"
            disabled={busy}
            className="primary rounded-lg bg-teal-800 px-3 py-2 text-white"
            onClick={() => void submit()}
          >
            {mark ? 'Try another input' : 'Start scored practice'}
          </button>
        </>
      )}
      {busy && <p role="status">Checking your practice record…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
