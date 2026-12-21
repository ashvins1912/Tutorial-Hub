import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppIntelligenceEngine,
  ContextAugmentedCache,
  editDistance,
  extractSalientKeywords,
  GenericIntelligenceEngine,
  runNlpTransformPass,
  WeightedKnowledgeGraph,
} from './index';

test('NLP transform normalizes technical terms, stems, bigrams, and recovers typos', () => {
  const out = runNlpTransformPass('Kubernets CI/CD B+ Tree scaling', ['cloud-devops', 'os-db'], true);
  assert.ok(out.normalized.includes('cicd'));
  assert.ok(out.normalized.includes('btree'));
  assert.ok(out.activeTokens.includes('kubernets'));
  assert.ok(out.bigrams.length > 0);
  assert.ok(out.charTrigrams.length > 0);
  assert.ok(out.typoCorrections.some((c) => c.from === 'kubernets' && c.to === 'kubernetes'));
  assert.ok(out.matchedClusterIds.length > 0);
  assert.ok(out.expandedTerms.length > 0);
  assert.equal(editDistance('dijksta', 'dijkstra'), 1);

  const keywords = extractSalientKeywords(
    'Solar microgrids balance battery inverters with distributed photovoltaic storage and forecasting.',
    6
  );
  assert.ok(keywords.includes('solar') || keywords.includes('microgrids'));
  assert.ok(keywords.includes('battery') || keywords.includes('inverters'));
});

test('WeightedKnowledgeGraph PageRank converges with probability mass ~1.0 and PPR reaches 2-hop bridges', () => {
  const g = new WeightedKnowledgeGraph();
  for (const id of ['a', 'b', 'c', 'd', 'e']) g.addNode(id);
  g.addEdge({ source: 'a', target: 'b', relation: 'prerequisite', weight: 4 });
  g.addEdge({ source: 'b', target: 'c', relation: 'deep_dive', weight: 3 });
  g.addEdge({ source: 'c', target: 'd', relation: 'applies_in', weight: 3 });
  g.addEdge({ source: 'd', target: 'a', relation: 'links_to', weight: 2 });
  // Dangling node e receives link from c
  g.addEdge({ source: 'c', target: 'e', relation: 'practice_game', weight: 2 });

  g.computeGlobalPageRank(0.85, 40, 1e-7);
  let totalMass = 0;
  for (const score of g.globalPageRank.values()) totalMass += score;
  assert.ok(Math.abs(totalMass - 1) < 1e-4, `Expected PageRank mass ~1.0, got ${totalMass}`);
  assert.ok(g.lastGlobalIterations >= 1);

  const ppr = g.runPersonalizedPageRank(new Map([['a', 100]]), { alpha: 0.3, iterations: 18, maxHops: 2 });
  assert.equal(ppr.hopDistance.get('a'), 0);
  assert.equal(ppr.hopDistance.get('b'), 1);
  assert.equal(ppr.hopDistance.get('c'), 2);
  assert.ok((ppr.scores.get('b') ?? 0) > (ppr.scores.get('c') ?? 0));
  assert.ok((ppr.scores.get('c') ?? 0) > 0);
  const path = g.buildExplanationPath('c', ppr.parentEdge, (id) => id.toUpperCase());
  assert.equal(path.length, 2);
  assert.ok(path[0].includes('A') && path[0].includes('B'));
});

test('ContextAugmentedCache handles exact hit, near-duplicate hit, miss, LRU eviction, and version invalidation', () => {
  const cache = new ContextAugmentedCache({ maxEntries: 2, nearHitThreshold: 0.65 });
  assert.equal(cache.lookup('all::k1', 'all', ['double', 'pay'], ['_do', 'dou', 'pay'], 1).status, 'MISS');

  cache.store({
    canonicalKey: 'all::k1',
    domain: 'all',
    originalQuery: 'double payment',
    tokenSignature: ['double', 'pay'],
    trigrams: ['_do', 'dou', 'oub', 'pay', 'ay_'],
    topNodeIds: ['n1'],
    priorScores: { n1: 90 },
    anchorSummary: 'Idempotency prevents double charges.',
    corpusVersion: 1,
  });

  // L1 exact hit
  const exact = cache.lookup('all::k1', 'all', ['double', 'pay'], ['_do', 'dou', 'pay'], 1);
  assert.equal(exact.status, 'EXACT_HIT');
  assert.deepEqual(exact.cachedNodeIds, ['n1']);

  // L2 near-duplicate hit (different canonical key, high overlap)
  const near = cache.lookup('all::k2', 'all', ['double', 'pay'], ['_do', 'dou', 'oub', 'pay'], 1);
  assert.equal(near.status, 'NEAR_HIT');
  assert.ok(near.similarity >= 0.65);

  // Version invalidation removes stale entries
  cache.invalidateVersion(2);
  assert.equal(cache.size, 0);

  // LRU eviction caps size at maxEntries=2
  cache.store({
    canonicalKey: 'k1', domain: 'all', originalQuery: 'q1', tokenSignature: ['a'], trigrams: ['aaa'],
    topNodeIds: ['n1'], priorScores: {}, anchorSummary: '', corpusVersion: 2,
  });
  cache.store({
    canonicalKey: 'k2', domain: 'all', originalQuery: 'q2', tokenSignature: ['b'], trigrams: ['bbb'],
    topNodeIds: ['n2'], priorScores: {}, anchorSummary: '', corpusVersion: 2,
  });
  cache.store({
    canonicalKey: 'k3', domain: 'all', originalQuery: 'q3', tokenSignature: ['c'], trigrams: ['ccc'],
    topNodeIds: ['n3'], priorScores: {}, anchorSummary: '', corpusVersion: 2,
  });
  assert.equal(cache.size, 2);
});

test('GenericIntelligenceEngine executes all 6 passes, supports CAG warm reuse, feedback boosts, and pass toggles', () => {
  const engine = new GenericIntelligenceEngine();
  engine.registerNodes([
    {
      id: 'idempotency',
      title: 'Idempotency Keys & Ledger',
      summary: 'Prevent duplicate payment charges using unique client request keys and atomic writes.',
      domain: 'fintech',
      sourceLabel: 'Payments Guide',
      tags: ['payment', 'idempotent', 'double charge', 'retry'],
      baseAuthority: 10,
    },
    {
      id: 'outbox',
      title: 'Transactional Outbox Pattern',
      summary: 'Guarantee reliable event delivery alongside database commits without dual-write bugs.',
      domain: 'fintech',
      sourceLabel: 'Distributed Guide',
      tags: ['outbox', 'kafka', 'atomicity', 'retry'],
      baseAuthority: 8,
    },
    {
      id: 'dlq',
      title: 'Dead Letter Queue Recovery',
      summary: 'Isolate poison retry messages so consumers keep draining healthy events.',
      domain: 'fintech',
      sourceLabel: 'Reliability Guide',
      tags: ['dlq', 'retry', 'poison message', 'broker'],
      baseAuthority: 7,
    },
    {
      id: 'payment-game',
      title: 'Play Crisis Sim: Double Payment Storm',
      summary: 'Interactive simulator to defend a checkout gateway from retried duplicate transactions.',
      domain: 'fintech',
      sourceLabel: 'Arcade',
      tags: ['game', 'payment', 'simulator'],
      baseAuthority: 6,
    },
  ]);
  engine.registerEdges([
    { source: 'idempotency', target: 'outbox', relation: 'deep_dive', weight: 4.5, bidirectional: true },
    { source: 'outbox', target: 'dlq', relation: 'applies_in', weight: 4.0 },
    { source: 'idempotency', target: 'payment-game', relation: 'practice_game', weight: 4.8 },
    { source: 'payment-game', target: 'idempotency', relation: 'teaches_concept', weight: 4.8 },
  ]);

  // Cold run
  const run1 = engine.query('double payment idempotent');
  assert.equal(run1.traces.length, 6);
  assert.equal(run1.cag.status, 'MISS');
  assert.equal(run1.results[0]?.node.id, 'idempotency');
  assert.ok(run1.synthesis.practiceLinks.some((l) => l.nodeId === 'payment-game'));
  assert.ok(run1.subgraph.nodes.length >= 3);

  // Repeated run hits L1 CAG cache
  const run2 = engine.query('idempotent double payment');
  assert.equal(run2.cag.status, 'EXACT_HIT');

  // Re-run with graph & KAG disabled updates agreement denominator cleanly
  const lexicalOnly = engine.query('double payment idempotent', {
    passes: { knowledgeGraph: false, kag: false, cag: false },
  });
  assert.equal(lexicalOnly.traces.find((t) => t.id === 'knowledgeGraph')?.enabled, false);
  assert.equal(lexicalOnly.traces.find((t) => t.id === 'kag')?.enabled, false);
  assert.equal(lexicalOnly.results[0]?.breakdown.agreementTotal, 2);

  // Deterministic feedback boosts outbox higher on subsequent run
  engine.recordFeedback('outbox', 25);
  const boosted = engine.query('double payment idempotent');
  const outboxHit = boosted.results.find((r) => r.node.id === 'outbox');
  assert.ok(outboxHit && outboxHit.breakdown.feedbackBoost === 25);
});

test('GenericIntelligenceEngine ingests completely non-DSA custom plain text domains seamlessly', () => {
  const engine = new GenericIntelligenceEngine();
  engine.ingestPlainText({
    title: 'Espresso Extraction Pressure',
    text: 'Consistent 9-bar pressure and fine burr grind size control espresso crema, extraction yield, and bitterness balance.',
    domain: 'coffee',
  });
  engine.ingestPlainText({
    title: 'Conical Burr Calibration',
    text: 'Aligning conical burr grind size prevents channeling during 9-bar espresso extraction.',
    domain: 'coffee',
  });
  engine.ingestPlainText({
    title: 'Pour-Over Bloom Timing',
    text: 'Wetting fresh grounds for 40 seconds releases trapped carbon dioxide before steady spiral pouring.',
    domain: 'coffee',
  });

  const telemetry = engine.getTelemetry();
  assert.equal(telemetry.nodeCount, 3);
  assert.ok(telemetry.edgeCount >= 1, 'Expected auto-extracted keyword edges linking coffee nodes');

  const res = engine.query('burr grind espresso pressure');
  assert.ok(res.results.length >= 2);
  assert.ok(res.results[0].node.domain === 'coffee');
  assert.ok(res.results[0].neighbors.length >= 1);

  assert.equal(engine.removeCustomNodes(), 3);
  assert.equal(engine.getTelemetry().nodeCount, 0);
});

test('buildAppIntelligenceEngine integrates all real app catalogs, typed edges, and game <-> content links', () => {
  const engine = buildAppIntelligenceEngine();
  const telemetry = engine.getTelemetry();

  assert.ok(telemetry.nodeCount >= 300, `Expected 300+ app nodes, got ${telemetry.nodeCount}`);
  assert.ok(telemetry.edgeCount >= 400, `Expected 400+ weighted graph edges, got ${telemetry.edgeCount}`);
  assert.ok((telemetry.edgesByRelation.practice_game ?? 0) > 0, 'Expected practice_game edges');
  assert.ok((telemetry.edgesByRelation.teaches_concept ?? 0) > 0, 'Expected teaches_concept edges');
  assert.ok((telemetry.edgesByRelation.prerequisite ?? 0) > 0, 'Expected prerequisite edges');

  // Typo-tolerant multi-pass query
  const typoRes = engine.query('kubernets pod crash');
  assert.ok(typoRes.results.length > 0);
  assert.ok(typoRes.nlp.typoCorrections.some((c) => c.to === 'kubernetes'));
  assert.ok(typoRes.totalDurationMs >= 0);

  // Payment/fintech query surfaces grounded system design + practice game links
  const payRes = engine.query('double payment idempotent');
  assert.ok(payRes.results.length > 0);
  const topTitle = payRes.results[0].node.title;
  assert.ok(
    /payment|upi|stripe|idempoten/i.test(topTitle) && !/fuzzy/i.test(topTitle),
    `Expected Payment/UPI/Stripe/Idempotency result #1, got: "${topTitle}"`
  );
  assert.ok(payRes.synthesis.anchorSummary.length > 20);
  assert.ok(payRes.subgraph.nodes.length >= 2);

  // Concept blueprints are indexed and linked
  const bpRes = engine.query('consistent hashing ring');
  assert.ok(bpRes.results.some((r) => r.node.sourceLabel === 'Concept Engine Blueprint'));
});

test('CAG L2 near-hit isolates entries by passMask so disabled passes never receive stale priors', () => {
  const cache = new ContextAugmentedCache({ maxEntries: 10, nearHitThreshold: 0.6 });
  cache.store({
    canonicalKey: 'all::NCLGKRM::double|idempoten|payment',
    domain: 'all',
    passMask: 'NCLGKRM',
    originalQuery: 'double payment idempotent',
    tokenSignature: ['double', 'idempoten', 'payment'],
    trigrams: ['dou', 'oub', 'pay', 'aym', 'ide', 'dem'],
    topNodeIds: ['n1'],
    priorScores: { n1: 90 },
    anchorSummary: 'cached',
    corpusVersion: 1,
  });

  // Same passMask -> NEAR_HIT allowed
  const sameMask = cache.lookup(
    'all::NCLGKRM::idempoten|payment|double',
    'all',
    ['idempoten', 'payment', 'double'],
    ['dou', 'oub', 'pay', 'aym', 'ide', 'dem'],
    1,
    true,
    'NCLGKRM'
  );
  assert.equal(sameMask.status, 'NEAR_HIT');

  // Different passMask (P4 disabled) -> must MISS instead of leaking graph-ranked priors
  const diffMask = cache.lookup(
    'all::NCL-KRM::idempoten|payment|double',
    'all',
    ['idempoten', 'payment', 'double'],
    ['dou', 'oub', 'pay', 'aym', 'ide', 'dem'],
    1,
    true,
    'NCL-KRM'
  );
  assert.equal(diffMask.status, 'MISS');
});

test('empty query authority overview respects disabled NLP pass count and domain-scoped authority', () => {
  const engine = new GenericIntelligenceEngine();
  engine.registerNodes([
    { id: 'a1', title: 'Alpha Hub', summary: 'Core node', domain: 'alpha', sourceLabel: 'S', tags: ['alpha'], baseAuthority: 10 },
    { id: 'a2', title: 'Alpha Leaf', summary: 'Leaf node', domain: 'alpha', sourceLabel: 'S', tags: ['alpha'], baseAuthority: 2 },
    { id: 'b1', title: 'Beta Leaf', summary: 'Isolated domain node', domain: 'beta', sourceLabel: 'S', tags: ['beta'], baseAuthority: 1 },
  ]);
  engine.registerEdge({ source: 'a2', target: 'a1', relation: 'links_to', weight: 4 });
  engine.rebuildIndex();

  const overview = engine.query('', {
    domain: 'beta',
    passes: { nlp: false, cag: false, lexicalNgram: false, knowledgeGraph: true, kag: true, reliabilityFusion: true },
  });
  assert.equal(overview.activePassCount, 3, 'Only enabled passes (KG, KAG, Fusion) should count as active');
  assert.equal(overview.results.length, 1);
  assert.equal(overview.results[0].breakdown.globalAuthorityScore, 100, 'Domain-filtered leader should normalize to 100');
});

test('VisualDiagramSynthesizer sanitizes Mermaid syntax, guards empty processes, and connects extra DFD stores', async () => {
  const { VisualDiagramSynthesizer } = await import('../intelligent-engine/VisualDiagramSynthesizer');
  const synth = new VisualDiagramSynthesizer();
  const concept = {
    id: 'test-colons',
    title: 'Redis: LRU; Cache',
    category: 'Systems',
    tags: ['redis'],
    coreMentalModel: 'Fast key:value store',
    invariantRule: 'Keep hot keys: O(1)\nEvict oldest; always',
    complexity: { time: 'O(1)', space: 'O(N)' },
    visualSpec: {
      inputs: ['get:key'],
      processes: [],
      dataStores: ['HashMap: idx', 'DoublyLinkedList; lru'],
      outputs: ['val:out'],
      decisionBranches: [{ condition: 'cache:hit', truePath: 'promote; head', falsePath: 'fetch:db' }],
    },
    problemGenerators: [],
  };

  const sm = synth.generateStateMachine(concept);
  assert.equal(sm.mermaidCode.includes('Phase1'), false, 'Should not emit dangling Phase1 when processes empty');
  assert.equal(sm.mermaidCode.includes('AdjustState --> InitState'), true);

  const seq = synth.generateDataStructureTrace(concept);
  assert.equal(seq.mermaidCode.includes('participant Store as HashMap - idx'), true);
  assert.equal(seq.mermaidCode.includes('\nEvict'), false, 'Newlines must be stripped from Mermaid labels');

  const withOneProc = { ...concept, visualSpec: { ...concept.visualSpec, processes: ['Lookup'] } };
  const dfd = synth.generateDataFlowDiagram(withOneProc);
  assert.equal(dfd.mermaidCode.includes('P0 <-->|Read/Write State| DS1'), true, 'Extra data store must connect to last process');
});

test('IntelligentLearningEngine removes stale trigrams when upgrading an existing concept', async () => {
  const { createSeededLearningEngine } = await import('../intelligent-engine/IntelligentLearningEngine');
  const eng = createSeededLearningEngine();
  eng.registerCustomConceptFromSpec({
    id: 'custom-upgradable',
    title: 'Zephyr Quantum Router',
    category: 'Custom',
    tags: ['zephyrqx'],
    coreMentalModel: 'Old text zephyrqx',
    invariantRule: 'Old invariant',
    complexity: { time: 'O(1)', space: 'O(1)' },
    visualSpec: { inputs: ['a'], processes: ['b'], dataStores: ['c'], outputs: ['d'], decisionBranches: [] },
  });
  assert.ok(eng.findConcepts('zephyrqx').some((c) => c.id === 'custom-upgradable'));

  eng.registerCustomConceptFromSpec({
    id: 'custom-upgradable',
    title: 'Boreal Graph Planner',
    category: 'Custom',
    tags: ['borealgr'],
    coreMentalModel: 'New text borealgr',
    invariantRule: 'New invariant',
    complexity: { time: 'O(V+E)', space: 'O(V)' },
    visualSpec: { inputs: ['a'], processes: ['b'], dataStores: ['c'], outputs: ['d'], decisionBranches: [] },
  });
  assert.equal(eng.findConcepts('zephyrqx').some((c) => c.id === 'custom-upgradable'), false, 'Old trigrams must be cleaned on upgrade');
  assert.equal(eng.findConcepts('borealgr').some((c) => c.id === 'custom-upgradable'), true);
});

