import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALGORITHMS_CATALOG,
  ALL_PRACTICE_CHALLENGES,
} from '../../src/data/algorithmsCatalog.ts';
import { DSA28_PATTERNS } from '../../src/data/dsa28Patterns.ts';
import { DSA28_TRICKY_TEMPLATES } from '../../src/data/dsa28PatternTemplates.ts';
import {
  CURRICULUM_TOPICS,
} from '../../src/features/topics/data/curriculumIndex.ts';
import {
  getSixPillarsForAlgorithm,
  getSixPillarsForCurriculum,
  getSixPillarsForPattern28,
} from '../../src/data/sixPillarLearningMap.ts';
import {
  SYSTEM_LAYERS,
  SYSTEM_COMPONENTS,
  SYSTEM_SCENARIOS,
  evaluateSystemArchitecture,
} from '../../src/data/systemDesignData.ts';
import {
  INTERVIEW_FRAMEWORK_STEPS,
  CORE_ROADMAP_MODULES,
  DISTRIBUTED_ALGORITHMS,
  REASONING_QUIZ_ITEMS,
} from '../../src/data/systemDesignMasterRoadmapData.ts';
import { SYSTEM_DFD_PATTERNS } from '../../src/data/systemDfdLibraryData.ts';
import {
  QUERY_PIPELINE_STAGES,
  JOIN_ALGORITHMS,
  STORAGE_ENGINE_COMPARISON,
  ISOLATION_LEVELS_MATRIX,
  SQL_PLAYGROUND_PRESETS,
  simulateSqlOptimizer,
  EXPLAIN_BOTTLENECKS,
} from '../../src/data/databaseInternalsData.ts';
import {
  DATABASE_PARADIGMS,
  SQL_MASTERY_PATTERNS,
  SHARDING_STRATEGIES,
} from '../../src/data/databaseTaxonomyAndSqlData.ts';
import { DB_QUERY_DATA_FLOW_SCENARIOS } from '../../src/data/dbQueryDataFlowData.ts';

test('algorithms catalog has zero JS/Python/Java stubs and complete 6-pillar links', () => {
  assert.ok(ALGORITHMS_CATALOG.length >= 127, `expected >=127 algorithms, got ${ALGORITHMS_CATALOG.length}`);
  const ids = new Set();
  for (const algo of ALGORITHMS_CATALOG) {
    assert.ok(!ids.has(algo.id), `duplicate algorithm id: ${algo.id}`);
    ids.add(algo.id);
    assert.ok(algo.frames.length >= 3, `${algo.id} must have >=3 animation frames`);
    assert.ok(ALL_PRACTICE_CHALLENGES[algo.id], `${algo.id} missing practice challenge`);
    for (const lang of ['js', 'python', 'java']) {
      const code = algo.templates?.[lang] ?? '';
      const nonEmptyLines = code.split('\n').filter((l) => l.trim().length > 0).length;
      assert.ok(nonEmptyLines > 3, `${algo.id} has stub ${lang} template (${nonEmptyLines} lines)`);
    }
    const pillar = getSixPillarsForAlgorithm(algo.id);
    assert.ok(pillar.hasPractice && pillar.hasTutorGuide && pillar.hasTemplate && pillar.frameCount >= 3);
  }
  assert.equal(DSA28_TRICKY_TEMPLATES.length, DSA28_PATTERNS.length, 'every 28-pattern entry must have a code template');
  for (const p of DSA28_PATTERNS) {
    const link = getSixPillarsForPattern28(p.id);
    assert.ok(link.curriculumTopicId && link.algorithmId && link.hasTemplate);
  }
  for (const t of CURRICULUM_TOPICS) {
    const link = getSixPillarsForCurriculum(t.id);
    assert.ok(link.pattern28Id && link.algorithmId && link.hasPractice);
  }
});

test('system-design datasets and architecture evaluator are complete and consistent', () => {
  assert.ok(SYSTEM_LAYERS.length >= 3);
  assert.ok(SYSTEM_COMPONENTS.length >= 10);
  assert.ok(SYSTEM_SCENARIOS.length >= 3);
  assert.ok(INTERVIEW_FRAMEWORK_STEPS.length >= 4);
  assert.ok(CORE_ROADMAP_MODULES.length >= 4);
  assert.ok(DISTRIBUTED_ALGORITHMS.length >= 5);
  assert.ok(SYSTEM_DFD_PATTERNS.length >= 5);

  const scenario = SYSTEM_SCENARIOS[0];
  const sampleIds = SYSTEM_COMPONENTS.slice(0, 4).map((c) => c.id);
  const evaluation = evaluateSystemArchitecture(
    scenario,
    { dauMillions: 1, readWriteRatio: 10, latencyBudgetMs: 120, consistencyMode: 'availability' },
    sampleIds
  );
  assert.ok(evaluation && typeof evaluation === 'object' && typeof evaluation.estimatedQps === 'number');

  const quizIds = new Set();
  for (const q of REASONING_QUIZ_ITEMS) {
    assert.ok(!quizIds.has(q.id), `duplicate system-design quiz id: ${q.id}`);
    quizIds.add(q.id);
    assert.ok(Array.isArray(q.options) && q.options.length >= 3, `${q.id} needs >=3 options`);
    assert.ok(q.answerSummary && q.answerSummary.trim().length > 5, `${q.id} needs answerSummary`);
    assert.ok(q.reasoning && q.reasoning.trim().length > 10, `${q.id} needs reasoning`);
  }
});

test('db-internals datasets and SQL optimizer simulator are complete and valid', () => {
  assert.ok(QUERY_PIPELINE_STAGES.length >= 4);
  assert.ok(JOIN_ALGORITHMS.length >= 3);
  assert.ok(STORAGE_ENGINE_COMPARISON.length >= 2);
  assert.ok(ISOLATION_LEVELS_MATRIX.length >= 4);
  assert.ok(SQL_PLAYGROUND_PRESETS.length >= 3);
  assert.ok(EXPLAIN_BOTTLENECKS.length >= 3);
  assert.ok(DATABASE_PARADIGMS.length >= 4);
  assert.ok(SQL_MASTERY_PATTERNS.length >= 4);
  assert.ok(SHARDING_STRATEGIES.length >= 3);
  assert.ok(DB_QUERY_DATA_FLOW_SCENARIOS.length >= 3);

  const preset = SQL_PLAYGROUND_PRESETS[0];
  const sim = simulateSqlOptimizer({
    preset,
    rowCount: 1_000_000,
    indexStrategy: preset.recommendedIndex,
    workMemMb: 64,
    joinAlgorithm: 'auto',
  });
  assert.ok(sim && typeof sim === 'object');
});
