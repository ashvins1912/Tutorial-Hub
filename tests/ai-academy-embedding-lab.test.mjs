import test from 'node:test';
import assert from 'node:assert/strict';
import { cosineSimilarity, rankEmbeddingFixtures, EMBEDDING_QUERY_FIXTURES } from '../src/features/ai-academy/services/aiAcademyEmbeddingLab.ts';

test('cosine similarity returns one for identical non-zero vectors', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 2, 3], [1, 2, 3]) - 1) < 1e-12);
});

test('cosine similarity is invariant to positive magnitude scaling', () => {
  assert.equal(cosineSimilarity([1, 0], [5, 0]), 1);
});

test('cosine similarity safely handles zero and mismatched vectors', () => {
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
  assert.equal(cosineSimilarity([1], [1, 2]), 0);
});

test('semantic representation query retrieves the embedding concept first', () => {
  const query = EMBEDDING_QUERY_FIXTURES.find((item) => item.id === 'meaning');
  assert.ok(query);
  assert.equal(rankEmbeddingFixtures(query.vector, 3)[0].id, 'embeddings');
});

test('grounding query retrieves RAG first and ranking is deterministic', () => {
  const query = EMBEDDING_QUERY_FIXTURES.find((item) => item.id === 'grounding');
  assert.ok(query);
  const results = rankEmbeddingFixtures(query.vector, 5);
  assert.equal(results[0].id, 'retrieval');
  assert.deepEqual(results.map((item) => item.id), rankEmbeddingFixtures(query.vector, 5).map((item) => item.id));
});

test('top K is clamped to the available fixture count', () => {
  assert.equal(rankEmbeddingFixtures([1, 0, 0, 0], 99).length, 5);
  assert.equal(rankEmbeddingFixtures([1, 0, 0, 0], 0).length, 1);
});
