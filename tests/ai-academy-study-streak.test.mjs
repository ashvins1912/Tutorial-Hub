import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiAcademyStudyStreak } from '../server/services/aiAcademyStudyStreak';

test('streak uses learner timezone instead of UTC date boundaries', () => {
  const now = new Date('2026-12-03T01:00:00.000Z');
  const result = buildAiAcademyStudyStreak([
    { reviewHistory: [{ attemptedAt: '2026-12-02T19:30:00.000Z' }] },
    { practiceCompletedAt: '2026-12-01T19:30:00.000Z' },
  ], now, 'Asia/Kolkata');
  assert.equal(result.currentStreak, 2);
  assert.equal(result.activeToday, true);
  assert.equal(result.timeZone, 'Asia/Kolkata');
});

test('streak remains alive through yesterday and resets after a missed day', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const alive = buildAiAcademyStudyStreak([
    { completedAt: '2026-12-02T10:00:00.000Z' },
    { practiceCompletedAt: '2026-12-01T10:00:00.000Z' },
  ], now, 'UTC');
  const reset = buildAiAcademyStudyStreak([
    { completedAt: '2026-11-30T10:00:00.000Z' },
    { practiceCompletedAt: '2026-11-29T10:00:00.000Z' },
  ], now, 'UTC');
  assert.equal(alive.currentStreak, 2);
  assert.equal(alive.activeToday, false);
  assert.equal(reset.currentStreak, 0);
});

test('longest streak is retained and invalid timezones safely fall back to UTC', () => {
  const now = new Date('2026-12-05T12:00:00.000Z');
  const result = buildAiAcademyStudyStreak([
    { completedAt: '2026-12-01T10:00:00.000Z' },
    { completedAt: '2026-12-02T10:00:00.000Z' },
    { completedAt: '2026-12-03T10:00:00.000Z' },
    { practiceCompletedAt: '2026-12-05T10:00:00.000Z' },
  ], now, 'Not/A-Timezone');
  assert.equal(result.longestStreak, 3);
  assert.equal(result.currentStreak, 1);
  assert.equal(result.timeZone, 'UTC');
});
