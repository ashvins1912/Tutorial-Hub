import test from 'node:test';
import assert from 'node:assert/strict';
import { levenshteinDistance } from '../src/utils/ngramEngine.ts';
import { HybridGlobalSearchIndex } from '../src/utils/globalSearchEngine.ts';

test('levenshteinDistance handles exact, empty, classic edits, and symmetry', () => {
  assert.equal(levenshteinDistance('', ''), 0);
  assert.equal(levenshteinDistance('abc', ''), 3);
  assert.equal(levenshteinDistance('', 'xyz'), 3);
  assert.equal(levenshteinDistance('algorithm', 'algorithm'), 0);
  assert.equal(levenshteinDistance('kitten', 'sitting'), 3);
  assert.equal(levenshteinDistance('sitting', 'kitten'), 3);
  assert.equal(levenshteinDistance('sunday', 'saturday'), 3);
  assert.equal(levenshteinDistance('prefix_a_suffix', 'prefix_b_suffix'), 1);
});

test('levenshteinDistance respects maxDist early-exit budget', () => {
  assert.equal(levenshteinDistance('algorithm', 'algoritm', 1), 1);
  assert.equal(levenshteinDistance('algorithm', 'logarithm', 1) > 1, true);
  assert.equal(levenshteinDistance('short', 'muchlongerstring', 2) > 2, true);
  assert.equal(levenshteinDistance('same', 'same', 0), 0);
  assert.equal(levenshteinDistance('same', 'sane', 0) > 0, true);
  assert.equal(levenshteinDistance('same', 'sane', 1), 1);
});

test('levenshteinDistance handles longer strings and unicode consistently', () => {
  const a = 'sliding-window-monotonic-queue-pattern-' + 'x'.repeat(200);
  const b = 'sliding-window-monotonic-stack-pattern-' + 'x'.repeat(200);
  assert.equal(levenshteinDistance(a, b), 5);
  assert.equal(levenshteinDistance('café', 'cafe'), 1);
});

test('HybridGlobalSearchIndex matches exact, typo, context, and category filter', () => {
  const docs = [
    {
      id: 'k8s',
      title: 'Kubernetes Pods & Ingress',
      summary: 'Container orchestration, rolling updates, and HPA scaling.',
      studioLabel: 'Cloud & DevOps',
      category: 'cloud-devops',
      keywords: ['kubernetes', 'k8s', 'docker', 'pod', 'ingress'],
      action: { type: 'view', view: 'cloud-devops' },
    },
    {
      id: 'upi',
      title: 'UPI Idempotent Payment Ledger',
      summary: 'Prevent duplicate charges with idempotency keys and double-entry accounting.',
      studioLabel: 'System Design',
      category: 'system-design',
      keywords: ['upi', 'payment', 'idempotency', 'double entry', 'fintech'],
      action: { type: 'view', view: 'system-design' },
    },
    {
      id: 'sw',
      title: 'Sliding Window Pattern',
      summary: 'Track contiguous subarray windows in linear time with two pointers.',
      studioLabel: 'DSA Patterns',
      category: 'dsa',
      keywords: ['sliding window', 'subarray', 'two pointers'],
      action: { type: 'view', view: 'roadmap' },
    },
  ];

  const index = new HybridGlobalSearchIndex(docs);

  const exact = index.search('Sliding Window');
  assert.equal(exact[0]?.doc.id, 'sw');

  const typo = index.search('kubernets', { mode: 'hybrid' });
  assert.equal(typo[0]?.doc.id, 'k8s');

  const context = index.search('double payment', { mode: 'context' });
  assert.equal(context[0]?.doc.id, 'upi');

  const filtered = index.search('payment', { category: 'dsa' });
  assert.equal(filtered.some((r) => r.doc.id === 'upi'), false);
});
