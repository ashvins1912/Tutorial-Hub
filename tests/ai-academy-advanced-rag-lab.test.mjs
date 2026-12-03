import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVANCED_RAG_DOCUMENTS, ADVANCED_RAG_CHUNKS, chunkDocument, tokenizeAdvancedRag,
  retrieveAdvancedRag, recallAtK, precisionAtK, reciprocalRank, ndcgAtK, evaluateRetrieval,
} from '../src/features/ai-academy/services/aiAcademyAdvancedRagLab.ts';

test('tokenization normalizes text and removes common stop words', () => {
  assert.deepEqual(tokenizeAdvancedRag('How does HYBRID retrieval improve search?'), ['hybrid','retrieval','improve','search']);
});

test('sentence-aware chunking respects configured size and stable IDs', () => {
  const chunks = chunkDocument(ADVANCED_RAG_DOCUMENTS[0], 24, 4);
  assert.ok(chunks.length > 1);
  assert.deepEqual(chunks.map((chunk) => chunk.id), chunks.map((chunk, index) => `${ADVANCED_RAG_DOCUMENTS[0].id}#${index + 1}`));
  assert.ok(chunks.every((chunk) => chunk.text.split(/\s+/).length <= 24));
});

test('metadata filters are applied before retrieval ranking', () => {
  const results = retrieveAdvancedRag({ query: 'tenant permission filters', topic: 'metadata', topK: 10 });
  assert.ok(results.length > 0);
  assert.ok(results.every((item) => item.metadata.topic === 'metadata'));
});

test('lexical dense and hybrid methods return ranked candidates', () => {
  for (const method of ['lexical','dense','hybrid']) {
    const results = retrieveAdvancedRag({ query: 'semantic vector search and exact lexical rank fusion', method, topK: 5 });
    assert.ok(results.length > 0, method);
    assert.ok(results.every((item) => Number.isFinite(item.retrievalScore)));
  }
});

test('reranking annotates and sorts a bounded candidate shortlist', () => {
  const plain = retrieveAdvancedRag({ query: 'cross encoder reranking candidate shortlist', topK: 2 });
  const reranked = retrieveAdvancedRag({ query: 'cross encoder reranking candidate shortlist', topK: 2, rerank: true });
  assert.equal(reranked.length, 2);
  assert.ok(reranked.every((item) => Number.isFinite(item.rerankScore)));
  assert.ok(plain.length <= ADVANCED_RAG_CHUNKS.length);
});

test('retrieval metrics match hand-calculated rankings', () => {
  const ranked = ['a','x','b'];
  const relevant = ['a','b'];
  assert.equal(recallAtK(ranked, relevant, 3), 1);
  assert.equal(precisionAtK(ranked, relevant, 3), 2 / 3);
  assert.equal(reciprocalRank(ranked, relevant), 1);
  assert.ok(ndcgAtK(ranked, relevant, 3) > 0.9 && ndcgAtK(ranked, relevant, 3) < 1);
});

test('metric edge cases are safe for empty judgments and zero K', () => {
  assert.equal(recallAtK(['a'], [], 3), 0);
  assert.equal(precisionAtK(['a'], ['a'], 0), 0);
  assert.equal(reciprocalRank([], ['a']), 0);
  assert.equal(ndcgAtK([], ['a'], 5), 0);
});

test('evaluation produces bounded per-query metrics and macro aggregates', () => {
  const report = evaluateRetrieval('hybrid', 5, true);
  assert.equal(report.rows.length, 5);
  for (const metric of Object.values(report.macro)) assert.ok(metric >= 0 && metric <= 1);
});
