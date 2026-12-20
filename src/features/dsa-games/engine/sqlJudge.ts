import type { GameGrade, SqlGameChallenge, SqlJudgeResult } from '../types';

export function stripSqlComments(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--.*$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sqlGrade(score: number): GameGrade {
  if (score >= 920) return 'S';
  if (score >= 760) return 'A';
  if (score >= 580) return 'B';
  return 'C';
}

export function judgeSqlSubmission(
  challenge: SqlGameChallenge,
  rawSql: string,
): SqlJudgeResult {
  const cleaned = stripSqlComments(rawSql);
  const warnings: string[] = [];

  if (!cleaned) {
    return {
      passed: false,
      score: 0,
      grade: 'C',
      checks: challenge.requiredPatterns.map((p) => ({
        label: p.label,
        passed: false,
        message: p.tip,
      })),
      warnings: ['Write a SQL statement before running the judge.'],
      expectedHeaders: challenge.expectedHeaders,
      expectedRows: challenge.expectedRows,
    };
  }

  const checks = challenge.requiredPatterns.map((pattern) => {
    const regex = new RegExp(pattern.regexSource, 'i');
    const ok = regex.test(cleaned);
    return {
      label: pattern.label,
      passed: ok,
      message: ok ? `Matched: ${pattern.label}` : pattern.tip,
    };
  });

  // Evaluate explicit forbidden anti-patterns
  for (const forbidden of challenge.forbiddenPatterns ?? []) {
    const regex = new RegExp(forbidden.regexSource, 'i');
    if (regex.test(cleaned)) {
      warnings.push(forbidden.warning);
    }
  }

  // Universal safety check for UPDATE/DELETE without WHERE
  if (/^\s*(UPDATE|DELETE)\b/i.test(cleaned) && !/\bWHERE\b/i.test(cleaned)) {
    const msg = 'Safety warning: UPDATE/DELETE without WHERE affects every single row in the table!';
    if (!warnings.includes(msg)) warnings.push(msg);
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const totalChecks = Math.max(1, checks.length);
  const passed = passedCount === checks.length && warnings.length === 0;

  let score = Math.round((passedCount / totalChecks) * 850);
  if (passed) {
    score += 150;
  } else {
    score -= warnings.length * 140;
  }
  score = Math.max(0, score);

  return {
    passed,
    score,
    grade: sqlGrade(score),
    checks,
    warnings,
    resultHeaders: passed ? challenge.expectedHeaders : undefined,
    resultRows: passed ? challenge.expectedRows : undefined,
    expectedHeaders: challenge.expectedHeaders,
    expectedRows: challenge.expectedRows,
  };
}
