import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM_TOPICS } from '../../topics/data/curriculumIndex';
import { generateVisualizerFrames } from './stepGenerator';
import { buildStepPredictionQuestion } from './stepQuiz';

test('every curriculum topic generates at least 5 code-aligned animation frames', () => {
  for (const topic of CURRICULUM_TOPICS) {
    const frames = generateVisualizerFrames(topic);
    assert.ok(
      frames.length >= 5,
      `Expected ${topic.id} to produce >= 5 frames, got ${frames.length}`
    );
    for (let i = 0; i < frames.length; i++) {
      assert.ok(frames[i].title.trim().length > 0);
      assert.ok(frames[i].explanation.trim().length > 0);
      assert.ok(frames[i].invariantNote.trim().length > 0);
    }
  }
});

test('upgraded topics animate their actual algorithm logic accurately (no stubs)', () => {
  const byId = new Map(CURRICULUM_TOPICS.map((t) => [t.id, t]));

  const llFrames = generateVisualizerFrames(byId.get('linked-lists')!);
  assert.ok(llFrames.length >= 6);
  assert.match(llFrames[0].title, /prev\s*=\s*null/i);
  assert.match(llFrames[llFrames.length - 1].title, /Return prev/i);

  const bsFrames = generateVisualizerFrames(byId.get('binary-search')!);
  assert.ok(bsFrames.length >= 6);
  assert.ok(bsFrames.some((f) => /Target Found/i.test(f.title)));

  const treeFrames = generateVisualizerFrames(byId.get('trees-bst-nary')!);
  assert.ok(treeFrames.length >= 7);
  assert.ok(treeFrames.some((f) => /diameter = 3|best = max\(2, 2\+1\) = 3/i.test(f.title + ' ' + f.stackItems?.join(' '))));

  const trieFrames = generateVisualizerFrames(byId.get('tries-radix')!);
  assert.ok(trieFrames.length >= 7);
  assert.ok(trieFrames.some((f) => /cur\.end = true/i.test(f.title)));

  const graphFrames = generateVisualizerFrames(byId.get('graphs-traversal-dsu')!);
  assert.ok(graphFrames.length >= 6);
  assert.ok(graphFrames.some((f) => /\[0, 1, 2, 3, 4\]/.test(f.explanation)));

  const segFrames = generateVisualizerFrames(byId.get('segment-fenwick-trees')!);
  assert.ok(segFrames.length >= 6);
  assert.ok(segFrames.some((f) => /4 \+ 11 = 15/.test(f.title)));

  const ngramFrames = generateVisualizerFrames(byId.get('ngram-fuzzy-candidate-retrieval')!);
  assert.ok(ngramFrames.length >= 6);
});

test('buildStepPredictionQuestion creates deterministic 4-option checks with exactly 1 correct answer', () => {
  for (const topic of CURRICULUM_TOPICS) {
    const frames = generateVisualizerFrames(topic);
    const q1 = buildStepPredictionQuestion(frames, 0);
    const q2 = buildStepPredictionQuestion(frames, 0);
    assert.ok(q1 && q2);
    assert.deepEqual(q1, q2, `Question for ${topic.id} must be deterministic`);
    assert.equal(q1.options.length, 4);
    assert.equal(new Set(q1.options.map((o) => o.label)).size, 4);
    assert.equal(q1.options.filter((o) => o.isCorrect).length, 1);
    assert.equal(q1.options.find((o) => o.isCorrect)?.label, frames[1].title);
  }
  const sampleFrames = generateVisualizerFrames(CURRICULUM_TOPICS[0]);
  assert.equal(buildStepPredictionQuestion(sampleFrames, sampleFrames.length - 1), null);
});
