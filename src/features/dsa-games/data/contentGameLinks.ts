import type { TopView } from '../../../store/usePatternForgeStore';
import type { DsaGameChallenge, GameModeId, QuizDomain, StageId } from '../types';

export interface ContentLinkTarget {
  view: Exclude<TopView, 'dsa-games'>;
  label: string;
  summary: string;
  algorithmId?: string;
  topicId?: string;
  patternId?: string;
  subSection?: string;
}

export interface GameLaunchTarget {
  mode: GameModeId;
  challengeId?: string;
  stage?: StageId;
  scenarioId?: string;
  sqlId?: string;
  quizDomain?: 'ALL' | QuizDomain;
}

export interface ViewToGameRecommendation {
  headline: string;
  description: string;
  primaryCta: string;
  target: GameLaunchTarget;
  secondaryCta?: string;
  secondaryTarget?: GameLaunchTarget;
}

/**
 * Every built-in DSA Arcade mission mapped directly to its companion deep-dive
 * concept, algorithm visualizer, curriculum track, and 28-pattern entry.
 */
export const DSA_CHALLENGE_CONTENT_LINKS: Record<string, ContentLinkTarget> = {
  'two-sum': {
    view: 'algorithms',
    label: 'Hash Map & Prefix Sum Guide',
    summary: 'Read why complement lookup drops Two Sum from O(N²) to O(N) time.',
    algorithmId: 'prefix-sum-hash',
    topicId: 'arrays-hashing',
    patternId: 'hashmap-hashset-lookup',
  },
  'valid-anagram': {
    view: 'workspace',
    label: 'Arrays & Hashing Track',
    summary: 'Master fixed-size frequency arrays vs hash tables for character counting.',
    topicId: 'arrays-hashing',
    algorithmId: 'hash-table-probing',
    patternId: 'hashmap-hashset-lookup',
  },
  'valid-parentheses': {
    view: 'algorithms',
    label: 'Stack & Monotonic Stack',
    summary: 'Explore LIFO bracket matching, parser invariants, and stack frames.',
    algorithmId: 'monotonic-stack',
    topicId: 'stacks-monotonic-stack',
    patternId: 'monotonic-stack',
  },
  'binary-search': {
    view: 'algorithms',
    label: 'Binary Search Visual Lab',
    summary: 'Trace loop invariants, mid overflow guards, and search-space halving.',
    algorithmId: 'binary-search',
    topicId: 'binary-search',
    patternId: 'modified-binary-search',
  },
  'container-water': {
    view: 'algorithms',
    label: 'Two Pointers Mental Model',
    summary: 'See the greedy proof for always advancing the shorter boundary wall.',
    algorithmId: 'two-pointers',
    topicId: 'two-pointers',
    patternId: 'two-pointers-opposite-ends',
  },
  'longest-unique-substring': {
    view: 'algorithms',
    label: 'Sliding Window Playbook',
    summary: 'Learn expand/shrink window invariants with last-seen character maps.',
    algorithmId: 'sliding-window',
    topicId: 'sliding-window',
    patternId: 'dynamic-sliding-window',
  },
  'max-subarray': {
    view: 'algorithms',
    label: "Kadane's Algorithm Deep Dive",
    summary: 'Compare brute force prefix scans against Kadane’s O(N) / O(1) restart rule.',
    algorithmId: 'kadanes-algorithm',
    topicId: 'arrays-hashing',
    patternId: 'kadanes-algorithm',
  },
  'merge-intervals': {
    view: 'algorithms',
    label: 'Intervals & Sweep-Line Guide',
    summary: 'Walk through sorting by start time and merging overlapping ranges cleanly.',
    algorithmId: 'heap-intervals',
    topicId: 'sorting-algorithms',
    patternId: 'merge-intervals',
  },
  'climbing-stairs': {
    view: 'algorithms',
    label: 'Dynamic Programming Ladder',
    summary: 'Step from exponential recursion to memoization to O(1)-space tabulation.',
    algorithmId: 'dynamic-programming',
    topicId: 'dynamic-programming',
    patternId: 'dynamic-programming',
  },
  'number-of-islands': {
    view: 'algorithms',
    label: 'Graph BFS & DFS Flood-Fill',
    summary: 'Trace connected-component traversal, visited marking, and stack/queue trade-offs.',
    algorithmId: 'depth-first-search',
    topicId: 'graphs-traversal-dsu',
    patternId: 'graph-bfs-multi-source',
  },
};

/**
 * Resolves a content study link for any built-in or web-imported challenge
 * using exact ID lookup first and smart pattern keyword matching as fallback.
 */
export function getContentLinkForChallenge(challenge: Pick<DsaGameChallenge, 'id' | 'pattern' | 'title'>): ContentLinkTarget {
  const exact = DSA_CHALLENGE_CONTENT_LINKS[challenge.id];
  if (exact) return exact;

  const text = `${challenge.pattern} ${challenge.title}`.toLowerCase();
  if (/binary\s*search|bisect/.test(text)) return DSA_CHALLENGE_CONTENT_LINKS['binary-search'];
  if (/sliding\s*window|substring|subarray\s*sum/.test(text)) {
    return DSA_CHALLENGE_CONTENT_LINKS['longest-unique-substring'];
  }
  if (/two\s*pointer|container|trapping\s*rain|palindrome/.test(text)) {
    return DSA_CHALLENGE_CONTENT_LINKS['container-water'];
  }
  if (/kadane|max.*subarray/.test(text)) return DSA_CHALLENGE_CONTENT_LINKS['max-subarray'];
  if (/interval|merge\s*range|sweep/.test(text)) return DSA_CHALLENGE_CONTENT_LINKS['merge-intervals'];
  if (/stack|parenthes|monotonic|histogram/.test(text)) return DSA_CHALLENGE_CONTENT_LINKS['valid-parentheses'];
  if (/dynamic\s*program|\bdp\b|memo|knapsack|stairs|coin/.test(text)) {
    return DSA_CHALLENGE_CONTENT_LINKS['climbing-stairs'];
  }
  if (/graph|bfs|dfs|island|tree|topological|union\s*find/.test(text)) {
    return DSA_CHALLENGE_CONTENT_LINKS['number-of-islands'];
  }
  if (/hash|map|set|anagram|frequency|two\s*sum/.test(text)) {
    return DSA_CHALLENGE_CONTENT_LINKS['two-sum'];
  }
  if (/trie|prefix\s*tree/.test(text)) {
    return {
      view: 'algorithms',
      label: 'Trie & Prefix Tree Guide',
      summary: 'Explore character-by-character prefix trees and autocomplete lookups.',
      algorithmId: 'trie-prefix-autocomplete',
      topicId: 'tries-radix',
      patternId: 'trie-prefix-tree',
    };
  }
  if (/heap|priority\s*queue|top\s*k/.test(text)) {
    return {
      view: 'algorithms',
      label: 'Heaps & Top-K Guide',
      summary: 'Compare heapify, bounded min-heaps, and dual-heap median streaming.',
      algorithmId: 'dual-heaps-median',
      topicId: 'heaps-priority-queues',
      patternId: 'top-k-elements-heap',
    };
  }
  if (/backtrack|permut|subset|n-queen/.test(text)) {
    return {
      view: 'algorithms',
      label: 'Backtracking Decision Trees',
      summary: 'Learn choose/explore/unchoose pruning and recursion tree complexity.',
      algorithmId: 'backtracking-trie',
      topicId: 'backtracking',
      patternId: 'backtracking',
    };
  }
  return {
    view: 'workspace',
    label: 'DSA Curriculum Workbench',
    summary: 'Open the core DSA curriculum tracks to review this pattern in depth.',
    topicId: 'arrays-hashing',
  };
}

export const SD_SCENARIO_CONTENT_LINKS: Record<string, ContentLinkTarget> = {
  'flash-1m-ticket-drop': {
    view: 'system-design',
    label: 'BookMyShow & Flash-Sale Blueprint',
    summary: 'Read atomic Redis seat locks, edge caching, and virtual waiting room design.',
    subSection: 'bookmyshow-lab',
  },
  'db-primary-crash-checkout': {
    view: 'db-internals',
    label: 'Replication, WAL & Outage Lab',
    summary: 'Study read-replica failover, WAL recovery, and ACID durability invariants.',
    subSection: 'outage-lab',
  },
  'viral-fanout-herd': {
    view: 'system-design',
    label: 'Feed Fan-Out & Cache Stampede',
    summary: 'Compare push vs hybrid celebrity fan-out and single-flight request coalescing.',
    subSection: 'case-studies-30',
  },
  'poison-retry-loop': {
    view: 'microservices',
    label: 'Circuit Breakers, DLQ & Backpressure',
    summary: 'Master exponential backoff with jitter, dead-letter queues, and idempotency.',
  },
  'upi-timeout-reconcile': {
    view: 'system-design',
    label: 'UPI Real-Time Payment Architecture',
    summary: 'Review NPCI hub switching, atomic txn_id idempotency, and T+0 reconciliation.',
    subSection: 'case-studies-30',
  },
  'uber-gps-ingestion-flood': {
    view: 'system-design',
    label: 'Uber Geospatial Dispatch & H3 Indexing',
    summary: 'Learn how H3/Geohash spatial sharding and Kafka handle 500K GPS pings/sec.',
    subSection: 'case-studies-30',
  },
  'whatsapp-ws-crash': {
    view: 'full-stack',
    label: 'WebSockets, Presence & Offline Inbox',
    summary: 'Explore persistent socket gateways, Redis session registries, and message ordering.',
  },
  'video-cdn-spike': {
    view: 'system-design',
    label: 'Netflix / YouTube Adaptive Video Streaming',
    summary: 'Study multi-tier CDNs, origin shields, and HLS/DASH adaptive bitrate ladders.',
    subSection: 'case-studies-30',
  },
  'distributed-rate-limit-ddos': {
    view: 'system-design',
    label: 'Distributed Rate Limiter & WAF Design',
    summary: 'Compare token bucket, sliding-window Redis Lua scripts, and consistent hashing.',
    subSection: 'concepts-30',
  },
  'llm-gpu-oom-crisis': {
    view: 'ai-engineering',
    label: 'LLM Serving, Semantic Cache & Batching',
    summary: 'Deep dive into paged KV-caches, continuous batching, and tenant token quotas.',
  },
  'pg-pool-lock-storm': {
    view: 'db-internals',
    label: 'Postgres Pooling, ESR Indexes & Locks',
    summary: 'Learn PgBouncer transaction pooling, MVCC locks, and read-replica routing.',
    subSection: 'query-pipeline',
  },
  'url-shortener-cache-penetration': {
    view: 'system-design',
    label: 'URL Shortener, Bloom Filters & Base62',
    summary: 'Stop bogus key penetration floods with Bloom filters and single-flight caches.',
    subSection: 'concepts-30',
  },
  'fde-rag-acl-leak': {
    view: 'fde-academy',
    label: 'FDE Phase 4: ACL-Aware Enterprise RAG',
    summary: 'Pre-filter document ACL principals, enforce strict grounding citations, and run red-team evals.',
    subSection: 'fde-acl-aware-retrieval',
  },
  'fde-legacy-erp-sync': {
    view: 'fde-academy',
    label: 'FDE Phase 2: CDC, Idempotency & Data Quality',
    summary: 'Replace brittle nightly CSV scrapes with idempotent upserts, watermarks, DLQs, and DQ gates.',
    subSection: 'fde-cdc-idempotency-dq',
  },
  'fde-airgap-vpc-cutover': {
    view: 'fde-academy',
    label: 'FDE Phase 5: Air-Gapped VPC & Helm Cutover',
    summary: 'Ship signed OCI images via PrivateLink, zero-egress endpoints, and canary blue-green rollouts.',
    subSection: 'fde-airgapped-compliance',
  },
  'fde-webhook-replay-storm': {
    view: 'fde-academy',
    label: 'FDE Phase 9: Webhooks, HMAC & DLQ Replay',
    summary: 'Verify raw-byte HMAC signatures, dedupe `(provider, event_id)`, and queue async DLQ retries.',
    subSection: 'fde-api-resilience-webhooks',
  },
};

export const SQL_CHALLENGE_CONTENT_LINKS: Record<string, ContentLinkTarget> = {
  'sql-ddl-orders-schema': {
    view: 'schemas',
    label: 'DB & API Schemas Reference',
    summary: 'Review normalized tables, foreign keys, CHECK constraints, and contract shapes.',
  },
  'sql-ddl-composite-index': {
    view: 'db-internals',
    label: 'B+ Tree & Composite ESR Indexing',
    summary: 'Visualize leftmost-prefix B+ Tree seeks and Equality-Sort-Range index layouts.',
    subSection: 'bplus-tree',
  },
  'sql-dml-safe-update': {
    view: 'db-internals',
    label: 'MVCC, Locks & Safe Writes',
    summary: 'See how targeted WHERE predicates prevent row-lock storms and full-table rewrites.',
    subSection: 'query-pipeline',
  },
  'sql-operators-case-coalesce': {
    view: 'db-internals',
    label: 'Query Pipeline & SQL Operators',
    summary: 'Study NULL propagation, COALESCE fallbacks, and conditional CASE expressions.',
    subSection: 'query-pipeline',
  },
  'sql-joins-high-spenders': {
    view: 'db-internals',
    label: 'SQL Join Algorithms & Grouping',
    summary: 'Compare nested-loop, hash, and merge joins alongside GROUP BY / HAVING execution.',
    subSection: 'joins',
  },
  'sql-window-top-earner': {
    view: 'db-internals',
    label: 'Window Functions & Query Plans',
    summary: 'Deep dive into CTEs, partitions, and DENSE_RANK vs RANK vs ROW_NUMBER.',
    subSection: 'query-pipeline',
  },
};

export const QUIZ_DOMAIN_CONTENT_LINKS: Record<'ALL' | QuizDomain, ContentLinkTarget> = {
  ALL: {
    view: 'revision',
    label: 'Quick Revision & 60 Desi Models',
    summary: 'Review rapid cheatsheets across DSA, System Design, and core CS fundamentals.',
  },
  DSA: {
    view: 'algorithms',
    label: 'Algorithms Studio (108 Guides)',
    summary: 'Refresh pattern triggers, complexity proofs, Levenshtein/FFT/Dinic/2-SAT, and mental models for DSA questions.',
  },
  'System Design': {
    view: 'system-design',
    label: '30 System Design Concepts',
    summary: 'Study distributed traffic, caching, queues, idempotency, and scale blueprints.',
  },
  'Case Studies': {
    view: 'system-design',
    label: '30 Real-Time Case Studies',
    summary: 'Walk through UPI, Uber, WhatsApp, Netflix, Stripe, Airbnb & more.',
    subSection: 'case-studies-30',
  },
  'SQL & DB': {
    view: 'db-internals',
    label: 'Database Internals & SQL Lab',
    summary: 'Brush up on B+ Tree indexing, ESR rules, joins, window functions, and WAL.',
  },
  'OS Internals': {
    view: 'os-internals',
    label: 'Operating Systems Studio',
    summary: 'Review scheduling, paging, threads, deadlocks, and kernel/user mode transitions.',
  },
  Networking: {
    view: 'full-stack',
    label: 'Networking & Internet-to-Pixels',
    summary: 'Trace OSI layers, TCP/UDP, TLS, DNS, HTTP/3, and WebSockets end-to-end.',
  },
  'Cloud & DevOps': {
    view: 'devops-cloud',
    label: 'Cloud, CI/CD & DevOps Studio',
    summary: 'Explore canary, blue-green, CI/CD stages, and resilient Kubernetes rollouts.',
  },
  'OOD & SOLID': {
    view: 'ood',
    label: 'OOPs, SOLID & GoF Studio',
    summary: 'Master clean class boundaries, design patterns, and architectural trade-offs.',
  },
  'AI Engineering': {
    view: 'ai-engineering',
    label: 'AI Engineering Academy',
    summary: 'Review RAG, feature scaling, evaluation, batching, and production inference.',
  },
  'Desi Models': {
    view: 'revision',
    label: '60 Desi Mental Models',
    summary: 'Revise unforgettable everyday analogies mapped to engineering systems.',
  },
  FDE: {
    view: 'fde-academy',
    label: 'Forward Deployed Engineer (FDE) Academy',
    summary: 'Study discovery, data ontology, SSO/RBAC, ACL-aware RAG, air-gapped deploys, and live incident triage.',
  },
};

/**
 * Complete content → game mapping for every non-game TopView in the application.
 */
export const VIEW_TO_GAME_LINKS: Record<Exclude<TopView, 'dsa-games'>, ViewToGameRecommendation> = {
  start: {
    headline: 'Ready to play what you learn?',
    description: 'Jump into Mission 1 (Two Sum) or test your fundamentals in Quiz Blitz.',
    primaryCta: 'Play Two Sum',
    target: { mode: 'arcade', challengeId: 'two-sum', stage: 'foundation' },
    secondaryCta: 'Quiz Blitz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'ALL' },
  },
  'pattern-forge': {
    headline: 'Turn pattern reading into playable muscle memory',
    description: 'Solve Foundation matching, Pattern Pipeline blocks, and judged JS code for Two Sum.',
    primaryCta: 'Open Two Sum Mission',
    target: { mode: 'arcade', challengeId: 'two-sum', stage: 'foundation' },
    secondaryCta: 'Sliding Window Mission',
    secondaryTarget: { mode: 'arcade', challengeId: 'longest-unique-substring', stage: 'foundation' },
  },
  solver: {
    headline: 'Practice brute-to-optimal intuition inside the Arcade',
    description: 'Compare brute vs optimal Big-O live in the sandboxed JS judge or import any web problem.',
    primaryCta: 'Launch Code Judge',
    target: { mode: 'arcade', challengeId: 'max-subarray', stage: 'code' },
    secondaryCta: 'DSA Quiz Blitz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'DSA' },
  },
  workspace: {
    headline: 'Apply your curriculum track in a live game mission',
    description: 'Reinforce arrays, hashing, windows, binary search, and DP with instant Big-O verdicts.',
    primaryCta: 'Play Core Missions',
    target: { mode: 'arcade', challengeId: 'valid-anagram', stage: 'foundation' },
    secondaryCta: 'Play Binary Search',
    secondaryTarget: { mode: 'arcade', challengeId: 'binary-search', stage: 'foundation' },
  },
  algorithms: {
    headline: 'Test your algorithm recall with drag-and-drop & 2D/3D trace',
    description: 'Trace Kadane, Binary Search, Intervals, DP, and BFS/DFS inside playable missions.',
    primaryCta: "Play Kadane's Mission",
    target: { mode: 'arcade', challengeId: 'max-subarray', stage: 'foundation' },
    secondaryCta: 'Play Number of Islands',
    secondaryTarget: { mode: 'arcade', challengeId: 'number-of-islands', stage: 'foundation' },
  },
  'fuzzy-search': {
    headline: 'Sharpen string & hashing speed in the Arcade',
    description: 'Practice frequency arrays and sliding-window substring tracking with live complexity grading.',
    primaryCta: 'Play Valid Anagram',
    target: { mode: 'arcade', challengeId: 'valid-anagram', stage: 'foundation' },
    secondaryCta: 'Play Longest Substring',
    secondaryTarget: { mode: 'arcade', challengeId: 'longest-unique-substring', stage: 'foundation' },
  },
  roadmap: {
    headline: 'Convert roadmap patterns into scored arcade clears',
    description: 'Warm up on Merge Intervals and Climbing Stairs with trap-dodging pipeline blocks.',
    primaryCta: 'Play Merge Intervals',
    target: { mode: 'arcade', challengeId: 'merge-intervals', stage: 'foundation' },
    secondaryCta: 'Play Climbing Stairs',
    secondaryTarget: { mode: 'arcade', challengeId: 'climbing-stairs', stage: 'foundation' },
  },
  sprint: {
    headline: 'Warm up for interviews under real pressure',
    description: 'Run a rapid-fire Quiz Blitz across DSA, System Design, and SQL with streak multipliers.',
    primaryCta: 'Start Quiz Blitz',
    target: { mode: 'quiz', quizDomain: 'ALL' },
    secondaryCta: '1M RPS Crisis Sim',
    secondaryTarget: { mode: 'system-design', scenarioId: 'flash-1m-ticket-drop' },
  },
  'system-design': {
    headline: 'Save a live system during a 1M Req/Sec outage',
    description: 'Deploy Edge CDN, Rate Limiter, Redis Single-Flight, and Queueing while dodging traps.',
    primaryCta: 'Launch 1M RPS Crisis',
    target: { mode: 'system-design', scenarioId: 'flash-1m-ticket-drop' },
    secondaryCta: 'System Design Quiz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'System Design' },
  },
  microservices: {
    headline: 'Stop a cascading retry storm before it melts production',
    description: 'Wire circuit breakers, jittered backoff, DLQs, and idempotency keys in the Crisis Simulator.',
    primaryCta: 'Play Retry Storm Sim',
    target: { mode: 'system-design', scenarioId: 'poison-retry-loop' },
    secondaryCta: 'System Design Quiz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'System Design' },
  },
  'fde-academy': {
    headline: 'Defend live enterprise customer deployments under P0 pressure',
    description: 'Stop an Enterprise RAG ACL leak, stabilize legacy ERP CDC or webhook replay storms, or drill 36 FDE Quiz Blitz questions.',
    primaryCta: 'Launch FDE RAG Crisis',
    target: { mode: 'system-design', scenarioId: 'fde-rag-acl-leak' },
    secondaryCta: 'FDE Quiz Blitz (36)',
    secondaryTarget: { mode: 'quiz', quizDomain: 'FDE' },
  },
  'db-internals': {
    headline: 'Practice DDL, ESR indexes, joins & window functions live',
    description: 'Clear 6 hands-on SQL challenges or survive a Primary DB Failover outage crisis.',
    primaryCta: 'Open SQL Arena',
    target: { mode: 'sql', sqlId: 'sql-ddl-composite-index' },
    secondaryCta: 'DB Failover Crisis',
    secondaryTarget: { mode: 'system-design', scenarioId: 'db-primary-crash-checkout' },
  },
  schemas: {
    headline: 'Write normalized DDL constraints & safe DML queries',
    description: 'Build orders tables with PK/FK/CHECK/DEFAULT constraints and avoid unsafe UPDATEs.',
    primaryCta: 'Play Orders DDL Mission',
    target: { mode: 'sql', sqlId: 'sql-ddl-orders-schema' },
    secondaryCta: 'SQL Quiz Blitz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'SQL & DB' },
  },
  'full-stack': {
    headline: 'Test end-to-end SQL + high-traffic edge resilience',
    description: 'Practice safe backend DML updates or defend a viral fan-out traffic spike.',
    primaryCta: 'Play Viral Fan-Out Sim',
    target: { mode: 'system-design', scenarioId: 'viral-fanout-herd' },
    secondaryCta: 'Play Window SQL',
    secondaryTarget: { mode: 'sql', sqlId: 'sql-window-top-earner' },
  },
  'devops-cloud': {
    headline: 'Survive a P0 production incident in the Crisis Simulator',
    description: 'Balance capacity, P99 latency, error rate, and cloud budget under a live surge.',
    primaryCta: 'Launch 1M RPS Crisis',
    target: { mode: 'system-design', scenarioId: 'flash-1m-ticket-drop' },
    secondaryCta: 'Retry Storm Sim',
    secondaryTarget: { mode: 'system-design', scenarioId: 'poison-retry-loop' },
  },
  'flight-simulator': {
    headline: 'Run the interactive P0 outage orchestrator',
    description: 'Pass all automated SLA verification checks across 4 real-world incident scenarios.',
    primaryCta: 'Open Crisis Simulator',
    target: { mode: 'system-design', scenarioId: 'db-primary-crash-checkout' },
    secondaryCta: '1M RPS Crisis',
    secondaryTarget: { mode: 'system-design', scenarioId: 'flash-1m-ticket-drop' },
  },
  'os-internals': {
    headline: 'Stress-test concurrency, queues & primary DB recovery',
    description: 'Apply backpressure, locks, and failover thinking inside live incident simulations.',
    primaryCta: 'Play DB Failover Sim',
    target: { mode: 'system-design', scenarioId: 'db-primary-crash-checkout' },
    secondaryCta: 'System Design Quiz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'System Design' },
  },
  ood: {
    headline: 'Write clean modular JS functions judged on Big-O',
    description: 'Practice structured invariants and edge-case handling in Valid Parentheses.',
    primaryCta: 'Play Valid Parentheses',
    target: { mode: 'arcade', challengeId: 'valid-parentheses', stage: 'foundation' },
    secondaryCta: 'DSA Quiz Blitz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'DSA' },
  },
  languages: {
    headline: 'Write & benchmark runnable JavaScript solutions',
    description: 'Test your code in an isolated worker with empirical runtime scaling checks.',
    primaryCta: 'Play Container With Water',
    target: { mode: 'arcade', challengeId: 'container-water', stage: 'code' },
    secondaryCta: 'Play SQL Arena',
    secondaryTarget: { mode: 'sql', sqlId: 'sql-operators-case-coalesce' },
  },
  'ai-academy': {
    headline: 'Reinforce core CS, SQL & scale fundamentals',
    description: 'Take the mixed Quiz Blitz or handle a viral read-heavy architecture spike.',
    primaryCta: 'Start Quiz Blitz',
    target: { mode: 'quiz', quizDomain: 'ALL' },
    secondaryCta: 'Viral Fan-Out Sim',
    secondaryTarget: { mode: 'system-design', scenarioId: 'viral-fanout-herd' },
  },
  'ai-engineering': {
    headline: 'Test distributed resilience & query optimization skills',
    description: 'Defend API gateways against burst retries or tune composite SQL indexes.',
    primaryCta: 'Play Retry Storm Sim',
    target: { mode: 'system-design', scenarioId: 'poison-retry-loop' },
    secondaryCta: 'SQL Window Mission',
    secondaryTarget: { mode: 'sql', sqlId: 'sql-window-top-earner' },
  },
  'knowledge-engine': {
    headline: 'Turn any concept note into active practice',
    description: 'Run a quick Quiz Blitz check or launch the interactive DSA Games Arcade.',
    primaryCta: 'Start Quiz Blitz',
    target: { mode: 'quiz', quizDomain: 'ALL' },
    secondaryCta: 'Open DSA Arcade',
    secondaryTarget: { mode: 'arcade', challengeId: 'two-sum', stage: 'foundation' },
  },
  revision: {
    headline: 'Lock in your revision notes through gameplay',
    description: 'Score streaks on DSA, System Design, and SQL questions right after revising.',
    primaryCta: 'Start Quiz Blitz',
    target: { mode: 'quiz', quizDomain: 'ALL' },
    secondaryCta: 'Open SQL Arena',
    secondaryTarget: { mode: 'sql', sqlId: 'sql-joins-high-spenders' },
  },
  'skill-tree': {
    headline: 'Unlock Arcade badges as you climb the skill tree',
    description: 'Earn 24 badges across DSA missions, 16 Crisis Sims, SQL mastery, Quiz Blitz (11 domains), and Full App Mastery.',
    primaryCta: 'Open Games Arcade',
    target: { mode: 'arcade', challengeId: 'two-sum', stage: 'foundation' },
    secondaryCta: 'SQL Arena',
    secondaryTarget: { mode: 'sql', sqlId: 'sql-ddl-orders-schema' },
  },
  community: {
    headline: 'Challenge your study circle to beat your Arcade score',
    description: 'Chase S-Rank grades in DSA missions and 800+ points in Quiz Blitz.',
    primaryCta: 'Open Games Arcade',
    target: { mode: 'arcade', challengeId: 'two-sum', stage: 'foundation' },
    secondaryCta: 'Start Quiz Blitz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'ALL' },
  },
  profile: {
    headline: 'Keep building your streak & trophy shelf',
    description: 'Continue your next unsolved DSA mission, crisis sim, or SQL challenge.',
    primaryCta: 'Continue Arcade',
    target: { mode: 'arcade' },
    secondaryCta: 'Quiz Blitz',
    secondaryTarget: { mode: 'quiz', quizDomain: 'ALL' },
  },
};
