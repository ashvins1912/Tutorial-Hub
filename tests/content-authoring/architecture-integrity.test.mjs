import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { getStaticSearchDocuments } from '../../src/data/globalSearchCatalog.ts';
import { ALGORITHMS_CATALOG } from '../../src/data/algorithmsCatalog.ts';
import { PROBLEMS } from '../../src/data/problems.ts';
import { DSA28_PATTERNS } from '../../src/data/dsa28Patterns.ts';
import { CURRICULUM_TOPICS } from '../../src/features/topics/data/curriculumIndex.ts';
import { SYSTEM_DFD_PATTERNS } from '../../src/data/systemDfdLibraryData.ts';
import { STUDIO_KNOWLEDGE_PROFILES } from '../../src/data/knowledgeLinkRegistry.ts';
import { SENIOR_MASTERY_GUIDE } from '../../src/data/seniorMasteryGuide.ts';
import { studios, bankModes, searchDestination } from '../../src/features/library/navigation.ts';
import { buildLibrary } from '../../src/features/library/catalog.ts';
import { missions } from '../../src/features/dsa-games/engine/topicRoutes.ts';
import { DSA_GAME_CHALLENGES } from '../../src/features/dsa-games/data/challenges.ts';
import { ALL_SYSTEM_CRISIS_SCENARIOS } from '../../src/features/dsa-games/data/allSystemDesignScenarios.ts';
import { SQL_GAME_CHALLENGES } from '../../src/features/dsa-games/data/sqlChallenges.ts';

test('Every global search document has a unique ID and resolves to a real target', () => {
  const docs = getStaticSearchDocuments();
  const seen = new Set();
  for (const doc of docs) {
    assert.ok(!seen.has(doc.id), `Duplicate search document ID: ${doc.id}`);
    seen.add(doc.id);
  }

  const algoIds = new Set(ALGORITHMS_CATALOG.map((a) => a.id));
  const probIds = new Set(PROBLEMS.map((p) => p.id));
  const patIds = new Set(DSA28_PATTERNS.map((p) => p.id));
  const currIds = new Set(CURRICULUM_TOPICS.map((t) => t.id));
  const gameDsaIds = new Set(DSA_GAME_CHALLENGES.map((c) => c.id));
  const gameSdIds = new Set(ALL_SYSTEM_CRISIS_SCENARIOS.map((c) => c.id));
  const gameSqlIds = new Set(SQL_GAME_CHALLENGES.map((c) => c.id));
  const studioIds = new Set([...Object.keys(studios), 'start']);

  for (const doc of docs) {
    const a = doc.action;
    if (a.type === 'algorithm') assert.ok(algoIds.has(a.algorithmId), `${doc.id} -> ${a.algorithmId}`);
    if (a.type === 'classic-problem') assert.ok(probIds.has(a.problemId), `${doc.id} -> ${a.problemId}`);
    if (a.type === 'pattern28') assert.ok(patIds.has(a.patternId), `${doc.id} -> ${a.patternId}`);
    if (a.type === 'curriculum-topic') assert.ok(currIds.has(a.topicId), `${doc.id} -> ${a.topicId}`);
    if (a.type === 'view' || a.type === 'hub-tab') assert.ok(studioIds.has(a.view), `${doc.id} -> ${a.view}`);
    if (a.type === 'roadmap-tab') assert.ok(Object.hasOwn(bankModes, a.tab), `${doc.id} -> ${a.tab}`);
    if (a.type === 'game') {
      if (a.target.mode === 'arcade' && a.target.challengeId) {
        assert.ok(gameDsaIds.has(a.target.challengeId), `${doc.id} -> ${a.target.challengeId}`);
      }
      if (a.target.mode === 'system-design' && a.target.scenarioId) {
        assert.ok(gameSdIds.has(a.target.scenarioId), `${doc.id} -> ${a.target.scenarioId}`);
      }
      if (a.target.mode === 'sql' && a.target.sqlId) {
        assert.ok(gameSqlIds.has(a.target.sqlId), `${doc.id} -> ${a.target.sqlId}`);
      }
    }
  }
});

test('All DFD pattern cross-links and game mission routes resolve to existing entities', () => {
  const algoIds = new Set(ALGORITHMS_CATALOG.map((a) => a.id));
  const probIds = new Set(PROBLEMS.map((p) => p.id));
  const gameDsaIds = new Set(DSA_GAME_CHALLENGES.map((c) => c.id));
  const gameSdIds = new Set(ALL_SYSTEM_CRISIS_SCENARIOS.map((c) => c.id));
  const gameSqlIds = new Set(SQL_GAME_CHALLENGES.map((c) => c.id));

  assert.equal(algoIds.size, ALGORITHMS_CATALOG.length, 'Duplicate algorithm IDs detected');
  assert.equal(probIds.size, PROBLEMS.length, 'Duplicate classic problem IDs detected');

  for (const pat of SYSTEM_DFD_PATTERNS) {
    for (const rel of pat.relatedProblems ?? []) {
      assert.ok(probIds.has(rel.problemId), `DFD ${pat.id} invalid problemId: ${rel.problemId}`);
    }
    for (const algo of pat.algorithmsUsed ?? []) {
      if (algo.algoId) {
        assert.ok(algoIds.has(algo.algoId), `DFD ${pat.id} invalid algoId: ${algo.algoId}`);
      }
    }
  }

  for (const key of Object.keys(missions)) {
    assert.ok(
      gameDsaIds.has(key) || gameSdIds.has(key) || gameSqlIds.has(key),
      `topicRoutes mission key not found: ${key}`
    );
  }
});

test('Every studio has a knowledge profile with valid cross-links', () => {
  const studioIds = new Set([...Object.keys(studios), 'start']);
  for (const id of Object.keys(studios)) {
    const profile = STUDIO_KNOWLEDGE_PROFILES[id];
    assert.ok(profile, `Missing STUDIO_KNOWLEDGE_PROFILES entry for ${id}`);
    assert.ok(profile.plainEnglishSummary.trim().length > 10, `Empty summary for ${id}`);
    assert.ok(profile.links.length >= 2, `Expected at least 2 cross-links for ${id}`);
    for (const link of profile.links) {
      assert.ok(studioIds.has(link.targetView), `${id} links to unknown studio ${link.targetView}`);
    }
  }
});

test('Consolidated modules are mounted only in their single canonical studio host', () => {
  const secondaryChecks = [
    ['src/components/SystemDesignStudio.tsx', ['CloudFintechDeploymentView', 'InternetSearchAiWebLab', 'ComputerNetworkingMasteryLab']],
    ['src/components/devops/DevOpsCloudStudio.tsx', ['ComputerNetworkingMasteryLab']],
    ['src/components/languages/LanguagesTutorialStudio.tsx', ['CloudDevCompleteTutorial']],
    ['src/components/fullstack/FullStackSystemsStudio.tsx', ['SpringAi2MasterStudio']],
    ['src/features/ai-academy/components/AIEngineeringAcademy.tsx', ['SpringAi2MasterStudio', 'AgenticAiMasterbook200View']],
    ['src/components/system-design/SystemDesignHandbookView.tsx', ['BackendMasterbook30DaysView', 'CaseStudies30MasterbookView']],
    ['src/components/system-design/RealWorldArchitecturesAndInterviewLab.tsx', ['BookMyShowArchitectureLab']],
    ['src/components/database/DatabaseInternalsStudio.tsx', ['OptimisticVsPessimisticLockLab']],
    ['src/components/database/ProductionOpsAndCapacityLab.tsx', ['PitrRecoveryPlayground', 'RowLevelSecurityVisualizer']],
  ];

  for (const [file, forbiddenSymbols] of secondaryChecks) {
    const source = readFileSync(file, 'utf8');
    for (const symbol of forbiddenSymbols) {
      assert.ok(
        !new RegExp(`<${symbol}\\b|<Bounded${symbol}\\b`).test(source),
        `${file} should redirect instead of mounting duplicate ${symbol}`
      );
    }
  }

  const appSource = readFileSync('src/App.tsx', 'utf8');
  const skillTreeMounts = appSource.match(/<MicroFrontends\.NoobToProSkillTree\b/g) ?? [];
  assert.equal(skillTreeMounts.length, 1, 'NoobToProSkillTree should mount only once in App.tsx');
  assert.match(appSource, /<MicroFrontends\.SeniorMasteryStudySuite[\s\S]*?embedded\b/);

  const authGateSource = readFileSync('src/auth/AuthGate.tsx', 'utf8');
  assert.ok(!authGateSource.includes('senior-mastery'), 'AuthGate must not introduce a standalone senior-mastery page');
  assert.ok(!authGateSource.includes('LazySeniorMasteryStudySuite'), 'AuthGate must not lazy-load standalone SeniorMasteryStudySuite');

  const quickRevSource = readFileSync('src/components/QuickRevisionHub.tsx', 'utf8');
  assert.match(quickRevSource, /<BruteForceSignalsSection[\s\S]*?onJumpToTopic=/);
});

test('Senior Mastery Guide is completely indexed in both Library and Global Search', () => {
  const library = buildLibrary();
  const findShelf = (id) => library.find((c) => c.id === id);
  const expectedCounts = {
    'senior-topics': SENIOR_MASTERY_GUIDE.topics.length,
    'senior-problems': SENIOR_MASTERY_GUIDE.problemBank.length,
    'senior-keywords': SENIOR_MASTERY_GUIDE.keywordDecoder.length,
    'senior-brute-force': SENIOR_MASTERY_GUIDE.bruteForcePlaybook.length,
    'senior-cheat-sheet': SENIOR_MASTERY_GUIDE.cheatSheet.length,
    'senior-big-o': SENIOR_MASTERY_GUIDE.bigOChart.length,
    'senior-constraints': SENIOR_MASTERY_GUIDE.constraintsTable.length,
    'senior-custom-ds': SENIOR_MASTERY_GUIDE.customDataStructures.length,
    'senior-java-toolkit': SENIOR_MASTERY_GUIDE.javaToolkit.length,
    'senior-sd-core': SENIOR_MASTERY_GUIDE.systemDesign.coreTopics.length,
    'senior-sd-apps': SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps.length,
    'senior-sd-framework': SENIOR_MASTERY_GUIDE.systemDesign.interviewFramework.length,
    'senior-sd-numbers': SENIOR_MASTERY_GUIDE.systemDesign.estimationNumbers.length,
    'senior-sd-formulas': SENIOR_MASTERY_GUIDE.systemDesign.estimationFormulas.length,
    'senior-sd-tradeoffs': SENIOR_MASTERY_GUIDE.systemDesign.tradeoffMatrix.length,
    'senior-sd-redflags': SENIOR_MASTERY_GUIDE.systemDesign.seniorRedFlags.length,
    'senior-sql-order': SENIOR_MASTERY_GUIDE.dbGuide.sqlExecutionOrder.length,
    'senior-sql-patterns': SENIOR_MASTERY_GUIDE.dbGuide.sqlQueryPatterns.length,
    'senior-sql-antipatterns': SENIOR_MASTERY_GUIDE.dbGuide.sqlAntiPatterns.length,
    'senior-db-explain': 1,
    'senior-db-qa': SENIOR_MASTERY_GUIDE.dbGuide.seniorDbQuestions.length,
    'senior-sql-cookbook': SENIOR_MASTERY_GUIDE.dbGuide.sqlCookbook.length,
    'senior-study-plan': SENIOR_MASTERY_GUIDE.studyPlan.length,
    'senior-rubric': SENIOR_MASTERY_GUIDE.seniorPlaybook.rubricComparison.length,
    'senior-tips': SENIOR_MASTERY_GUIDE.seniorPlaybook.learningTips.length,
    'senior-scripts': SENIOR_MASTERY_GUIDE.seniorPlaybook.interviewScripts.length,
    'senior-90day': SENIOR_MASTERY_GUIDE.seniorPlaybook.ninetyDayPlan.length,
  };

  for (const [shelfId, count] of Object.entries(expectedCounts)) {
    const shelf = findShelf(shelfId);
    assert.ok(shelf, `Missing library shelf: ${shelfId}`);
    assert.equal(shelf.entries.length, count, `Count mismatch for ${shelfId}`);
  }

  const smDocs = getStaticSearchDocuments().filter((d) => d.id.startsWith('sm-'));
  const totalExpected = Object.values(expectedCounts).reduce((a, b) => a + b, 0);
  assert.equal(smDocs.length, totalExpected, 'All Senior Mastery Guide items must appear in search');
  for (const doc of smDocs) {
    const dest = searchDestination(doc);
    assert.ok(dest?.shelf && findShelf(dest.shelf), `Unresolved shelf for ${doc.id}`);
    assert.ok(
      findShelf(dest.shelf).entries.some((e) => e.id === dest.item),
      `Unresolved item for ${doc.id} -> ${JSON.stringify(dest)}`
    );
  }

  const smDir = 'src/features/senior-mastery';
  const smCode = readdirSync(smDir)
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => readFileSync(`${smDir}/${f}`, 'utf8'))
    .join('\n');
  const requiredDatasets = [
    'topics',
    'roadmapEdges',
    'cheatSheet',
    'bigOChart',
    'constraintsTable',
    'javaToolkit',
    'studyPlan',
    'bruteForcePlaybook',
    'keywordDecoder',
    'problemBank',
    'customDataStructures',
    'interviewFramework',
    'estimationNumbers',
    'tradeoffMatrix',
    'coreTopics',
    'realWorldApps',
    'estimationFormulas',
    'seniorRedFlags',
    'sqlExecutionOrder',
    'sqlQueryPatterns',
    'sqlAntiPatterns',
    'seniorDbQuestions',
    'sqlCookbook',
    'explainWalkthrough',
    'rubricComparison',
    'learningTips',
    'interviewScripts',
    'ninetyDayPlan',
  ];
  for (const key of requiredDatasets) {
    assert.ok(smCode.includes(key), `HTML dataset not referenced in senior-mastery UI: ${key}`);
  }
});
