import { useMemo, useState } from 'react';
import { Bug, Layers, Route } from 'lucide-react';
import { missions, round, strategyScores } from '../engine/interviewGames';
import { deck } from '../data/interviewDeck';
import type { Evidence, Profile } from '../engine/coach';

const games = [
  {
    title: 'Strategy Match',
    icon: Layers,
    instruction: 'Match each of five problem clues to a strategy. Each strategy belongs to one problem.',
    skill: 'Comparison',
  },
  {
    title: 'Bug Hunt',
    icon: Bug,
    instruction: 'Find the one input that makes the flawed rule return the wrong result.',
    skill: 'Debugging',
  },
  {
    title: 'Trace Challenge',
    icon: Route,
    instruction: 'Predict each intermediate value before revealing the next step.',
    skill: 'Application',
  },
] as const;
const option =
  'rounded-xl border border-slate-300 px-3 py-3 text-left text-sm font-semibold hover:border-indigo-500 dark:border-slate-600 disabled:opacity-60';
const primary =
  'rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50';
type Props = {
  record: (topic: string, evidence: Evidence) => void;
  review: (topic: string) => void;
  profile: Profile;
};
type Session = NonNullable<ReturnType<typeof round>>;

export function InterviewGames({ record, review, profile }: Props) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState(0);
  const [seed, setSeed] = useState(0);
  const [search, setSearch] = useState('');
  const session = useMemo(() => round(index, seed), [index, seed]);
  const mission = missions[index];
  const matches = deck.filter((c) =>
    [c.site, c.name, c.number, missions.find((m) => m.topic === c.topic)?.title]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  function choose(i: number) {
    setIndex(i);
    setSeed(0);
  }
  return (
    <section className="space-y-5 rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 [overflow-wrap:anywhere] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Interview Games</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {missions.length} topics · {deck.length} coding problems · First answers count
          </p>
        </div>
        <select
          className="max-w-full rounded-xl border p-3 text-sm dark:bg-slate-900"
          aria-label="Game topic"
          value={index}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {['Foundations', 'Applied', 'Advanced'].map((level, i) => (
            <optgroup key={level} label={level}>
              {missions.slice(i * 4, i * 4 + 4).map((m, j) => (
                <option value={4 * i + j} key={m.topic}>
                  {4 * i + j + 1}. {m.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </header>
      <div className="grid gap-2 sm:grid-cols-3">
        {games.map(({ title, icon: Icon, skill }, i) => {
          const score = profile[mission.topic]?.scores[skill];
          return (
            <button
              type="button"
              key={title}
              aria-label={title}
              aria-pressed={mode === i}
              className={
                option +
                ' flex flex-wrap items-center gap-2 aria-pressed:border-indigo-500 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-950 dark:aria-pressed:bg-indigo-950 dark:aria-pressed:text-indigo-100'
              }
              onClick={() => setMode(i)}
            >
              <Icon aria-hidden size={17} />
              {title}
              <span className="text-xs font-normal">
                {skill} · {score === undefined ? 'Unscored' : score + '%'}
              </span>
            </button>
          );
        })}
      </div>
      {session ? (
        <Play
          key={[mode, index, seed].join('-')}
          session={session}
          mode={mode}
          record={record}
          again={() => setSeed(seed + 1)}
          next={() => choose((index + 1) % missions.length)}
          review={() => review(mission.topic)}
        />
      ) : (
        <p role="alert">Reference check failed. This input is unavailable. Choose another topic.</p>
      )}
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Scores above show the latest coach skill for this topic across activities. Only completed rounds
        update scores. Strategy Match credits related techniques separately. Changing game or topic restarts
        the round.
      </p>
      <details className="border-t pt-3">
        <summary className="cursor-pointer font-bold">Coding library · {deck.length} problems</summary>
        <p className="my-2 text-sm">
          Review a challenge and open its problem statement on CSES or LeetCode. External submissions do not
          affect scores.
        </p>
        <input
          className="mb-3 w-full rounded-xl border bg-transparent p-3"
          aria-label="Search coding library"
          placeholder="Search by name, number, source or topic"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <p className="text-sm">{matches.length} matches</p>
        <div className="max-h-96 overflow-auto">
          {matches.map((c) => (
            <details className="border-b py-2" key={c.url}>
              <summary className="cursor-pointer">
                {c.site} {c.number} · {c.name}
              </summary>
              <p className="py-2 text-sm">{c.question}</p>
              <p className="text-sm">
                {c.move}. {c.why}
              </p>
              <div className="flex flex-wrap items-center gap-3 py-2">
                <a className="text-sm underline" href={c.url} target="_blank" rel="noreferrer">
                  Open {c.name}
                </a>
                <button
                  className={option}
                  onClick={() => {
                    choose(missions.findIndex((m) => m.topic === c.topic));
                    setMode(0);
                    document.getElementById('game-clue')?.scrollIntoView({ block: 'center' });
                  }}
                >
                  Practise this topic
                </button>
              </div>
            </details>
          ))}
        </div>
      </details>
    </section>
  );
}

function Play({
  session,
  mode,
  record,
  again,
  next,
  review,
}: {
  session: Session;
  mode: number;
  record: Props['record'];
  again: () => void;
  next: () => void;
  review: () => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const { cards, moves, cases, trace, mission } = session;
  const game = games[mode];
  const match = mode === 0,
    hunt = mode === 1;
  const keys = match
    ? cards.map((c) => c.move)
    : hunt
      ? [cases.find((c) => c.faulty !== c.expected)!.input]
      : trace.steps.map((s) => String(s[1]));
  const locked = answers.length > step;
  const complete = answers.length === keys.length;
  const correct = answers.filter((a, i) => a === keys[i]).length;
  const card = cards[step];
  const options = match ? moves : hunt ? cases.map((c) => c.input) : [];
  function submit(value: string) {
    if (locked || !value.trim()) return;
    const updated = [...answers, value];
    setAnswers(updated);
    if (updated.length === keys.length && match) {
      for (const [id, points] of Object.entries(strategyScores(cards, updated)))
        record(id, { Comparison: Number(points) });
    } else if (updated.length === keys.length) {
      const hits = updated.filter((a, i) => a === keys[i]).length;
      record(mission.topic, { [game.skill]: Math.round((100 * hits) / keys.length) });
    }
  }
  return (
    <div id="game-clue" className="space-y-4">
      <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
        <span>
          {game.title} · {step + 1} / {keys.length}
        </span>
        <span>{correct} correct</span>
      </div>
      <div className="flex gap-1" aria-hidden>
        {keys.map((v, i) => (
          <span
            key={i}
            className={
              'h-1.5 flex-1 rounded ' +
              (answers[i] === undefined
                ? 'bg-slate-200'
                : answers[i] === v
                  ? 'bg-emerald-500'
                  : 'bg-amber-500')
            }
          />
        ))}
      </div>
      <p className="text-sm">{game.instruction}</p>
      <div className="space-y-2 rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
        <h3 className="font-semibold">{match ? card.question : mission.task}</h3>
        {hunt ? (
          <p>
            <b>Flawed rule</b> · {mission.bug}
          </p>
        ) : (
          !match && (
            <>
              <p className="font-mono text-sm">{trace.input}</p>
              {step > 0 && (
                <ol className="space-y-1 text-sm">
                  {trace.steps.slice(0, step).map(([q, n], i) => (
                    <li key={i}>
                      {q} <b>{n}</b>
                    </li>
                  ))}
                </ol>
              )}
              <p className="font-bold">{trace.steps[step][0]}</p>
            </>
          )
        )}
      </div>
      {options.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((v) => (
            <button
              className={option + (locked && v === keys[step] ? ' ring-2 ring-emerald-500' : '')}
              key={v}
              disabled={locked}
              onClick={() => submit(v)}
            >
              {v}
            </button>
          ))}
        </div>
      ) : (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit(String(Number(input)));
          }}
        >
          <input
            required
            pattern="-?[0-9]+"
            className="w-40 rounded-xl border bg-transparent p-3"
            placeholder="Whole number"
            aria-label="Trace value"
            value={input}
            readOnly={locked}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className={primary} disabled={locked}>
            Check step
          </button>
        </form>
      )}
      {locked && (
        <div role="status" className="space-y-2 rounded-xl border border-indigo-300 p-4 text-sm">
          <p className="font-bold">
            {answers[step] === keys[step]
              ? 'Correct'
              : 'Your answer · ' + answers[step] + ' · Expected · ' + keys[step]}
          </p>
          {match ? (
            <>
              <p>{card.why}</p>
              <a className="block underline" href={card.url} target="_blank" rel="noreferrer">
                Implement {card.name} · {card.site} {card.number}
              </a>
            </>
          ) : hunt ? (
            <>
              {cases.map((c) => (
                <p key={c.input}>
                  <b>{c.input}</b> · Flawed {c.faulty} · Correct {c.expected}
                </p>
              ))}
              <details>
                <summary className="cursor-pointer">Walk through the failing case</summary>
                {cases
                  .find((c) => c.faulty !== c.expected)!
                  .steps.map(([q, n, why], i) => (
                    <p key={i}>
                      {q} {n}. {why}
                    </p>
                  ))}
              </details>
            </>
          ) : (
            <p>{trace.steps[step][2]}</p>
          )}
          {complete ? (
            <>
              <p className="font-bold">
                Round complete · {correct} / {keys.length}
              </p>
              {!match && (
                <>
                  <p>{mission.rule}</p>
                  <p>Solver cost · {mission.cost}. Teaching traces and reference checks add work.</p>
                </>
              )}
              <div className="flex flex-wrap gap-2">
                <button className={primary} onClick={again}>
                  Play again
                </button>
                <button className={option} onClick={review}>
                  Review in coach
                </button>
                <button className={option} onClick={next}>
                  Next topic
                </button>
              </div>
            </>
          ) : (
            <button
              className={primary}
              onClick={() => {
                setInput('');
                setStep(step + 1);
              }}
            >
              Continue game
            </button>
          )}
        </div>
      )}
    </div>
  );
}
