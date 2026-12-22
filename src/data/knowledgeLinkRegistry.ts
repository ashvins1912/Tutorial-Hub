import type { TopView } from '../store/usePatternForgeStore';

export type KnowledgeTier = 'Foundation (Beginner)' | 'Core Engineering (Intermediate)' | 'Distributed Scale (Advanced)';

export interface StudioCrossLink {
  targetView: TopView;
  targetSubSection?: string;
  label: string;
  relationship: 'Prerequisite' | 'Deep Dive' | 'Applies In';
  reason: string;
}

export interface StudioKnowledgeProfile {
  viewId: TopView;
  title: string;
  tier: KnowledgeTier;
  plainEnglishSummary: string;
  standardDefinition: string;
  practiceTip: string;
  links: StudioCrossLink[];
}

export const STUDIO_KNOWLEDGE_PROFILES: Record<string, StudioKnowledgeProfile> = {
  'db-internals': {
    viewId: 'db-internals',
    title: 'Database Internals, SQL & Storage Engines',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Learn how databases actually save your data on disk, find rows in milliseconds using indexes, keep concurrent users from corrupting each other, and stream changes safely.',
    standardDefinition:
      'Covers relational algebra (DDL/DML/DQL/Joins/Windows), B+ Tree and LSM-Tree storage layouts, Cost-Based Query Optimization, MVCC + ARIES WAL crash recovery, Row-Level Security, and CDC.',
    practiceTip:
      'Start with Visual DFD & Animations, run queries in SQL Basics & Joins Optimizer, then stress-test Deadlock, PITR & RLS.',
    links: [
      {
        targetView: 'system-design',
        label: 'System Design Studio',
        relationship: 'Applies In',
        reason: 'See how B+ Trees, read replicas, and sharding scale to 100k+ QPS.',
      },
      {
        targetView: 'languages',
        label: 'Python 3.13 & Java 21',
        relationship: 'Prerequisite',
        reason: 'Compare HashMap / dict O(1) hashing against on-disk B+ Tree page search.',
      },
      {
        targetView: 'full-stack',
        label: 'Full-Stack Systems Lab',
        relationship: 'Deep Dive',
        reason: 'Trace connection pools (PgBouncer / HikariCP), ORMs, and NVMe I/O physics.',
      },
      {
        targetView: 'schemas',
        label: 'DB & API Schemas',
        relationship: 'Applies In',
        reason: 'Inspect production Mongoose/REST document schemas and API contracts.',
      },
      {
        targetView: 'db-internals',
        targetSubSection: 'db-sql-playbook',
        label: 'DB & SQL 10-Yr Playbook',
        relationship: 'Deep Dive',
        reason: 'Open 6 SQL query patterns, 8 anti-patterns, EXPLAIN ANALYZE, and 15 senior DB Q&As.',
      },
    ],
  },
  'system-design': {
    viewId: 'system-design',
    title: 'System Design & Distributed Architecture',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Design apps that keep working smoothly even when millions of users click at once or servers crash—using load balancers, caches, queues, replicas, and smart partitioning.',
    standardDefinition:
      'End-to-end distributed systems engineering across L4/L7 traffic routing, caching & stampede control, database sharding & replication, CAP/PACELC trade-offs, Raft consensus, and observability.',
    practiceTip:
      'Simulate traffic in Live Traffic Playground, step through DB & System DFDs, then check Master Roadmap & Deep Academy.',
    links: [
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Prerequisite',
        reason: 'Master indexes, MVCC, WAL, PITR, and SQL query plans powering your data tier.',
      },
      {
        targetView: 'full-stack',
        label: 'Full-Stack Systems Lab',
        relationship: 'Deep Dive',
        reason: 'Map high-level blocks down to Tomcat/Netty/Uvicorn threads, RAM, and GPUs.',
      },
      {
        targetView: 'fuzzy-search',
        label: 'N-Gram Search Lab',
        relationship: 'Applies In',
        reason: 'See how inverted indexes, trigram pruning, and Bloom filters power 10M-doc search.',
      },
      {
        targetView: 'ai-engineering',
        label: 'AI Engineering Studio',
        relationship: 'Applies In',
        reason: 'Extend distributed architectures with RAG pipelines, vector indexes, and LLM serving.',
      },
      {
        targetView: 'system-design',
        targetSubSection: 'senior-15-apps',
        label: '15 Real-World Architectures',
        relationship: 'Deep Dive',
        reason: 'Study senior-level requirements, estimates, data models, and follow-up Q&As.',
      },
      {
        targetView: 'system-design',
        targetSubSection: 'senior-core-playbook',
        label: 'SD Core & 45-Min Playbook',
        relationship: 'Deep Dive',
        reason: 'Review the 6-step interview framework, estimation formulas, tradeoffs, and red flags.',
      },
    ],
  },
  languages: {
    viewId: 'languages',
    title: 'Python 3.13+ & Java 21+ Mastery',
    tier: 'Foundation (Beginner)',
    plainEnglishSummary:
      'Master modern Python and Java side-by-side—from variables, OOP, and built-in collections to how threads, locks, and memory really execute under the hood.',
    standardDefinition:
      'Comparative runtime architecture covering CPython 3.13 (bytecode, GIL vs 3.13t free-threading, compact dicts) and JVM Java 21+ (Records, Sealed types, HashMap treeification, ZGC, Virtual Threads).',
    practiceTip:
      'Watch a Visual Lifecycle DFD first, test collisions and locks in Collections & Threads Lab, then pass the live syntax drills.',
    links: [
      {
        targetView: 'ood',
        label: 'OOPs & OOD Studio',
        relationship: 'Deep Dive',
        reason: 'Apply Python ABCs and Java Interfaces/Records to SOLID & GoF design patterns.',
      },
      {
        targetView: 'algorithms',
        label: 'Algorithms Studio',
        relationship: 'Applies In',
        reason: 'Use lists, HashMaps, heaps, and deques to solve Big-Tech algorithmic patterns.',
      },
      {
        targetView: 'full-stack',
        label: 'Full-Stack Systems Lab',
        relationship: 'Applies In',
        reason: 'See how FastAPI/Uvicorn and Spring Boot/Tomcat schedule your Python & Java code.',
      },
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Deep Dive',
        reason: 'Connect in-memory lock contention and hashing to database locks and indexes.',
      },
      {
        targetView: 'languages',
        targetSubSection: 'java-toolkit-custom-ds',
        label: 'Java Toolkit & 12 Custom DS',
        relationship: 'Deep Dive',
        reason: 'Master Java collection pitfalls and LRU, Trie, Rate Limiter & thread-safe DS code.',
      },
    ],
  },
  'full-stack': {
    viewId: 'full-stack',
    title: 'Full-Stack Systems, Frameworks & AI/LLM Hardware',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Follow a single user click all the way from browser and web framework threads down to CPU caches, GPU memory bandwidth, and database disk pages.',
    standardDefinition:
      'Vertical systems stack tracing L7 proxies, 10 backend frameworks (Spring Boot, FastAPI, Django, NestJS, Go, Rust, .NET, Rails), VM runtimes, PagedAttention KV-cache GPU serving, and SRE runbooks.',
    practiceTip:
      'Play the 6-frame Synchronized Storyboard first, compare frameworks in the 10-Framework Matrix, then inspect GPU physics & runbooks.',
    links: [
      {
        targetView: 'languages',
        label: 'Python 3.13 & Java 21',
        relationship: 'Prerequisite',
        reason: 'Review CPython GIL / asyncio and JVM Virtual Threads behind FastAPI and Spring Boot.',
      },
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Deep Dive',
        reason: 'Dive deeper into Postgres Buffer Pool, WAL fsync, and SQL query optimization.',
      },
      {
        targetView: 'system-design',
        label: 'System Design Studio',
        relationship: 'Applies In',
        reason: 'Scale single-node framework internals horizontally across load-balanced clusters.',
      },
      {
        targetView: 'ai-engineering',
        label: 'AI Engineering Studio',
        relationship: 'Deep Dive',
        reason: 'Explore end-to-end RAG, agent workflows, evaluation, and AI DFD blueprints.',
      },
    ],
  },
  ood: {
    viewId: 'ood',
    title: 'OOPs, SOLID & Object-Oriented Design Patterns',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Learn how to structure code into clean, reusable classes and interfaces so adding new features does not break existing working code.',
    standardDefinition:
      'Object-Oriented Programming pillars, SOLID design principles, and GoF creational/structural/behavioral patterns illustrated with runtime object-graph animations and clean vs. anti-pattern comparisons.',
    practiceTip:
      'Start with the 4 OOP pillars, step through SOLID anti-pattern vs. clean animations, then practice real Low-Level Design (LLD) patterns.',
    links: [
      {
        targetView: 'languages',
        label: 'Python 3.13 & Java 21',
        relationship: 'Prerequisite',
        reason: 'See exact Java 21 Sealed Classes/Interfaces and Python MRO/ABCs syntax.',
      },
      {
        targetView: 'system-design',
        label: 'System Design Studio',
        relationship: 'Applies In',
        reason: 'Scale Observer, Strategy, and Command patterns into Pub/Sub, CQRS, and Sagas.',
      },
      {
        targetView: 'algorithms',
        label: 'Algorithms Studio',
        relationship: 'Applies In',
        reason: 'Combine clean data structure encapsulation with optimal algorithmic complexity.',
      },
    ],
  },
  algorithms: {
    viewId: 'algorithms',
    title: 'Algorithms, Complexity & Problem-Solving Patterns',
    tier: 'Foundation (Beginner)',
    plainEnglishSummary:
      'Stop memorizing random solutions—recognize the exact clues in a problem statement that point to Two Pointers, Sliding Window, BFS/DFS, Binary Search, or Dynamic Programming.',
    standardDefinition:
      'Algorithmic pattern taxonomy with Big-O complexity proofs, brute-force-to-optimal upgrade traces, interactive sorting & recursion labs, and architectural algorithm blueprints.',
    practiceTip:
      'Use Mental Model + Upgrade Trace first, test your instincts in Pattern Drill, then practice in the Logic Solver.',
    links: [
      {
        targetView: 'languages',
        label: 'Python 3.13 & Java 21',
        relationship: 'Prerequisite',
        reason: 'Master list, deque, heapq, ArrayList, HashMap, and PriorityQueue operations.',
      },
      {
        targetView: 'fuzzy-search',
        label: 'N-Gram Search Lab',
        relationship: 'Deep Dive',
        reason: 'Apply Dynamic Programming (Edit Distance), Tries, and Hashing to real search engines.',
      },
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Applies In',
        reason: 'See how B+ Trees, Hash Joins, Merge Joins, and Timsort run inside real databases.',
      },
      {
        targetView: 'solver',
        label: 'Universal Logic Solver',
        relationship: 'Applies In',
        reason: 'Paste any coding prompt and break it down step-by-step from brute force to optimal.',
      },
      {
        targetView: 'roadmap',
        targetSubSection: 'senior-guide',
        label: 'Complete Mastery Guide (20+450)',
        relationship: 'Deep Dive',
        reason: 'Open 20 visual DSA topics, reusable Java templates, and all 450 curated problems.',
      },
    ],
  },
  'fuzzy-search': {
    viewId: 'fuzzy-search',
    title: 'N-Gram, Edit Distance & Fuzzy Search Algorithms',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Discover how Google and e-commerce search bars still find "Apple iPhone" in milliseconds even when a shopper types "aple iphon".',
    standardDefinition:
      'Information retrieval pipeline spanning character/word n-gram tokenization, Jaccard/Cosine/Tversky similarity, Levenshtein/Damerau DP edit distance, BK-Trees, and inverted-index candidate pruning.',
    practiceTip:
      'Type typo pairs into the live sandbox, test candidate reduction in Pruning Logic Simulator, then review the 10M Product Search case study.',
    links: [
      {
        targetView: 'algorithms',
        label: 'Algorithms Studio',
        relationship: 'Prerequisite',
        reason: 'Review Dynamic Programming tables, Tries, and Hash Maps used in fuzzy matching.',
      },
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Applies In',
        reason: 'Compare SQL LIKE %wildcards% (Seq Scan) against GIN trigram inverted indexes.',
      },
      {
        targetView: 'system-design',
        label: 'System Design Studio',
        relationship: 'Applies In',
        reason: 'Scale search pipelines across sharded inverted indexes and edge autocomplete caches.',
      },
    ],
  },
  'ai-engineering': {
    viewId: 'ai-engineering',
    title: 'AI Engineering, RAG Pipelines & LLM Systems',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Build reliable AI applications step-by-step: chunk documents, store embeddings in vector databases, retrieve tenant-safe context, and evaluate answers before shipping.',
    standardDefinition:
      'Production LLM architecture covering semantic chunking, hybrid dense+BM25 retrieval, reranking, HNSW vector search, agentic tool loops, guardrails, and grounded evaluation.',
    practiceTip:
      'Trace the animated AI DFD Visualizer first, compare retrieval trade-offs, then connect to GPU KV-Cache physics in Full-Stack Lab.',
    links: [
      {
        targetView: 'full-stack',
        label: 'Full-Stack Systems Lab',
        relationship: 'Deep Dive',
        reason: 'Inspect vLLM PagedAttention, FP8 quantization, and GPU HBM3 memory walls.',
      },
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Prerequisite',
        reason: 'Enforce Multi-Tenant Row-Level Security (RLS) + pgvector HNSW + CDC sync.',
      },
      {
        targetView: 'fuzzy-search',
        label: 'N-Gram Search Lab',
        relationship: 'Applies In',
        reason: 'Combine lexical BM25 / trigram matching with vector embeddings for hybrid search.',
      },
    ],
  },
  schemas: {
    viewId: 'schemas',
    title: 'Database Schemas & REST API Contracts',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'See how frontend screens, REST API endpoints, validation rules, and database collections fit together into one clean contract.',
    standardDefinition:
      'Schema-first application modeling using Mongoose document schemas, compound indexes, referential links, and RESTful resource endpoints.',
    practiceTip:
      'Trace the Client -> API -> Schema -> Index DFD below, then test relational DDL/DML and indexing hands-on in DB Internals.',
    links: [
      {
        targetView: 'db-internals',
        label: 'DB Internals & SQL',
        relationship: 'Deep Dive',
        reason: 'Compare MongoDB document schemas with PostgreSQL relational DDL, Joins & Indexes.',
      },
      {
        targetView: 'system-design',
        label: 'System Design Studio',
        relationship: 'Applies In',
        reason: 'Place API gateways, caches, and read replicas in front of these schema contracts.',
      },
      {
        targetView: 'full-stack',
        label: 'Full-Stack Systems Lab',
        relationship: 'Applies In',
        reason: 'See Express/NestJS, Spring Boot, and FastAPI controllers serving these endpoints.',
      },
    ],
  },
  workspace: {
    viewId: 'workspace',
    title: 'DSA Curriculum Workbench & Interactive Lab',
    tier: 'Foundation (Beginner)',
    plainEnglishSummary:
      'Study every core data structure and algorithm step-by-step with visual traces, mental models, and interactive Polya problem labs.',
    standardDefinition:
      'Structured DSA curriculum covering 22 tracks, 23 classic interactive labs, dynamic programming ladders, and SRTBOT derivation workflows.',
    practiceTip:
      'Walk through one curriculum track, then immediately solve matching problems in the 5-stage Classic Lab.',
    links: [
      { targetView: 'algorithms', label: 'Algorithms Studio', relationship: 'Deep Dive', reason: 'Inspect full complexity proofs and visualizations across all 108 algorithms.' },
      { targetView: 'roadmap', targetSubSection: 'senior-guide', label: 'Complete Mastery Guide (20+450)', relationship: 'Deep Dive', reason: 'Pair every curriculum track with its Java template, dry run, and Top-450 problems.' },
      { targetView: 'revision', targetSubSection: 'senior-playbook', label: 'Signals, Playbook & 8-Wk Plan', relationship: 'Applies In', reason: 'Practice keyword-to-pattern signals, Big-O constraints, and senior scripts.' },
      { targetView: 'dsa-games', label: 'Games Arcade', relationship: 'Applies In', reason: 'Build speed and recall under timed puzzle and code-judge rounds.' },
    ],
  },
  'pattern-forge': {
    viewId: 'pattern-forge',
    title: 'Pattern Forge Guided Workspace',
    tier: 'Foundation (Beginner)',
    plainEnglishSummary:
      'Your unified starting bench for learning a DSA pattern visually, recognizing its problem clues, and turning intuition into clean code.',
    standardDefinition:
      'End-to-end guided learning flow connecting problem signals, visual state transitions, brute-force-to-optimal ladders, and active recall drills.',
    practiceTip:
      'Pick one pattern family per day and explain its loop invariant aloud before coding.',
    links: [
      { targetView: 'workspace', label: 'DSA Curriculum', relationship: 'Deep Dive', reason: 'Read full track theory and work through classic 5-stage labs.' },
      { targetView: 'solver', label: 'Universal Logic Solver', relationship: 'Applies In', reason: 'Paste unseen interview problems to practice signal recognition.' },
      { targetView: 'revision', label: 'Quick Revision Hub', relationship: 'Applies In', reason: 'Review flashcards, keyword decoder rules, and Desi analogies.' },
    ],
  },
  roadmap: {
    viewId: 'roadmap',
    title: 'Problem Banks & Complete Mastery Guide',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Practice curated problem sheets organized by pattern, company tier, and difficulty—including the 20-topic Complete Mastery Guide and Top-450 Bank.',
    standardDefinition:
      'Consolidates the 28-Pattern Roadmap, Product Co. 44 / Master 92, Big-Tech 48, High-ROI 50, and Senior Mastery Guide (20 DSA topics + 450 problems).',
    practiceTip:
      'Filter by pattern rather than random difficulty, and mark each problem solved only after writing it without hints.',
    links: [
      { targetView: 'revision', targetSubSection: 'senior-playbook', label: 'Signals, Playbook & Plan', relationship: 'Prerequisite', reason: 'Use the brute-force decision rules and 8-week schedule to guide daily sets.' },
      { targetView: 'languages', targetSubSection: 'java-toolkit-custom-ds', label: 'Java Toolkit & Custom DS', relationship: 'Deep Dive', reason: 'Drill the Java templates and 12 custom data structure implementations.' },
      { targetView: 'db-internals', targetSubSection: 'db-sql-playbook', label: 'DB & SQL 10-Yr Playbook', relationship: 'Deep Dive', reason: 'Master SQL execution order, EXPLAIN plans, anti-patterns, and 15 DB Q&As.' },
      { targetView: 'skill-tree', label: 'Skill Tree Hub', relationship: 'Applies In', reason: 'Track overall readiness from fundamentals through senior system design.' },
    ],
  },
  solver: {
    viewId: 'solver',
    title: 'Universal Logic Solver Studio',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Paste any coding problem statement to break down its hidden signals, brute-force baseline, and optimal approach step-by-step.',
    standardDefinition:
      'Structured problem-analysis workbench guiding constraint estimation, pattern matching, invariant derivation, and complexity upgrades.',
    practiceTip:
      'Commit to your brute-force complexity and data structure guess before revealing the optimal path.',
    links: [
      { targetView: 'algorithms', label: 'Algorithms Studio', relationship: 'Prerequisite', reason: 'Review the core algorithm behind each recommended optimization.' },
      { targetView: 'roadmap', label: 'Problem Banks', relationship: 'Applies In', reason: 'Save analyzed problems into your pattern roadmap for spaced repetition.' },
    ],
  },
  'dsa-games': {
    viewId: 'dsa-games',
    title: 'AlgoForge Games Arcade',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Turn passive reading into reflex skill with drag-and-drop DSA puzzles, system design outage sims, SQL Arena queries, and timed quiz rounds.',
    standardDefinition:
      'Interactive multi-mode practice engine combining sandboxed code judging, architecture crisis simulations, in-browser SQL execution, and streak quizzes.',
    practiceTip:
      'Run one Brain Drill or Crisis Sim daily to sharpen reasoning under interview time pressure.',
    links: [
      { targetView: 'workspace', label: 'DSA Curriculum', relationship: 'Prerequisite', reason: 'Study the underlying pattern before re-attempting timed missions.' },
      { targetView: 'system-design', label: 'System Design Studio', relationship: 'Deep Dive', reason: 'Inspect full architecture diagrams behind crisis simulator outages.' },
      { targetView: 'db-internals', label: 'DB Internals & SQL', relationship: 'Deep Dive', reason: 'Explore query plans, locks, and indexing powering SQL Arena challenges.' },
    ],
  },
  sprint: {
    viewId: 'sprint',
    title: '14-Day Interview Sprint War Room',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'A focused two-week countdown dashboard pairing daily practice targets, spaced repetition reviews, and 45-minute mock sessions.',
    standardDefinition:
      'Time-boxed interview preparation planner combining active streak tracking, mock interview simulation, and targeted weakness drills.',
    practiceTip:
      'Complete the morning spaced-review block first before tackling fresh medium/hard problems.',
    links: [
      { targetView: 'roadmap', label: 'Problem Banks', relationship: 'Prerequisite', reason: 'Pull high-ROI problems into your daily sprint checklist.' },
      { targetView: 'revision', label: 'Quick Revision Hub', relationship: 'Applies In', reason: 'Use the 10-Yr Playbook and 8-Week Plan alongside your 14-day sprint.' },
    ],
  },
  microservices: {
    viewId: 'microservices',
    title: 'Microservices Engineering Academy',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Learn how to split a large monolith into resilient services that coordinate safely using API gateways, outboxes, sagas, and circuit breakers.',
    standardDefinition:
      'Distributed service architecture covering bounded contexts, synchronous vs. event-driven communication, CQRS, transactional outbox, idempotency, and observability.',
    practiceTip:
      'Map failure boundaries first—ask what happens if the downstream service times out after committing.',
    links: [
      { targetView: 'system-design', label: 'System Design Studio', relationship: 'Prerequisite', reason: 'Review CAP trade-offs, queues, and caching before decomposing services.' },
      { targetView: 'devops-cloud', label: 'DevOps & Cloud Studio', relationship: 'Applies In', reason: 'Deploy services safely with Kubernetes, canary rollouts, and IaC.' },
    ],
  },
  'ai-academy': {
    viewId: 'ai-academy',
    title: 'AI Engineering Academy',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'A progressive AI curriculum moving from tensors and transformers to retrieval, fine-tuning, evaluation harnesses, and production deployment.',
    standardDefinition:
      'Multi-phase applied AI syllabus with daily planning, interactive attention/RAG labs, MCP protocol drills, and governance/FinOps modules.',
    practiceTip:
      'Pair each theory lesson with its interactive lab before jumping to the next phase.',
    links: [
      { targetView: 'ai-engineering', label: 'AI Engineering Studio', relationship: 'Deep Dive', reason: 'Explore canonical Spring AI 2.x, Agentic AI 200+, and weights/ops hubs.' },
      { targetView: 'full-stack', label: 'Full-Stack Systems Lab', relationship: 'Deep Dive', reason: 'Connect model serving back to GPU memory walls and vLLM PagedAttention.' },
    ],
  },
  'fde-academy': {
    viewId: 'fde-academy',
    title: 'Forward Deployed Engineer (FDE) Academy',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Learn how to embed with enterprise customers, untangle legacy systems, ship secure ACL-aware AI workflows, and operate fleets without forks.',
    standardDefinition:
      '10-phase practical FDE curriculum covering discovery, ontology mapping, resumable backfills, SSO/RLS, webhooks/HMAC, shadow parity, Terraform, MCP, and air-gapped K8s.',
    practiceTip:
      'Practice the field simulator checklists after completing each deployment phase.',
    links: [
      { targetView: 'ai-engineering', label: 'AI Engineering Studio', relationship: 'Prerequisite', reason: 'Review RAG, eval harnesses, and agent architecture used in customer deployments.' },
      { targetView: 'devops-cloud', label: 'DevOps & Cloud Studio', relationship: 'Applies In', reason: 'Apply Terraform, PrivateLink, and air-gapped Kubernetes blueprints in the field.' },
      { targetView: 'db-internals', label: 'DB Internals & SQL', relationship: 'Applies In', reason: 'Enforce multi-tenant RLS and CDC pipelines against customer databases.' },
    ],
  },
  'os-internals': {
    viewId: 'os-internals',
    title: 'Operating Systems Mastery Studio',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'See how the OS kernel juggles CPU cores, prevents deadlocks, translates virtual memory through TLBs, and schedules disk reads.',
    standardDefinition:
      'Interactive kernel architecture covering 7-state process lifecycles, CPU scheduling algorithms, Banker deadlock avoidance, paging/TLB translation, and file systems.',
    practiceTip:
      'Trace Gantt charts and page-fault sequences by hand to lock in scheduling and memory invariants.',
    links: [
      { targetView: 'db-internals', label: 'DB Internals & SQL', relationship: 'Applies In', reason: 'Understand double buffering, page cache, fsync(), and O_DIRECT in databases.' },
      { targetView: 'languages', label: 'Python 3.13 & Java 21', relationship: 'Applies In', reason: 'Link OS threads and context switches to JVM Virtual Threads and CPython GIL.' },
    ],
  },
  'devops-cloud': {
    viewId: 'devops-cloud',
    title: 'DevOps, Cloud & FinTech Deployment Studio',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Ship software reliably across AWS, GCP, and bare-metal clusters using containers, CI/CD pipelines, safe rollouts, and regulated FinTech blueprints.',
    standardDefinition:
      'Canonical home for Docker/Kubernetes/Cloud developer tutorials, 14-layer AWS vs. GCP comparisons, rollout strategies, and banking/UPI/exchange blueprints.',
    practiceTip:
      'Compare the same workload across AWS, GCP, and on-premise to grasp portable cloud architecture.',
    links: [
      { targetView: 'full-stack', label: 'Full-Stack Systems Lab', relationship: 'Prerequisite', reason: 'Review DNS, TLS, BGP, and VPN networking underneath your VPC layout.' },
      { targetView: 'system-design', label: 'System Design Studio', relationship: 'Applies In', reason: 'Translate logical architecture boxes into production cloud topologies.' },
    ],
  },
  'flight-simulator': {
    viewId: 'flight-simulator',
    title: 'SDLC & Architecture Flight Simulator',
    tier: 'Distributed Scale (Advanced)',
    plainEnglishSummary:
      'Test real-world domain traffic, capacity limits, and rollout stages inside an interactive architecture cockpit before touching production.',
    standardDefinition:
      'Scenario-driven release simulator linking DAU growth, latency budgets, infrastructure topologies, and failure-injection drills.',
    practiceTip:
      'Push traffic past your baseline SLO to see which bottleneck saturates first.',
    links: [
      { targetView: 'devops-cloud', label: 'DevOps & Cloud Studio', relationship: 'Prerequisite', reason: 'Review canary, blue-green, and rollback mechanics used in the cockpit.' },
      { targetView: 'system-design', label: 'System Design Studio', relationship: 'Deep Dive', reason: 'Design horizontal scaling fixes for the bottlenecks surfaced in simulation.' },
    ],
  },
  'knowledge-engine': {
    viewId: 'knowledge-engine',
    title: 'Concept Knowledge & Multi-Pass Engine',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Explore how deterministic NLP, BM25/TF-IDF, N-gram fuzzy matching, and knowledge graphs retrieve grounded answers without needing an LLM.',
    standardDefinition:
      'Zero-LLM multi-pass retrieval and synthesis engine demonstrating CAG caching, RRF rank merging, MMR diversification, and PageRank/PPR graph traversal.',
    practiceTip:
      'Compare single-method lexical vs. graph-boosted retrieval scores on ambiguous engineering queries.',
    links: [
      { targetView: 'fuzzy-search', label: 'N-Gram Search Lab', relationship: 'Prerequisite', reason: 'Inspect trigram indexing, edit distance, and candidate pruning foundations.' },
      { targetView: 'ai-engineering', label: 'AI Engineering Studio', relationship: 'Applies In', reason: 'Pair deterministic hybrid retrieval with LLM synthesis and evaluation.' },
    ],
  },
  revision: {
    viewId: 'revision',
    title: 'Quick Revision Hub, Desi Models & Senior Playbook',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Consolidates everyday Desi mental models, spaced-revision flashcards, personal notes, brute-force decision rules, the 10-Yr Playbook, and the 8-Week Plan.',
    standardDefinition:
      'Unified retention and interview-readiness hub pairing active recall, markdown note export, keyword-to-pattern decoding, and behavioral scripts.',
    practiceTip:
      'Use Signals & Plan before mock interviews and export your personal notes as a single Markdown sheet.',
    links: [
      { targetView: 'roadmap', targetSubSection: 'senior-guide', label: 'Complete Mastery Guide (20+450)', relationship: 'Applies In', reason: 'Jump directly from a keyword rule to matching DSA topics and problems.' },
      { targetView: 'system-design', targetSubSection: 'senior-core-playbook', label: 'SD Core & Interview Playbook', relationship: 'Applies In', reason: 'Connect senior scripts and rubric to the 45-minute architecture framework.' },
      { targetView: 'sprint', label: '14-Day Sprint War Room', relationship: 'Applies In', reason: 'Schedule your due spaced-revision objectives inside a timed sprint.' },
    ],
  },
  'skill-tree': {
    viewId: 'skill-tree',
    title: 'Noob-to-Pro Skill Tree',
    tier: 'Foundation (Beginner)',
    plainEnglishSummary:
      'See the full engineering mastery graph from first arrays and big-O all the way to distributed systems, storage engines, and senior leadership.',
    standardDefinition:
      'Canonical visual dependency tree tracking topic readiness across beginner, intermediate, and staff/principal engineering tiers.',
    practiceTip:
      'Follow unlocked prerequisite branches bottom-up rather than jumping into isolated advanced topics.',
    links: [
      { targetView: 'roadmap', label: 'Problem Banks', relationship: 'Applies In', reason: 'Complete matching problem sets to solidify each skill node.' },
      { targetView: 'profile', label: 'Profile & Progress', relationship: 'Applies In', reason: 'Review cumulative progress, saved archives, and quiz mastery history.' },
    ],
  },
  community: {
    viewId: 'community',
    title: 'Community & Shared Learning Space',
    tier: 'Core Engineering (Intermediate)',
    plainEnglishSummary:
      'Share study notes, compare problem approaches, and learn alongside other engineers following the same tracks.',
    standardDefinition:
      'Collaborative forum and resource-sharing workspace connected to curriculum problems and architecture discussions.',
    practiceTip:
      'Post your own brute-to-optimal derivation to stress-test clarity before real interviews.',
    links: [
      { targetView: 'revision', label: 'Quick Revision Hub', relationship: 'Prerequisite', reason: 'Refine your notes and flashcards before sharing study summaries.' },
      { targetView: 'profile', label: 'Profile & Progress', relationship: 'Applies In', reason: 'Manage your saved archives and personal learning milestones.' },
    ],
  },
  profile: {
    viewId: 'profile',
    title: 'Profile, Progress & Saved Archives',
    tier: 'Foundation (Beginner)',
    plainEnglishSummary:
      'Review your solved problems, quiz streaks, saved learning archives, and personal milestones in one place.',
    standardDefinition:
      'Account progress dashboard aggregating curriculum completions, game badges, spaced-revision schedules, and downloadable archives.',
    practiceTip:
      'Check your weakest topic bucket once a week and schedule a focused revision sprint.',
    links: [
      { targetView: 'skill-tree', label: 'Skill Tree Hub', relationship: 'Applies In', reason: 'Spot unlocked prerequisite branches worth strengthening next.' },
      { targetView: 'sprint', label: '14-Day Sprint War Room', relationship: 'Applies In', reason: 'Turn progress gaps into a concrete two-week study schedule.' },
    ],
  },
};

export interface LearningPathStage {
  stageNumber: string;
  tier: KnowledgeTier;
  title: string;
  summary: string;
  items: {
    viewId: TopView;
    label: string;
    whatYouLearn: string;
  }[];
}

export const BEGINNER_TO_ADVANCED_PATH: LearningPathStage[] = [
  {
    stageNumber: '01',
    tier: 'Foundation (Beginner)',
    title: 'Programming, Data Structures & Algorithmic Thinking',
    summary: 'Build rock-solid language fluency and stop guessing on coding problems.',
    items: [
      {
        viewId: 'languages',
        label: 'Python 3.13 & Java 21',
        whatYouLearn: 'Variables, OOP, Collections internals, Multithreading & Live Syntax Labs.',
      },
      {
        viewId: 'algorithms',
        label: 'Algorithms Studio',
        whatYouLearn: 'Core patterns, Big-O proofs, Sorting/Recursion labs & brute-to-optimal traces.',
      },
      {
        viewId: 'workspace',
        label: 'DSA Curriculum',
        whatYouLearn: 'Guided step-by-step problem solving with visual sandboxes and logic blocks.',
      },
    ],
  },
  {
    stageNumber: '02',
    tier: 'Core Engineering (Intermediate)',
    title: 'Clean Design, SQL Mastery, Databases & Search',
    summary: 'Transition from single files to maintainable software, fast queries, and real storage engines.',
    items: [
      {
        viewId: 'ood',
        label: 'OOPs & OOD Studio',
        whatYouLearn: 'SOLID principles, GoF design patterns & animated object-graph lifecycles.',
      },
      {
        viewId: 'db-internals',
        label: 'DB Internals & SQL',
        whatYouLearn: 'SQL Operators/Joins/Optimizer, B+ Tree/LSM DFDs, Deadlocks, PITR & RLS.',
      },
      {
        viewId: 'fuzzy-search',
        label: 'N-Gram Search Lab',
        whatYouLearn: 'Typo-tolerant search, edit distance DP, inverted indexes & candidate pruning.',
      },
    ],
  },
  {
    stageNumber: '03',
    tier: 'Distributed Scale (Advanced)',
    title: 'Distributed Systems, Full-Stack Physics & AI/LLM Scale',
    summary: 'Architect fault-tolerant multi-region platforms from CPU/GPU silicon to cloud scale.',
    items: [
      {
        viewId: 'system-design',
        label: 'System Design Studio',
        whatYouLearn: 'Live traffic playground, DB & System DFDs, Sharding, CAP/PACELC & Deep Academy.',
      },
      {
        viewId: 'full-stack',
        label: 'Full-Stack Lab',
        whatYouLearn: '10 backend frameworks, VMs, GPU HBM3 inference engines & SRE failure runbooks.',
      },
      {
        viewId: 'ai-engineering',
        label: 'AI Engineering Studio',
        whatYouLearn: 'RAG DFDs, hybrid vector search, guardrails, agents & evaluation pipelines.',
      },
    ],
  },
];
