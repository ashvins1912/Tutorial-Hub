/**
 * Phase 9.8 — transparent tokenizer and context-budget teaching utilities.
 * This is deliberately a heuristic tokenizer, never a substitute for a provider tokenizer.
 */
export type TokenPiece = { text: string; kind: 'word' | 'punctuation'; index: number };

export function tokenizeApproximate(input: string): TokenPiece[] {
  if (!input) return [];
  const pieces: TokenPiece[] = [];
  // Unicode-aware lexical units. Long words are split into six-code-point chunks
  // to illustrate subword fragmentation; this is not a BPE/WordPiece vocabulary.
  const units = input.match(/[\\p{L}\\p{N}]+|[^\\s\\p{L}\\p{N}]/gu) ?? [];
  for (const unit of units) {
    const kind = /^[\\p{L}\\p{N}]+$/u.test(unit) ? 'word' : 'punctuation';
    if (kind === 'punctuation') {
      pieces.push({ text: unit, kind, index: pieces.length });
      continue;
    }
    const chars = Array.from(unit);
    for (let offset = 0; offset < chars.length; offset += 6) {
      pieces.push({ text: chars.slice(offset, offset + 6).join(''), kind, index: pieces.length });
    }
  }
  return pieces;
}

export type ContextSegment = { id: string; label: string; text: string; priority: number };
export type BudgetedSegment = ContextSegment & { estimatedTokens: number; included: boolean };
export type ContextBudgetResult = {
  budget: number;
  reservedOutput: number;
  inputBudget: number;
  estimatedInput: number;
  estimatedOutput: number;
  remaining: number;
  overflow: number;
  segments: BudgetedSegment[];
};

export function estimateTokens(input: string): number {
  return tokenizeApproximate(input).length;
}

/** Keep higher-priority segments first; stable input order breaks priority ties. */
export function budgetContext(
  segments: ContextSegment[],
  contextWindow: number,
  reservedOutput: number,
): ContextBudgetResult {
  const window = Math.max(1, Math.floor(Number.isFinite(contextWindow) ? contextWindow : 1));
  const output = Math.min(window, Math.max(0, Math.floor(Number.isFinite(reservedOutput) ? reservedOutput : 0)));
  const inputBudget = window - output;
  const ranked = segments.map((segment, index) => ({
    ...segment,
    estimatedTokens: estimateTokens(segment.text),
    included: false,
    originalIndex: index,
  })).sort((a, b) => b.priority - a.priority || a.originalIndex - b.originalIndex);
  let remaining = inputBudget;
  for (const segment of ranked) {
    if (segment.estimatedTokens <= remaining) {
      segment.included = true;
      remaining -= segment.estimatedTokens;
    }
  }
  const estimatedInput = ranked.reduce((sum, segment) => sum + segment.estimatedTokens, 0);
  const includedInput = inputBudget - remaining;
  const ordered = ranked.sort((a, b) => a.originalIndex - b.originalIndex).map(({ originalIndex: _originalIndex, ...segment }) => segment);
  return {
    budget: window,
    reservedOutput: output,
    inputBudget,
    estimatedInput,
    estimatedOutput: output,
    remaining,
    overflow: Math.max(0, estimatedInput - includedInput),
    segments: ordered,
  };
}

export function explainBudget(result: ContextBudgetResult): string {
  if (result.overflow === 0) return 'All estimated input fits within the input budget; output capacity remains reserved.';
  return `${result.overflow} estimated input tokens do not fit. Lower-priority segments are excluded first; shorten or summarize them, retrieve less history, or increase the context window.`;
}
