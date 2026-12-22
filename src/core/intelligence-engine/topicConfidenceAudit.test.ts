import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRICULUM_TOPICS } from '../../features/topics/data/curriculumIndex';
import { DSA_GAME_CHALLENGES } from '../../features/dsa-games/data/challenges';
import { getTopicPuzzleLinks } from '../../features/dsa-games/data/topicPuzzleLinks';
import {
  auditTopicContentScore,
  computeLearnerConfidence,
  getIntelligenceTopicRecommendations,
} from './topicConfidenceAudit';

const validChallengeIds = new Set(DSA_GAME_CHALLENGES.map((c) => c.id));

test('every curriculum topic maps to >= 3 real playable Arcade missions and 3 level pointers', () => {
  for (const topic of CURRICULUM_TOPICS) {
    const bundle = getTopicPuzzleLinks(topic);
    assert.ok(
      bundle.missions.length >= 3,
      `Expected ${topic.id} to have >= 3 linked missions, got ${bundle.missions.length}`
    );
    for (const m of bundle.missions) {
      assert.ok(
        validChallengeIds.has(m.challengeId),
        `Dead mission id ${m.challengeId} linked from ${topic.id}`
      );
    }
    assert.deepEqual(
      bundle.levelPointers.map((p) => p.level),
      ['Beginner', 'Intermediate', 'Expert']
    );
  }
});

test('auditTopicContentScore verifies high audited depth across all 22 curriculum topics', () => {
  for (const topic of CURRICULUM_TOPICS) {
    const audit = auditTopicContentScore(topic);
    assert.ok(
      audit.overall >= 88,
      `Expected ${topic.id} audited score >= 88, got ${audit.overall} (${audit.dimensions.map((d) => `${d.key}:${d.score}`).join(', ')})`
    );
    assert.equal(audit.dimensions.length, 5);
  }
});

test('computeLearnerConfidence reports honest zero state and scales monotonically with evidence', () => {
  const unstarted = computeLearnerConfidence({
    isMastered: false,
    checkpointsChecked: 0,
    checkpointsTotal: 4,
  });
  assert.equal(unstarted.hasEvidence, false);
  assert.equal(unstarted.score, 0);
  assert.equal(unstarted.band, 'Unstarted');

  const partial = computeLearnerConfidence({
    isMastered: false,
    checkpointsChecked: 2,
    checkpointsTotal: 4,
    visualizerQuiz: { attempts: 2, correct: 2, currentStreak: 2, bestStreak: 2, lastUpdated: '2026-12-22' },
  });
  assert.equal(partial.hasEvidence, true);
  assert.ok(partial.score > unstarted.score && partial.score < 85);

  const mastered = computeLearnerConfidence({
    isMastered: true,
    checkpointsChecked: 4,
    checkpointsTotal: 4,
    visualizerQuiz: { attempts: 4, correct: 4, currentStreak: 4, bestStreak: 4, lastUpdated: '2026-12-22' },
    selfRatingAvg: 5,
  });
  assert.equal(mastered.score, 100);
  assert.equal(mastered.band, 'Verified Mastery');
});

test('getIntelligenceTopicRecommendations links curriculum topics to real graph nodes including games', () => {
  const ll = CURRICULUM_TOPICS.find((t) => t.id === 'linked-lists')!;
  const recs = getIntelligenceTopicRecommendations(ll, 6);
  assert.ok(recs.items.length >= 4);
  assert.ok(!recs.items.some((r) => r.id === 'topic:linked-lists'));
  assert.ok(recs.confidenceLabel.length > 0);
});
