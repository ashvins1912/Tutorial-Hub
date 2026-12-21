import profile from '../../server/routes/profileRoutes.ts';
import { exerciseArchives } from './profile-archives.mjs';
import { catalog } from '../../shared/brainCatalog.ts';
import { target } from '../../shared/brainDrill.ts';
import brainRouter from '../../server/routes/brainDrillRoutes.ts';
import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import express from 'express';
import mongoose from 'mongoose';
import { connectMongo } from '../../server/db/connectMongo.ts';
import router from '../../server/routes/learningEngineRoutes.ts';
import { scenarios } from '../../server/data/workshopChecks.ts';
import { advance } from '../../server/routes/workshopRoutes.ts';
import { DSA28_PATTERNS } from '../../src/data/dsa28Patterns.ts';

// Hand-computed expectations in input order 4..9. These are independent of the generator.
const expected = {
  'hashmap-hashset-lookup': [10, 12, 14, 16, 18, 20],
  'prefix-sum-difference-array': [3, 4, 5, 6, 7, 8],
  'two-pointers-opposite-ends': [4, 5, 6, 7, 8, 9],
  'two-pointers-same-direction': [5, 6, 7, 8, 9, 10],
  'fixed-sliding-window': [9, 10, 11, 12, 13, 14],
  'dynamic-sliding-window': [4, 5, 6, 7, 8, 9],
  'kadanes-algorithm': [7, 8, 9, 10, 11, 12],
  'cyclic-sort': [3, 4, 5, 6, 7, 8],
  'merge-intervals': [6, 7, 8, 9, 10, 11],
  'matrix-traversal-simulation': [8, 10, 12, 14, 16, 18],
  'fast-slow-pointers': [4, 5, 6, 7, 8, 9],
  'in-place-linked-list-reversal': [4, 5, 6, 7, 8, 9],
  'monotonic-stack': [4, 5, 6, 7, 8, 9],
  'monotonic-deque': [4, 5, 6, 7, 8, 9],
  'modified-binary-search': [4, 5, 6, 7, 8, 9],
  'binary-search-on-answer': [4, 5, 6, 7, 8, 9],
  'top-k-elements-heap': [5, 6, 7, 8, 9, 10],
  'two-heaps': [5, 6, 7, 8, 9, 10],
  'k-way-merge': [4, 5, 6, 7, 8, 9],
  'tree-dfs': [4, 5, 6, 7, 8, 9],
  'tree-bfs': [5, 6, 7, 8, 9, 10],
  'trie-prefix-tree': [5, 6, 7, 8, 9, 10],
  'graph-bfs-multi-source': [4, 5, 6, 7, 8, 9],
  'topological-sort': [2, 3, 4, 5, 6, 7],
  'union-find-disjoint-set': [2, 3, 4, 5, 6, 7],
  'shortest-path-weighted': [6, 7, 8, 9, 10, 11],
  backtracking: [12, 20, 30, 42, 56, 72],
  'dynamic-programming': [5, 6, 7, 8, 9, 10],
};
test('28 workshops each offer six distinct inputs with checked answers and rationales', () => {
  const keys = DSA28_PATTERNS.map((p) => p.id).sort();
  assert.deepEqual(Object.keys(scenarios).sort(), keys);
  assert.deepEqual(Object.keys(expected).sort(), keys);
  const prompts = new Set();
  for (const id of keys)
    for (let i = 0; i < 6; i++) {
      const [prompt, answer, calculation, principle, misconception, explanation] = scenarios[id](i + 4);
      assert.equal(answer, expected[id][i], id);
      assert.notEqual(principle, misconception);
      for (const text of [prompt, calculation, principle, misconception, explanation])
        assert.ok(text.length > 20, text);
      prompts.add(prompt);
    }
  assert.equal(prompts.size, 168);
});

test('an early repeat never advances delayed recall and a miss shortens the review interval', () => {
  const day = 86400000;
  let p = advance(undefined, 2, 0);
  assert.equal(p.due, day);
  assert.equal(advance(p, 2, day - 1).due, day);
  for (const days of [3, 7, 14, 30, 30]) {
    const now = p.due;
    p = advance(p, 2, now);
    assert.equal(p.due, now + days * day);
    assert.equal(advance(p, 1, now).due, now + day);
  }
});

const port = process.env.WORKSHOP_TEST_MONGO_PORT;
test(
  'authenticated scoring, isolation, replay protection and persistence with ' +
    (port ? 'local MongoDB' : 'development storage'),
  async (t) => {
    const app = express();
    app.use(express.json());
    app.get('/auth/v1/user', (req, res) => {
      if (!['Bearer first', 'Bearer second'].includes(req.headers.authorization)) return res.sendStatus(401);
      res.json({ id: req.headers.authorization.slice(7) });
    });
    app.use('/api/learning', router);
    app.use('/api/profile', profile);
    app.use('/api/dsa-games/brain', brainRouter);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    process.env.SUPABASE_URL = base;
    process.env.SUPABASE_ANON_KEY = 'testing';
    if (port) {
      assert.match(port, /^\d+$/);
      process.env.MONGODB_URI = 'mongodb://127.0.0.1:' + port + '/workshop_' + randomUUID();
      assert.ok(await connectMongo());
      t.after(() => mongoose.disconnect());
    }
    await t.test('Private archive validation and storage lifecycle', () => exerciseArchives(base, Boolean(port)));
    const drill = (body, user = 'first') =>
      fetch(base + '/api/dsa-games/brain', {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: 'Bearer ' + user, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    assert.equal((await drill(undefined, 'expired')).status, 401);
    const fresh = await (await drill()).json();
    assert.equal(fresh.state.revision, 0);
    const start = { revision: 0, action: { type: 'start', id: 'receipts', timed: false }, xp: 9999 };
    const race = await Promise.all([drill(start), drill(start)]);
    assert.deepEqual(race.map((r) => r.status).sort(), [200, 409]);
    assert.equal((await drill({ revision: 1, action: { type: 'next' } })).status, 400);
    const grade = await (
      await drill({ revision: 1, action: { type: 'answer', values: [], ok: true } })
    ).json();
    assert.equal(grade.state.run.feedback.ok, false);
    assert.equal(grade.state.xp, 0);
    const other = await (await drill(undefined, 'second')).json();
    assert.notEqual(other.alias, fresh.alias);
    assert.equal(other.state.revision, 0);
    assert.equal((await (await drill()).json()).state.revision, 2);
    // Exercise server scoring and the public projection independently of the browser.
    let revision = 2;
    async function act(action) {
      const response = await drill({ revision, action, xp: 9999 });
      assert.equal(response.status, 200);
      revision++;
      return (await response.json()).state;
    }
    await act({ type: 'exit' });
    await act({ type: 'start', id: 'receipts', timed: true });
    for (const values of [[1, 3, 5], [0], [0, 1, 2, 3], [2]]) {
      await act({ type: 'answer', values });
      await act({ type: 'next' });
    }
    const board = await (await drill(undefined, 'second')).json();
    assert.deepEqual(board.leaders, [{ alias: fresh.alias, xp: 40, streak: 1 }]);
    assert.equal(board.state.xp, 0);
    const advanced = catalog.find((p) => p.id === 'algo:fenwick-tree-bit-review');
    await act({ type: 'start', id: advanced.id, timed: false });
    for (const values of [
      target(advanced),
      [advanced.node],
      advanced.logic_blocks.map((_, i) => i),
      [advanced.bug],
    ]) {
      await act({ type: 'answer', values });
      await act({ type: 'next' });
    }
    const saved = await (await drill()).json();
    assert.deepEqual(saved.state.stats[advanced.id].hits, [1, 1, 1, 1]);
    assert.equal(saved.state.xp, 40);
    assert.deepEqual(saved.state.passed, ['receipts', advanced.id]);
    const call = async (id, body, user = 'first') => {
      const r = await fetch(base + '/api/learning/workshops/' + id + '/' + (body ? 'grade' : 'open'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + user },
        body: JSON.stringify(body ?? {}),
      });
      return { status: r.status, data: await r.json() };
    };
    assert.equal((await call('constructor')).status, 404);
    assert.equal((await call('backtracking', undefined, 'expired')).status, 401);
    assert.equal((await call('backtracking', {}, 'expired')).status, 401);
    for (const [id, generate] of Object.entries(scenarios)) {
      const open = await call(id);
      assert.equal(open.status, 200);
      const { token, prompt, options, persistent } = open.data;
      assert.deepEqual(Object.keys(open.data).sort(), ['options', 'persistent', 'prompt', 'token']);
      assert.equal(persistent, Boolean(port));
      const index = [4, 5, 6, 7, 8, 9].findIndex((i) => generate(i)[0] === prompt);
      const [, value, , rule] = generate(index + 4);
      const choice = options.indexOf(rule);
      const body = { token, value, choice };
      assert.equal((await call(id, body, 'second')).status, 409);
      assert.equal((await call(id, { ...body, choice: 2 })).status, 400);
      assert.equal((await call(id, { token, score: 2 })).status, 400);
      assert.equal((await call(id)).data.token, token);
      const submissions = await Promise.all([call(id, body), call(id, body)]);
      assert.deepEqual(submissions.map((s) => s.status).sort(), [200, 409]);
      const { data } = submissions.find((s) => s.status === 200);
      assert.equal(data.progress.last, 2);
      assert.equal(data.progress.attempts, 1);
      assert.equal(data.answer, expected[id][index]);
      const again = (await call(id)).data;
      assert.notEqual(again.prompt, prompt);
      const wrong = await call(id, {
        token: again.token,
        value: 999,
        choice: 1 - again.options.indexOf(rule),
        score: 2,
      });
      assert.equal(wrong.data.progress.last, 0);
      assert.equal(wrong.data.progress.best, 2);
      assert.equal(wrong.data.progress.attempts, 2);
      assert.ok(wrong.data.explanation && wrong.data.calculation);
      assert.equal((await call(id, undefined, 'second')).data.progress, undefined);
    }
    if (port) {
      await mongoose.disconnect();
      assert.ok(await connectMongo());
    }
    const seen = new Set();
    for (let i = 0; i < 10; i++) {
      const q = (await call('tree-bfs')).data;
      assert.equal(q.progress.attempts, 2 + i);
      const r = await call('tree-bfs', { token: q.token, choice: 0, value: 1 });
      if (i >= 4) seen.add(q.prompt);
      assert.equal(r.status, 200);
    }
    assert.equal(seen.size, 6);
  },
);
