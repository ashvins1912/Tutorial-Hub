import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import test from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { labs, sample } from './advanced';
import { executeFixture } from './sqlExecution';
import { SQL_GAME_CHALLENGES as sql } from '../data/sqlChallenges';
import { deepEqualValues } from './codeSandboxRunner';
import { answerIndex, buildFullAppQuizDeck } from './fullContentGameBuilder';
import { topics, destination } from './coach';
import { drills } from './coachDrills';
import { getContentLinkForChallenge } from '../data/contentGameLinks';

test('Every catalog entry has exactly one canonical card and agrees with coach routing', () => {
  for (const pattern of DSA28_PATTERNS) {
    for (const problem of pattern.problems) assert.equal(problem.patternId, pattern.id, problem.title);
  }
  const cards = buildFullAppQuizDeck();
  assert.equal(new Set(cards.map((q) => q.prompt)).size, cards.length);
  for (const t of topics) {
    const route = destination(t.id);
    assert.deepEqual(
      [t.linkedGameMode, t.linkedChallengeId, t.linkedScenarioId, t.linkedSqlId],
      [route.mode, route.challengeId, route.scenarioId, route.sqlId],
      t.id,
    );
    const found = cards.filter((q) => q.sourceRefId === t.id);
    assert.equal(found.length, 1, t.id);
    assert.equal(found[0].domain, t.track, t.id);
  }
  for (const q of cards) {
    assert.ok(q.options[q.correctIndex]?.trim(), q.id);
    assert.equal(new Set(q.options.map((x) => x.trim().toLowerCase())).size, q.options.length, q.id);
    for (const text of [q.prompt, ...q.options, q.explanation])
      assert.ok(text.trim() && !text.endsWith('…'), q.id);
  }
  assert.throws(() => answerIndex([0, 0], Boolean));
  assert.throws(() => answerIndex([1, 1], Boolean));
  assert.equal(
    getContentLinkForChallenge({ id: 'import', pattern: 'Prefix Tree', title: 'Tree' }).algorithmId,
    'trie-prefix-autocomplete',
  );
  assert.equal(
    getContentLinkForChallenge({ id: 'import', pattern: 'unknown', title: 'Subarray sum' }).algorithmId,
    undefined,
  );
  assert.equal(drills('sd30:sd30-cdn', 0, 75, {}).filter((t) => t.practiceOnly).length, 2);
});
test('JavaScript judge checks shape, multiplicity and scalar types', () => {
  assert.equal(deepEqualValues({ 0: 1 }, [1]), false);
  assert.equal(deepEqualValues(Array(2), [1, 2]), false);
  assert.equal(deepEqualValues([2, 2], [1, 2], true), false);
  assert.equal(deepEqualValues(['2', 1], [1, 2], true), false);
  assert.equal(deepEqualValues([[2], [1]], [[1], [2]], true), true);
});
test('SQLite runs references and rejects superficially matching wrong results', async () => {
  const SQL = await initSqlJs();
  for (const c of sql) {
    const result = executeFixture(SQL, c, c.optimalSql);
    assert.ok(result.passed, c.id);
    if (c.expectedRows) {
      assert.deepEqual(result.resultHeaders, c.expectedHeaders);
      assert.deepEqual(result.resultRows?.slice().sort(), c.expectedRows.slice().sort());
    }
    assert.equal(executeFixture(SQL, c, c.optimalSql + ' SELECT 1;').passed, false);
  }
  for (const [i, query] of [
    [0, sql[0].optimalSql.replace('INT NOT NULL REFERENCES', 'INT REFERENCES')],
    [1, sql[1].optimalSql.replace(';', " WHERE status='paid';")],
    [2, sql[2].optimalSql.replace(';', ' OR 1=1;')],
    [3, sql[3].optimalSql.replace('>= 1000', '> 1000')],
    [4, sql[4].optimalSql.replace('c.id, c.name', 'c.name')],
    [5, sql[5].optimalSql.replace('WHERE rnk = 1', "WHERE rnk = 1 AND name != 'Tara'")],
  ] as const) {
    const result = executeFixture(SQL, sql[i], query);
    assert.equal(result.passed, false, query);
    assert.equal(result.resultRows, undefined);
    if (i === 5) assert.match(result.warnings.join(' '), /boundary/);
  }
});
for (const lab of labs)
  test(lab.title + ' agrees with reference on 1,000 seeds', () => {
    assert.ok(topics.some((t) => t.id === lab.topic));
    for (let i = 0; i < 1000; i++) {
      const exercise = sample(lab, i);
      assert.ok(exercise?.trace.length, String(i));
    }
  });
