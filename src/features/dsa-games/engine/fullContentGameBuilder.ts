import {routeFor} from './topicRoutes';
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
import { QUIZ_BLITZ_QUESTIONS } from '../data/quizQuestions';
import { FDE_QUIZ_QUESTIONS } from '../data/fdeQuizQuestions';
import type { QuizDomain, QuizQuestionItem } from '../types';

export interface MasteryCatalogItem {
  id: string;
  track: QuizDomain;
  title: string;
  subtitle: string;
  meta: string;
  summary: string;
  contentView: string;
  contentSubSection?: string;
  contentAlgorithmId?: string;
  contentPatternId?: string;
  linkedGameMode: 'arcade' | 'system-design' | 'sql' | 'quiz';
  linkedChallengeId?:string;
  linkedScenarioId?:string;
  linkedSqlId?:string;
  searchText: string;
}

export interface MasteryTrackSummary {
  domain: QuizDomain;
  label: string;
  description: string;
  itemCount: number;
  quizCount: number;
  primaryView: string;
  switchMode: 'arcade' | 'system-design' | 'sql' | 'quiz';
  switchScenarioId?: string;
  switchSqlId?: string;
  switchChallengeId?: string;
}

/** Deterministic circular distractor picker — zero Math.random(), 100% reproducible & duplicate-free. */
function pickDistractors(pool: string[], correctText: string, seedIndex: number, count = 3): string[] {
  const cleanCorrect = correctText.trim();
  const seen = new Set<string>([cleanCorrect.toLowerCase()]);
  const out: string[] = [];
  if (pool.length <= 1) return out;
  const step = 1;
  let cursor = (seedIndex * 7 + 3) % pool.length;
  for (let i = 0; i < pool.length && out.length < count; i++) {
    const candidate = pool[cursor]?.trim() ?? '';
    cursor = (cursor + step) % pool.length;
    if (!candidate) continue;
    const key = candidate.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(candidate);
  }
  return out;
}

/** Places the correct option at a deterministic rotated slot (0..3) so answers aren't always index 0. */
function arrangeOptions(correct: string, distractors: string[], seedIndex: number): { options: string[]; correctIndex: number } {
  const limited = distractors.slice(0, 3);
  const slot = seedIndex % (limited.length + 1);
  const options = [...limited];
  options.splice(slot, 0, correct);
  return { options, correctIndex: slot };
}

function fullText(text:string|string[]|undefined) {
  return (Array.isArray(text)?text.join(', '):String(text??'')).trim()
}
export function answerIndex<T>(options:T[],isCorrect:(value:T)=>boolean): number {
 const correct=options.flatMap((v,i)=>isCorrect(v)?[i]:[])
 if(correct.length!==1)throw new Error('Quiz must have exactly one keyed answer')
 return correct[0]
}

let cachedDeck: QuizQuestionItem[] | null = null;
let cachedCatalog: MasteryCatalogItem[] | null = null;

/**
 * Generates the complete, 100% deterministic, zero-LLM, zero-API quiz deck
 * covering ALL topics and domains inside the application.
 */
export function buildFullAppQuizDeck(): QuizQuestionItem[] {
  if (cachedDeck) return cachedDeck;

  const questions: QuizQuestionItem[] = [];

  // 1. Existing curated Blitz questions (tagged with links)
  for (const q of QUIZ_BLITZ_QUESTIONS) {
    questions.push({
      ...q,
      sourceRefId: q.id,
      contentView: q.domain === 'DSA' ? 'algorithms' : q.domain === 'SQL & DB' ? 'db-internals' : 'system-design',
      contentLabel: q.domain === 'DSA' ? 'Algorithms Studio' : q.domain === 'SQL & DB' ? 'Database Internals' : 'System Design Studio',
    });
  }

  // 1b. Forward Deployed Engineer (FDE) practical Quiz Blitz deck (36 questions)
  questions.push(...FDE_QUIZ_QUESTIONS);

  // 2. ALL 28 DSA Patterns (trigger signals -> exact pattern match)
  const dsaTitles = DSA28_PATTERNS.map((p) => p.shortTitle);
  DSA28_PATTERNS.forEach((pattern, idx) => {
    const triggers = pattern.triggerSignals.slice(0, 3).join(', ');
    const distractors = pickDistractors(dsaTitles, pattern.shortTitle, idx + 1, 3);
    const { options, correctIndex } = arrangeOptions(pattern.shortTitle, distractors, idx);
    questions.push({
      id: `dsa28-${pattern.id}`,
      domain: 'DSA',
      difficulty: idx < 10 ? 'Easy' : idx < 20 ? 'Medium' : 'Hard',
      prompt: `Problem clues: "${triggers}". Which DSA pattern is the best fit?`,
      options,
      correctIndex,
      explanation: `${pattern.title}: ${pattern.mentalModel} (Time: ${fullText(pattern.timeComplexity)})`,
      sourceRefId: `pattern:${pattern.id}`,
      contentView: 'roadmap',
      contentLabel: pattern.title,
      contentSubSection: pattern.id,
    });
  });

  // 3. Key Algorithms from ALGORITHMS_CATALOG (core idea -> algorithm name)
  const algoNames = ALGORITHMS_CATALOG.map((a) => a.shortName || a.name);
  ALGORITHMS_CATALOG.forEach((algo, idx) => {
    const correct = algo.shortName || algo.name;
    const distractors = pickDistractors(algoNames, correct, idx + 5, 3);
    const { options, correctIndex } = arrangeOptions(correct, distractors, idx + 2);
    questions.push({
      id: `algo-${algo.id}`,
      domain: 'DSA',
      difficulty: idx < 14 ? 'Easy' : idx < 28 ? 'Medium' : 'Hard',
      prompt: `Which algorithm matches: "${fullText(algo.coreIdea)}" (Target ${algo.timeComplexity} / ${algo.spaceComplexity})?`,
      options,
      correctIndex,
      explanation: `${algo.name} — ${fullText(algo.whenToUse?.[0] ?? algo.tagline)}`,
      sourceRefId: `algo:${algo.id}`,
      contentView: 'algorithms',
      contentLabel: algo.name,
      contentSubSection: algo.id,
    });
  });

  // 4. ALL 30 System Design Concepts
  const sdNames = SYSTEM_DESIGN_30_CONCEPTS.map((c) => c.name);
  SYSTEM_DESIGN_30_CONCEPTS.forEach((concept, idx) => {
    const distractors = pickDistractors(sdNames, concept.name, idx + 3, 3);
    const { options, correctIndex } = arrangeOptions(concept.name, distractors, idx + 1);
    questions.push({
      id: `sd30-${concept.id}`,
      domain: 'System Design',
      difficulty: idx < 10 ? 'Easy' : idx < 20 ? 'Medium' : 'Hard',
      prompt: `[${concept.group}] ${concept.plainDefinition} — Which core concept is this?`,
      options,
      correctIndex,
      explanation: `${concept.name}: ${concept.whyItMatters} Tip: ${concept.interviewTip}`,
      sourceRefId: `sd30:${concept.id}`,
      contentView: 'system-design',
      contentLabel: concept.name,
      contentSubSection: 'concepts-30',
    });
  });

  // 5. ALL 30 Real-World System Design Case Studies
  const csNames = THIRTY_CASE_STUDIES.map((cs) => cs.name);
  THIRTY_CASE_STUDIES.forEach((cs, idx) => {
    const serviceList = cs.services.slice(0, 3).map((s) => s.name).join(', ');
    const scaleHint = cs.scaleMetrics.slice(0, 2).map((m) => `${m.label}: ${m.value}`).join(' · ');
    const distractors = pickDistractors(csNames, cs.name, idx + 9, 3);
    const { options, correctIndex } = arrangeOptions(cs.name, distractors, idx + 3);
    questions.push({
      id: `cs30-${cs.id}`,
      domain: 'Case Studies',
      difficulty: cs.hasDeepDive ? 'Hard' : 'Medium',
      prompt: `Architecture clue (${scaleHint || cs.domain}): core services include ${serviceList}. ${fullText(cs.tagline)}. Which system is this?`,
      options,
      correctIndex,
      explanation: cs.interviewQa?.[0]
        ? `${cs.name} — Q: ${cs.interviewQa[0].question} A: ${fullText(cs.interviewQa[0].answer)}`
        : `${cs.name}: ${fullText(cs.summary)}`,
      sourceRefId: `cs30:${cs.id}`,
      contentView: 'system-design',
      contentLabel: `Case Study #${cs.number}: ${cs.name}`,
      contentSubSection: 'case-studies-30',
    });
  });

  // 6. ALL 10 Verified Database Mastery Quiz Questions
  for (const dq of DATABASE_MASTERY_QUIZ) {
    const correctIdx = answerIndex(dq.options, (o) => o.isCorrect);
    questions.push({
      id: `dbm-${dq.id}`,
      domain: 'SQL & DB',
      difficulty: 'Medium',
      prompt: dq.question,
      options: dq.options.map((o) => fullText(o.text)),
      correctIndex: correctIdx,
      explanation: dq.options[correctIdx]?.reason || dq.hint,
      sourceRefId: `dbq:${dq.id}`,
      contentView: 'db-internals',
      contentLabel: dq.topic,
    });
  }

  // 7. ALL 6 Verified OS Internals Quiz Questions
  for (const oq of OS_MASTERY_QUIZ) {
    const correctIdx = answerIndex(oq.options, (o) => o.id === oq.correctOptionId);
    questions.push({
      id: `osm-${oq.id}`,
      domain: 'OS Internals',
      difficulty: 'Medium',
      prompt: oq.prompt,
      options: oq.options.map((o) => o.label),
      correctIndex: correctIdx,
      explanation: oq.explanation,
      sourceRefId: `osq:${oq.id}`,
      contentView: 'os-internals',
      contentLabel: 'Operating Systems Studio',
    });
  }

  // 8. ALL 8 Computer Networking Modules
  const netNames = NETWORK_8_MODULES.map((m) => m.shortTitle || m.title);
  NETWORK_8_MODULES.forEach((mod, idx) => {
    const correct = mod.shortTitle || mod.title;
    const distractors = pickDistractors(netNames, correct, idx + 1, 3);
    const { options, correctIndex } = arrangeOptions(correct, distractors, idx);
    questions.push({
      id: `net-${mod.id}`,
      domain: 'Networking',
      difficulty: idx < 3 ? 'Easy' : 'Medium',
      prompt: `[${mod.layerScope}] ${fullText(mod.summary)} — Which networking module covers this?`,
      options,
      correctIndex,
      explanation: mod.keyTakeaways?.[0] ?? mod.summary,
      sourceRefId: `net:${mod.id}`,
      contentView: 'full-stack',
      contentLabel: mod.title,
    });
  });

  // 9. Cloud & DevOps (6 Deployment Strategies + 6 SDLC Modules)
  const depNames = DEPLOYMENT_STRATEGIES.map((d) => d.name);
  DEPLOYMENT_STRATEGIES.forEach((dep, idx) => {
    const distractors = pickDistractors(depNames, dep.name, idx + 2, 3);
    const { options, correctIndex } = arrangeOptions(dep.name, distractors, idx + 1);
    questions.push({
      id: `dep-${dep.id}`,
      domain: 'Cloud & DevOps',
      difficulty: 'Medium',
      prompt: `Best for: "${fullText(dep.bestFor)}" (Downtime: ${dep.downtime}, Rollback: ${dep.rollbackSpeed}). Which deployment strategy fits?`,
      options,
      correctIndex,
      explanation: `${dep.name}: ${dep.summary}`,
      sourceRefId: `dep:${dep.id}`,
      contentView: 'devops-cloud',
      contentLabel: dep.name,
    });
  });
  const sdlcNames = SDLC_PIPELINE_MODULES.map((s) => s.title);
  SDLC_PIPELINE_MODULES.forEach((mod, idx) => {
    const distractors = pickDistractors(sdlcNames, mod.title, idx + 1, 3);
    const { options, correctIndex } = arrangeOptions(mod.title, distractors, idx + 2);
    questions.push({
      id: `sdlc-${mod.id}`,
      domain: 'Cloud & DevOps',
      difficulty: 'Easy',
      prompt: `CI/CD stage clue: ${fullText(mod.plainEnglish.whatItIs)} — Which SDLC pipeline module is this?`,
      options,
      correctIndex,
      explanation: `${mod.title}: ${mod.stageSummary}`,
      sourceRefId: `sdlc:${mod.id}`,
      contentView: 'devops-cloud',
      contentLabel: mod.title,
    });
  });

  // 10. ALL 32 Verified OOD, SOLID & GoF Pattern Quizzes
  const allOod = [...OOPS_AND_SOLID_CONCEPTS, ...PATTERNS_AND_OOD_CONCEPTS, ...EXTENDED_GOF_PATTERNS];
  for (const item of allOod) {
    if (!item.quiz || !item.quiz.options?.length) continue;
    const correctIdx = answerIndex(item.quiz.options, (o) => o.isCorrect);
    questions.push({
      id: `ood-${item.id}`,
      domain: 'OOD & SOLID',
      difficulty: item.difficulty === 'Beginner' ? 'Easy' : item.difficulty === 'Advanced' ? 'Hard' : 'Medium',
      prompt: item.quiz.question,
      options: item.quiz.options.map((o) => fullText(o.text)),
      correctIndex: correctIdx,
      explanation: item.quiz.options[correctIdx]?.explanation || item.oneSentenceRule,
      sourceRefId: `ood:${item.id}`,
      contentView: 'ood',
      contentLabel: item.title,
    });
  }

  // 11. ALL 10 Verified AI Engineering Quizzes
  for (const phase of AI_ENGINEERING_PHASES) {
    for (const aq of phase.quizzes ?? []) {
      const correctIdx = answerIndex(aq.options, (o) => o.isCorrect);
      questions.push({
        id: `ai-${phase.id}-${aq.id}`,
        domain: 'AI Engineering',
        difficulty: 'Medium',
        prompt: `${aq.scenario ? `${fullText(aq.scenario)} ` : ''}${aq.question}`,
        options: aq.options.map((o) => fullText(o.text)),
        correctIndex: correctIdx,
        explanation: aq.options[correctIdx]?.explanation || phase.title,
        sourceRefId: `ai:${phase.id}-${aq.id}`,
        contentView: 'ai-engineering',
        contentLabel: phase.title,
      });
    }
  }

  // 12. ALL 60 Desi Mental Models (Analogy -> Technical Concept)
  const desiTitles = DESI_MENTAL_MODEL_TOPICS.map((d) => d.shortTitle || d.title);
  DESI_MENTAL_MODEL_TOPICS.forEach((topic, idx) => {
    const correct = topic.shortTitle || topic.title;
    const distractors = pickDistractors(desiTitles, correct, idx + 4, 3);
    const { options, correctIndex } = arrangeOptions(correct, distractors, idx + 3);
    questions.push({
      id: `desi-${topic.id}`,
      domain: 'Desi Models',
      difficulty: 'Easy',
      prompt: `Desi analogy: "${topic.analogyTagline}". Which engineering topic does this explain?`,
      options,
      correctIndex,
      explanation: `${topic.title} (${topic.complexityOrSlo}) — ${fullText(topic.productionReality.seniorEngineerFix)}`,
      sourceRefId: `desi:${topic.id}`,
      contentView: 'revision',
      contentLabel: topic.title,
    });
  });

  cachedDeck = questions;
  return questions;
}

/**
 * Complete linked catalog of every learnable/playable item in the app so the
 * Full App Mastery Matrix shows 100% coverage with one-click switching between
 * Content Studio ↔ Quiz/Drill ↔ Interactive Game Mode.
 */
export function buildMasteryCatalog(): MasteryCatalogItem[] {
  if (cachedCatalog) return cachedCatalog;
  const items: Omit<MasteryCatalogItem,'linkedGameMode'>[] = [];

  for (const p of DSA28_PATTERNS) {
    items.push({
      id: `pattern:${p.id}`,
      track: 'DSA',
      title: p.title,
      subtitle: 'DSA Pattern (28 Core)',
      meta: `${p.problems.length} problems · ${p.hasTrickyTemplate ? 'Tricky' : 'Core'}`,
      summary: p.mentalModel,
      contentView: 'roadmap',
      contentPatternId: p.id,
      searchText: `${p.title} ${p.summary} ${p.triggerSignals.join(' ')}`.toLowerCase(),
    });
  }

  for (const a of ALGORITHMS_CATALOG) {
    items.push({
      id: `algo:${a.id}`,
      track: 'DSA',
      title: a.name,
      subtitle: a.category,
      meta: `${a.timeComplexity} · ${a.spaceComplexity}`,
      summary: fullText(a.coreIdea),
      contentView: 'algorithms',
      contentAlgorithmId: a.id,
      searchText: `${a.name} ${a.category} ${a.tagline} ${a.coreIdea}`.toLowerCase(),
    });
  }

  for (const c of SYSTEM_DESIGN_30_CONCEPTS) {
    items.push({
      id: `sd30:${c.id}`,
      track: 'System Design',
      title: c.name,
      subtitle: c.group,
      meta: `Concept #${c.num}`,
      summary: c.plainDefinition,
      contentView: 'system-design',
      contentSubSection: 'concepts-30',
      searchText: `${c.name} ${c.group} ${c.plainDefinition} ${c.indianExample}`.toLowerCase(),
    });
  }

  for (const cs of THIRTY_CASE_STUDIES) {
    items.push({
      id: `cs30:${cs.id}`,
      track: 'Case Studies',
      title: `#${cs.number} ${cs.name}`,
      subtitle: cs.domain,
      meta: cs.scaleMetrics[0] ? `${cs.scaleMetrics[0].label}: ${cs.scaleMetrics[0].value}` : cs.domain,
      summary: cs.tagline,
      contentView: 'system-design',
      contentSubSection: 'case-studies-30',
      searchText: `${cs.name} ${cs.tagline} ${cs.domain} ${cs.services.map((s) => s.name).join(' ')}`.toLowerCase(),
    });
  }

  for (const dq of DATABASE_MASTERY_QUIZ) {
    items.push({
      id: `dbq:${dq.id}`,
      track: 'SQL & DB',
      title: dq.topic,
      subtitle: 'Database Internals Quiz',
      meta: 'SQL & Storage',
      summary: fullText(dq.question),
      contentView: 'db-internals',
      searchText: `${dq.topic} ${dq.question} ${dq.hint}`.toLowerCase(),
    });
  }

  for (const oq of OS_MASTERY_QUIZ) {
    items.push({
      id: `osq:${oq.id}`,
      track: 'OS Internals',
      title: fullText(oq.prompt),
      subtitle: 'Operating Systems Mastery',
      meta: 'Kernel & Memory',
      summary: oq.explanation,
      contentView: 'os-internals',
      searchText: `${oq.prompt} ${oq.explanation}`.toLowerCase(),
    });
  }

  for (const net of NETWORK_8_MODULES) {
    items.push({
      id: `net:${net.id}`,
      track: 'Networking',
      title: net.title,
      subtitle: net.layerScope,
      meta: `Module #${net.number}`,
      summary: fullText(net.summary),
      contentView: 'full-stack',
      searchText: `${net.title} ${net.layerScope} ${net.summary}`.toLowerCase(),
    });
  }

  for (const dep of DEPLOYMENT_STRATEGIES) {
    items.push({
      id: `dep:${dep.id}`,
      track: 'Cloud & DevOps',
      title: dep.name,
      subtitle: 'Deployment Strategy',
      meta: `${dep.downtime} downtime`,
      summary: fullText(dep.summary),
      contentView: 'devops-cloud',
      searchText: `${dep.name} ${dep.summary} ${dep.bestFor}`.toLowerCase(),
    });
  }

  for (const mod of SDLC_PIPELINE_MODULES) {
    items.push({
      id: `sdlc:${mod.id}`,
      track: 'Cloud & DevOps',
      title: mod.title,
      subtitle: 'CI/CD Pipeline Stage',
      meta: mod.code,
      summary: fullText(mod.plainEnglish.whatItIs),
      contentView: 'devops-cloud',
      searchText: `${mod.title} ${mod.plainEnglish.whatItIs} ${mod.stageSummary}`.toLowerCase(),
    });
  }

  const allOod = [...OOPS_AND_SOLID_CONCEPTS, ...PATTERNS_AND_OOD_CONCEPTS, ...EXTENDED_GOF_PATTERNS];
  for (const ood of allOod) {
    items.push({
      id: `ood:${ood.id}`,
      track: 'OOD & SOLID',
      title: ood.title,
      subtitle: ood.trackLabel,
      meta: ood.difficulty,
      summary: ood.oneSentenceRule,
      contentView: 'ood',
      searchText: `${ood.title} ${ood.trackLabel} ${ood.oneSentenceRule} ${ood.realWorldAnalogy}`.toLowerCase(),
    });
  }

  for (const phase of AI_ENGINEERING_PHASES) {
    for (const aq of phase.quizzes ?? []) {
      items.push({
        id: `ai:${phase.id}-${aq.id}`,
        track: 'AI Engineering',
        title: fullText(aq.question),
        subtitle: phase.title,
        meta: 'AI Systems',
        summary: fullText(aq.scenario || phase.title),
        contentView: 'ai-engineering',
        searchText: `${phase.title} ${aq.question} ${aq.scenario ?? ''}`.toLowerCase(),
      });
    }
  }

  for (const desi of DESI_MENTAL_MODEL_TOPICS) {
    items.push({
      id: `desi:${desi.id}`,
      track: 'Desi Models',
      title: desi.shortTitle || desi.title,
      subtitle: `${desi.domainLabel} · Analogy`,
      meta: desi.complexityOrSlo,
      summary: desi.analogyTagline,
      contentView: 'revision',
      searchText: `${desi.title} ${desi.analogyTagline} ${desi.domainLabel}`.toLowerCase(),
    });
  }

  for (const phase of FDE_PHASES) {
    for (const lesson of phase.lessons) {
      items.push({
        id: `fde:${lesson.id}`,
        track: 'FDE',
        title: lesson.title,
        subtitle: `Phase ${phase.number}: ${phase.title} · ${lesson.level}`,
        meta: `${lesson.durationMin}m`,
        summary: fullText(lesson.summary || lesson.customerScenario),
        contentView: 'fde-academy',
        contentSubSection: lesson.id,
        searchText: `fde forward deployed ${phase.title} ${lesson.level} ${lesson.title} ${lesson.summary} ${lesson.customerScenario} ${lesson.deliverable}`.toLowerCase(),
      });
    }
  }

  cachedCatalog=items.map(item=>{
    const game=routeFor(item.id,item.track)
    return {...item,linkedGameMode:game.mode as MasteryCatalogItem['linkedGameMode'],linkedChallengeId:game.challengeId,linkedScenarioId:game.scenarioId,linkedSqlId:game.sqlId}
  })
  return cachedCatalog;
}

export function buildMasteryTrackSummaries(): MasteryTrackSummary[] {
  const deck = buildFullAppQuizDeck();
  const catalog = buildMasteryCatalog();
  const specs: Array<{
    domain: QuizDomain;
    label: string;
    description: string;
    primaryView: string;
    switchMode: 'arcade' | 'system-design' | 'sql' | 'quiz';
    switchScenarioId?: string;
    switchSqlId?: string;
    switchChallengeId?: string;
  }> = [
    {
      domain: 'DSA',
      label: `DSA (28 Patterns & ${ALGORITHMS_CATALOG.length} Algos)`,
      description: 'Every pattern trigger, algorithm mental model, and complexity target.',
      primaryView: 'algorithms',
      switchMode: 'arcade',
      switchChallengeId: 'two-sum',
    },
    {
      domain: 'System Design',
      label: '30 System Design Concepts',
      description: 'Caching, sharding, queues, rate limiting, consensus, and reliability.',
      primaryView: 'system-design',
      switchMode: 'system-design',
      switchScenarioId: 'flash-1m-ticket-drop',
    },
    {
      domain: 'Case Studies',
      label: '30 Real-Time Case Studies',
      description: 'UPI, Uber, WhatsApp, Instagram, Netflix, Stripe, Airbnb & more.',
      primaryView: 'system-design',
      switchMode: 'system-design',
      switchScenarioId: 'upi-timeout-reconcile',
    },
    {
      domain: 'SQL & DB',
      label: 'SQL & Database Internals',
      description: 'DDL, DML, joins, windows, B+ Trees, LSM-Trees, WAL, and MVCC.',
      primaryView: 'db-internals',
      switchMode: 'sql',
      switchSqlId: 'sql-ddl-composite-index',
    },
    {
      domain: 'OS Internals',
      label: 'Operating Systems',
      description: 'Scheduling, paging, threads, deadlocks, interrupts, and virtual memory.',
      primaryView: 'os-internals',
      switchMode: 'quiz',
    },
    {
      domain: 'Networking',
      label: 'Computer Networking (8 Modules)',
      description: 'OSI layers, TCP/UDP, TLS, DNS, HTTP/3, and WebSockets.',
      primaryView: 'full-stack',
      switchMode: 'quiz',
    },
    {
      domain: 'Cloud & DevOps',
      label: 'Cloud, CI/CD & Deployments',
      description: 'Blue-green, canary, rollbacks, pipelines, and resilience.',
      primaryView: 'devops-cloud',
      switchMode: 'quiz',
    },
    {
      domain: 'OOD & SOLID',
      label: 'OOD, SOLID & GoF Patterns (32)',
      description: 'Clean design principles, architecture patterns, and interview quizzes.',
      primaryView: 'ood',
      switchMode: 'quiz',
    },
    {
      domain: 'AI Engineering',
      label: 'AI & LLM Engineering',
      description: 'RAG, scaling, normalization, batching, and production inference.',
      primaryView: 'ai-engineering',
      switchMode: 'quiz',
    },
    {
      domain: 'Desi Models',
      label: '60 Desi Mental Models',
      description: 'Everyday analogies mapped 1:1 to engineering concepts.',
      primaryView: 'revision',
      switchMode: 'quiz',
    },
    {
      domain: 'FDE',
      label: `Forward Deployed Engineer (${FDE_PHASES.length} Phases · ${FDE_PHASES.reduce((s, p) => s + p.lessons.length, 0)} Lessons)`,
      description: 'Discovery, ontology, backfills, SSO/RBAC, ACL-RAG, webhooks/HMAC, Terraform, MCP, shadow parity & anti-forks.',
      primaryView: 'fde-academy',
      switchMode: 'quiz',
    },
  ];

  return specs.map((spec) => ({
    ...spec,
    itemCount: catalog.filter((i) => i.track === spec.domain).length,
    quizCount: deck.filter((q) => q.domain === spec.domain).length,
  }));
}
