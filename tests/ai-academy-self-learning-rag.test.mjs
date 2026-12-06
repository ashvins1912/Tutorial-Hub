import test from 'node:test';
import assert from 'node:assert/strict';
import { SELF_LEARNING_RAG_MODULE } from '../src/features/ai-academy/data/aiEngineeringSelfLearningRag.ts';
import { REAL_TIME_RAG_UPGRADES_MODULE } from '../src/features/ai-academy/data/aiEngineeringRealTimeRagUpgrades.ts';
import { AI_ENGINEERING_CURRICULUM } from '../src/features/ai-academy/data/aiEngineeringCurriculum.ts';
import {
  createReflection, consolidateReflections, boostedKnowledgeScore,
} from '../src/features/ai-academy/services/aiAcademySelfLearningRag.ts';
import { AI_ACADEMY_QUIZ_ANSWERS } from '../server/data/aiAcademyQuizAnswers.ts';

const fixtures = [
  { sourceId: 'raw:a', novelty: 'workers can receive duplicate deliveries', topic: 'at-least-once delivery', relatedSourceIds: ['raw:b'], relatedTopics: ['worker retries'], openQuestion: 'whether writes use stable idempotency keys' },
  { sourceId: 'raw:c', novelty: 'unique constraints prevent duplicate commits', topic: 'database uniqueness', relatedSourceIds: ['raw:d'], relatedTopics: ['transactional persistence'], openQuestion: 'how competing workers claim the same source set' },
  { sourceId: 'raw:e', novelty: 'normalized links preserve source provenance', topic: 'summary lineage', relatedSourceIds: ['raw:f'], relatedTopics: ['derived records'], openQuestion: 'how source deletion invalidates dependent summaries' },
];

test('self-learning RAG module is registered inside the Advanced RAG phase', () => {
  assert.ok(AI_ENGINEERING_CURRICULUM.find((phase) => phase.id === 'rag-systems')?.modules.some((module) => module.id === SELF_LEARNING_RAG_MODULE.id));
  assert.equal(SELF_LEARNING_RAG_MODULE.lessons.length, 9);
  assert.ok(AI_ENGINEERING_CURRICULUM.find((phase) => phase.id === 'rag-systems')?.modules.some((module) => module.id === REAL_TIME_RAG_UPGRADES_MODULE.id));
  assert.equal(REAL_TIME_RAG_UPGRADES_MODULE.lessons.length, 4);
  assert.deepEqual(REAL_TIME_RAG_UPGRADES_MODULE.lessons.map((item) => item.id), [
    'rt-rag-hybrid-rrf-reranking', 'rt-rag-crag-self-rag',
    'rt-rag-redis-semantic-cache', 'rt-rag-hyde-query-transformation',
  ]);
  for (const item of REAL_TIME_RAG_UPGRADES_MODULE.lessons) {
    assert.ok(item.explanation.length > 500);
    assert.ok(item.steps.length >= 4);
    assert.ok(item.project && item.pitfalls.length >= 4);
    assert.ok(Object.hasOwn(AI_ACADEMY_QUIZ_ANSWERS, item.id), `missing server quiz key: ${item.id}`);
  }
  assert.equal(new Set(SELF_LEARNING_RAG_MODULE.lessons.map((item) => item.id)).size, 9);
  for (const item of SELF_LEARNING_RAG_MODULE.lessons) {
    assert.ok(item.title && item.why && item.explanation && item.analogy);
    assert.ok(item.keyPoints.length >= 4);
    assert.ok(item.steps.length >= 3);
    assert.equal(item.question.options.length, 4);
    assert.ok(item.project && item.pitfalls.length >= 3);
    assert.ok(Object.hasOwn(AI_ACADEMY_QUIZ_ANSWERS, item.id), `missing server quiz key: ${item.id}`);
  }
});

test('reflection records contain three claims and stable source lineage', () => {
  const reflection = createReflection(fixtures[0]);
  assert.equal(reflection.kind, 'reflection');
  assert.equal(reflection.sentences.length, 3);
  assert.ok(reflection.sentences.every((sentence) => /[.?]$/.test(sentence)));
  assert.deepEqual(reflection.sourceIds, ['raw:a', 'raw:b']);
  assert.equal(reflection.id, createReflection(fixtures[0]).id);
});

test('reflection rejects missing related evidence', () => {
  assert.throws(() => createReflection({
    sourceId: 'raw:only', novelty: 'new fact', topic: 'topic',
    relatedSourceIds: [], relatedTopics: [], openQuestion: 'what remains unknown',
  }), /at least one related source/);
});

test('consolidation requires three distinct reflections and preserves complete source lineage', () => {
  const reflections = fixtures.map(createReflection);
  const summary = consolidateReflections(reflections);
  assert.equal(summary.kind, 'summary');
  assert.equal(summary.sourceIds.length, 3);
  assert.equal(summary.evidenceSourceIds.length, 6);
  assert.deepEqual(summary.sourceIds, [...summary.sourceIds].sort());
  assert.deepEqual(summary.evidenceSourceIds, [...summary.evidenceSourceIds].sort());
  assert.equal(summary.id, consolidateReflections(reflections).id);
  assert.throws(() => consolidateReflections(reflections.slice(0, 2)), /three distinct reflections/);
});

test('consolidation deduplicates repeated reflection IDs', () => {
  const reflections = fixtures.map(createReflection);
  assert.throws(() => consolidateReflections([reflections[0], reflections[0], reflections[1]]), /three distinct reflections/);
});

test('weighted retrieval exposes a deterministic heuristic, not an unbounded score', () => {
  assert.equal(boostedKnowledgeScore(0.72, 'raw'), 0.72);
  assert.equal(boostedKnowledgeScore(0.72, 'reflection'), 1.08);
  assert.equal(boostedKnowledgeScore(0.72, 'summary'), 1.296);
  assert.throws(() => boostedKnowledgeScore(1.2, 'raw'), /between 0 and 1/);
});

test('academy UI mounts the dedicated teaching lab and labels its simulation boundary', async () => {
  const { readFile } = await import('node:fs/promises');
  const component = await readFile(new URL('../src/features/ai-academy/components/AIAcademySelfLearningRagLab.tsx', import.meta.url), 'utf8');
  const academy = await readFile(new URL('../src/features/ai-academy/components/AIEngineeringAcademy.tsx', import.meta.url), 'utf8');
  assert.match(component, /Teaching simulation only/);
  assert.match(academy, /<AIAcademySelfLearningRagLab \/>/);
});
