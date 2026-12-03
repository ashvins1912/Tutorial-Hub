import test from 'node:test';
import assert from 'node:assert/strict';
import { ATTENTION_HEAD_FIXTURES, calculateAttention, softmax } from '../src/features/ai-academy/services/aiAcademyTransformerLab.ts';

test('softmax produces non-negative weights that sum to one', () => {
  const weights = softmax([1, 2, 3]);
  assert.ok(weights.every((weight) => weight >= 0));
  assert.ok(Math.abs(weights.reduce((sum, weight) => sum + weight, 0) - 1) < 1e-12);
});

test('softmax is stable for large logits', () => {
  const weights = softmax([10000, 10001]);
  assert.ok(weights.every(Number.isFinite));
  assert.ok(Math.abs(weights[0] + weights[1] - 1) < 1e-12);
});

test('attention weights produce a value-weighted context vector', () => {
  const result = calculateAttention(ATTENTION_HEAD_FIXTURES[0], 1);
  assert.equal(result.weights.length, 3);
  assert.equal(result.context.length, 2);
  assert.ok(Math.abs(result.weights.reduce((sum, weight) => sum + weight, 0) - 1) < 1e-12);
  assert.ok(result.context.every(Number.isFinite));
});

test('changing query token changes attention distribution', () => {
  const first = calculateAttention(ATTENTION_HEAD_FIXTURES[0], 0);
  const last = calculateAttention(ATTENTION_HEAD_FIXTURES[0], 2);
  assert.notDeepEqual(first.weights, last.weights);
});

test('invalid token index and inconsistent vectors are rejected', () => {
  assert.throws(() => calculateAttention(ATTENTION_HEAD_FIXTURES[0], 9), RangeError);
  assert.throws(() => calculateAttention({ ...ATTENTION_HEAD_FIXTURES[0], keys: [[1], [1, 2]] }, 0), RangeError);
});
