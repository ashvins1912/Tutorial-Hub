import { useState, useEffect } from 'react';
import {
  accuracy,
  rankTopics,
  prioritize,
  topics,
  weakSkill,
  interview,
  variantFor,
  type Profile,
  type Evidence,
  type Task,
} from '../engine/coach';
import { switchBank, switchLevels } from '../data/patternDrills';
import { drills, switchTasks } from '../engine/coachDrills';
import { ReasoningLab } from './ReasoningLab';

const btn =
  'rounded-lg border border-indigo-400 px-3 py-2 text-sm font-bold hover:bg-indigo-100 dark:hover:bg-indigo-950';
const primary = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700';
type RecordResult = (id: string, scores: Evidence) => void;
type Run = { id: string; n: number; kind: 'reason' | 'drill' | 'interview' | 'switch'; tasks: Task[] };
export function Coach({
  profile,
  record,
  launch,
  initial,
}: {
  profile: Profile;
  record: RecordResult;
  launch: (id: string, n: number) => void;
  initial?: string;
}) {
  const order = prioritize(profile);
  const [id, setId] = useState(initial || order[0] || topics[0].id);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<typeof topics>([]);
  const [searched, setSearched] = useState(false);
  const [run, setRun] = useState<Run>();
  const [level, setLevel] = useState(0);
  const [batch, setBatch] = useState(0);
  const [turn, setTurn] = useState(0);
  const band = switchLevels[level];
  const start = band.start + batch * 4;
  const examples = switchBank.slice(start, start + 4);
  const [summary, setSummary] = useState('');
  const row = profile[id];
  const n = row?.sessions ?? 0;
  const avg = accuracy(row?.scores || {});
  const due = order.filter((k) => profile[k].due <= Date.now());
  const selectedTrack = topics.find((t) => t.id === id)?.track;
  const recommended =
    order.find((k) => k !== id && (due.includes(k) || accuracy(profile[k].scores) < 75)) ||
    topics.find((t) => t.id !== id && !profile[t.id] && t.track === selectedTrack)
      ?.id;
  const title = (key: string) => topics.find((t) => t.id === key)?.title;
  const metric = order.length
    ? Math.round(order.reduce((sum, k) => sum + accuracy(profile[k].scores), 0) / order.length)
    : 0;
  return (
    <section className="space-y-4 rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-black">Learning Coach</h2>
        {run ? (
          <button className={btn} onClick={() => setRun(undefined)}>
            Exit session
          </button>
        ) : (
          <span className="text-sm">
            {order.length} / {topics.length} practised · {metric}% across attempted topics · {due.length} due
          </span>
        )}
      </div>
      {run?.kind === 'reason' ? (
        <ReasoningLab
          initialId={id}
          initialVariant={variantFor(id, run.n)}
          guided
          onResult={record}
          onComplete={(scores) => {
            const current = { ...row?.scores, ...scores };
            setRun({ ...run, kind: 'drill', tasks: drills(id, run.n, accuracy(current), current) });
          }}
        />
      ) : run ? (
        <Exercise
          tasks={run.tasks}
          examples={run.kind === 'switch' ? examples : undefined}
          timed={run.kind === 'interview'}
          finish={(results, report) => {
            for (const [key, scores] of Object.entries(results)) record(key, scores);
            setRun(undefined);
            setSummary(report);
            if (run.kind === 'switch') {
              const missed = run.tasks.find(t => results[t.id]?.[t.skill] === 0);
              setId((missed ?? run.tasks[0]).id);
              setSummary(report + (missed ? ' · Review ' + title(missed.id) : ' · Set complete'));
              if (!missed) setBatch((batch + 1) % band.sets);
            }
            if (run.kind === 'drill') launch(id, run.n);
          }}
        />
      ) : (
        <>
          {summary && <p role="status">{summary}</p>}
          <p className="text-sm">
            Start with the weakest due topic or choose your own. Each topic score averages its latest measured
            skills. Unattempted skills are excluded.
          </p>
          {order.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {order.slice(0, 4).map((k) => (
                <button key={k} className={btn} onClick={() => setId(k)}>
                  {due.includes(k) ? 'Due' : 'Review'} · {title(k)} · {weakSkill(profile[k].scores)}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setSearched(!!query.trim());
              setHits(query.trim() ? rankTopics(query) : []);
            }}
          >
            <input
              className="min-w-0 flex-1 rounded-lg border bg-transparent p-2 text-sm"
              aria-label="Find related topics"
              value={query}
              maxLength={160}
              placeholder="Try sliding window or indexing"
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className={btn}>Find related</button>
          </form>
          {searched && !hits.length && <p>No matching topics. Try a shorter concept name.</p>}
          {hits.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hits.map((t) => (
                <button
                  key={t.id}
                  className={btn}
                  onClick={() => {
                    setId(t.id);
                    setHits([]);
                    setSearched(false);
                  }}
                >
                  {t.title}
                </button>
              ))}
            </div>
          )}
          <select
            aria-label="Coach topic"
            className="w-full rounded-lg border bg-white p-3 text-sm dark:bg-slate-900"
            value={id}
            onChange={(e) => setId(e.target.value)}
          >
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.track} · {t.title}
              </option>
            ))}
          </select>
          {row && (
            <>
              <p className="font-bold">
                {avg}% · {avg < 50 ? 'Guided' : avg < 75 ? 'Applied' : 'Advanced'} · Next review{' '}
                {new Date(row.due).toLocaleDateString()}
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(row.scores).map(([k, v]) => (
                  <span key={k} className="rounded-lg bg-slate-100 p-2 text-sm dark:bg-slate-800">
                    {k} {v}%
                  </span>
                ))}
              </div>
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <button className={primary} onClick={() => setRun({ id, n, kind: 'reason', tasks: [] })}>
              Start guided practice
            </button>
            <button
              className={btn}
              onClick={() => setRun({ id, n, kind: 'interview', tasks: interview(id, profile) })}
            >
              Mock interview · 5 questions · 5 min
            </button>
            <button className={btn} onClick={() => launch(id, n)}>
              Practise linked game
            </button>
          </div>
          <section className="space-y-3 rounded-xl border border-indigo-300 p-4">
            <h3 className="font-bold">DSA · Constraint Switch</h3>
            <p className="text-sm">Choose a strategy and predict the result for each of four problems.
              Save to update Comparison and Application on each linked topic. A miss selects the first topic to review.</p>
            <div className="flex flex-wrap gap-2">
              <select aria-label="DSA difficulty" className="rounded-lg border bg-transparent p-2 dark:bg-slate-900"
                value={level} onChange={e => { setLevel(Number(e.target.value)); setBatch(0); }}>
                {switchLevels.map((b,i) => <option key={b.name} value={i}>{b.name}</option>)}
              </select>
              <select aria-label="Practice set" className="rounded-lg border bg-transparent p-2 dark:bg-slate-900"
                value={batch} onChange={e => setBatch(Number(e.target.value))}>
                {Array.from({length: band.sets}, (_,i) => <option value={i} key={i}>Set {i+1} of {band.sets}</option>)}
              </select>
              <button className={primary} onClick={() => {
                setRun({id, n, kind:'switch', tasks:switchTasks(level,batch,turn)});
                setTurn(turn+1);
              }}>Play Constraint Switch</button>
            </div>
            <details>
              <summary className="cursor-pointer text-sm">Coding practice · LeetCode links for this set</summary>
              {examples.map(c => <a className="block py-1 underline" key={c.number} href={c.url} target="_blank" rel="noreferrer">{c.number} · {c.title}</a>)}
            </details>
          </section>
          {row && recommended && (
            <button
              className={btn}
              onClick={() => {
                setId(recommended);
                setRun({
                  id: recommended,
                  n: profile[recommended]?.sessions || 0,
                  kind: 'reason',
                  tasks: [],
                });
              }}
            >
              Next recommended · {title(recommended)}
            </button>
          )}
          <p className="text-sm">
            Guided practice starts with reasoning, then a subject debugging challenge and a changed
            constraint. Finish with a linked mission or a focused quiz. Reviews are scheduled after 1, 3, 7,
            14 and 30 days.
          </p>
        </>
      )}
    </section>
  );
}

function Exercise({
  tasks,
  timed,
  examples,
  finish,
}: {
  tasks: Task[];
  timed: boolean;
  examples?: typeof switchBank;
  finish: (r: Record<string, Evidence>, report: string) => void;
}) {
  const [end] = useState(() => Date.now() + 300000);
  const [left, setLeft] = useState(300);
  const [answers, setAnswers] = useState<string[]>([]);
  const [entry, setEntry] = useState('');
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!timed) return;
    const handle = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 500);
    return () => clearInterval(handle);
  }, [end, timed]);
  const t = tasks[index];
  const submitted = answers[index] !== undefined;
  const done = !t || left === 0;
  const correct = tasks.filter((task, i) => answers[i] === task.answer).length;
  function submit(v: string) {
    if (submitted || !v.trim() || (timed && Date.now() >= end)) return;
    setAnswers([...answers, t.options.length ? v : String(Number(v))]);
    setEntry('');
    if (timed) setIndex(index + 1);
  }
  function save() {
    const result: Record<string, Evidence> = {};
    const counts = new Map<string, number>();
    tasks.forEach((task, i) => {
      if(task.practiceOnly)return;
      const k = task.id + '/' + task.skill;
      const count = counts.get(k) || 0;
      const row = (result[task.id] ??= {});
      row[task.skill] =
        ((row[task.skill] || 0) * count + (answers[i] === task.answer ? 100 : 0)) / (count + 1);
      counts.set(k, count + 1);
    });
    for (const row of Object.values(result))
      for (const k of Object.keys(row) as Task['skill'][]) row[k] = Math.round(row[k]!);
    finish(result, (timed ? 'Interview' : 'Practice') + ' · ' + correct + ' / ' + tasks.length);
  }
  if (done)
    return (
      <div className="space-y-3">
        <h3 className="font-bold">
          {left === 0 ? 'Time up · ' : ''}
          {correct} / {tasks.length} correct
        </h3>
        {tasks.map((q, i) => (
          <details key={i}>
            <summary className="cursor-pointer">
              {answers[i] === q.answer ? '✓' : 'Review'} · {q.prompt}
            </summary>
            <p>Your answer · {answers[i] || 'Unanswered'}</p>
            <p>Expected · {q.answer}</p>
            <p>{q.why}</p>
          </details>
        ))}
        <button className={primary} onClick={save}>
          {timed ? 'Save interview' : examples ? 'Save decisions' : 'Continue to linked game'}
        </button>
      </div>
    );
  return (
    <div className="space-y-3">
      <p className="text-sm font-bold text-indigo-600 dark:text-indigo-300">
        {timed ? 'Interview · ' + left + 's' : t.rule} · {index + 1} / {tasks.length}
      </p>
      <p>{t.prompt}</p>
      {t.options.length ? (
        <div className="grid gap-2">
          {t.options.map((o) => (
            <button className={btn + ' text-left'} disabled={submitted} key={o} onClick={() => submit(o)}>
              {o}
            </button>
          ))}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(entry);
          }}
        >
          <input
            required
            pattern="-?[0-9]+"
            aria-label="Prediction"
            className="w-36 rounded border bg-transparent p-2"
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
          />
          <button className={btn} disabled={submitted}>
            Check
          </button>
        </form>
      )}
      {submitted && (
        <div role="status">
          <p>{answers[index] === t.answer ? 'Correct' : 'Expected · ' + t.answer}</p>
          <p>{t.why}</p>
          {examples && index % 2 === 1 && (
            <a className="block py-2 underline" href={examples[Math.floor(index/2)].url} target="_blank" rel="noreferrer">
              Implement on LeetCode · {examples[Math.floor(index/2)].title}
            </a>
          )}
          <button className={primary} onClick={() => setIndex(index + 1)}>
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
