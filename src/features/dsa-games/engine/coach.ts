import { buildMasteryCatalog, buildFullAppQuizDeck } from './fullContentGameBuilder';
import { GenericIntelligenceEngine } from '../../../core/intelligence-engine/GenericIntelligenceEngine';
import { createSeededLearningEngine } from '../../../core/intelligent-engine/IntelligentLearningEngine';
import { buildRounds, type Round } from './reasoning';
import type { GameLaunchTarget } from '../data/contentGameLinks';
import { DSA28_PATTERNS } from '../../../data/dsa28Patterns';

export const topics = buildMasteryCatalog();
const byId = new Map(topics.map((t) => [t.id, t]));
export const skills = [
  'Recognition',
  'Logic',
  'Application',
  'Edge cases',
  'Debugging',
  'Comparison',
  'Transfer',
  'Quiz',
  'Foundation',
  'Pipeline',
  'Code',
  'Efficiency',
  'SQL',
  'Architecture',
  'Interview',
] as const;
export type Skill = (typeof skills)[number];
export type Evidence = Partial<Record<Skill, number>>;
export type Profile = Record<
  string,
  { scores: Evidence; sessions: number; attempts: number; due: number; streak: number; last: number }
>;
export const profileKey = 'tutorial-hub.coach.v1';
const day = 86400000;
export function accuracy(scores: Evidence) {
  const values = Object.values(scores);
  return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}
export function observe(profile: Profile, id: string, updates: Evidence, now = Date.now()): Profile {
  if (!byId.has(id)) return profile;
  const prev = profile[id];
  const clean: Evidence = {};
  for (const k of skills) {
    const n = updates[k];
    if (typeof n === 'number' && Number.isFinite(n)) clean[k] = Math.max(0, Math.min(100, n));
  }
  if (!Object.keys(clean).length) return profile;
  const scores = { ...prev?.scores, ...clean };
  const success = accuracy(clean) >= 80 && accuracy(scores) >= 80;
  const due = !prev || now >= prev.due;
  const streak = success ? Math.min(5, (prev?.streak || 0) + (due ? 1 : 0)) : 0;
  const interval = [1, 1, 3, 7, 14, 30][streak];
  return {
    ...profile,
    [id]: {
      scores,
      sessions: (prev?.sessions || 0) + Number(clean.Recognition !== undefined),
      attempts: (prev?.attempts || 0) + 1,
      last: now,
      streak,
      due: !success
        ? Math.min(prev?.due && prev.due > now ? prev.due : Infinity, now + day)
        : due
          ? now + interval * day
          : prev.due,
    },
  };
}
export function parseProfile(raw: string | null): Profile {
  const out: Profile = {};
  try {
    const data = JSON.parse(raw || '{}');
    for (const { id } of topics) {
      const r = data?.[id];
      if (
        !r ||
        !Number.isSafeInteger(r.attempts) ||
        r.attempts < 1 ||
        !Number.isInteger(r.streak) ||
        r.streak < 0 ||
        r.streak > 5 ||
        !Number.isFinite(r.last) ||
        !Number.isFinite(r.due) ||
        r.due < r.last ||
        r.due > r.last + 31 * day ||
        !r.scores
      )
        continue;
      const row = observe({}, id, r.scores, r.last)[id];
      if (row)
        out[id] = {
          ...row,
          sessions:
            Number.isSafeInteger(r.sessions) && r.sessions >= 0 && r.sessions <= r.attempts ? r.sessions : 0,
          attempts: r.attempts,
          streak: r.streak,
          due: r.due,
        };
    }
  } catch {}
  return out;
}
export function prioritize(profile: Profile, now = Date.now()) {
  return Object.keys(profile).sort((a, b) => {
    const x = profile[a],
      y = profile[b];
    return (
      Number(y.due <= now) - Number(x.due <= now) || accuracy(x.scores) - accuracy(y.scores) || x.due - y.due
    );
  });
}
export function weakSkill(scores: Evidence) {
  return skills.filter((k) => scores[k] !== undefined).sort((a, b) => scores[a]! - scores[b]!)[0];
}
export const missions: Record<string, string> = {
  'two-sum': 'pattern:hashmap-hashset-lookup',
  'valid-anagram': 'pattern:hashmap-hashset-lookup',
  'valid-parentheses': 'desi:dsa-stacks-and-queues',
  'binary-search': 'pattern:modified-binary-search',
  'container-water': 'pattern:two-pointers-opposite-ends',
  'longest-unique-substring': 'pattern:dynamic-sliding-window',
  'max-subarray': 'pattern:kadanes-algorithm',
  'merge-intervals': 'pattern:merge-intervals',
  'climbing-stairs': 'pattern:dynamic-programming',
  'number-of-islands': 'pattern:graph-bfs-multi-source',
  'sql-ddl-orders-schema': 'sd30:sd30-databases',
  'sql-ddl-composite-index': 'sd30:sd30-indexing',
  'sql-dml-safe-update': 'sd30:sd30-sql-nosql',
  'sql-operators-case-coalesce': 'sd30:sd30-sql-nosql',
  'sql-joins-high-spenders': 'algo:sql-joins-volcano',
  'sql-window-top-earner': 'sd30:sd30-sql-nosql',
  'flash-1m-ticket-drop': 'sd30:sd30-horizontal-scaling',
  'db-primary-crash-checkout': 'sd30:sd30-replication',
  'viral-fanout-herd': 'sd30:sd30-caching',
  'poison-retry-loop': 'sd30:sd30-message-queue',
  'upi-timeout-reconcile': 'sd30:sd30-idempotency',
  'uber-gps-ingestion-flood': 'sd30:sd30-partitioning',
  'whatsapp-ws-crash': 'sd30:sd30-websockets',
  'video-cdn-spike': 'sd30:sd30-cdn',
  'distributed-rate-limit-ddos': 'sd30:sd30-rate-limiting',
  'llm-gpu-oom-crisis': 'ai:phase-5-mlops-q5-quant-batch',
  'pg-pool-lock-storm': 'sd30:sd30-databases',
  'url-shortener-cache-penetration': 'sd30:sd30-caching',
  'fde-rag-acl-leak': 'dbq:q-rls-rag',
  'fde-legacy-erp-sync': 'dbq:q-cdc-dual-write',
  'fde-airgap-vpc-cutover': 'sd30:sd30-microservices',
  'fde-webhook-replay-storm': 'sd30:sd30-webhooks',
};
const curated: Record<string, string> = {
  'qz-dsa-1': missions['two-sum'],
  'qz-dsa-2': 'algo:sliding-window',
  'qz-dsa-3': 'algo:binary-search',
  'qz-sd-1': missions['flash-1m-ticket-drop'],
  'qz-sd-2': missions['upi-timeout-reconcile'],
  'qz-sd-3': missions['viral-fanout-herd'],
  'qz-sql-1': 'sd30:sd30-sql-nosql',
  'qz-sql-2': 'sd30:sd30-indexing',
  'qz-sql-3': 'sd30:sd30-sql-nosql',
};
export function quizTopic(ref: string) {
  return curated[ref] ?? ref;
}
const aliases: Record<string, string> = {
  'algo:sliding-window': 'longest-unique-substring',
  'algo:binary-search': 'binary-search',
  'algo:two-pointers': 'container-water',
  'algo:kadanes-algorithm': 'max-subarray',
  'algo:dynamic-programming': 'climbing-stairs',
  'dbq:q-covering-visibility-map': 'sql-ddl-composite-index',
};
export function destination(id: string, attempt = 0): GameLaunchTarget {
  const candidates = Object.keys(missions).filter((k) => missions[k] === id);
  const mission = aliases[id] || candidates[attempt % candidates.length];
  if (!mission) return { mode: 'quiz', quizDomain: byId.get(id)?.track };
  if (mission.startsWith('sql-')) return { mode: 'sql', sqlId: mission };
  if (byId.get(missions[mission])?.track === 'DSA' || mission === 'valid-parentheses')
    return { mode: 'arcade', challengeId: mission };
  return { mode: 'system-design', scenarioId: mission };
}

let index: GenericIntelligenceEngine | undefined;
export function rankTopics(query: string) {
  if (!index) {
    index = new GenericIntelligenceEngine();
    index.registerNodes(
      topics.map((t) => ({
        id: t.id,
        title: t.title,
        summary: t.summary,
        domain: t.track,
        tags: [t.subtitle],
        sourceLabel: 'Game catalog',
        content: t.searchText,
      })),
    );
  }
  const result = index.query(query.trim().slice(0, 160), { limit: 8 });
  const exact = topics.filter((t) => t.title.toLowerCase() === query.trim().toLowerCase());
  return [...new Set([...exact, ...result.results.map((r) => byId.get(r.node.id)!).filter(Boolean)])].slice(
    0,
    8,
  );
}
const concepts: Record<string, string> = {
  'pattern:dynamic-sliding-window': 'sliding-window-variable',
  'algo:sliding-window': 'sliding-window-variable',
  'pattern:prefix-sum-difference-array': 'prefix-sum-hashmap',
  'algo:prefix-sum-hash': 'prefix-sum-hashmap',
  'pattern:monotonic-stack': 'monotonic-stack',
  'pattern:binary-search-on-answer': 'binary-search-answer',
  'pattern:backtracking': 'recursion-backtracking',
  'algo:merge-sort-divide-conquer': 'divide-conquer-sorting',
  'algo:cache-lru-lfu-arc': 'lru-cache-o1',
  'pattern:two-heaps': 'two-heap-median',
  'pattern:trie-prefix-tree': 'trie-autocomplete',
  'algo:dijkstra-shortest-path': 'dijkstra-shortest-path',
  'pattern:topological-sort': 'kahns-topological-sort',
  'pattern:union-find-disjoint-set': 'union-find-dsu',
  'pattern:dynamic-programming': 'dynamic-programming-tabulation',
  'dbq:q-consistent-hashing': 'consistent-hashing-ring',
  'desi:dsa-tries-ngram-fuzzy': 'ngram-two-stage-search',
};
export type Task = Round & { id: string; skill: Skill };
export function variantFor(id: string, n: number) {
  const size = DSA28_PATTERNS.find((p) => 'pattern:' + p.id === id)?.problems.length;
  return size ? n % size : n;
}
export function extension(id: string, n: number, score: number): Task[] {
  const concept = concepts[id];
  const tasks: Task[] = [];
  if (concept) {
    const engine = createSeededLearningEngine([], { [concept]: score });
    const instance = engine.generatePracticeSession(concept, undefined, 1001 + n);
    for (const s of instance.socraticSteps) {
      const options = s.options.slice();
      options.push(...options.splice(0, (n + s.step) % options.length));
      tasks.push({
        id,
        skill: 'Transfer',
        prompt: instance.statement + ' ' + s.question,
        answer: s.options[s.correctIndex],
        why: s.hint,
        rule: instance.difficulty + ' · ' + instance.constraints.join(' · '),
        options,
      });
    }
  }
  const topic = byId.get(id)!;
  const near = topics.filter((t) => t.track === topic.track && t.id !== id);
  const other = near[n % near.length];
  const r = buildRounds(other.id, n)[0];
  tasks.push({
    ...r,
    id: other.id,
    skill: 'Transfer',
    rule: 'Mixed practice · Identify the new constraint before reusing your last approach.',
  });
  return tasks;
}

export function interview(id: string, profile: Profile): Task[] {
  const group = topics.filter((t) => t.track === byId.get(id)?.track && t.id !== id);
  const seed = profile[id]?.attempts || 0;
  const ordered = [...group.slice(seed % group.length), ...group.slice(0, seed % group.length)];
  const weak = prioritize(profile).filter((k) => k !== id && byId.get(k)?.track === byId.get(id)?.track);
  return [...new Set([id, ...weak, ...ordered.map((t) => t.id)])].slice(0, 5).map((key, i) => {
    const rounds = buildRounds(key, seed);
    return { ...rounds[[2, 3, 0, 1, 3][i]], id: key, skill: 'Interview' };
  });
}
export function quizFor(id: string) {
  return buildFullAppQuizDeck().find((q) => q.sourceRefId === id);
}
