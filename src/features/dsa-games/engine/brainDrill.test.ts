import { catalog, catalogTopics } from '../../../../shared/brainCatalog';
import { cases } from '../../../../shared/brainCases';
import { lookup } from '../../../../shared/brainDrill';
import { buildRounds } from './reasoning';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  transition,
  day,
  target,
  dueProblem,
  recommend,
  ready,
  shuffled,
  type Progress,
} from '../../../../shared/brainDrill';
import { problems, nodes, type Problem } from '../../../../shared/brainProblems';
import { topics, extension } from './coach';

const first = problems[0];
function play(state: Progress, p: Problem, now: number, match = p.node, timed = true) {
  let s = transition(state, { type: 'start', id: p.id, timed }, now);
  for (const values of [target(p), [match], p.logic_blocks.map((_, i) => i), [p.bug]]) {
    s = transition(s, { type: 'answer', values }, now);
    s = transition(s, { type: 'next' }, now);
  }
  return s;
}
test('all problems have playable choices, coach exercises, traces and unlockable bosses', () => {
  let s = initial();
  assert.equal(new Set(problems.map((p) => p.id)).size, 15);
  assert.throws(() => play(s, problems[3], 0));
  for (const node of nodes.keys()) {
    const group = problems.filter((p) => p.node === node);
    assert.equal(group.length, 3);
    assert.throws(() => transition(s, { type: 'boss', node, pick: 1 }, 0));
    for (const p of group) {
      assert.ok(topics.some((t) => t.id === p.topic));
      assert.ok(extension(p.topic, 1, 50).length);
      assert.equal(new Set(p.pattern_options.map((o) => o.id)).size, 4);
      assert.equal(p.pattern_options[0].id, node);
      assert.equal(new Set(p.logic_blocks).size, 4);
      assert.ok(target(p).length > 0 && target(p).length < p.clue_tokens.length);
      assert.ok(p.logic_blocks[p.bug] && p.visualizer_frames.length >= 2);
      for (const f of p.visualizer_frames)
        assert.ok(
          f.active.every((i) => i >= 0 && i < p.cells.length),
          p.id,
        );
      s = play(s, p, 0);
      assert.deepEqual(s.stats[p.id].hits, [1, 1, 1, 1]);
    }
    assert.ok(ready(s, node));
    for (const pick of [0, 2])
      assert.equal(transition(s, { type: 'boss', node, pick }, 0).bosses.length, node);
    s = transition(s, { type: 'boss', node, pick: 1 }, 0);
    assert.throws(() => transition(s, { type: 'boss', node, pick: 1 }, 0));
  }
  assert.equal(s.xp, 40 + 50 + 13 * 60 + 500);
  assert.equal(s.passed.length, 15);
});
test('only a different prompt can advance reviews on days 1, 3 and 7', () => {
  let s = play(initial(), first, 0, 1);
  assert.equal(s.passed.length, 0);
  assert.equal(dueProblem(s, day - 1), undefined);
  s = play(s, problems[1], day - 1);
  s = play(s, first, day);
  for (const d of [1, 3, 7]) {
    assert.equal(s.reviews[0].due, d * day);
    const p = recommend(s, d * day);
    assert.notEqual(p.id, first.id);
    s = play(s, p, d * day);
  }
  assert.deepEqual(s.reviews, {});
});
test('timing, replay, invalid orders and warmup boundaries', () => {
  let s = transition(initial(), { type: 'start', id: first.id, timed: true, warm: true }, 0);
  assert.throws(() => transition(s, { type: 'next' }, 1));
  s = transition(s, { type: 'answer', values: target(first) }, 1);
  assert.throws(() => transition(s, { type: 'answer', values: [] }, 1));
  s = transition(s, { type: 'next' }, 2);
  s = transition(s, { type: 'answer', values: [0] }, 15002);
  assert.equal(s.run?.feedback?.expired, true);
  assert.equal(s.reviews[0].chosen, -1);
  s = transition(s, { type: 'next' }, 16000);
  assert.throws(() => transition(s, { type: 'answer', values: [0, 0, 2, 3] }, 17000));
  s = transition(s, { type: 'answer', values: [0, 2, 1, 3] }, 17000);
  assert.match(s.run!.feedback!.detail, /step 2/);
  assert.equal(transition(s, { type: 'next' }, 300000).run, undefined);
  for (let i = 0; i < 100; i++) assert.notDeepEqual(shuffled(4, i), [0, 1, 2, 3]);
});
test('practice is unranked and repeating a daily best does not farm points', () => {
  let s = play(initial(), first, 0, 0, false);
  assert.equal(s.xp, 0);
  for (let i = 0; i < 8; i++) s = play(s, first, i);
  assert.equal(s.xp, 60);
  s = play(s, first, day);
  assert.equal(s.dailyXP, 40);
  assert.equal(s.streak, 2);
});

test('library covers the exact coach catalog and every registered core exercise', () => {
  const ids = topics
    .filter((t) => t.track === 'DSA')
    .map((t) => t.id)
    .sort();
  assert.deepEqual(catalogTopics.map((t) => t.topic).sort(), ids);
  assert.deepEqual(Object.keys(cases).sort(), ids);
  assert.equal(new Set(catalogTopics.map((t) => t.node)).size, 136);
  assert.equal(catalog.length, 272);
  const links = catalogTopics.flatMap((t) => t.links);
  assert.equal(links.length, 168);
  for (const t of catalogTopics) {
    for (const link of t.links) {
      assert.equal('pattern:' + link.patternId, t.topic);
      assert.equal(link.url, 'https://leetcode.com/problems/' + link.slug + '/');
    }
    const variants = catalog.filter((p) => p.topic === t.topic);
    assert.equal(variants.length, 2);
    assert.notDeepEqual(variants[0].logic_blocks, variants[1].logic_blocks, t.topic);
    const follow = extension(t.topic, 1, 50).find((f) => f.id === t.topic) ?? buildRounds(t.topic, 1)[3];
    assert.ok(follow.answer && follow.prompt, t.topic);
  }
});
test('every case and transfer can be played, graded and reviewed without campaign credit', () => {
  for (const p of catalog) {
    assert.equal(lookup(p.id), p);
    assert.equal(target(p).length, 2);
    assert.equal(new Set(p.pattern_options.map((o) => o.label)).size, 4, p.id);
    assert.equal(new Set(p.logic_blocks).size, p.logic_blocks.length, p.id);
    assert.ok(
      p.visualizer_frames.length >= 2 && p.visualizer_frames.every((f) => f.caption && f.state),
      p.id,
    );
    if (p.repairs) {
      assert.equal(new Set(p.repairs).size, 4);
      assert.equal(p.repairs[p.bug], p.repair);
    } else assert.ok(p.logic_blocks[p.bug] && !p.logic_blocks.includes(p.fault));
    const s = play(initial(), p, 0);
    assert.deepEqual(s.passed, [p.id]);
    assert.equal(s.xp, 40);
    assert.equal(ready(s, p.node), false);
    const miss = play(initial(), p, 0, p.pattern_options[1].id);
    assert.equal(miss.passed.length, 0);
    const review = recommend(miss, day);
    assert.equal(review.topic, p.topic);
    assert.notEqual(review.id, p.id);
    assert.equal(play(miss, review, day).reviews[p.node].due, 3 * day);
  }
});
