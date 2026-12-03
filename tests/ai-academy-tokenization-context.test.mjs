import test from 'node:test';
import assert from 'node:assert/strict';
import { budgetContext, estimateTokens, explainBudget, tokenizeApproximate } from '../src/features/ai-academy/services/aiAcademyTokenizationLab.ts';

test('empty text has no estimated tokens', () => {
  assert.deepEqual(tokenizeApproximate(''), []);
  assert.equal(estimateTokens('   '), 0);
});

test('tokenization is Unicode-aware and separates punctuation', () => {
  const pieces = tokenizeApproximate('AI, café! 東京');
  assert.deepEqual(pieces.map((piece) => piece.text), ['AI', ',', 'café', '!', '東京']);
  assert.deepEqual(pieces.map((piece) => piece.index), [0, 1, 2, 3, 4]);
});

test('long words are split into six-code-point teaching pieces', () => {
  assert.deepEqual(tokenizeApproximate('abcdefghijk').map((piece) => piece.text), ['abcdef', 'ghijk']);
});

test('context budgeting reserves output and includes higher-priority segments first', () => {
  const result = budgetContext([
    { id: 'history', label: 'History', text: 'old history text', priority: 1 },
    { id: 'current', label: 'Current', text: 'current request', priority: 10 },
  ], 7, 2);
  assert.equal(result.inputBudget, 5);
  assert.equal(result.reservedOutput, 2);
  assert.equal(result.segments.find((segment) => segment.id === 'current')?.included, true);
  assert.equal(result.segments.find((segment) => segment.id === 'history')?.included, false);
  assert.ok(result.overflow > 0);
  assert.match(explainBudget(result), /do not fit/);
});

test('stable priority ties preserve source order and exact fit is accepted', () => {
  const result = budgetContext([
    { id: 'first', label: 'First', text: 'one', priority: 5 },
    { id: 'second', label: 'Second', text: 'two', priority: 5 },
  ], 3, 1);
  assert.deepEqual(result.segments.map((segment) => segment.included), [true, true]);
  assert.equal(result.overflow, 0);
  assert.match(explainBudget(result), /All estimated input fits/);
});

test('invalid budget values are safely clamped', () => {
  const result = budgetContext([], Number.NaN, Number.POSITIVE_INFINITY);
  assert.equal(result.budget, 1);
  assert.equal(result.reservedOutput, 0);
  assert.equal(result.inputBudget, 1);
});
