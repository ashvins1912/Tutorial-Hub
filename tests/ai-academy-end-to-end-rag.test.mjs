import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGroundedAnswer, chunkSource, evaluateRetrieval, lexicalSearch, reciprocalRankFusion, tokenize } from '../src/features/ai-academy/services/aiAcademyEndToEndRag.ts';

const sources = [
  { id: 'pg', title: 'PostgreSQL guide', sourceType: 'text', text: 'PostgreSQL supports relational transactions. pgvector stores embeddings in PostgreSQL and enables vector similarity search with SQL metadata filters.' },
  { id: 'chroma', title: 'Chroma guide', sourceType: 'markdown', text: 'Chroma organizes embeddings into collections. Collections support metadata filters and semantic retrieval.' },
];

test('tokenizer removes common stop words and normalizes terms', () => {
  assert.deepEqual(tokenize('The VECTOR store is in PostgreSQL'), ['vector','store','postgresql']);
});

test('chunking creates stable IDs, bounded overlap and source offsets', () => {
  const source = { id: 'doc-1', title: 'Guide', sourceType: 'text', text: Array.from({ length: 260 }, (_, i) => 'word' + i + '.').join(' ') };
  const chunks = chunkSource(source, 80, 12);
  assert.ok(chunks.length > 1);
  assert.equal(chunks[0].id, 'doc-1:chunk:1');
  assert.ok(chunks[0].end > chunks[0].start);
  assert.ok(chunks[1].start < chunks[0].end);
});

test('lexical retrieval ranks relevant source passages first', () => {
  const chunks = sources.flatMap((source) => chunkSource(source));
  const hits = lexicalSearch('PostgreSQL pgvector SQL metadata filters', chunks, 5);
  assert.equal(hits[0].sourceId, 'pg');
});

test('reciprocal rank fusion combines lexical and dense rankings deterministically', () => {
  const chunks = sources.flatMap((source) => chunkSource(source));
  const lexical = lexicalSearch('vector collections', chunks, 5);
  const fused = reciprocalRankFusion(lexical, ['chroma:chunk:1', 'pg:chunk:1'], 5);
  assert.equal(fused.length, 2);
  assert.ok(fused[0].fusedScore > 0);
});

test('grounded answer cites source passages and abstains without evidence', () => {
  const chunks = sources.flatMap((source) => chunkSource(source));
  const hits = lexicalSearch('pgvector SQL metadata filters', chunks, 5);
  const answer = buildGroundedAnswer('pgvector SQL metadata filters', hits);
  assert.match(answer.answer, /\\[S1\\]/);
  assert.equal(answer.citations[0].title, 'PostgreSQL guide');
  assert.match(buildGroundedAnswer('quantum teleportation', []).answer, /cannot answer/i);
});

test('retrieval evaluation reports macro Recall, Precision and MRR', () => {
  const chunks = sources.flatMap((source) => chunkSource(source));
  const result = evaluateRetrieval([
    { query: 'pgvector SQL', relevantSourceIds: ['pg'] },
    { query: 'Chroma collections', relevantSourceIds: ['chroma'] },
  ], chunks);
  assert.equal(result.rows.length, 2);
  assert.equal(result.macro.recallAtK, 1);
  assert.equal(result.macro.mrr, 1);
});
