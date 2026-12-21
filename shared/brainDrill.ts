import { catalog, catalogByNode } from './brainCatalog';
import { nodes, problems, type Problem } from './brainProblems';
import { SPACED_REVISION_INTERVALS } from './masteryEngine';

export const stageNames = ['Keyword Hunter', 'Pattern Matcher', 'Logic Builder', 'Trace & Debug'];
export const seconds = [35, 15, 75, 60];
export const day = 86400000;
export const dateKey = (now: number) => new Date(now).toISOString().slice(0, 10);
const intervals = SPACED_REVISION_INTERVALS.slice(0, 3);
export type Review = { missedAt: number; due: number; step: number; source: string; chosen: number };
export type Run = {
  id: string;
  stage: number;
  started: number;
  deadline: number;
  timed: boolean;
  marks: boolean[];
  combo: number;
  feedback?: { ok: boolean; expired: boolean; detail: string; answer: number[] };
};
export type Progress = {
  revision: number;
  xp: number;
  combo: number;
  bestCombo: number;
  streak: number;
  lastDay: string;
  today: string;
  dailyXP: number;
  credited: Record<string, number>;
  passed: string[];
  bosses: number[];
  stats: Record<string, { count: number; hits: number[]; last: number }>;
  reviews: Record<number, Review>;
  warmUntil: number;
  run?: Run;
};
export function initial(): Progress {
  return {
    revision: 0,
    xp: 0,
    combo: 0,
    bestCombo: 0,
    streak: 0,
    lastDay: '',
    today: '',
    dailyXP: 0,
    credited: {},
    passed: [],
    bosses: [],
    stats: {},
    reviews: {},
    warmUntil: 0,
  };
}
export type Action =
  | { type: 'start'; id: string; timed: boolean; warm?: boolean }
  | { type: 'answer'; values: number[] }
  | { type: 'next' }
  | { type: 'exit' }
  | { type: 'boss'; node: number; pick: number };
export const unlocked = (s: Progress, node: number) =>
  catalogByNode.has(node) || node === 0 || s.bosses.includes(node - 1);
export const ready = (s: Progress, node: number) =>
  !!nodes[node] &&
  unlocked(s, node) &&
  problems.filter((p) => p.node === node).every((p) => s.passed.includes(p.id));
const all = [...problems, ...catalog];
const index = new Map(all.map((p) => [p.id, p]));
export const lookup = (id: string) => index.get(id);
export const target = (p: Problem) => p.clue_tokens.flatMap((c, i) => (c.kind === 'neutral' ? [] : [i]));
export const firstBreak = (order: number[]) => order.findIndex((v, i) => v !== i);
export function shuffled(length: number, seed: number) {
  const a = Array.from({ length }, (_, i) => i);
  let v = (seed ^ 0x51a4ba2d) >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    const j = v % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (firstBreak(a) === -1) a.push(a.shift()!);
  return a;
}
export const duels = [
  {
    example: 'receipts',
    goal: 'Detect a duplicate in an unsorted stream.',
    slow: 'Compare each item with every earlier one',
    fast: 'Check and insert in a hash set',
    trap: 'Compare only adjacent arrivals',
    why: 'Earlier equal keys can be far apart. A set gives expected constant work per item.',
  },
  {
    example: 'fare',
    goal: 'Find a pair summing to a target in sorted prices.',
    slow: 'Try every pair',
    fast: 'Compare opposite ends and discard one end',
    trap: 'Check neighboring prices only',
    why: 'Sorted order proves an entire endpoint impossible after each miss.',
  },
  {
    example: 'sales',
    goal: 'Find the largest sum over exactly n/2 consecutive days.',
    slow: 'Rescan each window',
    fast: 'Subtract the outgoing day and add the incoming one',
    trap: 'Keep only the largest individual day',
    why: 'Consecutive windows share all but two contributions.',
  },
  {
    example: 'stations',
    goal: 'Find the nearest station for each vertex on a connected unit-cost tree with n/2 stations.',
    slow: 'Traverse the entire tree from every station',
    fast: 'Enqueue all stations at depth zero in one BFS',
    trap: 'Run a single search from only the first station',
    why: 'The first arriving wave wins. One traversal covers the tree.',
  },
  {
    example: 'loot',
    goal: 'Maximize the sum of nonadjacent rewards.',
    slow: 'For each ending position scan all earlier legal endings',
    fast: 'Carry the best two prefix optima and compare take versus skip',
    trap: 'Take the largest reward first and delete both neighbors',
    why: 'For [4,5,4] greedy gives 5 instead of 8. A saved prefix optimum replaces the inner scan.',
  },
];
export const operations = (pick: number, n = 10000) => (pick === 0 ? n * n : pick === 1 ? 4 * n : n);
export const budget = 100000;
export function dueProblem(s: Progress, now: number) {
  for (const r of Object.values(s.reviews)
    .filter((r) => r.due <= now)
    .sort((a, b) => a.due - b.due)) {
    const node = lookup(r.source)?.node;
    const family = all.filter((p) => p.node === node && p.id !== r.source);
    if (family.length) return family[r.step % family.length];
  }
}
export function recommend(s: Progress, now: number, weakness: Record<string, number> = {}) {
  const due = dueProblem(s, now);
  if (due) return due;
  const available = problems.filter((p) => unlocked(s, p.node));
  if (problems.every((p) => s.passed.includes(p.id)))
    available.push(...catalog.filter((p) => !p.repairs || s.passed.includes(p.topic + '-case')));
  const priority = (p: Problem) => {
    const row = s.stats[p.id];
    const score = row ? row.hits.reduce((a, b) => a + b, 0) / (4 * row.count) : 0;
    return (s.passed.includes(p.id) ? 2 : 0) + score - (weakness[p.topic] ?? 0) / 200;
  };
  return available.sort(
    (a, b) => priority(a) - priority(b) || (s.stats[a.id]?.last ?? 0) - (s.stats[b.id]?.last ?? 0),
  )[0];
}
function schedule(s: Progress, p: Problem, ok: boolean, chosen: number, now: number) {
  const r = s.reviews[p.node];
  if (!ok) {
    s.reviews[p.node] = { source: p.id, chosen, missedAt: now, due: now + intervals[0] * day, step: 0 };
  } else if (r && now >= r.due && r.source !== p.id) {
    const step = r.step + 1;
    if (step >= intervals.length) delete s.reviews[p.node];
    else s.reviews[p.node] = { ...r, step, due: Math.max(now + day, r.missedAt + intervals[step] * day) };
  }
}
function award(s: Progress, key: string, value: number, now: number) {
  const extra = Math.max(0, value - (s.credited[key] ?? 0));
  if (!extra) return;
  s.credited[key] = value;
  s.xp += extra;
  s.dailyXP += extra;
  if (s.lastDay !== s.today) {
    s.streak = s.lastDay === dateKey(now - day) ? s.streak + 1 : 1;
    s.lastDay = s.today;
  }
}
function requireValid(valid: unknown): asserts valid {
  if (!valid) throw new Error('Invalid or expired drill action');
}
export function transition(prev: Progress, action: Action, now: number): Progress {
  const s = structuredClone(prev);
  s.revision++;
  if (s.today !== dateKey(now)) {
    s.today = dateKey(now);
    s.dailyXP = 0;
    s.credited = {};
    s.combo = 0;
  }
  if (s.warmUntil && now >= s.warmUntil) {
    s.warmUntil = 0;
    if (s.run) {
      delete s.run;
      s.combo = 0;
      return s;
    }
  }
  const run = s.run;
  if (action.type === 'exit') {
    if (run) s.combo = 0;
    delete s.run;
    s.warmUntil = 0;
    return s;
  }
  if (action.type === 'boss') {
    const { node, pick } = action;
    requireValid(
      !run &&
        Number.isInteger(node) &&
        nodes[node] &&
        ready(s, node) &&
        !s.bosses.includes(node) &&
        [0, 1, 2].includes(pick),
    );
    if (pick === 1 && operations(pick) <= budget) {
      s.bosses.push(node);
      award(s, 'boss' + node, 100, now);
    }
    return s;
  }
  if (action.type === 'start') {
    const p = lookup(action.id);
    requireValid(
      !run &&
        p &&
        unlocked(s, p.node) &&
        typeof action.timed === 'boolean' &&
        (action.warm === undefined || typeof action.warm === 'boolean'),
    );
    if (action.warm && !s.warmUntil) s.warmUntil = now + 300000;
    const timed = !!s.warmUntil || action.timed;
    s.run = {
      id: p.id,
      stage: 0,
      started: now,
      deadline: timed ? now + seconds[0] * 1000 : 0,
      timed,
      marks: [],
      combo: 0,
    };
    return s;
  }
  requireValid(run);
  const p = lookup(run.id)!;
  if (action.type === 'next') {
    requireValid(run.feedback);
    if (run.stage === 3) {
      delete s.run;
      return s;
    }
    run.stage++;
    run.started = now;
    run.deadline = run.timed ? now + seconds[run.stage] * 1000 : 0;
    delete run.feedback;
    return s;
  }
  requireValid(action.type === 'answer' && !run.feedback);
  const values = action.values;
  requireValid(
    Array.isArray(values) &&
      values.length <= Math.max(p.clue_tokens.length, p.logic_blocks.length) &&
      values.every(Number.isInteger) &&
      new Set(values).size === values.length,
  );
  const expired = run.timed && now >= run.deadline;
  const stage = run.stage;
  let ok = false,
    detail = '';
  if (stage === 0) {
    requireValid(values.every((i) => !!p.clue_tokens[i]));
    const wanted = target(p);
    ok = values.length === wanted.length && wanted.every((v) => values.includes(v));
    detail = 'Decisive phrases · ' + wanted.map((i) => p.clue_tokens[i].text).join(' / ');
  } else if (stage === 1) {
    const choice = p.pattern_options.find((o) => o.id === values[0]);
    requireValid(expired || (values.length === 1 && choice));
    ok = !expired && values[0] === p.node;
    detail =
      (!expired && choice && !ok ? choice.why + ' ' : '') +
      p.pattern_options[0].label +
      ' · ' +
      p.pattern_options[0].why;
    if (run.timed) {
      s.combo = ok && now - run.started <= 8000 ? s.combo + 1 : 0;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      run.combo = s.combo;
    }
    schedule(s, p, ok, expired ? -1 : values[0], now);
  } else if (stage === 2) {
    requireValid(
      expired ||
        (values.length === p.logic_blocks.length && values.every((v) => v >= 0 && v < p.logic_blocks.length)),
    );
    const pos = firstBreak(values);
    const library = catalogByNode.has(p.node);
    ok = pos === -1;
    detail = expired
      ? 'Study the corrected order before continuing.'
      : ok
        ? library
          ? 'Walkthrough reconstructed.'
          : 'Every dependency is satisfied.'
        : (library ? 'First difference from the walkthrough at step ' : 'First broken dependency at step ') +
          (pos + 1) +
          '. Expected “' +
          p.logic_blocks[pos] +
          '” before “' +
          p.logic_blocks[values[pos]] +
          '”.';
  } else {
    requireValid(
      expired || (values.length === 1 && values[0] >= 0 && values[0] < (p.repairs ?? p.logic_blocks).length),
    );
    ok = values[0] === p.bug;
    detail =
      (p.repairs ? 'Repair ' : catalogByNode.has(p.node) ? 'Faulty claim ' : 'Line ') +
      (p.bug + 1) +
      ' · ' +
      p.repair;
  }
  ok = ok && !expired;
  run.marks.push(ok);
  run.feedback = { ok, expired, detail, answer: expired ? [] : values };
  if (stage === 3) {
    const row = s.stats[p.id] ?? { count: 0, hits: [0, 0, 0, 0], last: 0 };
    row.count++;
    row.last = now;
    run.marks.forEach((v, i) => (row.hits[i] += Number(v)));
    s.stats[p.id] = row;
    const hits = run.marks.filter(Boolean).length;
    if (hits >= 3 && run.marks[1] && !s.passed.includes(p.id)) s.passed.push(p.id);
    if (run.timed) award(s, p.id, hits * 10 + 10 * Math.max(0, Math.min(3, run.combo) - 1), now);
  }
  return s;
}
