import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAppIntelligenceEngine } from './appCorpusAdapter';
import {
  getAlgorithmIntelligenceReport,
  getCodeLevelIntelligenceReport,
  getDsaCorpusCoverageAudit,
} from './dsaCodeIntelligence';
import { ALGORITHMS_CATALOG } from '../../data/algorithmsCatalog';
import { CURRICULUM_TOPICS } from '../../features/topics/data/curriculumIndex';
import { DSA28_PATTERNS } from '../../data/dsa28Patterns';

test('Multi-Pass Intelligence Engine indexes and connects 100% of DSA, Algorithm, Pattern, Code-Tier, and Game layers', () => {
  const engine = buildAppIntelligenceEngine();
  const audit = getDsaCorpusCoverageAudit(engine);

  const byKey = new Map(audit.layers.map((l) => [l.key, l]));
  assert.equal(byKey.get('curriculum')?.indexedCount, CURRICULUM_TOPICS.length);
  assert.equal(byKey.get('algorithms')?.indexedCount, ALGORITHMS_CATALOG.length);
  assert.equal(byKey.get('patterns')?.indexedCount, DSA28_PATTERNS.length);
  assert.equal(byKey.get('codeTiers')?.indexedCount, CURRICULUM_TOPICS.length * 3);

  for (const layer of audit.layers) {
    assert.equal(
      layer.coveragePct,
      100,
      `Expected 100% KG connectivity for ${layer.label}, got ${layer.linkedCount}/${layer.indexedCount} (${layer.coveragePct}%)`
    );
  }
  assert.equal(audit.allLayersConnected, true);
  assert.ok(audit.practiceGameEdges >= 100, `Expected 100+ practice_game edges, got ${audit.practiceGameEdges}`);
  assert.ok(audit.deepDiveEdges >= 100, `Expected 100+ deep_dive edges, got ${audit.deepDiveEdges}`);
  assert.ok(audit.teachesConceptEdges >= 100, `Expected 100+ teaches_concept edges, got ${audit.teachesConceptEdges}`);

  // Verify real curriculum -> game direct edge exists (fixing the old topic: vs curriculum: bug!)
  const llNeighbors = engine.findRelatedNodes('curriculum:linked-lists', 20);
  assert.ok(
    llNeighbors.some((n) => n.nodeId.startsWith('game-dsa:')),
    'Expected curriculum:linked-lists to link directly to playable game-dsa:* mission(s)'
  );
  assert.ok(
    llNeighbors.some((n) => n.nodeId.startsWith('code:linked-lists:')),
    'Expected curriculum:linked-lists to link directly to code:linked-lists:* tiers'
  );
});

test('getAlgorithmIntelligenceReport returns 6-pass cross-layer matches for algorithms', () => {
  const engine = buildAppIntelligenceEngine();
  const sampleAlgo = ALGORITHMS_CATALOG.find((a) => a.id === 'binary-search') ?? ALGORITHMS_CATALOG[0];
  const report = getAlgorithmIntelligenceReport(sampleAlgo, 6, engine);

  assert.equal(report.seedNodeId, `algo:${sampleAlgo.id}`);
  assert.equal(report.activePasses, 6);
  assert.ok(report.items.length >= 4, `Expected >= 4 linked items for ${sampleAlgo.id}`);
  assert.ok(report.items.every((i) => i.id !== report.seedNodeId));
  assert.ok(report.items.every((i) => i.confidencePct > 0));
});

test('getCodeLevelIntelligenceReport detects code mechanisms, bug risks, and 6-pass links', () => {
  const engine = buildAppIntelligenceEngine();
  const ll = CURRICULUM_TOPICS.find((t) => t.id === 'linked-lists')!;
  const pyLine = ll.solutions.optimal.code.python.find((l) => l.code.includes('.next')) ?? ll.solutions.optimal.code.python[0];
  const report = getCodeLevelIntelligenceReport(ll, 'optimal', pyLine.code, pyLine.annotation, 4, engine);

  assert.equal(report.seedNodeId, 'code:linked-lists:optimal');
  assert.equal(report.activePasses, 6);
  assert.ok(report.mechanismLabel.length > 5);
  assert.ok(report.bugRisk.length > 10);
  assert.ok(report.relatedItems.length >= 2);
});
