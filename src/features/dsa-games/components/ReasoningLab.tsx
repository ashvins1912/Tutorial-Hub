import type { Evidence } from '../engine/coach';
import { useMemo, useState } from 'react';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import { buildMasteryCatalog } from '../engine/fullContentGameBuilder';
import { buildRounds, stages, scoreKey } from '../engine/reasoning';

const key = 'tutorial-hub.reasoning.v1';
const button =
  'rounded-lg border border-indigo-300 px-3 py-2 text-sm font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-950 disabled:opacity-50';
const primary =
  'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50';
const input =
  'w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-600 dark:bg-slate-900';
type Scores = Record<string, number>;
function readScores(): Scores {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    return Object.fromEntries(
      Object.entries(data).filter(([, n]) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= 4),
    ) as Scores;
  } catch {
    return {};
  }
}
const patterns = new Map(DSA28_PATTERNS.map((p) => ['pattern:' + p.id, p]));
export function ReasoningLab({
  initialId,
  initialVariant = 0,
  guided,
  onResult,
  onComplete,
}: {
  initialId?: string;
  initialVariant?: number;
  guided?: boolean;
  onResult?: (id: string, scores: Evidence) => void;
  onComplete?: (scores: Evidence) => void;
}) {
  const catalog = useMemo(() => buildMasteryCatalog(), []);
  const [scores, setScores] = useState(readScores);
  const [temporary, setTemporary] = useState(false);
  const [domain, setDomain] = useState('All');
  const [query, setQuery] = useState('');
  const [review, setReview] = useState(false);
  const [run, setRun] = useState(initialId ? { id: initialId, v: initialVariant } : null);
  const [session, setSession] = useState(0);
  const filtered = catalog.filter(
    (t) =>
      (domain === 'All' || domain === t.track) &&
      (
        t.title +
        ' ' +
        t.searchText +
        ' ' +
        (patterns
          .get(t.id)
          ?.problems.map((p) => p.title)
          .join(' ') || '')
      )
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  function variants(id: string) {
    return patterns.get(id)?.problems.map((_, i) => i) || [0];
  }
  function next(id: string) {
    return variants(id).find((i) => scores[scoreKey(id, i)] !== 4) ?? 0;
  }
  const pool = filtered.filter(
    (t) => !review || variants(t.id).some((i) => (scores[scoreKey(t.id, i)] ?? 4) < 4),
  );
  function pickVariant(id: string) {
    return review ? (variants(id).find((i) => (scores[scoreKey(id, i)] ?? 4) < 4) ?? 0) : next(id);
  }
  function startBlind() {
    setSession((n) => n + 1);
    const topic = pool[Math.floor(Math.random() * pool.length)];
    if (topic) setRun({ id: topic.id, v: pickVariant(topic.id) });
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black">Reasoning Lab</h2>
        {run && !guided && (
          <button className={button} onClick={() => setRun(null)}>
            All topics
          </button>
        )}
      </div>
      {temporary && <p role="status">Storage unavailable. This session keeps scores in memory.</p>}
      {run ? (
        <Session
          key={session + run.id + ':' + run.v}
          id={run.id}
          variant={run.v}
          onStart={(v) => setRun({ ...run, v })}
          onMixed={pool.length ? startBlind : undefined}
          onComplete={onComplete}
          onSave={(score, evidence) => {
            onResult?.(run.id, evidence);
            const updated = { ...scores, [scoreKey(run.id, run.v)]: score };
            setScores(updated);
            try {
              localStorage.setItem(key, JSON.stringify(updated));
            } catch {
              setTemporary(true);
            }
          }}
        />
      ) : (
        <>
          <p className="mb-4 text-sm">
            Four scored rounds and a self-review. Try a mystery topic to practise recognizing the pattern
            without seeing its title.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              aria-label="Subject"
              className={input}
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
            >
              {['All', ...new Set(catalog.map((t) => t.track))].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <input
              aria-label="Search topics or problems"
              className={input}
              placeholder="Search topics or problems"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="my-4 flex flex-wrap items-center gap-4 text-sm">
            <button className={primary} disabled={!pool.length} onClick={startBlind}>
              Mystery topic
            </button>
            <label>
              <input type="checkbox" checked={review} onChange={(e) => setReview(e.target.checked)} /> Revisit
              missed rounds
            </label>
            <span>
              {pool.length} {pool.length === 1 ? 'topic' : 'topics'}
            </span>
          </div>
          {!pool.length && <p>No matches. Clear a filter or try another subject.</p>}
          <div className="grid max-h-[60vh] gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {pool.map((t) => {
              const p = patterns.get(t.id);
              const score = scores[t.id];
              return (
                <div key={t.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="mb-1 text-xs font-bold text-indigo-600 dark:text-indigo-300">
                    {t.track} ·{' '}
                    {p
                      ? variants(t.id).filter((i) => scores[scoreKey(t.id, i)] === 4).length +
                        ' / ' +
                        p.problems.length +
                        ' perfect'
                      : score === undefined
                        ? 'New'
                        : 'Last ' + score + '/4'}
                  </div>
                  <button
                    className="text-left text-sm font-semibold hover:underline"
                    onClick={() => setRun({ id: t.id, v: pickVariant(t.id) })}
                  >
                    {t.title}
                  </button>
                  {p && (
                    <details className="mt-2 text-xs">
                      <summary className="cursor-pointer">Choose a problem</summary>
                      {p.problems.map((q, i) => (
                        <button
                          key={q.id}
                          className="block py-2 text-left hover:underline"
                          onClick={() => setRun({ id: t.id, v: i })}
                        >
                          {q.title} · {q.difficulty} · {scores[scoreKey(t.id, i)] ?? '–'}/4
                        </button>
                      ))}
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function Session({
  id,
  variant,
  onStart,
  onSave,
  onComplete,
  onMixed,
}: {
  id: string;
  variant: number;
  onStart: (v: number) => void;
  onSave: (score: number, scores: Evidence) => void;
  onComplete?: (scores: Evidence) => void;
  onMixed?: () => void;
}) {
  const rounds = useMemo(() => buildRounds(id, variant), [id, variant]);
  const [step, setStep] = useState(0);
  const [entry, setEntry] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [reflected, setReflected] = useState(false);
  const [retry, setRetry] = useState<number[]>([]);
  const [retryAnswer, setRetryAnswer] = useState('');
  const [done, setDone] = useState(false);
  const missed = answers.flatMap((a, i) => (a === rounds[i].answer ? [] : [i]));
  const score = answers.length - missed.length;
  const problem = patterns.get(id)?.problems[variant];
  const index = retry[0] ?? step;
  const round = rounds[index];
  const reflection = index === 4;
  const answer = retry.length ? retryAnswer : answers[index];
  const locked = reflection ? reflected : !!answer;
  function submit(value: string) {
    if (locked || !value.trim()) return;
    if (reflection) setReflected(true);
    else if (retry.length) setRetryAnswer(round.options.length ? value : String(Number(value)));
    else setAnswers([...answers, round.options.length ? value : String(Number(value))]);
  }
  const evidence: Evidence = {
    Recognition: missed.includes(0) ? 0 : 100,
    Logic: missed.includes(1) ? 0 : 100,
    Application: missed.includes(2) ? 0 : 100,
    'Edge cases': missed.includes(3) ? 0 : 100,
  };
  function finish() {
    if (onComplete) onComplete(evidence);
    else setDone(true);
  }
  function advance() {
    setEntry('');
    if (retry.length) {
      setRetryAnswer('');
      const rest = retry.slice(1);
      if (answer !== round.answer) rest.push(index);
      setRetry(rest);
      if (!rest.length) finish();
    } else if (reflection) {
      onSave(score, evidence);
      setRetry(missed);
      if (!missed.length) finish();
    } else setStep(step + 1);
  }
  return (
    <div className="mx-auto max-w-3xl space-y-4 [overflow-wrap:anywhere]">
      <div className="flex justify-between text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">
        <span>
          {done
            ? 'Debrief'
            : retry.length
              ? 'Correction · ' + retry.length + ' left'
              : 'Level ' + (index + 1) + ' / 5'}
        </span>
        <span>{score} / 4 first try</span>
      </div>
      <div className="flex gap-1">
        {stages.map((s, i) => (
          <div
            key={s}
            title={s}
            className={
              'h-1.5 flex-1 rounded ' +
              (i === 4 && reflected
                ? 'bg-indigo-500'
                : answers[i]
                  ? missed.includes(i)
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                  : 'bg-slate-200')
            }
          />
        ))}
      </div>
      {done ? (
        <>
          <h3 className="text-xl font-bold">
            {missed.length ? 'Corrections complete' : 'Perfect first pass'}
          </h3>
          {missed.map((i) => (
            <p key={i}>
              <b>{stages[i]}</b> · {rounds[i].rule}
            </p>
          ))}
          {problem && (
            <a
              className="block text-indigo-500 underline"
              href={problem.url}
              target="_blank"
              rel="noreferrer"
            >
              Implement {problem.title} on LeetCode
            </a>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              className={primary}
              onClick={() => onStart((variant + 1) % (patterns.get(id)?.problems.length || 1000))}
            >
              {problem ? 'Next problem' : id.startsWith('algo:') ? 'Next walkthrough' : 'Replay with shuffled choices'}
            </button>
            {onMixed && (
              <button className={button} onClick={onMixed}>
                Mystery topic
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <h3 className="text-xl font-bold">{stages[index]}</h3>
          <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-950 dark:bg-indigo-950 dark:text-indigo-100">
            <b>Rule of thumb</b> · {round.rule}
          </p>
          <p className="font-semibold">{round.prompt}</p>
          {round.options.length ? (
            <div className="grid gap-2">
              {round.options.map((o) => (
                <button
                  key={o}
                  disabled={locked}
                  onClick={() => submit(o)}
                  className={
                    button +
                    ' text-left disabled:opacity-100 ' +
                    (locked && round.answer === o
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                      : answer === o
                        ? 'bg-rose-100 text-rose-950'
                        : '')
                  }
                >
                  {o}
                </button>
              ))}
            </div>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                submit(entry);
              }}
            >
              {reflection ? (
                <textarea
                  aria-label="Your reasoning"
                  className={input}
                  rows={4}
                  value={entry}
                  readOnly={locked}
                  onChange={(e) => setEntry(e.target.value)}
                  placeholder="Write your reasoning here. Compare it yourself. This is ungraded and stays on this screen."
                />
              ) : (
                <input
                  aria-label="Integer answer"
                  type="text"
                  pattern="-?[0-9]+"
                  placeholder="Enter a whole number"
                  className={input}
                  value={entry}
                  readOnly={locked}
                  onChange={(e) => setEntry(e.target.value)}
                />
              )}
              {!locked && (
                <button className={primary} disabled={!entry.trim()}>
                  {reflection ? 'Compare reasoning' : 'Check prediction'}
                </button>
              )}
            </form>
          )}
          {locked && (
            <div role="status" className="space-y-3 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
              <strong>
                {reflection
                  ? 'Self-review · check your assumptions, example and cost'
                  : answer === round.answer
                    ? 'Correct'
                    : 'Correct answer · ' + round.answer}
              </strong>
              <p className="whitespace-pre-line text-sm">{round.why}</p>
              <button className={primary} onClick={advance}>
                {reflection
                  ? missed.length
                    ? 'Start corrections'
                    : 'Finish review'
                  : retry.length
                    ? 'Continue'
                    : 'Next level'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
