import type { ComplexityClass, DsaGameChallenge } from '../types';
import { catalogTopics } from '../../../../shared/brainCatalog';
import { cases } from '../../../../shared/brainCases';
import data from './missionBank.json' with { type: 'json' };

const topics = new Map(catalogTopics.map((t) => [t.topic, t]));
const fixtures: Record<string, number[][]> = data.inputs;
const tiers = { Easy: 'foundations', Medium: 'patterns', Hard: 'mastery' } as const;
const bounds: Record<keyof typeof data.inputs, string> = {
  z: '1–10 directed triples with weights 0 or 1',
  t: '2–16 nodes with at most two children each',
  a: '3–12 signed entries',
  b: '2–10 positive entries under 100',
  c: '1–12 binary digits',
  s: '2–12 ascending keys in 1..15, ties allowed',
  p: '2–10 entries',
  g: '1–12 directed or undirected edge records as specified',
  e: '1–10 triples with weights in 1..10',
  d: 'Acyclic graph with signed weights',
  i: '2–10 distinct pairs, 0 ≤ first < second ≤ 10',
  k: 'Three equal-length feeds of positive integers',
  f: 'Successors are valid indices or -1',
  h: 'At least two nodes',
  q: '1–4 rows, nonnegative entries',
  v: '1, 2, 4 or 8 entries',
  x: 'Single-digit operands with at most five operands',
  u: 'At most 10 clauses',
  log: 'No reuse after commit',
  xy: 'One or more coordinate pairs',
};
export const coreMissions: DsaGameChallenge[] = data.bank.flatMap((row, index) => {
  const t = topics.get(row.topic)!;
  const values = fixtures[row.group];
  const constraint = bounds[row.group as keyof typeof bounds];
  const difficulty = row.difficulty as keyof typeof tiers;
  const targetTime = row.time as ComplexityClass,
    targetSpace = row.space as ComplexityClass;
  const [task, method, trap, repair] = cases[t.topic];
  return row.answers.map(({ title, goal, source, expected }, variant): DsaGameChallenge => {
    const id = 'core-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const number = 11 + 2 * index + variant;
    const other = row.answers[1 - variant];
    const testCases = values.map((a, i) => ({
      id: id + '-' + i,
      label: (i < 2 ? 'Example ' : 'Check ') + (i + 1),
      args: [a],
      expected: expected[i],
      hidden: i >= 2,
    }));
    const mismatch = expected.findIndex((v, i) => v !== other.expected[i]);
    const contrast =
      'For [' +
      values[mismatch] +
      '], this mission returns ' +
      expected[mismatch] +
      ', while the companion task returns ' +
      other.expected[mismatch] +
      '.';
    const note = 'Use consecutive entries for each pair or triple. Indices start at zero.';
    return {
      id,
      number,
      title,
      topic: t.topic,
      pattern: t.search,
      tier: tiers[difficulty],
      difficulty,
      summary:
        'Given a flat integer array a representing ' +
        row.subject +
        ', return the following integer — ' +
        goal +
        '. ' +
        row.hint +
        '.',
      constraints: [
        constraint,
        note,
        'N counts input entries. Assume signed 32-bit inputs and results.',
      ],
      desiAnalogy: { hook: t.label + ' · recognition cue', intuition: task + '. ' + method + '.' },
      examples: testCases
        .slice(0, 2)
        .map((tc) => ({ input: 'a = ' + JSON.stringify(tc.args[0]), output: String(tc.expected) })),
      targetTime,
      targetSpace,
      bruteTime: targetTime,
      bruteSpace: targetSpace,
      foundationPrompt:
        'Match the reference budget, topic and decision rule. Reject the competing task and misconception.',
      foundationCards: [
        {
          id: id + '-cost',
          label: targetTime + ' time · ' + targetSpace + ' space',
          targetSlot: 'budget',
          detail: constraint,
          explanation: 'Reference budget with N measured in input entries.',
        },
        { id: id + '-topic', label: t.label, targetSlot: 'structure', detail: task, explanation: method },
        { id: id + '-rule', label: row.hint, targetSlot: 'invariant', detail: goal, explanation: contrast },
        {
          id: id + '-fault',
          label: trap,
          targetSlot: null,
          detail: 'Check this proposed rule.',
          explanation: repair,
        },
        {
          id: id + '-other',
          label: other.goal,
          targetSlot: null,
          detail: 'Possible output contract',
          explanation: contrast,
        },
        {
          id: id + '-wrong',
          label: targetTime === 'O(1)' ? 'O(N²) time · O(N²) space' : 'O(1) time · O(1) space',
          targetSlot: null,
          detail: 'Proposed reference budget',
          explanation: 'The reference targets ' + targetTime + ' time and ' + targetSpace + ' space.',
        },
      ],
      pipelinePrompt: 'Order the input, execution, update and return decisions for ' + title + '.',
      pipelineBlocks: [
        {
          id: id + '-init',
          label: 'Initialize from ' + row.subject,
          codeHint: 'solve(a)',
          targetSlot: 'init',
          explanation: constraint,
        },
        {
          id: id + '-loop',
          label: 'Process the input using ' + t.label,
          codeHint: constraint,
          targetSlot: 'loop',
          explanation: row.hint,
        },
        {
          id: id + '-update',
          label: row.hint,
          codeHint: 'Maintain the decision rule',
          targetSlot: 'transition',
          explanation: contrast,
        },
        {
          id: id + '-result',
          label: 'Return ' + goal,
          codeHint: 'One integer',
          targetSlot: 'return',
          explanation: contrast,
        },
        { id: id + '-bug', label: trap, codeHint: 'Candidate update', targetSlot: null, explanation: repair },
        {
          id: id + '-alternate',
          label: 'Return ' + other.goal,
          codeHint: 'One integer',
          targetSlot: null,
          explanation: contrast,
        },
      ],
      functionName: 'solve',
      starterCode: 'function solve(a) {\n  // Return an integer\n}\n',
      referenceSolution: source,
      hints: [method, row.hint, contrast],
      testCases,
      benchmark: { sizes: [], generatorCode: '() => []' },
      complexityTips: { time: row.hint, space: method },
    };
  });
});
