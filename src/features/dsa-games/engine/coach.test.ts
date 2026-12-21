import test from 'node:test';
import assert from 'node:assert/strict';
import {
  accuracy,
  destination,
  interview,
  missions,
  observe,
  parseProfile,
  prioritize,
  quizFor,
  quizTopic,
  rankTopics,
  topics,
  variantFor,
} from './coach';
import { drills } from './coachDrills';
import { buildFullAppQuizDeck } from './fullContentGameBuilder';
import { ALL_SYSTEM_CRISIS_SCENARIOS } from '../data/allSystemDesignScenarios';
import { DSA_GAME_CHALLENGES } from '../data/challenges';
import { SQL_GAME_CHALLENGES } from '../data/sqlChallenges';

const id = topics[0].id;
test('Every topic has a focused quiz and a real destination, including frontier algorithms', () => {
  const ids = new Set(topics.map((t) => t.id));
  const games = [...DSA_GAME_CHALLENGES, ...SQL_GAME_CHALLENGES, ...ALL_SYSTEM_CRISIS_SCENARIOS];
  for (const game of games) assert.ok(ids.has(missions[game.id]), game.id);
  for (const q of buildFullAppQuizDeck()) assert.ok(ids.has(quizTopic(q.sourceRefId!)), q.id);
  for (const topic of topics) {
    assert.ok(quizFor(topic.id), topic.id);
    const dest = destination(topic.id);
    if (dest.mode === 'quiz') assert.equal(dest.quizDomain, topic.track);
    else assert.ok(games.some((g) => g.id === (dest.sqlId || dest.challengeId || dest.scenarioId)));
  }
  assert.equal(destination('algo:bellman-ford').mode, 'arcade');
  assert.equal(destination('algo:sliding-window').challengeId, 'longest-unique-substring');
});
test('Complete adaptive tasks, correct option membership and interviews across subjects', () => {
  for (const t of topics) {
    for (const score of [25, 65, 95]) {
      const tasks = drills(t.id, 2, score, { Logic: score });
      assert.ok(tasks.some((r) => r.skill === 'Debugging'));
      assert.ok(tasks.some((r) => r.skill === 'Comparison'));
      assert.ok(tasks.some((r) => r.skill === 'Transfer'));
      if (score === 25) assert.equal(tasks[0].skill, 'Logic');
      for (const r of tasks) {
        assert.ok(r.prompt && r.why && r.rule && r.answer, t.id);
        assert.equal(new Set(r.options).size, r.options.length, t.id);
        if (r.options.length) assert.ok(r.options.includes(r.answer), t.id);
        else assert.match(r.answer, /^-?\d+$/);
      }
    }
    assert.equal(new Set(interview(t.id, {}).map((r) => r.id)).size, 5);
  }
});
test('Review intervals only advance when due, misses reset and same-day repetition cannot inflate scores', () => {
  const day = 86400000;
  let p = observe({}, id, { Recognition: 100 }, 0);
  let now = day;
  assert.equal(p[id].due, now);
  for (const interval of [3, 7, 14, 30, 30]) {
    p = observe(p, id, { Code: 100 }, now);
    assert.equal(p[id].due, now + interval * day);
    p = observe(p, id, { Quiz: 100 }, now + 1);
    assert.equal(p[id].due, now + interval * day);
    now = p[id].due;
  }
  assert.equal(p[id].sessions, 1);
  p = observe(p, id, { Code: 0 }, now);
  assert.equal(p[id].streak, 0);
  assert.equal(p[id].due, now + day);
  assert.equal(accuracy(p[id].scores), 67);
  assert.deepEqual(parseProfile(JSON.stringify(p)), p);
  assert.deepEqual(parseProfile('{broken'), {});
  assert.deepEqual(observe({}, 'unknown', { Code: 100 }), {});
  assert.equal(variantFor(id, 6), 0);
});
test('Due work precedes newer misses and interviews bring weak topics back', () => {
  let p = observe({}, id, { Quiz: 100 }, 0);
  const other = topics[2].id;
  p = observe(p, other, { Quiz: 0 }, 500);
  assert.equal(prioritize(p, 86400000)[0], id);
  assert.equal(prioritize(p, 0)[0], other);
  assert.equal(interview(id, p)[1].id, other);
});
test('Catalog search anchors exact titles and measures small hand-labelled retrieval probes', () => {
  const probes = [
    ['rate limiting', 'sd30:sd30-rate-limiting'],
    ['binary serch', 'pattern:modified-binary-search'],
    ['merge intervals', 'pattern:merge-intervals'],
    ['kadanes algorithm', 'pattern:kadanes-algorithm'],
    ['sliding window', 'pattern:fixed-sliding-window'],
    ['prefix sum', 'pattern:prefix-sum-difference-array'],
    ['minimum spanning tree', 'algo:prims-mst'],
    ['shortest path', 'pattern:shortest-path-weighted'],
    ['topological sort', 'pattern:topological-sort'],
    ['trie', 'pattern:trie-prefix-tree'],
    ['union find', 'pattern:union-find-disjoint-set'],
    ['Dijkstra', 'algo:dijkstra-shortest-path'],
    ['two pointer', 'pattern:two-pointers-opposite-ends'],
    ['BFS', 'pattern:tree-bfs'],
    ['cache eviction', 'algo:cache-lru-lfu-arc'],
  ];
  const ranks = probes.map(([q, key]) => rankTopics(q).findIndex((t) => t.id === key) + 1);
  console.log('coach search ranks', ranks.join(','));
  assert.equal(ranks[0], 1);
  assert.ok(ranks.every((n) => n > 0 && n <= 3));
  assert.deepEqual(rankTopics('zzzzznotarealtopicxyz'), []);
});
