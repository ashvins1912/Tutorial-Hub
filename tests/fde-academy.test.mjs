import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_FDE_LESSONS,
  FDE_CODE_BLUEPRINTS,
  FDE_FIELD_CHECKLISTS,
  FDE_FIELD_SIMULATOR_SCENARIOS,
  FDE_FINAL_ASSESSMENT,
  FDE_PHASES,
} from '../src/features/fde-academy/fdeCurriculum.ts';
import { FDE_QUIZ_QUESTIONS } from '../src/features/dsa-games/data/fdeQuizQuestions.ts';
import { FDE_CRISIS_SCENARIOS } from '../src/features/dsa-games/data/fdeCrisisScenarios.ts';
import { ALL_SYSTEM_CRISIS_SCENARIOS } from '../src/features/dsa-games/data/allSystemDesignScenarios.ts';
import { BADGES_CATALOG, evaluateUnlockedBadges } from '../src/features/dsa-games/data/badges.ts';
import {
  buildFullAppQuizDeck,
  buildMasteryCatalog,
  buildMasteryTrackSummaries,
} from '../src/features/dsa-games/engine/fullContentGameBuilder.ts';
import { evaluateSystemScenario } from '../src/features/dsa-games/engine/systemDesignSim.ts';
import { createInitialGameState } from '../src/features/dsa-games/engine/scoring.ts';
import { DSA_GAME_CHALLENGES } from '../src/features/dsa-games/data/challenges.ts';
import {
  QUIZ_DOMAIN_CONTENT_LINKS,
  SD_SCENARIO_CONTENT_LINKS,
  VIEW_TO_GAME_LINKS,
} from '../src/features/dsa-games/data/contentGameLinks.ts';
import { getGlobalSearchIndex } from '../src/data/globalSearchCatalog.ts';

test('FDE Academy curriculum spans 10 phases and 36 unique practical lessons', () => {
  assert.equal(FDE_PHASES.length, 10);
  assert.equal(ALL_FDE_LESSONS.length, 36);

  const ids = new Set(ALL_FDE_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 36, 'All FDE lesson IDs must be unique');

  const levels = new Set(ALL_FDE_LESSONS.map((l) => l.level));
  for (const expected of ['Beginner', 'Intermediate', 'Advanced', 'Staff/Lead']) {
    assert.ok(levels.has(expected), `Missing FDE level: ${expected}`);
  }

  for (const lesson of ALL_FDE_LESSONS) {
    assert.ok(lesson.customerScenario.length > 20, `${lesson.id}: missing customerScenario`);
    assert.ok(lesson.practicalSteps.length >= 3, `${lesson.id}: needs >= 3 practicalSteps`);
    assert.ok(lesson.codeSnippet.code.length > 20, `${lesson.id}: missing runnable/reference snippet`);
    assert.ok(
      lesson.check.correctIndex >= 0 && lesson.check.correctIndex < lesson.check.options.length,
      `${lesson.id}: invalid check.correctIndex`,
    );
  }
});

test('FDE Code-Ready Kit (10 blueprints) and Field Checklists (6 runbooks) are complete and linked', () => {
  const lessonIds = new Set(ALL_FDE_LESSONS.map((l) => l.id));
  assert.equal(FDE_CODE_BLUEPRINTS.length, 10);
  const bpIds = new Set(FDE_CODE_BLUEPRINTS.map((b) => b.id));
  assert.equal(bpIds.size, 10);

  for (const bp of FDE_CODE_BLUEPRINTS) {
    assert.ok(bp.code.length > 120, `${bp.id}: blueprint should contain substantial production code`);
    assert.ok(bp.invariants.length >= 2, `${bp.id}: needs >= 2 production invariants`);
    assert.ok(lessonIds.has(bp.linkedLessonId), `${bp.id}: invalid linkedLessonId ${bp.linkedLessonId}`);
  }

  assert.equal(FDE_FIELD_CHECKLISTS.length, 6);
  for (const chk of FDE_FIELD_CHECKLISTS) {
    assert.ok(chk.items.length >= 4, `${chk.id}: needs >= 4 actionable items`);
  }
});

test('FDE Field Simulator (8 scenarios) and Certification Exam (12 questions) are valid', () => {
  assert.equal(FDE_FIELD_SIMULATOR_SCENARIOS.length, 8);
  for (const sc of FDE_FIELD_SIMULATOR_SCENARIOS) {
    assert.ok(sc.options.length === 3, `${sc.id}: expected 3 nuanced decision options`);
    const optimalCount = sc.options.filter((o) => o.isOptimal).length;
    assert.equal(optimalCount, 1, `${sc.id}: must have exactly 1 optimal choice`);
  }

  assert.equal(FDE_FINAL_ASSESSMENT.length, 12);
  for (const q of FDE_FINAL_ASSESSMENT) {
    assert.ok(q.options.length >= 3);
    assert.ok(q.answer >= 0 && q.answer < q.options.length);
  }
});

test('FDE Game Zone integration: 36 Quiz Blitz Qs (1:1), 4 Crisis Sims, 2 Badges, links, and Mastery Hub', () => {
  assert.equal(FDE_QUIZ_QUESTIONS.length, 36);
  const lessonIds = new Set(ALL_FDE_LESSONS.map((l) => l.id));
  const coveredLessons = new Set();

  for (const q of FDE_QUIZ_QUESTIONS) {
    assert.equal(q.domain, 'FDE');
    assert.equal(q.contentView, 'fde-academy');
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    const refLesson = q.sourceRefId?.replace(/^fde:/, '');
    assert.ok(refLesson && lessonIds.has(refLesson), `${q.id}: invalid lesson ref ${q.sourceRefId}`);
    coveredLessons.add(refLesson);
  }
  assert.equal(coveredLessons.size, 36, 'Every single FDE lesson must map 1:1 to a Quiz Blitz question');

  // Crisis simulator integration (4 FDE scenarios, 16 total)
  assert.equal(FDE_CRISIS_SCENARIOS.length, 4);
  assert.equal(ALL_SYSTEM_CRISIS_SCENARIOS.length, 16);
  for (const sc of FDE_CRISIS_SCENARIOS) {
    assert.ok(
      ALL_SYSTEM_CRISIS_SCENARIOS.some((item) => item.id === sc.id),
      `${sc.id} missing from ALL_SYSTEM_CRISIS_SCENARIOS`,
    );
    assert.ok(SD_SCENARIO_CONTENT_LINKS[sc.id], `${sc.id} missing content link`);
    const optimal = evaluateSystemScenario(
      sc,
      sc.mitigations.filter((m) => !m.isTrap).map((m) => m.id),
    );
    assert.equal(optimal.allPassed, true, `${sc.id} optimal solution must pass all tests`);
  }

  // Quiz deck, Mastery Hub, and links
  const fullDeck = buildFullAppQuizDeck();
  const fdeDeck = fullDeck.filter((q) => q.domain === 'FDE');
  assert.equal(fdeDeck.length, 36);

  const catalog = buildMasteryCatalog();
  assert.equal(catalog.filter((i) => i.track === 'FDE').length, 36);

  const tracks = buildMasteryTrackSummaries();
  const fdeTrack = tracks.find((t) => t.domain === 'FDE');
  assert.ok(fdeTrack);
  assert.equal(fdeTrack.itemCount, 36);
  assert.equal(fdeTrack.quizCount, 36);

  assert.equal(QUIZ_DOMAIN_CONTENT_LINKS.FDE.view, 'fde-academy');
  assert.equal(VIEW_TO_GAME_LINKS['fde-academy'].target.mode, 'system-design');

  // Badges unlock properly
  assert.ok(BADGES_CATALOG.some((b) => b.id === 'fde-field-responder'));
  assert.ok(BADGES_CATALOG.some((b) => b.id === 'fde-master-operator'));

  const state = createInitialGameState();
  state.sdClearedIds = ['fde-rag-acl-leak'];
  const afterOne = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.ok(afterOne.includes('fde-field-responder'));
  assert.ok(!afterOne.includes('fde-master-operator'));

  state.sdClearedIds = ['fde-rag-acl-leak', 'fde-legacy-erp-sync', 'fde-airgap-vpc-cutover'];
  state.quizDomainsCleared = ['FDE'];
  const afterThree = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.ok(!afterThree.includes('fde-master-operator'), 'Should require all 4 FDE scenarios');

  state.sdClearedIds = [
    'fde-rag-acl-leak',
    'fde-legacy-erp-sync',
    'fde-airgap-vpc-cutover',
    'fde-webhook-replay-storm',
  ];
  const afterAll = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.ok(afterAll.includes('fde-master-operator'));
});

test('Global Search index surfaces FDE Academy and new FDE lessons (webhooks, terraform, mcp)', () => {
  const index = getGlobalSearchIndex();
  const results = index.search('FDE', { limit: 15 });
  assert.ok(results.some((r) => r.doc.id === 'studio:fde-academy'));

  const whResults = index.search('webhook hmac', { limit: 10 });
  assert.ok(
    whResults.some((r) => r.doc.id === 'fde:fde-api-resilience-webhooks' || r.doc.id === 'game-sd:fde-webhook-replay-storm'),
    'Expected webhook HMAC search hits in FDE Academy / Crisis Sim',
  );
});
