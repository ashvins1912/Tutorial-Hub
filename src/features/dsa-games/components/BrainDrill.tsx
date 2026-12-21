import { catalog, catalogTopics, catalogByNode } from '../../../../shared/brainCatalog';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Lock, Check, GripVertical } from 'lucide-react';
import { apiFetchWithFreshSession } from '../../../lib/apiFetch';
import { accuracy, rankTopics, topics, extension, type Evidence, type Profile } from '../engine/coach';
import { buildRounds } from '../engine/reasoning';
import { nodes, patterns, problems, type Problem } from '../../../../shared/brainProblems';
import {
  budget,
  dateKey,
  duels,
  dueProblem,
  initial,
  lookup,
  operations,
  ready,
  recommend,
  shuffled,
  stageNames,
  target,
  transition,
  unlocked,
  type Action,
  type Progress,
  type Run,
} from '../../../../shared/brainDrill';

const key = 'tutorial-hub.brain.v1';
const endpoint = '/api/dsa-games/brain';
const btn =
  'rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 hover:border-indigo-500 dark:border-slate-600';
const primary =
  'rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50';
const panel = 'rounded-2xl border border-slate-200 p-4 dark:border-slate-700';
type Review = (id: string) => void;
type Props = {
  accountId?: string;
  profile: Profile;
  record: (id: string, scores: Evidence) => void;
  review: Review;
};
type Snapshot = {
  state: Progress;
  leaders?: { alias: string; xp: number; streak: number }[];
  alias?: string;
  now: number;
  persistent?: boolean;
};
type Send = (action: Action) => Promise<boolean>;
function local() {
  try {
    const s = JSON.parse(localStorage.getItem(key) || 'null') as Progress;
    if (
      s &&
      Number.isSafeInteger(s.revision) &&
      s.stats &&
      Object.values(s.stats).every((r) => r && r.count > 0 && Array.isArray(r.hits) && r.hits.length === 4) &&
      s.reviews &&
      Object.values(s.reviews).every((r) => r && lookup(r.source) && Number.isFinite(r.due)) &&
      s.credited &&
      Array.isArray(s.passed) &&
      Array.isArray(s.bosses) &&
      (!s.run ||
        (lookup(s.run.id) &&
          stageNames[s.run.stage] &&
          Array.isArray(s.run.marks) &&
          (!s.run.feedback || Array.isArray(s.run.feedback.answer))))
    )
      return s;
  } catch {
    /* Guest storage may be disabled. */
  }
  return initial();
}
async function request(data?: { revision: number; action: Action }): Promise<Snapshot> {
  const response = await apiFetchWithFreshSession(
    endpoint,
    data ? { method: 'POST', body: JSON.stringify(data) } : {},
  );
  if (!response.ok)
    throw new Error(
      response.status === 409
        ? 'This drill changed in another tab.'
        : 'Account progress is unavailable. Check your connection or sign in again.',
    );
  return response.json();
}
const remaining = (end: number, now: number) => Math.max(0, Math.ceil((end - now) / 1000));

export function BrainDrill({ accountId, profile, record, review }: Props) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(() =>
    accountId ? null : { state: local(), now: Date.now() },
  );
  const [error, setError] = useState('');
  const [temporary, setTemporary] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const pending = useRef(false);
  const offset = useRef(0);
  const [now, setNow] = useState(Date.now);
  const s = snapshot?.state,
    run = s?.run;
  useEffect(() => {
    let active = true;
    if (accountId) {
      setBusy(true);
      request()
        .then((data) => {
          if (active) {
            offset.current = data.now - Date.now();
            setNow(data.now);
            setSnapshot(data);
            setError('');
          }
        })
        .catch((e) => {
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setBusy(false);
        });
    }
    return () => {
      active = false;
    };
  }, [accountId, refresh]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now() + offset.current), run || s?.warmUntil ? 250 : 30000);
    return () => clearInterval(timer);
  }, [!!run, !!s?.warmUntil]);
  async function send(action: Action) {
    if (!s || !snapshot || pending.current || busy || error) return false;
    pending.current = true;
    setBusy(true);
    try {
      const data = accountId
        ? await request({ revision: s.revision, action })
        : { state: transition(s, action, Date.now()), now: Date.now() };
      const next = data.state;
      if (!accountId) {
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          setTemporary(true);
        }
      }
      offset.current = data.now - Date.now();
      setNow(data.now);
      setSnapshot({ ...snapshot, ...data });
      if (action.type === 'answer' && next.run?.marks.length === 4) {
        const [clues, match, logic, debug] = next.run.marks.map((v) => (v ? 100 : 0));
        record(lookup(next.run.id)!.topic, {
          Recognition: match,
          Application: clues,
          Logic: logic,
          Debugging: debug,
        });
      }
      if (action.type === 'boss' && next.bosses.includes(action.node))
        record(lookup(duels[action.node].example)!.topic, { Efficiency: 100 });
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please reload your drill.');
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!s || error || busy) return;
    if (s.warmUntil && now >= s.warmUntil) void send({ type: 'exit' });
    else if (run?.deadline && !run.feedback && now >= run.deadline) void send({ type: 'answer', values: [] });
  }, [s, now, error, busy]);
  if (error)
    return (
      <div role="alert">
        {error}{' '}
        <button
          className={btn}
          disabled={busy}
          onClick={() => {
            if (accountId) setRefresh(refresh + 1);
            else {
              setSnapshot({ state: local(), now: Date.now() });
              setError('');
            }
          }}
        >
          Reload drill
        </button>
      </div>
    );
  if (!s || !snapshot) return <p role="status">Loading your drill…</p>;
  const warm = remaining(s.warmUntil, now);
  return (
    <section className="space-y-4 rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 [overflow-wrap:anywhere] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Brain Drill</h2>
          <p className="text-xs">
            {accountId
              ? snapshot.persistent
                ? 'Account saved · ' + snapshot.alias
                : 'Development session'
              : temporary
                ? 'Storage unavailable · session only'
                : 'Guest · saved on this browser'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm font-bold tabular-nums">
          <span>{s.xp} XP</span>
          <span>{s.today === dateKey(now) ? s.combo : 0} fast matches</span>
          <span>{s.lastDay >= dateKey(now - 86400000) ? s.streak : 0} day streak</span>
        </div>
      </header>
      {warm > 0 && (
        <div className="flex items-center justify-between rounded-lg bg-indigo-100 p-2 font-semibold text-indigo-950">
          Warmup · {Math.floor(warm / 60)}:{String(warm % 60).padStart(2, '0')}
          <button className={btn} disabled={busy} onClick={() => send({ type: 'exit' })}>
            End warmup
          </button>
        </div>
      )}
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        {run ? (
          <Stage key={run.id + '-' + run.stage} run={run} s={s} now={now} send={send} review={review} />
        ) : (
          <Lobby s={s} profile={profile} send={send} now={now} />
        )}
      </fieldset>
      {!run && snapshot.leaders && (
        <details className={panel}>
          <summary className="cursor-pointer font-semibold">
            Daily leaderboard · UTC · {s.today === dateKey(now) ? s.dailyXP : 0} XP today
          </summary>
          <p className="py-2 text-sm">
            Top ten accounts by daily drill XP. Refresh for the latest scores. Cached results can lag by 30
            seconds.
          </p>
          <button className={btn} disabled={busy} onClick={() => setRefresh(refresh + 1)}>
            Refresh scores
          </button>
          {!snapshot.leaders.length && <p>No scores yet today.</p>}
          <ol className="list-decimal pl-6">
            {snapshot.leaders.map((row) => (
              <li key={row.alias}>
                {row.alias}
                {row.alias === snapshot.alias ? ' (you)' : ''} · {row.xp} XP · {row.streak} days
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
function PracticeCatalog({
  s,
  start,
  now,
  weakness,
}: {
  s: Progress;
  start: (id: string) => void;
  now: number;
  weakness: Record<string, number>;
}) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('');
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(8);
  const passed = new Set(s.passed);
  const entries = catalogTopics.map((t) => {
    const ids = [t.topic + '-case', t.topic + '-review'];
    const done = ids.filter((id) => passed.has(id)).length;
    const review = s.reviews[t.node];
    const due = review && review.due <= now;
    const id = due
      ? ids.find((k) => k !== review.source)!
      : (ids.find((k) => !passed.has(k)) ??
        ids[Number((s.stats[ids[0]]?.last ?? 0) > (s.stats[ids[1]]?.last ?? 0))]);
    const stats = ids.map((k) => s.stats[k]).filter(Boolean);
    const count = stats.reduce((sum, r) => sum + r.count, 0);
    const score = count
      ? Math.round((25 * stats.reduce((sum, r) => sum + r.hits.reduce((v, n) => v + n, 0), 0)) / count)
      : null;
    return { ...t, id, done, due, review, score };
  });
  const matches = entries.filter(
    (t) =>
      (!group || t.group === group) &&
      (filter === 'all' || (filter === 'due' ? t.due : t.done < 2)) &&
      [t.label, t.search, t.topic, ...t.links.map((l) => l.title)]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  function mixed() {
    const priority = (t: (typeof entries)[number]) =>
      (t.due ? -1000 : 0) + t.done * 200 + (t.score ?? 0) - (weakness[t.topic] ?? 0) / 2;
    const sorted = [...matches].sort((a, b) => priority(a) - priority(b));
    const candidates = sorted.filter((t) => priority(t) === priority(sorted[0]));
    if (candidates.length) start(candidates[Math.floor(Math.random() * candidates.length)].id);
  }
  return (
    <section className={panel + ' space-y-3'}>
      <h3 className="text-lg font-bold">
        DSA practice library · {entries.filter((t) => t.done).length} / {entries.length} topics passed
      </h3>
      <p className="text-sm">
        Pass one round to cover a topic. Pass both to complete it. Mixed practice hides the topic and
        prioritizes due reviews and weaker skills.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          className={btn + ' min-w-0 max-w-full bg-transparent'}
          aria-label="Search drill library"
          placeholder="Topic or coding problem"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(8);
          }}
        />
        <select
          aria-label="Drill category"
          className={btn + ' max-w-full dark:bg-slate-900'}
          value={group}
          onChange={(e) => {
            setGroup(e.target.value);
            setLimit(8);
          }}
        >
          <option value="">All categories</option>
          {[...new Set(entries.map((t) => t.group))].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select
          aria-label="Drill status"
          className={btn + ' dark:bg-slate-900'}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setLimit(8);
          }}
        >
          <option value="all">All topics</option>
          <option value="todo">Incomplete</option>
          <option value="due">Due now</option>
        </select>
        <button className={primary} disabled={!matches.length} onClick={mixed}>
          Mixed practice
        </button>
      </div>
      <p role="status">
        {matches.length} topics · {entries.reduce((n, t) => n + t.done, 0)} / {catalog.length} library rounds
        passed
      </p>
      <div className="grid gap-2 md:grid-cols-2">
        {matches.slice(0, limit).map((t) => (
          <div className={panel + ' min-w-0 space-y-2'} key={t.topic}>
            <p className="text-xs">
              {t.group} · {t.done}/2 {t.score !== null ? ' · ' + t.score + '% accuracy' : ''}
            </p>
            <h4 className="font-bold">{t.search}</h4>
            {t.review && (
              <p className="text-sm">
                {t.due ? 'Review due' : 'Review ' + new Date(t.review.due).toLocaleDateString()} · Last miss ·{' '}
                {catalogByNode.get(t.review.chosen)?.label ?? 'Timed out'}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {['-case', '-review'].map((suffix) => {
                const id = t.topic + suffix;
                return (
                  <button key={id} className={btn} onClick={() => start(id)}>
                    {passed.has(id) ? '✓ ' : ''}
                    {suffix === '-review' ? 'Transfer' : 'Case'} · {t.label}
                    {t.due && id === t.id ? ' · due' : ''}
                  </button>
                );
              })}
            </div>
            {!!t.links.length && (
              <details>
                <summary className="cursor-pointer text-sm">Coding problems · {t.links.length}</summary>
                {t.links.map((l) => (
                  <a
                    key={l.id}
                    className="block py-1 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={l.url}
                  >
                    {l.title} · {l.difficulty}
                  </a>
                ))}
              </details>
            )}
          </div>
        ))}
      </div>
      {matches.length > limit && (
        <button className={btn} onClick={() => setLimit(limit + 8)}>
          Show more topics
        </button>
      )}
    </section>
  );
}

function Lobby({ s, profile, send, now }: { s: Progress; profile: Profile; send: Send; now: number }) {
  const [timed, setTimed] = useState(true);
  const weakness = Object.fromEntries(
    Object.entries(profile).map(([id, r]) => [id, 100 - accuracy(r.scores)]),
  );
  const next = recommend(s, now, weakness);
  const warm = s.warmUntil > now;
  const start = (id: string) => send({ type: 'start', id, timed });
  return (
    <>
      <div className="rounded-2xl bg-gradient-to-br from-indigo-950 to-indigo-800 p-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest">
          {dueProblem(s, now) ? 'Spaced review due' : 'Recommended practice'}
        </p>
        <h3 className="my-2 text-xl font-bold">
          {catalogByNode.has(next.node) ? 'Mixed DSA challenge' : next.problem_meta.title}
        </h3>
        <p className="mb-4 text-sm">
          Find the clues, match a pattern, assemble the steps and debug the trace. Pass with a correct match
          and at least 3 of 4 stages.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="rounded-xl bg-white px-4 py-3 font-bold text-indigo-900"
            onClick={() => start(next.id)}
          >
            Start drill
          </button>
          {!warm && (
            <>
              <button
                className={btn}
                onClick={() => send({ type: 'start', id: next.id, timed: true, warm: true })}
              >
                5-minute warmup
              </button>
              <label className="text-sm">
                <input type="checkbox" checked={!timed} onChange={(e) => setTimed(!e.target.checked)} />{' '}
                Untimed practice
              </label>
            </>
          )}
        </div>
      </div>
      <p className="text-sm">
        Timed stages give 10 XP per hit. Match in 8 seconds to build a combo worth up to 3× on the match. Only
        improvements to your daily best per problem earn more XP. Untimed stages earn no XP.
      </p>
      <details className="group">
        <summary className={btn + ' cursor-pointer'}>
          DSA practice library · {catalogTopics.length} topics
        </summary>
        <PracticeCatalog s={s} start={start} now={now} weakness={weakness} />
      </details>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-3">
          <h3 className="font-bold">
            Skill tree · {problems.filter((p) => s.passed.includes(p.id)).length} / {problems.length}
          </h3>
          {nodes.map((name, i) => {
            const open = unlocked(s, i),
              cleared = s.bosses.includes(i),
              r = s.reviews[i];
            return (
              <div className={panel} key={name}>
                <h4 className="flex items-center gap-2 font-bold">
                  {!open ? <Lock size={16} /> : cleared ? <Check size={16} /> : null}
                  {i + 1}. {name}
                </h4>
                {open ? (
                  <>
                    <div className="my-3 flex flex-wrap gap-2">
                      {problems
                        .filter((p) => p.node === i)
                        .map((p) => (
                          <button key={p.id} className={btn} onClick={() => start(p.id)}>
                            {s.passed.includes(p.id) ? '✓ ' : ''}
                            {p.problem_meta.title}
                          </button>
                        ))}
                    </div>
                    {r && (
                      <p className="mb-2 text-sm">
                        Last miss · {patterns[r.chosen] ?? 'Timed out'} ·{' '}
                        {r.due <= now ? 'Review due' : 'Review ' + new Date(r.due).toLocaleDateString()}
                      </p>
                    )}
                    {cleared ? (
                      <p className="text-sm">Duel won · 100 XP</p>
                    ) : ready(s, i) ? (
                      <Duel node={i} send={send} />
                    ) : (
                      <p className="text-xs">Pass all three to unlock the complexity duel.</p>
                    )}
                  </>
                ) : (
                  <p className="mt-1 text-sm">Win the {nodes[i - 1]} duel to unlock.</p>
                )}
              </div>
            );
          })}
        </div>
        <div>
          <Radar state={s} />
        </div>
      </div>
    </>
  );
}
function Radar({ state }: { state: Progress }) {
  const scores = nodes.map((_, i) => {
    const rows = problems
      .filter((p) => p.node === i)
      .map((p) => state.stats[p.id])
      .filter(Boolean);
    const total = rows.reduce((sum, r) => sum + r.count, 0);
    return total
      ? Math.round((25 * rows.reduce((sum, r) => sum + r.hits.reduce((a, b) => a + b, 0), 0)) / total)
      : null;
  });
  const point = (i: number, r: number) => [
    110 + r * Math.sin((i * 2 * Math.PI) / 5),
    110 - r * Math.cos((i * 2 * Math.PI) / 5),
  ];
  return (
    <div className={panel}>
      <h3 className="font-bold">First-attempt accuracy</h3>
      <svg
        viewBox="0 0 220 220"
        className="mx-auto max-w-64"
        role="img"
        aria-label="Accuracy across five skill nodes. Exact scores below."
      >
        {[20, 40, 60, 80].map((r) => (
          <polygon
            key={r}
            points={nodes.map((_, i) => point(i, r).join(',')).join(' ')}
            fill="none"
            stroke="currentColor"
            opacity=".2"
          />
        ))}
        <polygon
          points={scores.map((v, i) => point(i, (v ?? 0) * 0.8).join(',')).join(' ')}
          fill="#818cf8"
          fillOpacity=".35"
          stroke="#6366f1"
          strokeWidth="2"
        />
        {nodes.map((_, i) => {
          const [x, y] = point(i, 96);
          return (
            <text x={x} y={y + 5} key={i} textAnchor="middle" fill="currentColor">
              {i + 1}
            </text>
          );
        })}
      </svg>
      {nodes.map((n, i) => (
        <p className="flex justify-between gap-2 text-sm" key={n}>
          {i + 1}. {n}
          <b>{scores[i] === null ? '—' : scores[i] + '%'}</b>
        </p>
      ))}
      <p className="mt-3 text-xs">
        Skill tree rounds only, including practice. A dash means unattempted. Missed patterns return with new
        wording on days 1, 3 and 7.
      </p>
    </div>
  );
}
function Duel({ node, send }: { node: number; send: Send }) {
  const d = duels[node];
  const [pick, setPick] = useState(0);
  const cost = operations(pick);
  return (
    <div className="space-y-2">
      <h4 className="font-bold">Complexity duel · {d.goal}</h4>
      <p className="text-xs">Simulated work for 10,000 items · budget {budget.toLocaleString()} units</p>
      <progress
        className="w-full"
        max={budget}
        value={Math.min(budget, cost)}
        aria-label="Work budget used"
      />
      <p role="status">
        {cost.toLocaleString()} units ·{' '}
        {cost > budget ? 'Time limit exceeded' : pick === 1 ? 'Fits in linear time' : 'Fast but incorrect'}
      </p>
      {shuffled(3, node + 5).map((i) => (
        <button
          className={btn + ' block w-full text-left aria-pressed:ring-2'}
          aria-pressed={pick === i}
          key={i}
          onClick={() => setPick(i)}
        >
          {[d.slow, d.fast, d.trap][i]}
        </button>
      ))}
      {pick === 1 && <p>{d.why}</p>}
      <button className={primary} disabled={pick !== 1} onClick={() => send({ type: 'boss', node, pick })}>
        Claim duel · 100 XP
      </button>
    </div>
  );
}
function Trace({ p }: { p: Problem }) {
  const [at, setAt] = useState(0),
    [playing, setPlaying] = useState(false);
  const last = p.visualizer_frames.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      setPlaying(false);
      return;
    }
    const handle = setTimeout(() => setAt(at + 1), 1400);
    return () => clearTimeout(handle);
  }, [playing, at, last]);
  const frame = p.visualizer_frames[at];
  return (
    <div className={panel + ' space-y-3'}>
      <div className="flex flex-wrap gap-2">
        {p.cells.map((x, i) => (
          <div className="text-center" key={i}>
            <div
              className={
                'grid h-12 w-12 place-content-center rounded-lg border font-mono text-lg font-bold motion-safe:transition-colors ' +
                (frame.active.includes(i) ? 'bg-indigo-600 text-white' : '')
              }
            >
              {x}
            </div>
            <span className="text-xs">{i}</span>
          </div>
        ))}
      </div>
      <div aria-live="polite">
        <p className="font-mono text-sm font-bold">{frame.state}</p>
        <p>{frame.caption}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={btn}
          disabled={!at}
          onClick={() => {
            setPlaying(false);
            setAt(at - 1);
          }}
        >
          Back
        </button>
        <button
          className={btn}
          onClick={() => {
            if (at === last) setAt(0);
            setPlaying(!playing);
          }}
        >
          {playing ? 'Pause' : 'Play trace'}
        </button>
        <button
          className={btn}
          disabled={at === last}
          onClick={() => {
            setPlaying(false);
            setAt(at + 1);
          }}
        >
          Forward
        </button>
        <span>
          {at + 1} / {last + 1}
        </span>
      </div>
    </div>
  );
}

function Stage({
  s,
  run,
  send,
  now,
  review,
}: {
  s: Progress;
  run: Run;
  send: Send;
  now: number;
  review: Review;
}) {
  const p = lookup(run.id)!,
    stage = run.stage,
    feedback = run.feedback;
  const [selected, setSelected] = useState<number[]>([]);
  const [order, setOrder] = useState(() => shuffled(p.logic_blocks.length, run.started));
  const choices = useMemo(() => shuffled(4, run.started + 1), [run.started]);
  const [drag, setDrag] = useState<number | null>(null);
  const answer = (values: number[]) => send({ type: 'answer', values });
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= order.length) return;
    const a = order.slice();
    const [item] = a.splice(from, 1);
    a.splice(to, 0, item);
    setOrder(a);
  };
  const library = catalogByNode.get(p.node);
  const hit = run.marks.filter(Boolean).length;
  const picked = feedback?.answer ?? selected;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-black">
          {stage + 1}/4 · {stageNames[stage]}
        </h3>
        {!feedback && (
          <span className="font-mono font-bold" role="timer">
            {run.timed ? remaining(run.deadline, now) + 's' : 'Practice'}
          </span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1">
        {stageNames.map((name, i) => (
          <span
            key={name}
            aria-label={name}
            className={
              'h-2 rounded ' +
              (run.marks[i] === true
                ? 'bg-emerald-500'
                : run.marks[i] === false
                  ? 'bg-amber-500'
                  : i === stage
                    ? 'bg-indigo-500'
                    : 'bg-slate-200')
            }
          />
        ))}
      </div>
      {stage === 0 ? (
        <>
          <p>
            {library
              ? 'Select both technical clues. Ignore the setting and reporting requests.'
              : 'Select all phrases that determine the approach or constrain a valid solution. Ignore the setting and output instructions.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {p.clue_tokens.map(({ text }, i) => (
              <button
                key={i}
                className={
                  btn +
                  ' ' +
                  (feedback
                    ? target(p).includes(i)
                      ? 'bg-emerald-100 text-emerald-950'
                      : picked.includes(i)
                        ? 'bg-rose-100 text-rose-950'
                        : ''
                    : picked.includes(i)
                      ? 'bg-indigo-600 text-white'
                      : '')
                }
                aria-pressed={picked.includes(i)}
                disabled={!!feedback}
                onClick={() =>
                  setSelected(picked.includes(i) ? picked.filter((v) => v !== i) : [...picked, i])
                }
              >
                {text}
              </button>
            ))}
          </div>
          {!feedback && (
            <button className={primary} disabled={!selected.length} onClick={() => answer(selected)}>
              Check clues
            </button>
          )}
        </>
      ) : (
        <p className={panel}>
          {p.clue_tokens
            .filter((t) => !library || t.kind !== 'neutral')
            .map((t) => t.text)
            .join(library ? ' · ' : ' ')}
        </p>
      )}
      {stage === 1 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {choices.map((i) => {
            const o = p.pattern_options[i];
            return (
              <button
                className={
                  btn + ' p-4 text-left ' + (feedback && o.id === p.node ? 'ring-2 ring-emerald-500' : '')
                }
                key={o.id}
                disabled={!!feedback}
                onClick={() => answer([o.id])}
              >
                {o.label}
                {feedback && <span className="mt-2 block font-normal">{o.why}</span>}
              </button>
            );
          })}
        </div>
      )}
      {stage === 2 && (
        <>
          <p>
            Drag to reorder, or use the arrows.{' '}
            {library
              ? 'Reconstruct the lesson walkthrough in its reference order. Start with the setup, then follow the example or operations through to the result.'
              : 'Put setup before its first use and updates after the calculations they depend on.'}
          </p>
          {(feedback ? feedback.answer : order).map((id, i) => (
            <div
              key={id}
              draggable={!feedback}
              onDragStart={(e) => {
                setDrag(i);
                e.dataTransfer.setData('text/plain', String(i));
              }}
              onDragEnd={() => setDrag(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (drag !== null) move(drag, i);
                setDrag(null);
              }}
              className={
                panel + ' flex items-center gap-2 ' + (feedback && id !== i ? 'border-amber-500' : '')
              }
            >
              <GripVertical className="shrink-0" size={16} />
              <span className="flex-1 text-sm">
                {i + 1}. {p.logic_blocks[id]}
              </span>
              {!feedback && (
                <div className="flex flex-wrap gap-1">
                  <button
                    className={btn}
                    aria-label={'Move step ' + (i + 1) + ' up'}
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    className={btn}
                    aria-label={'Move step ' + (i + 1) + ' down'}
                    disabled={i === order.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>
              )}
            </div>
          ))}
          {!feedback && (
            <button className={primary} onClick={() => answer(order)}>
              Validate logic
            </button>
          )}
          {feedback && !feedback.ok && (
            <div>
              <h4 className="font-bold">
                {library ? 'Reference walkthrough' : 'Repaired sequence for the simulator'}
              </h4>
              <ol className="list-decimal pl-6">
                {p.logic_blocks.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}
      {stage === 3 && (
        <>
          <p>
            {p.repairs
              ? 'Which correction addresses this claim? ' + p.fault
              : library
                ? 'Study the reference trace. Which numbered claim below would break the method?'
                : 'One line of the corrected sequence has been changed. Step through the faulty run, then select the line responsible.'}
          </p>
          <Trace p={p} />
          <div className="grid gap-2">
            {(p.repairs ?? p.logic_blocks).map((v, i) => (
              <button
                key={i}
                className={btn + ' text-left ' + (feedback && i === p.bug ? 'ring-2 ring-emerald-500' : '')}
                disabled={!!feedback}
                onClick={() => answer([i])}
              >
                {i + 1}. {!p.repairs && i === p.bug ? p.fault : v}
              </button>
            ))}
          </div>
        </>
      )}
      {feedback && (
        <div className={panel + ' space-y-3'} role="status">
          <p className="font-bold">
            {feedback.expired ? 'Time expired' : feedback.ok ? 'Correct' : 'Review this step'}
          </p>
          <p>{feedback.detail}</p>
          {stage === 1 && run.combo > 0 && <p>Fast match · {Math.min(3, run.combo)}× match XP</p>}
          {stage === 3 && (
            <>
              <p className="font-bold">
                {p.problem_meta.title} · {hit}/4 · {hit >= 3 && run.marks[1] ? 'Passed' : 'Try again'} ·{' '}
                {p.problem_meta.complexity}
              </p>
              {library && (
                <p>
                  {library.search} · {p.problem_meta.tier}
                </p>
              )}
              <Debrief
                p={p}
                score={hit * 25}
                count={s.stats[p.id].count}
                review={review}
                close={() => send({ type: 'next' })}
              />
            </>
          )}
          <button className={primary} onClick={() => send({ type: 'next' })}>
            {stage === 3 ? (library ? 'Return to practice' : 'Return to skill tree') : 'Next stage'}
          </button>
        </div>
      )}
      {!s.warmUntil && (stage !== 3 || !feedback) && (
        <button className={btn} onClick={() => send({ type: 'exit' })}>
          Exit drill
        </button>
      )}
    </>
  );
}
function Debrief({
  p,
  score,
  count,
  review,
  close,
}: {
  p: Problem;
  score: number;
  count: number;
  review: Review;
  close: () => Promise<boolean>;
}) {
  const data = useMemo(() => {
    const query = p.clue_tokens
      .filter((t) => t.kind === 'pattern_trigger')
      .map((t) => t.text)
      .join(' ');
    const related = rankTopics(query)
      .filter((t) => t.track === 'DSA' && t.id !== p.topic)
      .slice(0, 2);
    const extra = extension(p.topic, count, score).find((t) => t.id === p.topic);
    const follow = extra ?? buildRounds(p.topic, count)[3];
    return { related, follow };
  }, [p, count, score]);
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  return (
    <>
      <details className="space-y-2">
        <summary className="cursor-pointer font-bold">Take a follow-up challenge · unscored</summary>
        <p>{data.follow.prompt}</p>
        {data.follow.options.length ? (
          data.follow.options.map((o) => (
            <button
              disabled={checked}
              className={btn + ' block text-left'}
              key={o}
              onClick={() => {
                setValue(o);
                setChecked(true);
              }}
            >
              {o}
            </button>
          ))
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setChecked(true);
            }}
          >
            <input
              className={btn + ' w-28 bg-transparent'}
              pattern="-?[0-9]+"
              required
              aria-label="Follow-up prediction"
              value={value}
              readOnly={checked}
              onChange={(e) => setValue(e.target.value)}
            />
            <button className={btn} disabled={checked}>
              Compare
            </button>
          </form>
        )}
        {checked && (
          <p>
            {value === data.follow.answer ? 'Correct' : 'Expected · ' + data.follow.answer} ·{' '}
            {data.follow.why}
          </p>
        )}
      </details>
      <p>Review the exact topic or explore a related search result.</p>
      <div className="flex flex-wrap gap-2">
        {[topics.find((t) => t.id === p.topic)!, ...data.related].map((t, i) => (
          <button
            key={t.id}
            className={btn}
            onClick={async () => {
              if (await close()) review(t.id);
            }}
          >
            {i ? 'Related' : 'Coach'} · {t.title}
          </button>
        ))}
      </div>
    </>
  );
}
