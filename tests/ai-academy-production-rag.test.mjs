import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmbeddings, parseOpenAiCompatibleEmbeddings, readEmbeddingProviderConfig, validateEmbeddingInputs,
} from '../server/services/ragEmbeddingProvider.ts';
import { cosineSimilarity, InMemoryVectorStore, PGVECTOR_SCHEMA_SQL, RAG_STORE_GUIDANCE } from '../src/features/ai-academy/services/aiAcademyProductionRag.ts';

test('embedding configuration is opt-in and rejects insecure remote endpoints', () => {
  assert.equal(readEmbeddingProviderConfig({}).model, undefined);
  assert.throws(() => readEmbeddingProviderConfig({ RAG_EMBEDDING_BASE_URL: 'http://example.com/v1/embeddings', RAG_EMBEDDING_MODEL: 'test' }), /HTTPS/);
  assert.equal(readEmbeddingProviderConfig({ RAG_EMBEDDING_BASE_URL: 'http://localhost:11434/v1/embeddings', RAG_EMBEDDING_MODEL: 'nomic-embed-text' }).model, 'nomic-embed-text');
});

test('embedding inputs are bounded and validated', () => {
  assert.deepEqual(validateEmbeddingInputs([' hello ', 'world']), ['hello','world']);
  assert.throws(() => validateEmbeddingInputs([]), /between 1 and 16/);
  assert.throws(() => validateEmbeddingInputs(['']), /1–4000/);
  assert.throws(() => validateEmbeddingInputs(['x'.repeat(4001)]), /1–4000/);
});

test('provider response parsing orders vectors and validates dimensions', () => {
  const vectors = parseOpenAiCompatibleEmbeddings({ data: [
    { index: 1, embedding: [0,1] }, { index: 0, embedding: [1,0] },
  ] }, 2);
  assert.deepEqual(vectors, [[1,0],[0,1]]);
  assert.throws(() => parseOpenAiCompatibleEmbeddings({ data: [{ embedding: [1] }] }, 1), /invalid vector/);
  assert.throws(() => parseOpenAiCompatibleEmbeddings({ data: [{ embedding: [1,0] }, { embedding: [1,0,1] }] }, 2), /inconsistent/);
});

test('embedding adapter sends server credentials and parses response', async () => {
  let captured;
  const result = await createEmbeddings(['query'], { baseUrl: 'http://localhost:11434/v1/embeddings', apiKey: 'server-secret', model: 'nomic-embed-text' }, async (url, init) => {
    captured = { url: String(url), headers: init.headers, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ data: [{ index: 0, embedding: [0.25,0.75] }] }), { status: 200 });
  });
  assert.equal(captured.headers.Authorization, 'Bearer server-secret');
  assert.equal(captured.body.model, 'nomic-embed-text');
  assert.equal(result.dimensions, 2);
  assert.deepEqual(result.embeddings, [[0.25,0.75]]);
});

test('cosine similarity handles orthogonal and identical vectors', () => {
  assert.equal(cosineSimilarity([1,0],[0,1]), 0);
  assert.equal(cosineSimilarity([1,0],[1,0]), 1);
  assert.throws(() => cosineSimilarity([1],[1,2]), /dimensions must match/);
});

test('in-memory vector store upserts, filters, ranks and deletes', async () => {
  const store = new InMemoryVectorStore();
  await store.upsert([
    { id: 'a', text: 'alpha', embedding: [1,0], metadata: { tenant: 'one' } },
    { id: 'b', text: 'beta', embedding: [0,1], metadata: { tenant: 'two' } },
  ]);
  const hits = await store.search([1,0], 5, { tenant: 'one' });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, 'a');
  await store.delete(['a']);
  assert.equal((await store.search([1,0], 5)).length, 1);
});

test('vector-store guidance and pgvector schema document production options', () => {
  assert.match(PGVECTOR_SCHEMA_SQL, /vector_cosine_ops/);
  assert.ok(RAG_STORE_GUIDANCE.pgvector.bestFor);
  assert.ok(RAG_STORE_GUIDANCE.chroma.tradeoff);
  assert.ok(RAG_STORE_GUIDANCE.faiss.tradeoff);
});
