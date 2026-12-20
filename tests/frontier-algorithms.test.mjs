import test from 'node:test';
import assert from 'node:assert/strict';
import { ALGORITHMS_CATALOG, ALL_PRACTICE_CHALLENGES } from '../src/data/algorithmsCatalog.ts';
import { getAlgorithmTutorGuide } from '../src/data/algorithmTutorGuides.ts';
import { getAlgorithmUpgradeSpec } from '../src/data/algorithmUpgradeLadders.ts';
import { getAlgorithmLogicBoard } from '../src/data/algorithmLogicBoards.ts';
import { levenshteinDistance as engineLevenshtein } from '../src/utils/ngramEngine.ts';

const FRONTIER_IDS = [
  'levenshtein-distance',
  'myers-diff-algorithm',
  'dinics-max-flow',
  'two-sat-implication',
  'sos-dp-submasks',
  'divide-conquer-dp',
  'li-chao-tree',
  'sparse-table-rmq',
  'euler-tour-flattening',
  'treap-randomized-bst',
  'miller-rabin-crt',
  'fft-ntt-convolution',
  'closest-pair-geometry',
  'boyer-moore-fisher-yates',
];

test('ALGORITHMS_CATALOG expanded to 108 unique algorithms including all 14 Frontier additions', () => {
  assert.equal(ALGORITHMS_CATALOG.length, 108);
  const ids = ALGORITHMS_CATALOG.map((a) => a.id);
  assert.equal(new Set(ids).size, 108, 'duplicate algorithm ID detected');

  for (const id of FRONTIER_IDS) {
    const algo = ALGORITHMS_CATALOG.find((a) => a.id === id);
    assert.ok(algo, `missing algorithm: ${id}`);
    assert.ok(algo.templates.python && algo.templates.js && algo.templates.java, `missing templates: ${id}`);
    assert.ok(algo.frames.length >= 1, `missing frames: ${id}`);
    assert.ok(ALL_PRACTICE_CHALLENGES[id], `missing practice challenge: ${id}`);
    assert.ok(getAlgorithmTutorGuide(id), `missing bespoke tutor guide: ${id}`);
    assert.ok(getAlgorithmUpgradeSpec(algo), `missing upgrade ladder: ${id}`);
    assert.ok(getAlgorithmLogicBoard(algo), `missing logic board: ${id}`);
  }
});

test('every Frontier practice solutionCode executes and passes 100% of its testCases', () => {
  for (const id of FRONTIER_IDS) {
    const spec = ALL_PRACTICE_CHALLENGES[id];
    const fn = new Function(`${spec.solutionCode}; return ${spec.functionName};`)();
    assert.equal(typeof fn, 'function', `${id}: solutionCode did not yield function ${spec.functionName}`);

    for (const tc of spec.testCases) {
      const actual = fn(...tc.args);
      assert.deepEqual(actual, tc.expected, `${id} failed test "${tc.label}"`);
    }
  }
});

test('levenshtein-distance learning solution matches upgraded ngramEngine implementation', () => {
  const spec = ALL_PRACTICE_CHALLENGES['levenshtein-distance'];
  const learnedFn = new Function(`${spec.solutionCode}; return ${spec.functionName};`)();
  const pairs = [
    ['kitten', 'sitting', undefined],
    ['algorithm', 'algoritm', 1],
    ['kitten', 'sitting', 1],
    ['', 'abc', undefined],
    ['same', 'same', 0],
    ['prefix_a_suffix', 'prefix_b_suffix', undefined],
  ];
  for (const [a, b, maxDist] of pairs) {
    assert.equal(learnedFn(a, b, maxDist), engineLevenshtein(a, b, maxDist));
  }
});
