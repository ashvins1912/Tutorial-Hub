import { switchBank, switchLevels } from '../data/patternDrills';
import { workshops, type Challenge } from '../../start/workshops';
import { ALGORITHM_TUTOR_GUIDES } from '../../../data/algorithmTutorGuides';
import { type Task, topics, extension, weakSkill, type Evidence } from './coach';
import { buildRounds } from './reasoning';
import type { QuizDomain } from '../types';

// Each case pairs a faulty decision with a changed requirement.
const cases: Record<QuizDomain, [string, string, string, string, string, string]> = {
  DSA: [
    'A sum window shrinks whenever total > k. Which input breaks that rule for k=3?',
    '[4, -1]',
    '[1, 2]',
    'Signed entries are now allowed. Count slices summing to k in expected linear time.',
    'Prefix frequencies with lookup before insertion',
    'Shrink whenever the total exceeds k',
  ],
  'System Design': [
    'A checkout retries after timeout with a fresh request ID each time. What breaks it?',
    'The first charge commits but its reply is lost',
    'The first request never reaches the server',
    'Retries must survive process restarts. What protects the charge?',
    'Durable idempotency key with atomic result storage',
    'In-memory flags per worker',
  ],
  'Case Studies': [
    'A ticket service checks availability then writes a booking. Which trace oversells?',
    'Two clients read the last seat before either writes',
    'The second client reads after the first commits',
    'Two regions now sell the same inventory. How can we preserve a hard global limit?',
    'Allocate disjoint quotas with coordinated transfers',
    'Give each region the full remaining count',
  ],
  'SQL & DB': [
    'A LEFT JOIN filters right.active=true in WHERE. Which customer disappears?',
    'A customer with no matching row',
    'A customer with one active row',
    'Keep all customers and join only active matches. Where does the predicate go?',
    'In the ON clause',
    'In WHERE after the join',
  ],
  'OS Internals': [
    'A producer takes the mutex before waiting for space. Which state can deadlock?',
    'Full buffer and a consumer needing that mutex',
    'Empty buffer with free capacity',
    'Several producers now compete. How should one enter?',
    'Reserve a free slot before locking',
    'Check free space without reserving it',
  ],
  Networking: [
    'A TCP reader assumes one read per message. Which trace disproves this?',
    'One read contains parts of two messages',
    'Each read happens to return one complete message',
    'Binary payloads now include delimiter bytes. What preserves boundaries?',
    'Bounded length prefix with buffered reads',
    'Split on every raw delimiter byte',
  ],
  'Cloud & DevOps': [
    'A rollout drops an old column before replacing all readers. Which request fails?',
    'An old instance reads the removed column',
    'A new instance reads only new columns',
    'Rollback must stay possible during deployment. Which migration works?',
    'Expand, migrate, retire old readers, then contract',
    'Drop first and redeploy old readers on failure',
  ],
  'OOD & SOLID': [
    'A subtype throws on write although the base contract guarantees writes. What exposes the violation?',
    'A caller writes through the base interface',
    'A caller only reads the object',
    'Read-only clients must avoid depending on writes. What changes?',
    'Split reader and writer contracts',
    'Keep write and return a silent no-op',
  ],
  'AI Engineering': [
    'A scaler fits all rows before splitting. What leaks into training?',
    'Validation values change the fitted mean',
    'Training rows alone determine the mean',
    'Future observations must be predicted. Which evaluation respects time?',
    'Walk-forward split with training-only transforms',
    'Shuffle future observations into training',
  ],
  'Desi Models': [
    'A token counter promises FIFO but serves the newest ticket first. Which trace disproves fairness?',
    'A arrives before B and B is served first',
    'A arrives before B and A is served first',
    'Emergency cases must now go first, with FIFO ties. Which ordering fits?',
    'Priority followed by arrival sequence',
    'Arrival sequence only',
  ],
  FDE: [
    'An integration acknowledges webhooks before persisting. Which failure loses data?',
    'Worker crashes immediately after acknowledgement',
    'Worker saves and completes before acknowledging',
    'The vendor now retries until acknowledgement. What handles duplicates?',
    'Durable inbox keyed by event ID',
    'New random ID for every delivery',
  ],
};
export function drills(id: string, n: number, score: number, scores: Evidence): Task[] {
  const track = topics.find((t) => t.id === id)!.track;
  const [bug, yes, no, change, better, worse] = cases[track];
  const seed = n + id.length;
  const tasks: Task[] = [];
  function add(skill: Task['skill'], prompt: string, answer: string, wrong: string, why: string) {
    tasks.push({
      id,
      skill,
      prompt,
      answer,
      options: (seed + tasks.length) % 2 ? [answer, wrong] : [wrong, answer],
      why,
      rule: track + ' · ' + skill,
    });
  }
  const weak = weakSkill(scores);
  const point = ['Recognition', 'Logic', 'Application', 'Edge cases'].indexOf(weak);
  if (point >= 0 && scores[weak]! < 75) tasks.push({ ...buildRounds(id, n + 1)[point], id, skill: weak });
  const [kind, key] = id.split(':');
  const workshop = kind === 'pattern' ? workshops[key] : undefined;
  const guide = kind === 'algo' ? ALGORITHM_TUTOR_GUIDES[key] : undefined;
  function choose(skill: Task['skill'], [prompt, answer]: Challenge, explanation: string, pool: string[]) {
    const alternatives = [...new Set(pool.filter((s) => s && s !== answer))];
    const options = Array.from({ length: 3 }, (_, i) => alternatives[(seed + i) % alternatives.length]);
    options.splice((seed + tasks.length) % 4, 0, answer);
    tasks.push({
      id,
      skill,
      prompt,
      answer,
      options,
      why: explanation,
      rule: 'Compare the invariant and the cost before choosing.',
    });
  }
  if (workshop) {
    const bank = Object.values(workshops);
    choose(
      'Debugging',
      workshop.debug,
      workshop.comparisons[n % 2],
      bank.map((w) => w.debug[1]),
    );
    choose(
      'Comparison',
      workshop.mixed,
      workshop.mixed[1],
      bank.map((w) => w.mixed[1]),
    );
    if (score >= 50)
      choose(
        'Edge cases',
        workshop.edges[n % 2],
        workshop.edges[n % 2][1],
        bank.flatMap((w) => w.edges.map((e) => e[1])),
      );
  } else if (guide) {
    const variants = guide.followUpTwists;
    const twist = variants[n % variants.length];
    const guides = Object.values(ALGORITHM_TUTOR_GUIDES);
    choose(
      'Debugging',
      ['Which assumption makes ' + topics.find((t) => t.id === id)!.title + ' a poor fit?', guide.avoidWhen],
      guide.chooseWhen,
      guides.map((g) => g.avoidWhen),
    );
    choose(
      'Comparison',
      [twist.question, twist.invariantShift],
      twist.complexityImpact,
      guides.flatMap((g) => g.followUpTwists.map((v) => v.invariantShift)),
    );
  } else {
    const start = tasks.length;
    add('Debugging', bug, yes, no, yes + '. ' + better + ' addresses the broken assumption.');
    add('Comparison', change, better, worse, better + '. The old approach fails in this case — ' + yes + '.');
    for (const task of tasks.slice(start)) {
      task.practiceOnly = true;
      task.rule = 'Subject warm-up · excluded from topic scores · ' + task.rule;
    }
  }
  if (
    [
      'algo:sliding-window',
      'algo:prefix-sum-hash',
      'pattern:dynamic-sliding-window',
      'pattern:prefix-sum-difference-array',
    ].includes(id)
  ) {
    const k = 3 + (n % 11);
    const extra = 1 + (n % 5);
    const input = [k + extra, -extra];
    const target = JSON.stringify(input);
    add(
      'Debugging',
      'Find the counterexample. A loop discards the left element while sum > ' +
        k +
        '. Which input hides a valid slice?',
      target,
      JSON.stringify([1, k - 1]),
      'The first element is removed before the negative value can bring the sum back to ' + k + '.',
    );
    if (score >= 75) {
      const a = [0, k, -k, 0, ...(n % 2 ? [k] : [])];
      let count = 0;
      for (let i = 0; i < a.length; i++) {
        let sum = 0;
        for (let j = i; j < a.length; j++) {
          sum += a[j];
          if (sum === 0) count++;
        }
      }
      tasks.push({
        id,
        skill: 'Comparison',
        prompt: 'Now count all nonempty zero-sum slices in ' + JSON.stringify(a) + '.',
        options: [],
        answer: String(count),
        why:
          'Equal prefix totals delimit zero sums. Count each previous occurrence including the initial zero. Brute-force enumeration gives ' +
          count +
          '.',
        rule: 'Hard · compare a set against a frequency map.',
      });
    }
  }
  const extra = extension(id, n, score);
  tasks.push(...(score < 50 ? extra.slice(0, 1) : extra));
  if (score >= 75 && !workshop) tasks.push({ ...buildRounds(id, n + 1)[3], id, skill: 'Edge cases' });
  return tasks;
}

export function switchTasks(level: number, set: number, seed: number): Task[] {
  const band = switchLevels[level];
  if (!band || !Number.isInteger(set) || set < 0 || set >= band.sets) throw new Error('Unknown set');
  const start = band.start + set * 4;
  return switchBank.slice(start, start + 4).flatMap((c): Task[] => {
    const hash = Array.from(c.prompt).reduce((s, ch) => Math.imul(s ^ ch.charCodeAt(0), 16777619), seed);
    return [
      {
        id: c.id, skill: 'Comparison', prompt: c.prompt, answer: c.answer,
        options: hash < 0 ? [c.answer, c.trap] : [c.trap, c.answer],
        rule: band.name + ' · Choose the strategy', why: c.why,
      },
      {
        id: c.id, skill: 'Application', prompt: c.trace, answer: String(c.value),
        options: [], rule: 'Predict the result · trace the smallest useful state', why: c.work,
      },
    ];
  });
}
