import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';
import router from '../../server/routes/learningEngineRoutes.ts';
import { lessons } from '../../src/features/start/lessons.ts';

test('the HTTP learning routes enforce sign-in, return no keys and grade every lesson through requireAuth', async (t) => {
  // Keep the real authentication middleware. Only the upstream identity response is simulated.
  const app = express();
  app.use(express.json());
  app.get('/auth/v1/user', (req, res) => {
    if (req.headers.authorization !== 'Bearer local-learner')
      return res.status(401).json({ message: 'Test session expired' });
    res.json({ id: 'learner', user_metadata: {} });
  });
  app.use('/api/learning', router);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const vars = { SUPABASE_URL: base, SUPABASE_ANON_KEY: 'local-only' };
  for (const [key, value] of Object.entries(vars)) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (old === undefined) delete process.env[key];
      else process.env[key] = old;
    });
  }
  const call = (id, body, token = 'local-learner') =>
    fetch(base + '/api/learning/start/' + id + '/checks', {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify(body),
    });
  for (const body of [undefined, { question: 0, choice: 0 }]) {
    assert.equal((await call('loops', body, null)).status, 401);
    assert.equal((await call('loops', body, 'expired')).status, 401);
  }
  assert.equal((await call('unknown')).status, 404);
  assert.equal((await call('loops', { choice: 2, question: 1 })).status, 400);
  for (const { id } of lessons) {
    const r = await call(id);
    assert.equal(r.status, 200, id);
    const { questions } = await r.json();
    assert.equal(questions.length, 2);
    for (const [question, q] of questions.entries()) {
      assert.deepEqual(Object.keys(q).sort(), ['options', 'prompt']);
      const results = [];
      for (const choice of [0, 1]) {
        const answer = await call(id, { question, choice });
        assert.equal(answer.status, 200, id);
        const feedback = await answer.json();
        assert.ok(feedback.explanation);
        results.push(feedback.correct);
      }
      assert.deepEqual(results.sort(), [false, true]);
    }
  }
});
