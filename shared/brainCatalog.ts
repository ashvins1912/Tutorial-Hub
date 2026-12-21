import { ALGORITHMS_CATALOG } from '../src/data/algorithmsCatalog';
import { DSA28_PATTERNS } from '../src/data/dsa28Patterns';
import { workshops } from '../src/features/start/workshops';
import { cases } from './brainCases';
import type { Problem } from './brainProblems';

// Stable across catalog reordering. The original five campaign IDs stay reserved.
function code(id: string) {
  let n = 0;
  for (const c of id) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0;
  return n + 100;
}
export const catalogTopics = [
  ...DSA28_PATTERNS.map((p) => ({
    topic: 'pattern:' + p.id,
    label: p.shortTitle,
    group: 'Core patterns',
    search: p.title,
    links: p.problems,
  })),
  ...ALGORITHMS_CATALOG.map((a) => ({
    topic: 'algo:' + a.id,
    label: a.shortName,
    group: a.category,
    search: a.name,
    links: [],
  })),
].map((t) => ({ ...t, node: code(t.topic) }));
const algorithms = new Map(ALGORITHMS_CATALOG.map((a) => ['algo:' + a.id, a]));
const core = new Map(DSA28_PATTERNS.map((p) => ['pattern:' + p.id, p]));
export const catalog = catalogTopics.flatMap((t, index) => {
  const a = algorithms.get(t.topic);
  const p = core.get(t.topic);
  const w = p && workshops[p.id];
  const [goal, method, fault, repair] = cases[t.topic];
  const pool = catalogTopics.filter((o) => o.group === t.group && o.topic !== t.topic);
  const others = pool.concat(
    catalogTopics.filter((o) => o.group !== t.group && o.topic.split(':')[0] === t.topic.split(':')[0]),
  );
  return [0, 1].map((variant): Problem => {
    const trace = w?.traces[variant];
    const steps = !a
      ? trace!
      : !variant
        ? a.mentalModelSteps
        : a.frames.length >= 3
          ? a.frames.slice(0, 4).map((f) => f.title)
          : [goal, a.frames[0].explanation, a.frames[0].invariantCheck];
    const frames = a
      ? a.frames.map((f) => ({
          state: f.title,
          caption: [f.explanation, f.variables.map((v) => v.name + ' = ' + v.value).join(' · ')]
            .filter(Boolean)
            .join(' — '),
          active: [] as number[],
        }))
      : trace!.map((state, i) => ({ state, caption: ['Input', 'Decision', 'Result'][i], active: [i] }));
    if (a && frames.length === 1)
      frames.push({ state: 'Invariant', caption: a.frames[0].invariantCheck, active: [] });
    const bug = (index + variant) % (variant ? 4 : steps.length);
    const options = [t, ...[0, 1, 2].map((i) => others[(index + variant + i) % Math.max(3, pool.length)])];
    const repairs = options.slice(1).map((o) => cases[o.topic][3]);
    repairs.splice(bug, 0, repair);
    const clue = (text: string, kind = 'neutral') => ({ text, kind });
    const application =
      [...(a?.whenToUse ?? p!.triggerSignals.slice(1)), method].find(
        (v) => !v.toLowerCase().includes(t.label.toLowerCase()),
      ) ?? method;
    const task = clue(goal, 'pattern_trigger'),
      constraint = clue(variant ? application : method, 'constraint');
    const extra = clue(variant ? 'Record the result.' : 'Explain your choice.');
    const setting = clue(variant ? 'During a code review,' : 'In a mock interview,');
    const tokens = [task, setting, constraint, extra];
    let seed = t.node + variant;
    for (let i = 3; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = (seed >>> 8) % (i + 1);
      [tokens[i], tokens[j]] = [tokens[j], tokens[i]];
    }
    return {
      id: t.topic + (variant ? '-review' : '-case'),
      node: t.node,
      topic: t.topic,
      problem_meta: {
        title: t.label,
        tier: t.group,
        complexity: (a ?? p!).timeComplexity + ' time · ' + (a ?? p!).spaceComplexity + ' space',
      },
      clue_tokens: tokens,
      pattern_options: options.map((o) => ({
        id: o.node,
        label: o.label,
        why: o === t ? method + '.' : 'Typical task · ' + cases[o.topic][0] + '. ' + cases[o.topic][1] + '.',
      })),
      logic_blocks: steps,
      repairs: variant ? repairs : undefined,
      bug,
      fault,
      repair,
      cells: trace ? ['Input', 'Step', 'End'] : [],
      visualizer_frames: frames,
    };
  });
});

export const catalogByNode = new Map(catalogTopics.map((t) => [t.node, t]));
