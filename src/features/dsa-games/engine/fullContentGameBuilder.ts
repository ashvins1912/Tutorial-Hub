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
  linkedChallengeId?: string;
  linkedScenarioId?: string;
  linkedSqlId?: string;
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
  const step = Math.max(1, Math.floor(pool.length / 4) || 1);
  let cursor = (seedIndex * 7 + 3) % pool.length;
  for (let i = 0; i < pool.length * 2 && out.length < count; i++) {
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

function truncate(text: string | string[] | undefined, max = 160): string {
  const raw = Array.isArray(text) ? text.join(', ') : String(text ?? '');
  const clean = raw.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trim()}…`;
}

function pickRelatedCrisisScenarioId(text: string): string {
  const t = text.toLowerCase();
  if (/upi|payment|stripe|razorpay|bank|wallet|ledger|billing|checkout|fintech/.test(t)) return 'upi-timeout-reconcile';
  if (/uber|ola|swiggy|zomato|doordash|maps|geo|ride|delivery|location|gps/.test(t)) return 'uber-gps-ingestion-flood';
  if (/whatsapp|slack|discord|chat|messenger|telegram|socket|presence/.test(t)) return 'whatsapp-ws-crash';
  if (/netflix|youtube|video|stream|hotstar|twitch|media|cdn/.test(t)) return 'video-cdn-spike';
  if (/rate\s*limit|ddos|waf|gateway|bot|throttle|auth/.test(t)) return 'distributed-rate-limit-ddos';
  if (/llm|rag|ai|gpu|inference|embedding|copilot|agent/.test(t)) return 'llm-gpu-oom-crisis';
  if (/postgres|sql|index|b\+?\s*tree|lock|pool|db|database|dynamo|spanner/.test(t)) return 'pg-pool-lock-storm';
  if (/url|tiny|bitly|short|bloom|cache\s*penetration/.test(t)) return 'url-shortener-cache-penetration';
  if (/ticket|bookmyshow|irctc|concert|flash\s*sale|seat/.test(t)) return 'flash-1m-ticket-drop';
  if (/instagram|twitter|feed|social|fan.?out|celebrity|tiktok/.test(t)) return 'viral-fanout-herd';
  if (/kafka|queue|dlq|poison|retry|worker|event/.test(t)) return 'poison-retry-loop';
  return 'db-primary-crash-checkout';
}

function pickRelatedArcadeChallengeId(text: string): string {
  const t = text.toLowerCase();
  if (/binary\s*search|bisect|rotated|peak/.test(t)) return 'binary-search';
  if (/sliding\s*window|substring|window/.test(t)) return 'longest-unique-substring';
  if (/two\s*pointer|container|rain|palindrome|3sum/.test(t)) return 'container-water';
  if (/kadane|max.*subarray/.test(t)) return 'max-subarray';
  if (/interval|merge|sweep|meeting/.test(t)) return 'merge-intervals';
  if (/stack|monotonic|parenthes|bracket/.test(t)) return 'valid-parentheses';
  if (/dp|dynamic\s*program|memo|tabulat|knapsack|coin|lcs|lis|stairs/.test(t)) return 'climbing-stairs';
  if (/graph|bfs|dfs|island|topo|dijkstra|union|tree|trie|backtrack/.test(t)) return 'number-of-islands';
  if (/anagram|frequency|count/.test(t)) return 'valid-anagram';
  return 'two-sum';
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
      explanation: `${pattern.title}: ${pattern.mentalModel} (Time: ${truncate(pattern.timeComplexity, 80)})`,
      sourceRefId: `pattern:${pattern.id}`,
      contentView: 'workspace',
      contentLabel: pattern.title,
      contentSubSection: pattern.id,
    });
  });

  // 3. Key Algorithms from ALGORITHMS_CATALOG (core idea -> algorithm name)
  const algoNames = ALGORITHMS_CATALOG.map((a) => a.shortName || a.name);
  ALGORITHMS_CATALOG.slice(0, 42).forEach((algo, idx) => {
    const correct = algo.shortName || algo.name;
    const distractors = pickDistractors(algoNames, correct, idx + 5, 3);
    const { options, correctIndex } = arrangeOptions(correct, distractors, idx + 2);
    questions.push({
      id: `algo-${algo.id}`,
      domain: 'DSA',
      difficulty: idx < 14 ? 'Easy' : idx < 28 ? 'Medium' : 'Hard',
      prompt: `Which algorithm matches: "${truncate(algo.coreIdea, 150)}" (Target ${algo.timeComplexity} / ${algo.spaceComplexity})?`,
      options,
      correctIndex,
      explanation: `${algo.name} — ${truncate(algo.whenToUse?.[0] ?? algo.tagline, 150)}`,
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
      prompt: `Architecture clue (${scaleHint || cs.domain}): core services include ${serviceList}. ${truncate(cs.tagline, 100)}. Which system is this?`,
      options,
      correctIndex,
      explanation: cs.interviewQa?.[0]
        ? `${cs.name} — Q: ${cs.interviewQa[0].question} A: ${truncate(cs.interviewQa[0].answer, 180)}`
        : `${cs.name}: ${truncate(cs.summary, 180)}`,
      sourceRefId: `cs30:${cs.id}`,
      contentView: 'system-design',
      contentLabel: `Case Study #${cs.number}: ${cs.name}`,
      contentSubSection: 'case-studies-30',
    });
  });

  // 6. ALL 10 Verified Database Mastery Quiz Questions
  for (const dq of DATABASE_MASTERY_QUIZ) {
    const correctIdx = Math.max(0, dq.options.findIndex((o) => o.isCorrect));
    questions.push({
      id: `dbm-${dq.id}`,
      domain: 'SQL & DB',
      difficulty: 'Medium',
      prompt: dq.question,
      options: dq.options.map((o) => truncate(o.text, 145)),
      correctIndex: correctIdx,
      explanation: dq.options[correctIdx]?.reason || dq.hint,
      sourceRefId: `dbq:${dq.id}`,
      contentView: 'db-internals',
      contentLabel: dq.topic,
    });
  }

  // 7. ALL 6 Verified OS Internals Quiz Questions
  for (const oq of OS_MASTERY_QUIZ) {
    const correctIdx = Math.max(0, oq.options.findIndex((o) => o.id === oq.correctOptionId));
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
      prompt: `[${mod.layerScope}] ${truncate(mod.summary, 150)} — Which networking module covers this?`,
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
      prompt: `Best for: "${truncate(dep.bestFor, 120)}" (Downtime: ${dep.downtime}, Rollback: ${dep.rollbackSpeed}). Which deployment strategy fits?`,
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
      prompt: `CI/CD stage clue: ${truncate(mod.plainEnglish.whatItIs, 145)} — Which SDLC pipeline module is this?`,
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
    const correctIdx = Math.max(0, item.quiz.options.findIndex((o) => o.isCorrect));
    questions.push({
      id: `ood-${item.id}`,
      domain: 'OOD & SOLID',
      difficulty: item.difficulty === 'Beginner' ? 'Easy' : item.difficulty === 'Advanced' ? 'Hard' : 'Medium',
      prompt: item.quiz.question,
      options: item.quiz.options.map((o) => truncate(o.text, 145)),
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
      const correctIdx = Math.max(0, aq.options.findIndex((o) => o.isCorrect));
      questions.push({
        id: `ai-${phase.id}-${aq.id}`,
        domain: 'AI Engineering',
        difficulty: 'Medium',
        prompt: `${aq.scenario ? `${truncate(aq.scenario, 110)} ` : ''}${aq.question}`,
        options: aq.options.map((o) => truncate(o.text, 145)),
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
      explanation: `${topic.title} (${topic.complexityOrSlo}) — ${truncate(topic.productionReality.seniorEngineerFix, 150)}`,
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
  const items: MasteryCatalogItem[] = [];

  for (const p of DSA28_PATTERNS) {
    items.push({
      id: `pattern:${p.id}`,
      track: 'DSA',
      title: p.title,
      subtitle: 'DSA Pattern (28 Core)',
      meta: `${p.problems.length} problems · ${p.hasTrickyTemplate ? 'Tricky' : 'Core'}`,
      summary: p.mentalModel,
      contentView: 'workspace',
      contentPatternId: p.id,
      linkedGameMode: 'arcade',
      linkedChallengeId: pickRelatedArcadeChallengeId(`${p.title} ${p.triggerSignals.join(' ')}`),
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
      summary: truncate(a.coreIdea, 150),
      contentView: 'algorithms',
      contentAlgorithmId: a.id,
      linkedGameMode: 'arcade',
      linkedChallengeId: pickRelatedArcadeChallengeId(`${a.name} ${a.category} ${a.coreIdea}`),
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
      linkedGameMode: 'system-design',
      linkedScenarioId: pickRelatedCrisisScenarioId(`${c.name} ${c.plainDefinition} ${c.whyItMatters}`),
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
      linkedGameMode: 'system-design',
      linkedScenarioId: pickRelatedCrisisScenarioId(`${cs.name} ${cs.tagline} ${cs.domain}`),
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
      summary: truncate(dq.question, 140),
      contentView: 'db-internals',
      linkedGameMode: 'sql',
      linkedSqlId: /index|b\+?tree/i.test(dq.topic) ? 'sql-ddl-composite-index' : 'sql-window-top-earner',
      searchText: `${dq.topic} ${dq.question} ${dq.hint}`.toLowerCase(),
    });
  }

  for (const oq of OS_MASTERY_QUIZ) {
    items.push({
      id: `osq:${oq.id}`,
      track: 'OS Internals',
      title: truncate(oq.prompt, 68),
      subtitle: 'Operating Systems Mastery',
      meta: 'Kernel & Memory',
      summary: oq.explanation,
      contentView: 'os-internals',
      linkedGameMode: 'system-design',
      linkedScenarioId: 'db-primary-crash-checkout',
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
      summary: truncate(net.summary, 140),
      contentView: 'full-stack',
      linkedGameMode: 'system-design',
      linkedScenarioId: 'whatsapp-ws-crash',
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
      summary: truncate(dep.summary, 140),
      contentView: 'devops-cloud',
      linkedGameMode: 'system-design',
      linkedScenarioId: 'flash-1m-ticket-drop',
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
      summary: truncate(mod.plainEnglish.whatItIs, 140),
      contentView: 'devops-cloud',
      linkedGameMode: 'system-design',
      linkedScenarioId: 'poison-retry-loop',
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
      linkedGameMode: 'arcade',
      linkedChallengeId: 'valid-parentheses',
      searchText: `${ood.title} ${ood.trackLabel} ${ood.oneSentenceRule} ${ood.realWorldAnalogy}`.toLowerCase(),
    });
  }

  for (const phase of AI_ENGINEERING_PHASES) {
    for (const aq of phase.quizzes ?? []) {
      items.push({
        id: `ai:${phase.id}-${aq.id}`,
        track: 'AI Engineering',
        title: truncate(aq.question, 72),
        subtitle: phase.title,
        meta: 'AI Systems',
        summary: truncate(aq.scenario || phase.title, 140),
        contentView: 'ai-engineering',
        linkedGameMode: 'system-design',
        linkedScenarioId: 'llm-gpu-oom-crisis',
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
      linkedGameMode:
        desi.domain === 'dsa'
          ? 'arcade'
          : desi.domain === 'os-db-core'
            ? 'sql'
            : 'system-design',
      linkedChallengeId: desi.domain === 'dsa' ? pickRelatedArcadeChallengeId(desi.title) : undefined,
      linkedSqlId: desi.domain === 'os-db-core' ? 'sql-ddl-composite-index' : undefined,
      linkedScenarioId:
        desi.domain !== 'dsa' && desi.domain !== 'os-db-core'
          ? pickRelatedCrisisScenarioId(`${desi.title} ${desi.analogyTagline}`)
          : undefined,
      searchText: `${desi.title} ${desi.analogyTagline} ${desi.domainLabel}`.toLowerCase(),
    });
  }

  for (const phase of FDE_PHASES) {
    for (const lesson of phase.lessons) {
      const linkedScenarioId =
        lesson.linkedGameScenarioId ??
        (phase.number === 4 || lesson.id === 'fde-enterprise-sso-rbac'
          ? 'fde-rag-acl-leak'
          : phase.number === 2 || lesson.id === 'fde-otel-slos-drift' || lesson.id === 'fde-live-incident-triage'
            ? 'fde-legacy-erp-sync'
            : 'fde-airgap-vpc-cutover');
      items.push({
        id: `fde:${lesson.id}`,
        track: 'FDE',
        title: lesson.title,
        subtitle: `Phase ${phase.number}: ${phase.title} · ${lesson.level}`,
        meta: `${lesson.durationMin}m`,
        summary: truncate(lesson.summary || lesson.customerScenario, 140),
        contentView: 'fde-academy',
        contentSubSection: lesson.id,
        linkedGameMode: 'system-design',
        linkedScenarioId,
        searchText: `fde forward deployed ${phase.title} ${lesson.level} ${lesson.title} ${lesson.summary} ${lesson.customerScenario} ${lesson.deliverable}`.toLowerCase(),
      });
    }
  }

  cachedCatalog = items;
  return items;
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
      switchMode: 'system-design',
      switchScenarioId: 'db-primary-crash-checkout',
    },
    {
      domain: 'Networking',
      label: 'Computer Networking (8 Modules)',
      description: 'OSI layers, TCP/UDP, TLS, DNS, HTTP/3, and WebSockets.',
      primaryView: 'full-stack',
      switchMode: 'system-design',
      switchScenarioId: 'whatsapp-ws-crash',
    },
    {
      domain: 'Cloud & DevOps',
      label: 'Cloud, CI/CD & Deployments',
      description: 'Blue-green, canary, rollbacks, pipelines, and resilience.',
      primaryView: 'devops-cloud',
      switchMode: 'system-design',
      switchScenarioId: 'poison-retry-loop',
    },
    {
      domain: 'OOD & SOLID',
      label: 'OOD, SOLID & GoF Patterns (32)',
      description: 'Clean design principles, architecture patterns, and interview quizzes.',
      primaryView: 'ood',
      switchMode: 'arcade',
      switchChallengeId: 'valid-parentheses',
    },
    {
      domain: 'AI Engineering',
      label: 'AI & LLM Engineering',
      description: 'RAG, scaling, normalization, batching, and production inference.',
      primaryView: 'ai-engineering',
      switchMode: 'system-design',
      switchScenarioId: 'llm-gpu-oom-crisis',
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
      switchMode: 'system-design',
      switchScenarioId: 'fde-rag-acl-leak',
    },
  ];

  return specs.map((spec) => ({
    ...spec,
    itemCount: catalog.filter((i) => i.track === spec.domain).length,
    quizCount: deck.filter((q) => q.domain === spec.domain).length,
  }));
}

export { pickRelatedArcadeChallengeId, pickRelatedCrisisScenarioId };
