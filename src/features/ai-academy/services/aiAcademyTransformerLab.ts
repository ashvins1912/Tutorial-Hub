export type AttentionHeadFixture = {
  id: string;
  label: string;
  description: string;
  queries: number[][];
  keys: number[][];
  values: number[][];
};

export const TRANSFORMER_TOKENS = ['AI', 'learns', 'patterns'];

export const ATTENTION_HEAD_FIXTURES: AttentionHeadFixture[] = [
  {
    id: 'head-1',
    label: 'Head 1 · local relationships',
    description: 'Illustrative head emphasizing nearby token relationships.',
    queries: [[0.8, 0.2], [0.5, 0.7], [0.1, 0.9]],
    keys: [[0.9, 0.1], [0.6, 0.8], [0.2, 0.9]],
    values: [[1, 0], [0.4, 0.8], [0, 1]],
  },
  {
    id: 'head-2',
    label: 'Head 2 · contextual signal',
    description: 'Illustrative head emphasizing a different feature direction.',
    queries: [[0.2, 0.9], [0.8, 0.3], [0.7, 0.6]],
    keys: [[0.1, 0.8], [0.9, 0.2], [0.6, 0.7]],
    values: [[0.2, 1], [1, 0.2], [0.6, 0.6]],
  },
];

export type AttentionResult = {
  rawScores: number[];
  scaledScores: number[];
  weights: number[];
  context: number[];
};

function dot(left: number[], right: number[]): number {
  if (!left.length || left.length !== right.length) return 0;
  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

export function softmax(values: number[]): number[] {
  if (!values.length) return [];
  const max = Math.max(...values);
  const exponents = values.map((value) => Math.exp(value - max));
  const total = exponents.reduce((sum, value) => sum + value, 0);
  return total === 0 ? values.map(() => 1 / values.length) : exponents.map((value) => value / total);
}

export function calculateAttention(head: AttentionHeadFixture, queryTokenIndex: number): AttentionResult {
  if (queryTokenIndex < 0 || queryTokenIndex >= head.queries.length) {
    throw new RangeError('Query token index is outside the attention fixture.');
  }
  if (head.keys.length !== head.values.length || head.keys.length === 0) {
    throw new RangeError('Attention keys and values must have the same non-zero length.');
  }
  const query = head.queries[queryTokenIndex];
  const dimension = query.length;
  if (!dimension || head.keys.some((key) => key.length !== dimension) || head.values.some((value) => value.length !== head.values[0].length)) {
    throw new RangeError('Attention vectors must have consistent dimensions.');
  }
  const rawScores = head.keys.map((key) => dot(query, key));
  const scaledScores = rawScores.map((score) => score / Math.sqrt(dimension));
  const weights = softmax(scaledScores);
  const context = head.values[0].map((_, dimensionIndex) =>
    weights.reduce((sum, weight, tokenIndex) => sum + weight * head.values[tokenIndex][dimensionIndex], 0)
  );
  return { rawScores, scaledScores, weights, context };
}
