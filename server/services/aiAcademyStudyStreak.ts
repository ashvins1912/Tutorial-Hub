function dateKey(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

function shiftDateKey(key: string, days: number): string {
  const date = new Date(`${key}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function buildAiAcademyStudyStreak(
  records: Array<{ completedAt?: Date | string | null; lastReviewedAt?: Date | string | null; practiceCompletedAt?: Date | string | null; reviewHistory?: Array<{ attemptedAt: Date | string }> }>,
  now = new Date(),
  timeZone = 'UTC',
) {
  let safeTimeZone = timeZone;
  try { new Intl.DateTimeFormat('en-US', { timeZone: safeTimeZone }).format(now); }
  catch { safeTimeZone = 'UTC'; }

  const activeDays = new Set<string>();
  for (const record of records) {
    const activityDates = [record.completedAt, record.lastReviewedAt, record.practiceCompletedAt, ...(record.reviewHistory ?? []).map((entry) => entry.attemptedAt)];
    for (const value of activityDates) {
      if (!value) continue;
      const date = new Date(value);
      if (Number.isFinite(date.getTime())) activeDays.add(dateKey(date, safeTimeZone));
    }
  }

  const today = dateKey(now, safeTimeZone);
  const yesterday = shiftDateKey(today, -1);
  const activeToday = activeDays.has(today);
  let cursor = activeToday ? today : yesterday;
  let currentStreak = 0;
  while (activeDays.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  const sorted = [...activeDays].sort();
  let longestStreak = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of sorted) {
    run = previous && shiftDateKey(previous, 1) === day ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    previous = day;
  }

  return {
    currentStreak,
    longestStreak,
    activeToday,
    lastActiveDate: sorted.at(-1) ?? null,
    timeZone: safeTimeZone,
  };
}
