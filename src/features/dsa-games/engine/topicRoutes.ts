import type { GameLaunchTarget } from '../data/contentGameLinks';
import type { QuizDomain } from '../types';
import { DSA_GAME_CHALLENGES } from '../data/challenges';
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
  ...Object.fromEntries(DSA_GAME_CHALLENGES.filter((c) => c.topic).map((c) => [c.id, c.topic!])),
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
const reverse = new Map<string, string[]>();
for (const [mission, topic] of Object.entries(missions))
  reverse.set(topic, [...(reverse.get(topic) || []), mission]);
const arcadeIds = new Set(DSA_GAME_CHALLENGES.map((c) => c.id));
export function routeFor(id: string, track: QuizDomain, attempt = 0): GameLaunchTarget {
  const candidates = [...new Set([aliases[id], ...(reverse.get(id) ?? [])].filter(Boolean))];
  const mission = candidates.length ? candidates[attempt % candidates.length] : undefined;
  if (!mission) return { mode: 'quiz', quizDomain: track, focusId: id };
  if (mission.startsWith('sql-')) return { mode: 'sql', sqlId: mission };
  if (arcadeIds.has(mission)) return { mode: 'arcade', challengeId: mission };
  return { mode: 'system-design', scenarioId: mission };
}
