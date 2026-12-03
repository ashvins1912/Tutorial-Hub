import test from 'node:test';
import assert from 'node:assert/strict';
import { RAG_LAB_DOCUMENTS, searchRagLabDocuments, tokenizeRagQuery } from '../src/features/ai-academy/services/aiAcademyRagLab.ts';

test('query tokenization normalizes case and punctuation', () => {
  assert.deepEqual(tokenizeRagQuery('RAG, Embeddings & VECTOR-search!'), ['rag', 'embeddings', 'vector', 'search']);
});

test('RAG grounding query ranks the RAG architecture passage first', () => {
  const result = searchRagLabDocuments('How does retrieval augmented generation reduce unsupported answers?', 3);
  assert.equal(result.results[0]?.id, 'retrieval');
  assert.ok(result.results[0].matchedTerms.includes('retrieval'));
  assert.equal(result.results.length, 3);
});

test('embedding query returns the embedding and vector search passage', () => {
  const result = searchRagLabDocuments('embedding vector search cosine similarity', 2);
  assert.equal(result.results[0]?.id, 'embeddings');
});

test('unmatched terms return no fabricated passages', () => {
  const result = searchRagLabDocuments('quasar nebula interstellar', 5);
  assert.equal(result.results.length, 0);
  assert.equal(result.totalCandidates, RAG_LAB_DOCUMENTS.length);
});

test('top K is bounded to the local corpus', () => {
  assert.equal(searchRagLabDocuments('retrieval', 99).results.length, RAG_LAB_DOCUMENTS.length);
  assert.equal(searchRagLabDocuments('retrieval', 0).results.length, 1);
});
