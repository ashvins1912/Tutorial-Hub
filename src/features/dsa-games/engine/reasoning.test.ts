import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMasteryCatalog } from './fullContentGameBuilder';
import { buildRounds, scoreKey, stages } from './reasoning';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import { patternDrills } from '../data/patternDrills';

test('Every mastery topic supports a complete session and replay', () => {
  const topics = buildMasteryCatalog();
  assert.ok(topics.length >= 370);
  for (const topic of topics)
    for (const variant of [0, 1, 5]) {
      const rounds = buildRounds(topic.id, variant);
      assert.equal(rounds.length, stages.length);
      for (const [i, r] of rounds.entries()) {
        const label = topic.id + ' / ' + i;
        assert.ok(r.rule && r.why?.trim() && r.prompt?.trim(), label);
        assert.doesNotMatch(JSON.stringify(r), /undefined|\[object Object\]/, label);
        if (i === 4) {
          assert.equal(r.answer, '');
          continue;
        }
        if (!r.options.length) {
          assert.equal(i, 3);
          assert.match(r.answer, /^-?\d+$/);
          continue;
        }
        assert.ok(r.options.length >= 2 && r.options.every((o) => o.trim()), label);
        assert.equal(new Set(r.options).size, r.options.length, label);
        assert.ok(r.options.includes(r.answer), label);
      }
    }
});
test('Every core pattern has a numeric trace and each problem has independent progress', () => {
  const keys = new Set<string>();
  assert.equal(DSA28_PATTERNS.length, 28);
  for (const p of DSA28_PATTERNS) {
    assert.ok(patternDrills[p.id]);
    p.problems.forEach((problem, i) => {
      const id = 'pattern:' + p.id;
      const rounds = buildRounds(id, i);
      assert.ok(rounds[2].prompt.includes(problem.title));
      assert.equal(rounds[2].answer, problem.keyIdea);
      assert.equal(rounds[3].options.length, 0);
      assert.ok(rounds[4].why.includes(problem.timeComplexity));
      const key = scoreKey(id, i);
      assert.ok(!keys.has(key), key);
      keys.add(key);
    });
  }
  assert.ok(keys.size >= 168);
});
test('Duplicate pairs and signed prefix totals agree with brute force', () => {
  const a = [3, 3, 3, 4],
    b = [1, -1, 1];
  const pairs = a.flatMap((x, i) => a.slice(i + 1).filter((y) => x + y === 6));
  const slices = b.flatMap((_, i) =>
    b.slice(i).map((_, j) => b.slice(i, i + j + 1).reduce((s, x) => s + x, 0)),
  );
  assert.equal(patternDrills['hashmap-hashset-lookup'][2], pairs.length);
  assert.equal(patternDrills['prefix-sum-difference-array'][2], slices.filter((x) => x === 1).length);
});
