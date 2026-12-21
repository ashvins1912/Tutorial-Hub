import test from 'node:test';
import assert from 'node:assert/strict';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import { switchBank } from '../data/patternDrills';
import { deck } from '../data/interviewDeck';
import { topics } from './coach';
import { missions, round, strategyScores } from './interviewGames';

test('60 implementation links are separate from the core pattern and switch lists', () => {
  const old = new Set([
    ...DSA28_PATTERNS.flatMap((p) => p.problems.map((q) => Number(q.leetcodeNumber))),
    ...switchBank.map((c) => c.number),
  ]);
  const ids = new Set(topics.map((t) => t.id));
  assert.equal(old.size, 211);
  assert.equal(deck.length, 60);
  assert.equal(deck.filter((c) => c.site === 'LeetCode').length, 36);
  assert.equal(new Set(deck.map((c) => c.site + c.number)).size, 60);
  assert.equal(new Set(deck.map((c) => c.url)).size, 60);
  assert.equal(new Set(deck.map((c) => c.question)).size, 60);
  assert.equal(new Set(missions.map((m) => m.topic)).size, 12);
  for (const c of deck) {
    assert.ok(ids.has(c.review ?? c.topic), c.name);
    assert.ok(
      missions.some((m) => m.topic === c.topic),
      c.name,
    );
    if (c.site === 'CSES') assert.equal(c.url, 'https://cses.fi/problemset/task/' + c.number + '/');
    else {
      assert.ok(!old.has(c.number), c.name);
      assert.match(c.url, /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/(description\/)?$/);
    }
    assert.ok(c.why && c.move && c.question);
  }
});
test('Counterexample and trace checks for 12 topics across 500 seeds each', () => {
  for (const [index, m] of missions.entries()) {
    const seen = new Set<string>();
    for (let seed = 0; seed < 500; seed++) {
      const run = round(index, seed);
      assert.ok(run, m.title + ' ' + seed);
      assert.equal(run.cards.length, 5);
      assert.ok(run.cards.every((c) => c.topic === m.topic && run.moves.includes(c.move)));
      assert.equal(run.cases.filter((c) => c.faulty !== c.expected).length, 1);
      for (const c of run.cases) {
        seen.add(c.input);
        assert.equal(c.expected, c.reference);
        assert.ok(c.steps.length >= 2 && c.steps.every(([q, n, w]) => q && Number.isSafeInteger(n) && w));
        assert.equal(c.steps[c.steps.length - 1][1], c.expected);
      }
    }
    assert.ok(seen.size >= 6, m.title);
    assert.deepEqual(round(index, 7), round(index, 7));
  }
  assert.throws(() => round(-1, 0));
  assert.throws(() => round(0, NaN));
});
test('Strategy answers are credited to their own techniques and partial sets are unscored', () => {
  const { cards } = round(7, 1)!;
  const answers = cards.map((c) => (c.review ? 'wrong' : c.move));
  assert.deepEqual(strategyScores(cards, answers.slice(1)), {});
  assert.deepEqual(strategyScores(cards, answers), {
    'algo:dijkstra-shortest-path': 100,
    'algo:zero-one-bfs': 0,
    'pattern:dynamic-programming': 0,
  });
  const basic = round(0, 1)!.cards;
  assert.equal(
    strategyScores(
      basic,
      basic.map((c, i) => (i ? c.move : 'wrong')),
    )[missions[0].topic],
    80,
  );
});
