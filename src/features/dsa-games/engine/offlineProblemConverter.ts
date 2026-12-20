import { ALGORITHMS_CATALOG } from '../../../data/algorithmsCatalog';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import { DSA_GAME_CHALLENGES } from '../data/challenges';
import { normalizeText, tokenize } from '../../../core/intelligence-engine/nlpTransforms';
import type { ComplexityClass, DsaGameChallenge } from '../types';

function inferComplexityClass(text: string, fallback: ComplexityClass): ComplexityClass {
  const t = text.toLowerCase();
  if (/o\s*\(\s*1\s*\)/.test(t)) return 'O(1)';
  if (/o\s*\(\s*log\s*n\s*\)/.test(t)) return 'O(log N)';
  if (/o\s*\(\s*n\s*log\s*n\s*\)/.test(t)) return 'O(N log N)';
  if (/o\s*\(\s*n\s*(\^?2|²|\*\s*n)\s*\)/.test(t)) return 'O(N²)';
  if (/o\s*\(\s*2\^n\s*\)/.test(t)) return 'O(2^N)';
  if (/o\s*\(\s*n\b/.test(t)) return 'O(N)';
  return fallback;
}

/**
 * 100% Free, Zero-Integration, Zero-LLM Offline Problem-to-Game Converter.
 *
 * Matches any problem title/URL/statement from LeetCode, GeeksforGeeks, NeetCode,
 * TakeUForward, or custom notes against the repository's verified 28 DSA Patterns,
 * 94 Algorithms Catalog, and built-in Arcade challenges using deterministic NLP
 * token overlap & exact slug matching.
 */
export function convertProblemOffline(input: {
  platform: string;
  query: string;
  url?: string;
  statement?: string;
}): DsaGameChallenge {
  const rawQuery = input.query.trim();
  const combinedText = `${rawQuery} ${input.url ?? ''} ${input.statement ?? ''}`;
  const queryNorm = normalizeText(combinedText);
  const queryTokens = new Set(tokenize(queryNorm));

  // 1. Direct match against built-in challenges (highest accuracy!)
  let bestBuiltin = DSA_GAME_CHALLENGES[0];
  let bestBuiltinScore = 0;
  for (const ch of DSA_GAME_CHALLENGES) {
    const hay = normalizeText(`${ch.title} ${ch.pattern} ${ch.summary}`);
    const chTokens = tokenize(hay);
    let score = 0;
    if (hay.includes(normalizeText(rawQuery)) && rawQuery.length >= 4) score += 12;
    for (const tok of queryTokens) {
      if (tok.length >= 3 && chTokens.includes(tok)) score += 3;
    }
    if (score > bestBuiltinScore) {
      bestBuiltinScore = score;
      bestBuiltin = ch;
    }
  }

  // 2. Match best DSA28 pattern deterministically
  let bestPattern = DSA28_PATTERNS[0];
  let bestPatternScore = 0;
  for (const p of DSA28_PATTERNS) {
    const hay = normalizeText(`${p.title} ${p.summary} ${p.mentalModel} ${p.triggerSignals.join(' ')}`);
    const pTokens = tokenize(hay);
    let score = 0;
    if (p.triggerSignals.some((sig) => queryNorm.includes(normalizeText(sig)))) score += 8;
    for (const tok of queryTokens) {
      if (tok.length >= 3 && pTokens.includes(tok)) score += 2.5;
    }
    if (score > bestPatternScore) {
      bestPatternScore = score;
      bestPattern = p;
    }
  }

  // 3. Match best algorithm guide from the 94-algorithm catalog
  let bestAlgo = ALGORITHMS_CATALOG[0];
  let bestAlgoScore = 0;
  for (const algo of ALGORITHMS_CATALOG) {
    const hay = normalizeText(`${algo.name} ${algo.category} ${algo.tagline} ${algo.coreIdea} ${(algo.whenToUse ?? []).join(' ')}`);
    const aTokens = tokenize(hay);
    let score = 0;
    if (hay.includes(normalizeText(rawQuery)) && rawQuery.length >= 4) score += 10;
    for (const tok of queryTokens) {
      if (tok.length >= 3 && aTokens.includes(tok)) score += 2;
    }
    if (score > bestAlgoScore) {
      bestAlgoScore = score;
      bestAlgo = algo;
    }
  }

  const slug =
    rawQuery
      .toLowerCase()
      .replace(/^https?:\/\/[^/]+\/(problems\/)?/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || `custom-${Date.now()}`;

  const cleanTitle = rawQuery.replace(/^https?:\/\/\S+/, '').trim() || bestAlgo.name;
  const targetTime = inferComplexityClass(bestPattern.timeComplexity || bestAlgo.timeComplexity, bestBuiltin.targetTime);
  const targetSpace = inferComplexityClass(bestPattern.spaceComplexity || bestAlgo.spaceComplexity, bestBuiltin.targetSpace);
  const useExactBuiltinCode = bestBuiltinScore >= 6;

  return {
    id: `offline-${slug}-${Math.abs(queryNorm.split('').reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) | 0, 7)) % 10000}`,
    number: 99,
    title: cleanTitle,
    pattern: bestPattern.shortTitle || bestAlgo.name,
    tier: bestPatternScore >= 6 || bestAlgoScore >= 6 ? 'patterns' : 'foundations',
    difficulty: targetTime === 'O(2^N)' ? 'Hard' : targetTime === 'O(N log N)' ? 'Medium' : 'Medium',
    summary:
      input.statement?.trim() ||
      `Matched offline to ${bestPattern.title} & ${bestAlgo.name}. ${bestPattern.mentalModel}`,
    constraints: [
      `Target Complexity: ${targetTime} time / ${targetSpace} space`,
      `Pattern Clue: ${bestPattern.triggerSignals.slice(0, 2).join(' · ') || bestAlgo.tagline}`,
      `Matched Free Local Source: ${bestAlgo.name} (no API key or LLM used)`,
    ],
    desiAnalogy: {
      hook: bestAlgo.shortName || bestPattern.shortTitle,
      intuition: bestAlgo.coreIdea,
    },
    examples: useExactBuiltinCode
      ? bestBuiltin.examples
      : [
          {
            input: `Problem mapped to ${bestPattern.shortTitle}`,
            output: `Target ${targetTime} time / ${targetSpace} space`,
            note: bestAlgo.loopInvariant || bestPattern.mentalModel,
          },
        ],
    targetTime,
    targetSpace,
    bruteTime: bestBuiltin.bruteTime === targetTime ? 'O(N²)' : bestBuiltin.bruteTime,
    bruteSpace: bestBuiltin.bruteSpace,
    foundationPrompt: `Classify the winning algorithm budget, core structure, and invariant for "${cleanTitle}".`,
    foundationCards: [
      {
        id: `${slug}-b-ok`,
        label: `${targetTime} Time · ${targetSpace} Space`,
        detail: `Optimal target matched to ${bestPattern.shortTitle}.`,
        targetSlot: 'budget',
        explanation: bestPattern.mentalModel,
      },
      {
        id: `${slug}-b-bad`,
        label: 'O(N³) Exhaustive Brute Scan',
        detail: 'Enumerates every possible combination redundantly.',
        targetSlot: null,
        explanation: 'Brute force skips the pattern invariant and fails large constraints.',
      },
      {
        id: `${slug}-s-ok`,
        label: bestAlgo.shortName || bestPattern.shortTitle,
        detail: bestAlgo.tagline,
        targetSlot: 'structure',
        explanation: bestAlgo.coreIdea,
      },
      {
        id: `${slug}-s-bad`,
        label: 'Unbounded Random Guessing',
        detail: 'No monotonic order, memo table, or index state.',
        targetSlot: null,
        explanation: 'Without the right structure, correctness and Big-O break down.',
      },
      {
        id: `${slug}-i-ok`,
        label: (bestAlgo.loopInvariant || bestPattern.mentalModel).slice(0, 72),
        detail: 'Core invariant preserved across every step.',
        targetSlot: 'invariant',
        explanation: bestAlgo.loopInvariant || bestPattern.mentalModel,
      },
      {
        id: `${slug}-i-bad`,
        label: 'Reset state arbitrarily on every step',
        detail: 'Destroys prior computation and repeats work.',
        targetSlot: null,
        explanation: 'Preserving the invariant is what makes optimal algorithms linear or logarithmic.',
      },
    ],
    pipelinePrompt: `Assemble the 4-stage execution pipeline for "${cleanTitle}" (${bestPattern.shortTitle}).`,
    pipelineBlocks: useExactBuiltinCode
      ? bestBuiltin.pipelineBlocks.map((b, i) => ({ ...b, id: `${slug}-p-${i}` }))
      : [
          {
            id: `${slug}-p-init`,
            label: `Initialize ${bestAlgo.shortName || bestPattern.shortTitle} state`,
            codeHint: 'let state = ..., best = ...;',
            targetSlot: 'init',
            explanation: 'Allocate only the minimal state required by the optimal invariant.',
          },
          {
            id: `${slug}-p-loop`,
            label: 'Iterate once over input boundaries',
            codeHint: 'for (let i = 0; i < nums.length; i++)',
            targetSlot: 'loop',
            explanation: `Drives the solution within ${targetTime} time.`,
          },
          {
            id: `${slug}-p-trans`,
            label: 'Apply invariant transition & update best',
            codeHint: '// preserve invariant & skip dominated work',
            targetSlot: 'transition',
            explanation: bestPattern.mentalModel,
          },
          {
            id: `${slug}-p-ret`,
            label: 'Return final optimal answer',
            codeHint: 'return best;',
            targetSlot: 'return',
            explanation: 'Completes cleanly after loop invariant holds across all elements.',
          },
          {
            id: `${slug}-p-bad1`,
            label: 'Re-scan full array inside every step',
            codeHint: 'for (let j = 0; j < nums.length; j++) // trap',
            targetSlot: null,
            explanation: 'Nested full scan degrades runtime unnecessarily to O(N²).',
          },
          {
            id: `${slug}-p-bad2`,
            label: 'Sort without checking order constraint',
            codeHint: 'nums.sort() // destroys original indices',
            targetSlot: null,
            explanation: 'Destroys positional invariants when indices or order matter.',
          },
        ],
    functionName: bestBuiltin.functionName,
    starterCode: bestBuiltin.starterCode,
    referenceSolution: bestBuiltin.referenceSolution,
    bruteSolution: bestBuiltin.bruteSolution,
    hints: [
      `Pattern match: ${bestPattern.title} — ${bestPattern.mentalModel}`,
      `Algorithm guide: ${bestAlgo.name} — ${bestAlgo.coreIdea}`,
      `When to use: ${bestAlgo.whenToUse?.[0] ?? bestPattern.triggerSignals.join(', ')}`,
    ],
    testCases: bestBuiltin.testCases,
    benchmark: bestBuiltin.benchmark,
    complexityTips: {
      time: bestPattern.timeComplexity || bestAlgo.timeComplexity,
      space: bestPattern.spaceComplexity || bestAlgo.spaceComplexity,
    },
    compareMode: bestBuiltin.compareMode,
    sourceMeta: {
      platform: `${input.platform} · Offline Local Match (Free)`,
      query: rawQuery,
      url: input.url?.trim() || undefined,
      citations: [
        { url: '#local-pattern', title: `Local Pattern: ${bestPattern.title}` },
        { url: '#local-algo', title: `Local Guide: ${bestAlgo.name}` },
      ],
      importedAt: new Date().toISOString(),
    },
  };
}
