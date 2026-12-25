import { DSA28_PATTERNS } from './dsa28Patterns';
import {
  MASTER_13_TOPIC_BANK,
  PRODUCT_COMPANY_HIGH_YIELD,
} from './productCompanyMasterBank';
import { HIGH_ROI_45_PROBLEMS } from './highRoi45';
import { SENIOR_MASTERY_GUIDE } from './seniorMasteryGuide';
import { BIG_TECH_36_PROBLEMS } from '../../server/seed/bigTechTopicSeed';

export type ProblemBankSheet =
  | '28-Pattern'
  | 'Product 44'
  | 'Master 92'
  | 'Big-Tech 48'
  | 'High-ROI 50'
  | 'Top-450';

export type UnifiedExplorerDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface UnifiedExplorerProblem {
  id: string;
  key: string;
  title: string;
  difficulty: UnifiedExplorerDifficulty;
  number?: number;
  sheets: ProblemBankSheet[];
  topics: string[];
  patterns: string[];
  companies: string[];
  keyIdea?: string;
  brute?: string;
  optimal?: string;
  complexity?: string;
  url?: string;
  labProblemId?: string;
  trainerSlug?: string;
  curriculumTopicId?: string;
  solverPrompt?: string;
}

export const ALL_PROBLEM_BANK_SHEETS: readonly ProblemBankSheet[] = [
  '28-Pattern',
  'Product 44',
  'Master 92',
  'Big-Tech 48',
  'High-ROI 50',
  'Top-450',
];

function normalizeTitle(raw: string): string {
  return (raw || '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/^\d+[.)]\s*/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizeDifficulty(raw?: string): UnifiedExplorerDifficulty {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('easy')) return 'Easy';
  if (lower.includes('hard')) return 'Hard';
  return 'Medium';
}

function addUnique(target: string[], ...values: Array<string | undefined | null>): void {
  for (const raw of values) {
    const clean = raw?.trim();
    if (!clean) continue;
    if (!target.some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
      target.push(clean);
    }
  }
}

interface MutableEntry extends UnifiedExplorerProblem {
  _sheetSet: Set<ProblemBankSheet>;
}

export function buildUnifiedProblemExplorer(): {
  problems: UnifiedExplorerProblem[];
  rawRowCount: number;
  uniqueCount: number;
  multiSheetCount: number;
} {
  const byKey = new Map<string, MutableEntry>();
  let rawRowCount = 0;

  const upsert = (
    rawTitle: string,
    sheet: ProblemBankSheet,
    patch: {
      id: string;
      difficulty?: string;
      number?: number;
      topic?: string;
      pattern?: string;
      companies?: string[];
      keyIdea?: string;
      brute?: string;
      optimal?: string;
      complexity?: string;
      url?: string;
      labProblemId?: string;
      trainerSlug?: string;
      curriculumTopicId?: string;
      solverPrompt?: string;
    }
  ) => {
    rawRowCount += 1;
    const key = normalizeTitle(rawTitle);
    if (!key) return;
    let entry = byKey.get(key);
    if (!entry) {
      entry = {
        id: patch.id,
        key,
        title: rawTitle.replace(/^\d+[.)]\s*/, '').trim(),
        difficulty: normalizeDifficulty(patch.difficulty),
        number: patch.number,
        sheets: [],
        topics: [],
        patterns: [],
        companies: [],
        _sheetSet: new Set<ProblemBankSheet>(),
      };
      byKey.set(key, entry);
    }
    if (!entry._sheetSet.has(sheet)) {
      entry._sheetSet.add(sheet);
      entry.sheets.push(sheet);
    }
    if (!entry.number && patch.number) entry.number = patch.number;
    addUnique(entry.topics, patch.topic);
    addUnique(entry.patterns, patch.pattern);
    if (patch.companies) addUnique(entry.companies, ...patch.companies);
    if (!entry.keyIdea && patch.keyIdea) entry.keyIdea = patch.keyIdea;
    if (!entry.brute && patch.brute) entry.brute = patch.brute;
    if (!entry.optimal && patch.optimal) entry.optimal = patch.optimal;
    if (!entry.complexity && patch.complexity) entry.complexity = patch.complexity;
    if (!entry.url && patch.url) entry.url = patch.url;
    if (!entry.labProblemId && patch.labProblemId) entry.labProblemId = patch.labProblemId;
    if (!entry.trainerSlug && patch.trainerSlug) entry.trainerSlug = patch.trainerSlug;
    if (!entry.curriculumTopicId && patch.curriculumTopicId) {
      entry.curriculumTopicId = patch.curriculumTopicId;
    }
    if (!entry.solverPrompt && patch.solverPrompt) entry.solverPrompt = patch.solverPrompt;
  };

  // 1. 28-Pattern Roadmap (168 problems)
  for (const pat of DSA28_PATTERNS) {
    for (const prob of pat.problems) {
      upsert(prob.title, '28-Pattern', {
        id: prob.id,
        difficulty: prob.difficulty,
        number: prob.leetcodeNumber,
        pattern: pat.title,
        companies: prob.companies,
        keyIdea: prob.keyIdea,
        complexity: [prob.timeComplexity, prob.spaceComplexity].filter(Boolean).join(' · '),
        url: prob.url,
      });
    }
  }

  // 2. Product Company High-Yield 44
  for (const prob of PRODUCT_COMPANY_HIGH_YIELD) {
    upsert(prob.title, 'Product 44', {
      id: prob.id,
      difficulty: prob.difficulty,
      topic: prob.section,
      pattern: prob.primaryPattern,
      companies: prob.companies,
      keyIdea: prob.whyAsked,
      brute: prob.bruteForce,
      optimal: prob.optimalApproach,
      complexity: prob.optimalComplexity,
      curriculumTopicId: prob.curriculumTopicId,
      solverPrompt: prob.solverPrompt,
    });
  }

  // 3. Master 13-Topic Bank (92 problems)
  for (const section of MASTER_13_TOPIC_BANK) {
    for (const prob of section.problems) {
      upsert(prob.title, 'Master 92', {
        id: prob.id,
        difficulty: prob.difficulty,
        number: prob.number,
        topic: section.title,
        pattern: prob.patternClue,
        companies: prob.companies,
        curriculumTopicId: prob.curriculumTopicId || section.curriculumTopicId,
        solverPrompt: prob.solverPrompt,
      });
    }
  }

  // 4. Big-Tech 48 Topic & Company Problems
  for (const prob of BIG_TECH_36_PROBLEMS) {
    upsert(prob.title, 'Big-Tech 48', {
      id: prob.slug,
      difficulty: prob.difficulty,
      number: prob.number,
      topic: prob.topicCategory,
      pattern: prob.primaryPattern,
      companies: (prob.bigTechFrequency ?? []).map((f) => f.company),
      keyIdea:
        typeof prob.howToIdentify === 'string'
          ? prob.howToIdentify
          : prob.howToIdentify?.mentalModelQuestion || prob.promptSummary,
      labProblemId: prob.labProblemId,
      trainerSlug: prob.slug,
    });
  }

  // 5. High-ROI 50 Sheet
  for (const prob of HIGH_ROI_45_PROBLEMS) {
    upsert(prob.title, 'High-ROI 50', {
      id: `highroi-${prob.number}`,
      difficulty: prob.difficulty,
      number: prob.number,
      pattern: prob.primaryPattern,
      keyIdea: prob.ahaInsight,
      brute: prob.bruteApproach,
      optimal: prob.optimalApproach,
      labProblemId: prob.labProblemId,
    });
  }

  // 6. Senior Mastery Top-450 Bank
  for (const prob of SENIOR_MASTERY_GUIDE.problemBank) {
    upsert(prob.name, 'Top-450', {
      id: `top450-${prob.id}`,
      difficulty: prob.difficulty,
      topic: prob.topic,
      pattern: prob.keyword,
      brute: prob.brute,
      optimal: prob.optimal,
      curriculumTopicId: prob.topicId,
    });
  }

  const problems: UnifiedExplorerProblem[] = [...byKey.values()]
    .map(({ _sheetSet: _, ...rest }) => rest)
    .sort((a, b) => {
      // Surface multi-sheet high-ROI problems first, then by difficulty order / title
      if (b.sheets.length !== a.sheets.length) return b.sheets.length - a.sheets.length;
      const rank = { Easy: 0, Medium: 1, Hard: 2 };
      if (rank[a.difficulty] !== rank[b.difficulty]) return rank[a.difficulty] - rank[b.difficulty];
      return a.title.localeCompare(b.title);
    });

  const multiSheetCount = problems.filter((p) => p.sheets.length >= 2).length;
  return {
    problems,
    rawRowCount,
    uniqueCount: problems.length,
    multiSheetCount,
  };
}

export const UNIFIED_PROBLEM_EXPLORER = buildUnifiedProblemExplorer();
