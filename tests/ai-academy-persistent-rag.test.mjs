import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chunkRagText, cosineSimilarity, hashRagContent, rankRagChunks } from '../server/services/productionRag.ts';
import { generateGroundedRagAnswer, readRagGenerationConfig } from '../server/services/ragGenerationProvider.ts';

test('content hashes are deterministic and content-sensitive', () => {
  assert.equal(hashRagContent('hello'), hashRagContent('hello'));
  assert.notEqual(hashRagContent('hello'), hashRagContent('hello!'));
});

test('persistent chunker preserves stable IDs, word offsets and bounded overlap', () => {
  const text = Array.from({ length: 700 }, (_, index) => 'token' + index + '.').join(' ');
  const chunks = chunkRagText('source-1', text, 100, 15);
  assert.ok(chunks.length > 1);
  assert.equal(chunks[0].id, 'source-1:chunk:1');
  assert.ok(chunks.every((chunk) => chunk.end > chunk.start && chunk.text.length > 0));
  assert.ok(chunks[1].start < chunks[0].end);
  assert.ok(chunks.length <= 100);
});

test('cosine similarity handles aligned, orthogonal and mismatched vectors', () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([1], [1, 0]), -1);
});

test('retrieval ranks vectors by cosine similarity and enforces bounded result count', () => {
  const ranked = rankRagChunks([1, 0], [
    { id: 'low', embedding: [0, 1] },
    { id: 'high', embedding: [1, 0] },
    { id: 'mid', embedding: [0.8, 0.2] },
  ], 2);
  assert.deepEqual(ranked.map((row) => row.item.id), ['high', 'mid']);
  assert.equal(ranked.length, 2);
});

test('generation configuration requires HTTPS and a server-side API key', () => {
  assert.equal(readRagGenerationConfig({ RAG_GENERATION_BASE_URL: 'https://llm.example/v1/chat/completions', RAG_GENERATION_MODEL: 'model' }), null);
  assert.throws(() => readRagGenerationConfig({
    RAG_GENERATION_BASE_URL: 'http://remote.example/v1/chat/completions',
    RAG_GENERATION_MODEL: 'model',
    RAG_GENERATION_API_KEY: 'secret',
  }), /HTTPS/);
  assert.equal(readRagGenerationConfig({
    RAG_GENERATION_BASE_URL: 'http://127.0.0.1:11434/v1/chat/completions',
    RAG_GENERATION_MODEL: 'qwen2.5:3b',
    RAG_GENERATION_API_KEY: 'local-key',
  })?.model, 'qwen2.5:3b');
  assert.equal(readRagGenerationConfig({
    RAG_GENERATION_BASE_URL: 'http://localhost:11434/v1/chat/completions',
    RAG_GENERATION_MODEL: 'qwen2.5:3b',
  })?.model, 'qwen2.5:3b');
});

test('OpenAI-compatible generation adapter sends the configured model and parses answer', async () => {
  let requestBody: Record<string, unknown> | undefined;
  const answer = await generateGroundedRagAnswer([
    { role: 'system', content: 'Use evidence only.' },
    { role: 'user', content: 'Question and passages.' },
  ], {
    baseUrl: 'https://llm.example/v1/chat/completions',
    model: 'test-model',
    apiKey: 'test-secret',
    timeoutMs: 1000,
  }, async (_input, init) => {
    requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return new Response(JSON.stringify({ choices: [{ message: { content: 'A grounded answer [S1].' } }] }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    });
  });
  assert.equal(answer, 'A grounded answer [S1].');
  assert.equal(requestBody?.model, 'test-model');
  assert.equal((requestBody?.messages as Array<{ content: string }>)[0].content, 'Use evidence only.');
});

test('workspace routes authenticate and scope document reads, writes and deletes to the caller', () => {
  const source = readFileSync(new URL('../server/routes/productionRagRoutes.ts', import.meta.url), 'utf8');
  assert.match(source, /router\.use\(requireAuth\)/);
  assert.match(source, /ProductionRagDocument\.find\(\{ userId: req\.authUser!\.id \}\)/);
  assert.match(source, /userId: req\.authUser!\.id, title, sourceType, contentHash/);
  assert.match(source, /_id: req\.params\.documentId, userId: req\.authUser!\.id/);
});
