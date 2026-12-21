import { ALGORITHM_TUTOR_GUIDES } from '../../../data/algorithmTutorGuides';
import {answerIndex} from './fullContentGameBuilder';
import { subjectDrills } from '../data/subjectDrills';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';
import { ALGORITHMS_CATALOG } from '../../../data/algorithmsCatalog';
import { SYSTEM_DESIGN_30_CONCEPTS } from '../../../data/eventDrivenAnd30ConceptsData';
import { THIRTY_CASE_STUDIES } from '../../../data/caseStudies30MasterbookData';
import { DATABASE_MASTERY_QUIZ } from '../../../data/databaseInternalsData';
import { OS_MASTERY_QUIZ } from '../../../data/operatingSystemsData';
import { NETWORK_8_MODULES } from '../../../data/computerNetworkingMasteryData';
import { DEPLOYMENT_STRATEGIES, SDLC_PIPELINE_MODULES } from '../../../data/devopsCloudCurriculumData';
import { OOPS_AND_SOLID_CONCEPTS } from '../../../data/ood/oopsAndSolidData';
import { PATTERNS_AND_OOD_CONCEPTS } from '../../../data/ood/patternsAndOodData';
import { EXTENDED_GOF_PATTERNS } from '../../../data/ood/extendedPatternsData';
import { AI_ENGINEERING_PHASES } from '../../../data/aiEngineeringData';
import { DESI_MENTAL_MODEL_TOPICS } from '../../../data/desiMentalModelsData';
import { FDE_PHASES } from '../../fde-academy/fdeCurriculum';
import { patternDrills, patternTrace } from '../data/patternDrills';

export type Round = { prompt: string; answer: string; options: string[]; why: string; rule: string };
type Profile = {
  family?: string;
  id: string;
  name: string;
  clue: string;
  principle: string;
  action: string;
  review: string;
  question?: { prompt: string; options: string[]; correct: number };
  sequence?: string[];
  frames?: { title: string; explanation: string; invariantCheck: string }[];
  trace?: [string, number, string];
  scenario?: string;
};
export const stages = [
  'Spot the signal',
  'Explain the logic',
  'Apply it',
  'Stress test',
  'Defend your solution',
];
const rules = [
  'Identify the constraint that separates two plausible choices.',
  'State what must stay true after every step.',
  'Trace one small example before you optimize.',
  'Change one assumption and look for the first broken step.',
  'Explain your choice, give a counterexample and compare costs.',
];
// Interview sessions reuse the same variant across multiple topics. Bound memory for repeat play.
const cache=new Map<number,Map<string,Profile[]>>()
function profiles(variant: number) {
  const hit=cache.get(variant)
  if(hit)return hit
  const rows: Profile[] = [];
  for (const p of DSA28_PATTERNS) {
    const [principle] = patternDrills[p.id];
    const problem = p.problems[variant % p.problems.length];
    rows.push({
      id: 'pattern:' + p.id,
      name: p.shortTitle,
      family: p.groupId,
      clue: p.triggerSignals.join(' · '),
      principle,
      action: problem.keyIdea,
      scenario: problem.title,
      review: p.mentalModel + ' Target time ' + problem.timeComplexity + ', space ' + problem.spaceComplexity,
      trace: patternTrace(p.id, variant),
    });
  }
  for (const a of ALGORITHMS_CATALOG) {
    rows.push({
      id: 'algo:' + a.id,
      name: a.name,
      family: a.category,
      clue: a.whenToUse[variant % a.whenToUse.length] || a.tagline,
      principle: a.loopInvariant,
      action: a.mentalModelSteps.join(' → '),
      frames: a.frames,
      sequence: a.mentalModelSteps,
      review: a.whenItFails,
      scenario: a.coreIdea + ' Time ' + a.timeComplexity + ', space ' + a.spaceComplexity,
    });
  }
  for (const c of SYSTEM_DESIGN_30_CONCEPTS)
    rows.push({
      id: 'sd30:' + c.id,
      name: c.name,
      clue: c.indianExample,
      principle: c.plainDefinition,
      action: c.interviewTip,
      review: c.whyItMatters,
    });
  for (const c of THIRTY_CASE_STUDIES) {
    const t = c.tradeoffs[variant % c.tradeoffs.length],
      q = c.interviewQa[variant % c.interviewQa.length];
    rows.push({
      id: 'cs30:' + c.id,
      name: c.name,
      clue: c.services.map((s) => s.name).join(' · ') + ' — ' + c.tagline,
      principle: t.decision + ' — ' + t.chosen,
      action: q.answer,
      scenario: q.question,
      review: t.rationale,
    });
  }
  for (const d of DATABASE_MASTERY_QUIZ) {
    const correct = answerIndex(d.options, (o) => o.isCorrect);
    rows.push({
      id: 'dbq:' + d.id,
      name: d.topic,
      clue: d.question,
      principle: d.hint,
      action: d.options[correct].text,
      review: d.options[correct].reason,
      question: { prompt: d.question, options: d.options.map((o) => o.text), correct },
    });
  }
  for (const o of OS_MASTERY_QUIZ) {
    const correct = answerIndex(o.options, (v) => v.id === o.correctOptionId);
    rows.push({
      id: 'osq:' + o.id,
      name: o.options[correct].label,
      clue: o.prompt,
      principle: o.explanation,
      action: o.options[correct].label,
      review: o.explanation,
      question: { prompt: o.prompt, options: o.options.map((v) => v.label), correct },
    });
  }
  for (const n of NETWORK_8_MODULES) {
    const t = n.topics[variant % n.topics.length];
    rows.push({
      id: 'net:' + n.id,
      name: n.title,
      clue: t.exampleLine,
      principle: n.summary,
      action: t.summary,
      scenario: t.title,
      review: n.keyTakeaways[variant % n.keyTakeaways.length],
    });
  }
  for (const d of DEPLOYMENT_STRATEGIES)
    rows.push({
      id: 'dep:' + d.id,
      name: d.name,
      clue: d.bestFor,
      principle: d.summary,
      action: d.dbSchemaStrategy,
      review: d.avoidWhen,
    });
  for (const m of SDLC_PIPELINE_MODULES)
    rows.push({
      id: 'sdlc:' + m.id,
      name: m.title,
      clue: m.plainEnglish.problemSolved,
      principle: m.plainEnglish.whatItIs,
      action: m.stageSummary,
      review: m.plainEnglish.whatBreaksIfSkipped,
    });
  for (const o of [...OOPS_AND_SOLID_CONCEPTS, ...PATTERNS_AND_OOD_CONCEPTS, ...EXTENDED_GOF_PATTERNS]) {
    rows.push({
      id: 'ood:' + o.id,
      name: o.title,
      clue: o.realWorldAnalogy,
      principle: o.oneSentenceRule,
      action: o.code.explanation,
      review: o.commonMistakes[variant % o.commonMistakes.length],
      question: {
        prompt: o.quiz.question,
        options: o.quiz.options.map((v) => v.text),
        correct: answerIndex(o.quiz.options, (v) => v.isCorrect),
      },
    });
  }
  for (const p of AI_ENGINEERING_PHASES)
    for (const q of p.quizzes ?? []) {
      const correct = answerIndex(q.options, (v) => v.isCorrect);
      rows.push({
        id: 'ai:' + p.id + '-' + q.id,
        name: q.question,
        clue: q.scenario || q.question,
        principle: q.options[correct].explanation,
        action: q.options[correct].text,
        review: q.options
          .filter((v) => !v.isCorrect)
          .map((v) => v.explanation)
          .join(' '),
        question: {
          prompt: (q.scenario || '') + ' ' + q.question,
          options: q.options.map((v) => v.text),
          correct,
        },
      });
    }
  for (const d of DESI_MENTAL_MODEL_TOPICS)
    rows.push({
      id: 'desi:' + d.id,
      name: d.shortTitle || d.title,
      clue: d.analogyTagline,
      principle: d.mappingTable.map((m) => m.indianElement + ' → ' + m.technicalComponent).join(' · '),
      action: d.productionReality.seniorEngineerFix,
      scenario: d.productionReality.tatkalSpikeFailure,
      review: d.productionReality.beginnerJugaadMistake,
    });
  for (const f of FDE_PHASES)
    for (const l of f.lessons)
      rows.push({
        id: 'fde:' + l.id,
        name: l.title,
        clue: l.customerScenario,
        principle: l.whyItMatters,
        action: l.deliverable,
        review: l.pitfalls.join(' '),
        question: { prompt: l.check.question, options: l.check.options, correct: l.check.correctIndex },
      });
  const groups=new Map<string,Profile[]>()
  for(const row of rows){
    const group=row.id.split(':')[0]
    const drill=subjectDrills[row.id]
    if(drill){
      row.name=drill[0]
      row.trace=[drill[1],drill[2],drill[3]]
    }
    if(!groups.has(group))groups.set(group,[])
    groups.get(group)!.push(row)
  }
  if(cache.size>=6)cache.delete(cache.keys().next().value!)
  cache.set(variant,groups)
  return groups;
}
const reviewPrompts: Record<string, string> = {
  pattern: 'Which model explains the solution?',
  algo: 'Which limitation or failure case should you flag?',
  sd30: 'Which impact justifies this component?',
  cs30: 'Which rationale supports the design decision?',
  dbq: 'Which argument supports the answer?',
  osq: 'Which explanation fits this kernel behaviour?',
  net: 'Which takeaway applies to this layer?',
  dep: 'When should you avoid this rollout?',
  sdlc: 'What breaks if this stage is skipped?',
  ood: 'Which mistake undermines this design?',
  ai: 'Which critique addresses the distractors?',
  desi: 'Which shortcut risks failure here?',
  fde: 'Which pitfall should you watch for?',
};
function shuffle<T>(values: T[], seed: number) {
  const out = values.slice();
  for (let i = out.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function scoreKey(id: string, v: number) {
  const problem = DSA28_PATTERNS.find((p) => 'pattern:' + p.id === id)?.problems[v];
  return problem ? id + ':' + problem.id : id;
}

export function buildRounds(id: string, variant = 0): Round[] {
  const group = id.split(':')[0];
  const peers=profiles(variant).get(group)??[];
  const p=peers.find(row=>row.id===id);
  if(!p)throw new Error('Unknown reasoning topic');
  let seed = Array.from(id).reduce((s, c) => (Math.imul(s, 31) + c.charCodeAt(0)) | 0, variant);
  function match(
    field: 'name' | 'principle' | 'action' | 'review',
    prompt: string,
    why: string,
    step: number,
  ): Round {
    const answer = p[field];
    // Prefer competing strategies from the same topic family.
    const candidates = shuffle(peers, seed++);
    if (p.family) candidates.sort((a, b) => Number(b.family === p.family) - Number(a.family === p.family));
    const others = [...new Set(candidates.map((o) => o[field]).filter((v) => v && v !== answer))];
    return {
      prompt,
      answer,
      options: shuffle([answer, ...others.slice(0, 3)], seed++),
      why,
      rule: rules[step],
    };
  }
  const drill = subjectDrills[id];
  const first = match('name', 'Which topic or response fits? ' + p.clue, p.name + ' — ' + p.clue, 0);
  const second = match('principle', 'Which principle or clue applies to ' + p.name + '?', p.principle, 1);
  if (drill && p.question) {
    // Require a decision before revealing its explanation.
    const q = p.question;
    Object.assign(second, {
      prompt: q.prompt,
      options: shuffle(q.options, seed++),
      answer: q.options[q.correct],
      why: p.name + ' — ' + q.options[q.correct],
    });
  }
  let third = match('action', (p.scenario || p.name) + ' — Which approach fits?', p.principle, 2);
  let fourth = match('review', p.name + ' — ' + reviewPrompts[group], p.action, 3);
  if (p.question) {
    const q = p.question;
    third = {
      ...third,
      prompt: q.prompt,
      answer: q.options[q.correct],
      options: shuffle(q.options, seed++),
      why: p.review,
    };
  }
  if (drill) {
    third = match('review', p.name + ' — Which explanation fits this case? ' + p.clue, p.review, 2);
  }
  if (p.sequence) {
    const steps = p.sequence;
    const index = 1 + (variant % (steps.length - 1));
    third = {
      ...third,
      prompt: 'In the lesson walkthrough, what comes immediately after this step? ' + steps[index - 1],
      options: shuffle([...new Set(steps)], seed++),
      answer: steps[index],
      why: p.action,
    };
  }
  if (p.frames && p.frames.length >= 3) {
    const at = variant % (p.frames.length - 1);
    const current = p.frames[at],
      next = p.frames[at + 1];
    const titles = p.frames.map((f) => f.title);
    if (new Set(titles).size === titles.length && titles.every(Boolean)) {
      const others = shuffle(
        titles.filter((t) => t !== next.title && t !== current.title),
        seed++,
      ).slice(0, 3);
      third = {
        prompt: 'Predict the next state in this worked trace. ' + current.explanation,
        answer: next.title,
        options: shuffle([next.title, ...others], seed++),
        why: next.explanation + ' ' + next.invariantCheck,
        rule: rules[2],
      };
    }
  }
  if (p.trace) {
    const [prompt, n, why] = p.trace;
    fourth = { prompt, answer: String(n), options: [], why, rule: rules[3] };
  }
  const guide = group === 'algo' ? ALGORITHM_TUTOR_GUIDES[id.slice(5)] : undefined;
  const twists = guide?.followUpTwists;
  const twist = twists?.[variant % twists.length];
  return [
    first,
    second,
    third,
    fourth,
    {
      prompt: twist
        ? p.name + ' · ' + twist.question + ' Explain the invariant, trace an example and justify time and space.'
        : (p.scenario || p.clue) +
        ' — Explain the approach to a teammate. Change one constraint, predict the outcome and give a test that would prove you wrong.',
      options: [],
      answer: '',
      rule: rules[4],
      why: twist && guide
        ? [guide.simpleAnalogy, twist.invariantShift, twist.complexityImpact].join('\n\n')
        : [...new Set([p.principle, p.action, p.review])].join('\n\n'),
    },
  ];
}
