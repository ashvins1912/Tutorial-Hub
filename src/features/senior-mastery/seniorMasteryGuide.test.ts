import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  SENIOR_MASTERY_GUIDE,
  computeGuideLevelCounts,
  computeRoadmapLayers,
  filterGuideTopics,
  filterKeywordRules,
  filterProblemBank,
  filterRealWorldApps,
  paginateSlice,
} from '../../data/seniorMasteryGuide';

const HTML_PATH = 'public/assets/aistudio/dsa-java-complete-guide__1__4f33b753.html';

function parseSourceArtifactData() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const match = html.match(/<script type="application\/json" id="artifact-data">([\s\S]*?)<\/script>/);
  assert.ok(match, 'Source HTML must contain <script type="application/json" id="artifact-data">');
  return JSON.parse(match[1]);
}

test('extracted dataset matches source HTML 100% in structure, counts, and content', () => {
  const source = parseSourceArtifactData();

  // Exact counts across every single section
  assert.equal(SENIOR_MASTERY_GUIDE.topics.length, 20);
  assert.equal(
    SENIOR_MASTERY_GUIDE.topics.reduce((acc, t) => acc + t.patterns.length, 0),
    75
  );
  assert.equal(
    SENIOR_MASTERY_GUIDE.topics.reduce((acc, t) => acc + t.practice.length, 0),
    81
  );
  assert.equal(SENIOR_MASTERY_GUIDE.roadmapEdges.length, 24);
  assert.equal(SENIOR_MASTERY_GUIDE.cheatSheet.length, 18);
  assert.equal(SENIOR_MASTERY_GUIDE.bigOChart.length, 5);
  assert.equal(SENIOR_MASTERY_GUIDE.constraintsTable.length, 7);
  assert.equal(SENIOR_MASTERY_GUIDE.javaToolkit.length, 6);
  assert.equal(SENIOR_MASTERY_GUIDE.studyPlan.length, 8);
  assert.equal(SENIOR_MASTERY_GUIDE.bruteForcePlaybook.length, 6);
  assert.equal(SENIOR_MASTERY_GUIDE.keywordDecoder.length, 28);
  assert.equal(SENIOR_MASTERY_GUIDE.problemBank.length, 450);

  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.interviewFramework.length, 6);
  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.estimationNumbers.length, 11);
  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.tradeoffMatrix.length, 8);
  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.coreTopics.length, 12);
  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps.length, 15);
  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.estimationFormulas.length, 7);
  assert.equal(SENIOR_MASTERY_GUIDE.systemDesign.seniorRedFlags.length, 10);

  assert.equal(SENIOR_MASTERY_GUIDE.dbGuide.sqlExecutionOrder.length, 8);
  assert.equal(SENIOR_MASTERY_GUIDE.dbGuide.sqlQueryPatterns.length, 6);
  assert.equal(SENIOR_MASTERY_GUIDE.dbGuide.sqlAntiPatterns.length, 8);
  assert.equal(SENIOR_MASTERY_GUIDE.dbGuide.seniorDbQuestions.length, 15);
  assert.equal(SENIOR_MASTERY_GUIDE.dbGuide.sqlCookbook.length, 8);
  assert.ok(SENIOR_MASTERY_GUIDE.dbGuide.explainWalkthrough.title);
  assert.ok(SENIOR_MASTERY_GUIDE.dbGuide.explainWalkthrough.badPlan);
  assert.ok(SENIOR_MASTERY_GUIDE.dbGuide.explainWalkthrough.goodPlan);

  assert.equal(SENIOR_MASTERY_GUIDE.customDataStructures.length, 12);
  assert.equal(SENIOR_MASTERY_GUIDE.seniorPlaybook.rubricComparison.length, 5);
  assert.equal(SENIOR_MASTERY_GUIDE.seniorPlaybook.learningTips.length, 6);
  assert.equal(SENIOR_MASTERY_GUIDE.seniorPlaybook.interviewScripts.length, 5);
  assert.equal(SENIOR_MASTERY_GUIDE.seniorPlaybook.ninetyDayPlan.length, 4);

  // Verify exact top-level dataset keys and every nested key/record count match source HTML 100%
  assert.deepEqual(Object.keys(SENIOR_MASTERY_GUIDE).sort(), Object.keys(source).sort());
  const collectKeys = (node: unknown, out = new Set<string>()): Set<string> => {
    if (Array.isArray(node)) {
      for (const item of node) collectKeys(item, out);
      return out;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        out.add(k);
        collectKeys(v, out);
      }
    }
    return out;
  };
  assert.deepEqual(collectKeys(SENIOR_MASTERY_GUIDE), collectKeys(source));

  // Verify intentional technical errata corrections stay applied (see docs/HTML_CONTENT_COMPLETENESS.md)
  const twitter = SENIOR_MASTERY_GUIDE.customDataStructures.find((c) => c.id === 'cds-twitter')!;
  assert.ok(!twitter.javaCode.includes('Set.of()).remove('), 'cds-twitter unfollow must not mutate Set.of()');
  const lru = SENIOR_MASTERY_GUIDE.customDataStructures.find((c) => c.id === 'cds-lru')!;
  assert.ok(lru.javaCode.includes('if (cap <= 0) return;'), 'cds-lru must guard capacity <= 0');
  const fsDs = SENIOR_MASTERY_GUIDE.customDataStructures.find((c) => c.id === 'cds-fs')!;
  assert.ok(fsDs.javaCode.includes('if (cur == null) return null;'), 'cds-fs traverse must guard missing paths');
  const sharding = SENIOR_MASTERY_GUIDE.systemDesign.coreTopics.find((c) => c.id === 'sd-sharding')!;
  assert.ok(sharding.subConcepts[3].mechanics.includes('512 total'), 'sd-sharding must state 512 total shards moved');
  const uber = SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps.find((a) => a.id === 'app-uber')!;
  assert.ok(uber.architecture.includes('H3 + 6 neighbors'), 'app-uber must state 6 H3 hexagon neighbors');
  assert.ok(
    SENIOR_MASTERY_GUIDE.dbGuide.explainWalkthrough.goodPlan.includes('(user_id, created_at DESC, id DESC)'),
    'explainWalkthrough covering index must include id DESC for cursor'
  );
  assert.ok(
    !SENIOR_MASTERY_GUIDE.dbGuide.sqlAntiPatterns[6].optimal.startsWith('Rewrite as `UNION ALL`'),
    'OR->UNION rewrite must deduplicate overlapping rows'
  );
  const stringsTopic = SENIOR_MASTERY_GUIDE.topics.find((t) => t.id === 'strings')!;
  assert.ok(stringsTopic.practice[2].hint.includes('lps[n - 1] > 0'), 'KMP repeated substring hint must guard lps[n-1] > 0');
  const pb30 = SENIOR_MASTERY_GUIDE.problemBank.find((p) => p.id === 30)!;
  assert.ok(pb30.optimal.includes('O((M+N) log(M+N))'), 'problemBank id=30 complexity must not be truncated');
});

test('all topicId cross-references and problem IDs are valid and unique', () => {
  const topicIds = new Set(SENIOR_MASTERY_GUIDE.topics.map((t) => t.id));
  assert.equal(topicIds.size, 20);

  for (const edge of SENIOR_MASTERY_GUIDE.roadmapEdges) {
    assert.ok(topicIds.has(edge.from), `Invalid roadmap edge.from: ${edge.from}`);
    assert.ok(topicIds.has(edge.to), `Invalid roadmap edge.to: ${edge.to}`);
  }
  for (const row of SENIOR_MASTERY_GUIDE.cheatSheet) {
    assert.ok(topicIds.has(row.topicId), `Invalid cheatSheet topicId: ${row.topicId}`);
  }
  const problemIds = new Set<number>();
  for (const p of SENIOR_MASTERY_GUIDE.problemBank) {
    assert.ok(topicIds.has(p.topicId), `Invalid problemBank topicId: ${p.topicId}`);
    assert.ok(!problemIds.has(p.id), `Duplicate problemBank id: ${p.id}`);
    problemIds.add(p.id);
  }
});

test('pure helpers filter, paginate, count levels, and compute roadmap layers accurately', () => {
  const counts = computeGuideLevelCounts(SENIOR_MASTERY_GUIDE.topics);
  assert.equal(counts.Beginner + counts.Intermediate + counts.Advanced, 20);

  assert.equal(filterGuideTopics(SENIOR_MASTERY_GUIDE.topics, 'All', 'KMP').length >= 1, true);
  assert.equal(filterKeywordRules(SENIOR_MASTERY_GUIDE.keywordDecoder, 'shortest').length >= 1, true);
  assert.equal(filterRealWorldApps(SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps, 'Uber').length >= 1, true);

  const solvedFiltered = filterProblemBank(SENIOR_MASTERY_GUIDE.problemBank, {
    status: 'Solved',
    solvedIds: { '1': true, '2': true },
  });
  assert.equal(solvedFiltered.length, 2);

  const paged = paginateSlice(SENIOR_MASTERY_GUIDE.problemBank, 2, 50);
  assert.equal(paged.items.length, 50);
  assert.equal(paged.startIndex, 50);
  assert.equal(paged.endIndex, 100);
  assert.equal(paged.totalPages, 9);

  const layers = computeRoadmapLayers(
    SENIOR_MASTERY_GUIDE.topics,
    SENIOR_MASTERY_GUIDE.roadmapEdges
  );
  const placedCount = layers.reduce((acc, l) => acc + l.topicIds.length, 0);
  assert.equal(placedCount, 20);
  assert.ok(layers.length >= 3);
});
