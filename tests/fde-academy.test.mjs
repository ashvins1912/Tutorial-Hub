import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_FDE_LESSONS,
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

test('FDE Academy curriculum spans 8 phases and 24 unique practical lessons', () => {
  assert.equal(FDE_PHASES.length, 8);
  assert.equal(ALL_FDE_LESSONS.length, 24);

  const ids = new Set(ALL_FDE_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 24, 'All FDE lesson IDs must be unique');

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

test('FDE Field Simulator scenarios and Certification Exam are valid', () => {
  assert.equal(FDE_FIELD_SIMULATOR_SCENARIOS.length, 4);
  for (const sc of FDE_FIELD_SIMULATOR_SCENARIOS) {
    assert.ok(sc.options.length >= 3, `${sc.id}: needs >= 3 decision options`);
    const optimalCount = sc.options.filter((o) => o.isOptimal).length;
    assert.equal(optimalCount, 1, `${sc.id}: must have exactly 1 optimal choice`);
  }

  assert.equal(FDE_FINAL_ASSESSMENT.length, 8);
  for (const q of FDE_FINAL_ASSESSMENT) {
    assert.ok(q.options.length >= 3);
    assert.ok(q.answer >= 0 && q.answer < q.options.length);
  }
});

test('FDE Game Zone integration: 24 Quiz Blitz Qs, 3 Crisis Sims, 2 Badges, links, and Mastery Hub', () => {
  assert.equal(FDE_QUIZ_QUESTIONS.length, 24);
  const lessonIds = new Set(ALL_FDE_LESSONS.map((l) => l.id));

  for (const q of FDE_QUIZ_QUESTIONS) {
    assert.equal(q.domain, 'FDE');
    assert.equal(q.contentView, 'fde-academy');
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    const refLesson = q.sourceRefId?.replace(/^fde:/, '');
    assert.ok(refLesson && lessonIds.has(refLesson), `${q.id}: invalid lesson ref ${q.sourceRefId}`);
  }

  // Crisis simulator integration
  assert.equal(FDE_CRISIS_SCENARIOS.length, 3);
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
  assert.equal(fdeDeck.length, 24);

  const catalog = buildMasteryCatalog();
  assert.equal(catalog.filter((i) => i.track === 'FDE').length, 24);

  const tracks = buildMasteryTrackSummaries();
  const fdeTrack = tracks.find((t) => t.domain === 'FDE');
  assert.ok(fdeTrack);
  assert.equal(fdeTrack.itemCount, 24);
  assert.equal(fdeTrack.quizCount, 24);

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
  const afterAll = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.ok(afterAll.includes('fde-master-operator'));
});

test('Global Search index surfaces FDE Academy and FDE lessons', () => {
  const index = getGlobalSearchIndex();
  const results = index.search('FDE', { limit: 15 });
  assert.ok(results.length >= 5, 'Expected FDE search results');
  assert.ok(
    results.some((r) => r.doc.id === 'studio:fde-academy'),
    'Expected studio:fde-academy in search results for "FDE"',
  );
});
