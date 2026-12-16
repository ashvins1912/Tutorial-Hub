import { useEffect, useState } from 'react';
import { apiFetch, apiFetchWithFreshSession } from '../../lib/apiFetch';

type Question = { prompt: string; options: string[] };
type Feedback = { correct: boolean; explanation: string };

export function QuickChecks({ id }: { id: string }) {
  const [items, setItems] = useState<Question[]>([]);
  const [feedback, setFeedback] = useState<Record<number, Feedback>>({});
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const url = '/api/learning/start/' + encodeURIComponent(id) + '/checks';
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    apiFetchWithFreshSession(url, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const { questions } = await r.json();
        if (!Array.isArray(questions) || questions.length !== 2) throw Error();
        if (!controller.signal.aborted) setItems(questions);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [url, attempt]);

  async function answer(question: number, choice: number) {
    setBusy(true);
    try {
      const r = await apiFetch(url, { method: 'POST', body: JSON.stringify({ question, choice }) });
      if (!r.ok) throw Error();
      const response = await r.json();
      setFeedback((previous) => ({ ...previous, [question]: response }));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (!items.length && !error) return <p role="status">Loading quick checks…</p>;
  if (error)
    return (
      <div role="status">
        Quick checks are unavailable. You can still use the worked example.{' '}
        <button onClick={() => setAttempt((a) => a + 1)}>Retry</button>
      </div>
    );
  return (
    <div>
      {items.map(({ prompt, options }, i) => (
        <fieldset key={prompt} className="my-5" disabled={busy}>
          <legend className="mb-2">
            {i + 1}. {prompt}
          </legend>
          <div className="flex flex-wrap gap-2">
            {options.map((label, j) => (
              <button type="button" key={j} onClick={() => answer(i, j)}>
                {label}
              </button>
            ))}
          </div>
          <div role="status">
            {feedback[i] && (
              <p>
                <strong>{feedback[i].correct ? 'Correct.' : 'Try again.'}</strong> {feedback[i].explanation}
              </p>
            )}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
