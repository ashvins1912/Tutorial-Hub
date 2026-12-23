import { lessons } from '../features/start/lessons';
import { ALGORITHMS_CATALOG } from './algorithmsCatalog';
import { CURRICULUM_TOPICS } from '../features/topics/data/curriculumIndex';
import { DSA28_PATTERNS, type CustomPattern28Problem } from './dsa28Patterns';
import { PROBLEMS } from './problems';
import { HIGH_ROI_45_PROBLEMS } from './highRoi45';
import { NGRAM_ALGORITHMS } from './ngramTaxonomy';
import { FUZZY_CURRICULUM_MODULES } from './fuzzyCurriculumModules';
import { OOPS_AND_SOLID_CONCEPTS } from './ood/oopsAndSolidData';
import { PATTERNS_AND_OOD_CONCEPTS } from './ood/patternsAndOodData';
import { EXTENDED_GOF_PATTERNS } from './ood/extendedPatternsData';
import { OS_DEFINITION_LENSES, OS_TYPE_PROFILES, PROCESS_STATES_7 } from './operatingSystemsData';
import { OS_MODULE_DESI_MODELS } from './osDesiMentalModelsData';
import { getDesiPracticalGuide } from './desiPracticalGuides';
import { JOIN_ALGORITHMS, OUTAGE_SCENARIOS, QUERY_PIPELINE_STAGES } from './databaseInternalsData';
import { DB_NAMED_ALGORITHMS } from './dbNamedAlgorithmsArchitectureData';
import { BLUEPRINT_LIST } from './blueprints';
import { THIRTY_CASE_STUDIES } from './caseStudies30MasterbookData';
import { MASTERBOOK_30_DAYS } from './backendMasterbook30DaysData';
import { HANDBOOK_CASE_STUDIES_10 } from './systemDesignHandbookData';
import { SYSTEM_DESIGN_30_CONCEPTS } from './eventDrivenAnd30ConceptsData';
import { FRONTIER_LLM_PLATFORMS, LLM_INTERNAL_ALGORITHMS } from './llmFrontierArchitectureData';
import { BOOKMYSHOW_APIS, BOOKMYSHOW_TABLES } from './bookMyShowHandbookData';
import { DEPLOYMENT_STRATEGIES, SDLC_PIPELINE_MODULES } from './devopsCloudCurriculumData';
import {
  CLOUD_14_LAYER_MATRIX,
  DEPLOYMENT_6_PHASES,
  DOMAIN_CLOUD_BLUEPRINTS,
} from './cloudFintechDeploymentData';
import { DOMAIN_TEMPLATES } from './flightSimulatorData';
import { AI_ENGINEERING_PHASES } from './aiEngineeringData';
import { SPRING_AI_2_MODULES } from './springAi2CurriculumData';
import { AGENTIC_CHAPTERS_20, AGENTIC_QA_200 } from './agenticAiMasterbook200Data';
import { AI_ENGINEERING_CURRICULUM } from '../features/ai-academy/data/aiEngineeringCurriculum';
import { NETWORK_8_MODULES } from './computerNetworkingMasteryData';
import { WEB_LIFECYCLE_5_PARTS } from './internetSearchAiWebData';
import {
  BACKEND_FRAMEWORKS,
  FAILURE_MODE_RUNBOOKS,
  LLM_INFERENCE_ENGINES,
} from './fullStackArchitectureData';
import { LANGUAGE_CONCEPTS } from './languagesTutorialData';
import { DESI_MENTAL_MODEL_TOPICS } from './desiMentalModelsData';
import { STUDIO_KNOWLEDGE_PROFILES } from './knowledgeLinkRegistry';
import { DSA_GAME_CHALLENGES } from '../features/dsa-games/data/challenges';
import { ALL_SYSTEM_CRISIS_SCENARIOS as SYSTEM_CRISIS_SCENARIOS } from '../features/dsa-games/data/allSystemDesignScenarios';
import { SQL_GAME_CHALLENGES } from '../features/dsa-games/data/sqlChallenges';
import { FDE_PHASES } from '../features/fde-academy/fdeCurriculum';
import { SENIOR_MASTERY_GUIDE } from './seniorMasteryGuide';
import {
  HybridGlobalSearchIndex,
  type GlobalSearchDocument,
} from '../utils/globalSearchEngine';

function buildStaticDocuments(): GlobalSearchDocument[] {
  const docs: GlobalSearchDocument[] = lessons.map(lesson => ({
    id: 'start:' + lesson.id,
    category: 'studios',
    studioLabel: 'Start here',
    title: lesson.title,
    subtitle: lesson.definition.term,
    summary: lesson.goal,
    keywords: ['start here', 'beginner', lesson.definition.meaning, lesson.reading.title, lesson.example],
    action: { type: 'view', view: 'start', subSection: lesson.id },
    priority: 10,
  }));

  // 1. Top-level Studios & Workspaces
  const studioEntries: Array<Omit<GlobalSearchDocument, 'category' | 'priority'> & { priority?: number }> = [
    {
      id: 'studio:pattern-forge',
      title: 'Pattern Forge Unified Workspace',
      subtitle: 'Guided DSA Learning Flow',
      summary: 'End-to-end guided DSA topic workspace with intuition, visual trace, code templates, and active recall.',
      studioLabel: 'Pattern Forge',
      keywords: ['pattern forge', 'dsa', 'guided', 'home', 'workspace', 'learn'],
      action: { type: 'view', view: 'pattern-forge' },
      priority: 12,
    },
    {
      id: 'studio:solver',
      title: 'Universal Logic Solver Studio',
      subtitle: 'Paste Any Problem · Brute to Optimal',
      summary: 'Analyze any LeetCode, GeeksforGeeks, or interview coding problem step-by-step from brute force to optimal complexity.',
      studioLabel: 'Logic Solver',
      keywords: ['solver', 'leetcode', 'gfg', 'problem analyzer', 'brute force', 'optimal', 'complexity'],
      action: { type: 'view', view: 'solver' },
      priority: 12,
    },
    {
      id: 'studio:knowledge-engine',
      title: 'Concept Knowledge & Multi-Pass Intelligence Engine',
      subtitle: 'Zero-LLM NLP · CAG · KAG · Knowledge Graph',
      summary: 'Multi-pass deterministic intelligence engine combining NLP transforms, CAG cache, BM25/TF-IDF + N-Gram fuzzy matching, PageRank/PPR knowledge graph weights, KAG grounding, and diagram synthesis.',
      studioLabel: 'Concept Engine',
      keywords: ['concept engine', 'intelligence engine', 'knowledge graph', 'kag', 'cag', 'pagerank', 'bm25', 'tfidf', 'nlp', 'multi-pass', 'rrf', 'mmr', 'no llm', 'diagram'],
      action: { type: 'view', view: 'knowledge-engine' },
      priority: 12,
    },
    {
      id: 'studio:ai-academy',
      title: 'AI Engineering Academy',
      subtitle: 'Foundations to Production AI Systems',
      summary: 'Structured multi-phase AI engineering academy covering Python, transformers, RAG, fine-tuning, MCP, and accelerators.',
      studioLabel: 'AI Academy',
      keywords: ['ai academy', 'deep learning', 'transformers', 'rag', 'fine tuning', 'mcp', 'gpu'],
      action: { type: 'view', view: 'ai-academy' },
      priority: 12,
    },
    {
      id: 'studio:workspace',
      title: 'DSA Curriculum Workbench & Interactive Lab',
      subtitle: '22 Core Tracks + 5-Stage Labs',
      summary: 'Deep DSA curriculum tracks with mental models, code ladders, visual sandboxes, and Polya 5-stage problem labs.',
      studioLabel: 'Curriculum',
      keywords: ['curriculum', 'dsa', 'workbench', 'sandbox', 'polya', 'dp ladder', 'srtbot'],
      action: { type: 'view', view: 'workspace' },
      priority: 11,
    },
    {
      id: 'studio:algorithms',
      title: `Algorithms Studio (${ALGORITHMS_CATALOG.length} Algorithms)`,
      subtitle: 'Mental Models, Upgrade Traces, Sorting & Recursion Labs',
      summary: `Master ${ALGORITHMS_CATALOG.length} algorithms with complexity proofs, step-by-step traces, sorting visualizer, recursion tree lab, and 73-milestone roadmap.`,
      studioLabel: 'Algorithms',
      keywords: ['algorithms', 'sorting', 'recursion', 'backtracking', 'graphs', 'dp', 'trees', 'big o', 'levenshtein', 'edit distance', 'dinic', '2-sat', 'fft', 'sparse table', 'li chao', 'treap', 'sos dp', 'myers diff'],
      action: { type: 'view', view: 'algorithms' },
      priority: 12,
    },
    {
      id: 'studio:dsa-games',
      title: 'AlgoForge Games Arcade (DSA · System Design · SQL · Quiz)',
      subtitle: 'Drag-and-Drop Puzzles · 1M RPS & FDE Crisis Sims · SQL Arena · 24 Badges',
      summary: 'Multi-mode learning game engine with 300 DSA missions, 2D/3D visualizer, web problem import, sandboxed JS Big-O judge, 16 System Design & FDE Crisis sims, 6 SQL Arena challenges, Quiz Blitz across 11 domains, scores, and 24 unlockable badges.',
      studioLabel: 'Games Arcade',
      keywords: ['dsa games', 'arcade', 'puzzle', 'drag and drop', 'game', 'badge', 'score', 'code judge', 'time complexity', 'space complexity', '1m rps', 'system design crisis', 'sql arena', 'quiz blitz', 'ddl', 'dml', 'window function'],
      action: { type: 'view', view: 'dsa-games' },
      priority: 12,
    },
    {
      id: 'studio:fuzzy-search',
      title: 'N-Gram & Fuzzy Search Lab',
      subtitle: '33 Similarity, Indexing & Typo-Tolerance Algorithms',
      summary: 'Interactive N-gram tokenizer, Jaccard/Dice/BM25 similarity lab, Levenshtein DP, BK-Trees, MinHash LSH, Bloom filters, and pruning funnel.',
      studioLabel: 'N-Gram Lab',
      keywords: ['ngram', 'n-gram', 'fuzzy search', 'levenshtein', 'trigram', 'jaccard', 'bm25', 'bk tree', 'lsh', 'bloom filter', 'typo'],
      action: { type: 'view', view: 'fuzzy-search' },
      priority: 11,
    },
    {
      id: 'studio:ood',
      title: 'OOPs, SOLID & Design Patterns Studio',
      subtitle: '4 OOP Pillars, SOLID & 20 GoF Patterns',
      summary: 'Interactive object-graph animations comparing anti-patterns against clean SOLID and Gang of Four design patterns.',
      studioLabel: 'OOPs & OOD',
      keywords: ['ood', 'oop', 'solid', 'gof', 'design patterns', 'lld', 'uml', 'classes', 'interfaces'],
      action: { type: 'view', view: 'ood' },
      priority: 11,
    },
    {
      id: 'studio:ai-engineering',
      title: 'AI Engineering Studio & Spring AI 2.x Lab',
      subtitle: 'RAG, Agentic AI 200+, Spring AI 2.0 & LLM Ops',
      summary: 'Production AI pipelines, animated RAG DFDs, Spring AI 2.x 10-module curriculum, Agentic AI 200+ masterbook, and weights/ops hub.',
      studioLabel: 'AI Engineer',
      keywords: ['ai engineering', 'spring ai', 'agentic ai', 'rag', 'llm', 'mcp', 'chatclient', 'vectorstore', 'advisors'],
      action: { type: 'view', view: 'ai-engineering' },
      priority: 12,
    },
    {
      id: 'studio:system-design',
      title: 'System Design Studio & 30 Case Studies',
      subtitle: 'Live Traffic Playground, 30-Day Masterbook & BookMyShow',
      summary: 'Interactive distributed traffic simulator, 30 real-world case studies (UPI, Instagram, Uber, WhatsApp), BookMyShow seat locks, and Frontier LLMs.',
      studioLabel: 'System Design',
      keywords: ['system design', 'hld', 'distributed systems', 'case studies', 'bookmyshow', 'upi', 'sharding', 'caching', 'raft', 'cap'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 12,
    },
    {
      id: 'studio:microservices',
      title: 'Microservices Engineering Academy',
      subtitle: 'Saga, CQRS, Outbox, Circuit Breaker & Service Mesh',
      summary: 'End-to-end microservices architecture patterns: service decomposition, API gateway, event-driven sagas, idempotency, and resilience.',
      studioLabel: 'Microservices',
      keywords: ['microservices', 'saga', 'cqrs', 'outbox', 'circuit breaker', 'api gateway', 'service mesh', 'kafka', 'grpc'],
      action: { type: 'view', view: 'microservices' },
      priority: 11,
    },
    {
      id: 'studio:fde-academy',
      title: 'Forward Deployed Engineer (FDE) Academy',
      subtitle: '10 Phases · 36 Practical Lessons · 10 Code Blueprints · 6 Checklists · Field Sim & Exam',
      summary: 'Complete A-to-Z Forward Deployed Engineering mastery: discovery, shadowing, ontology, resumable backfills, SSO/RLS, ACL-aware RAG, webhooks/HMAC, entity resolution, shadow parity, Terraform, MCP connectors, air-gapped K8s, DR drills, and anti-fork fleet ops.',
      studioLabel: 'FDE Academy',
      keywords: ['fde', 'forward deployed engineer', 'customer engineering', 'solutions engineer', 'enterprise deployment', 'rag acl', 'air-gapped', 'privatelink', 'ontology', 'cdc', 'field simulator', 'webhooks', 'hmac', 'terraform', 'mcp', 'entity resolution', 'shadow mode', 'backfill', 'code ready'],
      action: { type: 'view', view: 'fde-academy' },
      priority: 12,
    },
    {
      id: 'studio:os-internals',
      title: 'Operating Systems Mastery Studio',
      subtitle: 'Kernel, Processes, CPU Scheduling, Deadlocks, Virtual Memory & Disk',
      summary: 'Interactive OS simulators covering 7-state process lifecycle, CPU scheduling Gantt charts, Banker algorithm deadlocks, paging/TLB, and disk scheduling.',
      studioLabel: 'Operating Systems',
      keywords: ['operating systems', 'os', 'kernel', 'process', 'thread', 'cpu scheduling', 'deadlock', 'virtual memory', 'paging', 'tlb', 'inode', 'disk'],
      action: { type: 'view', view: 'os-internals' },
      priority: 12,
    },
    {
      id: 'studio:db-internals',
      title: 'Database Internals, SQL & Storage Engines Studio',
      subtitle: 'B+ Tree, LSM-Tree, MVCC, WAL, Joins & Outage Lab',
      summary: 'Hands-on SQL optimizer, B+ Tree vs LSM-Tree storage DFDs, MVCC + ARIES WAL crash recovery, RLS, CDC, and SEV-1 outage simulations.',
      studioLabel: 'DB Internals',
      keywords: ['database', 'db internals', 'sql', 'postgres', 'b+ tree', 'lsm', 'mvcc', 'wal', 'acid', 'join', 'index', 'explain', 'rls', 'cdc'],
      action: { type: 'view', view: 'db-internals' },
      priority: 12,
    },
    {
      id: 'studio:devops-cloud',
      title: 'DevOps, Cloud & FinTech Deployment Studio',
      subtitle: 'AWS vs GCP 14 Layers, K8s, CI/CD, UPI/NSE/Banking Blueprints',
      summary: 'Complete cloud architecture comparing AWS and GCP across 14 layers, Kubernetes, Terraform IaC, canary rollouts, and Indian FinTech deployment blueprints.',
      studioLabel: 'DevOps & Cloud',
      keywords: ['devops', 'cloud', 'aws', 'gcp', 'kubernetes', 'docker', 'terraform', 'cicd', 'canary', 'blue green', 'fintech', 'nse', 'upi', 'vpc'],
      action: { type: 'view', view: 'devops-cloud' },
      priority: 12,
    },
    {
      id: 'studio:flight-simulator',
      title: 'SDLC & System Architecture Flight Simulator',
      subtitle: '6-Stage Interactive Architecture Cockpit',
      summary: 'Simulate real-world domain traffic, capacity, infrastructure topologies, and SDLC rollout stages in an interactive flight cockpit.',
      studioLabel: 'Flight Sim',
      keywords: ['flight simulator', 'sdlc', 'cockpit', 'simulation', 'capacity', 'topology', 'rollout'],
      action: { type: 'view', view: 'flight-simulator' },
      priority: 10,
    },
    {
      id: 'studio:languages',
      title: 'Python 3.13+ & Java 21+ Languages Studio',
      subtitle: 'Runtime Internals, Collections, GIL vs Virtual Threads',
      summary: 'Side-by-side mastery of CPython 3.13 (free-threading, dicts, asyncio) and Java 21 JVM (Virtual Threads, ZGC, Records, HashMap treeification).',
      studioLabel: 'Languages',
      keywords: ['python', 'java', 'java 21', 'python 3.13', 'jvm', 'gil', 'virtual threads', 'hashmap', 'collections', 'concurrency'],
      action: { type: 'view', view: 'languages' },
      priority: 11,
    },
    {
      id: 'studio:full-stack',
      title: 'Full-Stack Lab, Networking & Internet-to-Pixels',
      subtitle: '10 Frameworks, LAN/WAN/VPN/DNS/BGP, Google AI Search & Browser CRP',
      summary: 'Trace requests from subsea cables, DNS, TCP/TLS, LAN/WAN/VPN, and Google Search AI through 10 backend frameworks and GPU inference to browser pixels.',
      studioLabel: 'Full-Stack Lab',
      keywords: ['full stack', 'networking', 'internet', 'lan', 'wan', 'vpn', 'wireguard', 'dns', 'tcp', 'tls', 'http3', 'browser crp', 'frameworks', 'gpu', 'vllm'],
      action: { type: 'view', view: 'full-stack' },
      priority: 12,
    },
    {
      id: 'studio:roadmap',
      title: 'Topic & Pattern Problem Bank',
      subtitle: '28 Patterns, Product Co. 44 / Master 92, Big-Tech 48 & High-ROI 50',
      summary: 'Curated interview problem sheets organized by 28 coding patterns, top product companies, and Noob-to-Pro skill progression.',
      studioLabel: 'Topic Bank',
      keywords: ['topic bank', 'problem bank', '28 patterns', 'blind 75', 'high roi 45', 'high roi 50', 'leetcode', 'interview sheet'],
      action: { type: 'roadmap-tab', tab: 'patterns28' },
      priority: 10,
    },
    {
      id: 'studio:revision',
      title: 'Quick Revision Hub & 60 Desi Mental Models',
      subtitle: 'Unified Everyday Indian Analogy Index & Rapid Cheatsheets',
      summary: 'Complete 60-topic Desi Mental Models index (IRCTC, Dabbawalas, UPI, Kirana) alongside rapid DSA and system design revision sheets.',
      studioLabel: 'Quick Revision Hub',
      keywords: ['quick revision', 'desi mental models', 'indian analogies', 'cheatsheet', 'notes', 'irctc', 'dabbawala', 'tatkal'],
      action: { type: 'hub-tab', view: 'revision' },
      priority: 11,
    },
    {
      id: 'guide:core-array-patterns',
      title: 'Core Array Patterns & Boyer-Moore Reference (Java)',
      subtitle: '11 Clues · Majority Vote (n/2, n/3) · String Search · 10 Templates · 12 LC Problems',
      summary: 'Boyer-Moore voting dry run, bad-character string search contrast, two pointers, sliding window, prefix sum + HashMap, Kadane, binary search lower bound, Dutch national flag, cyclic sort, monotonic stack, and merge intervals.',
      studioLabel: 'Quick Revision · Senior Playbook',
      keywords: ['boyer-moore', 'majority vote', 'majority element', 'n/2', 'n/3', 'dutch national flag', 'cyclic sort', 'kadane', 'lower bound', 'monotonic stack', 'merge intervals', 'sliding window', 'two pointers', 'prefix sum'],
      action: { type: 'view', view: 'revision', subSection: 'senior-playbook' },
      priority: 11,
    },
    {
      id: 'studio:schemas',
      title: 'Database Schemas & REST API Contracts',
      subtitle: 'Mongoose Models, Indexes & Endpoint Specifications',
      summary: 'Production schema contracts, compound indexing layouts, and RESTful API payload references.',
      studioLabel: 'DB & API Schemas',
      keywords: ['schemas', 'mongoose', 'mongodb', 'rest api', 'contracts', 'endpoints'],
      action: { type: 'hub-tab', view: 'schemas' },
      priority: 9,
    },
    {
      id: 'studio:sprint',
      title: '14-Day Interview Sprint War Room',
      subtitle: 'Daily Practice Schedule & Mock 45 Simulator',
      summary: 'Structured 14-day interview countdown dashboard with spaced repetition and timed 45-minute mock assessments.',
      studioLabel: 'Sprint War Room',
      keywords: ['sprint', '14 day', 'war room', 'mock interview', 'schedule', 'spaced repetition'],
      action: { type: 'view', view: 'sprint' },
      priority: 9,
    },
  ];

  for (const s of studioEntries) {
    const profile = STUDIO_KNOWLEDGE_PROFILES[s.id.replace('studio:', '')];
    docs.push({
      ...s,
      category: 'studios',
      summary: profile ? `${s.summary} ${profile.plainEnglishSummary}` : s.summary,
      priority: s.priority ?? 10,
    });
  }

  // 2. Algorithms Catalog (108 Algorithms)
  for (const algo of ALGORITHMS_CATALOG) {
    docs.push({
      id: `algo:${algo.id}`,
      title: algo.name,
      subtitle: `${algo.category} · ${algo.timeComplexity} time · ${algo.spaceComplexity} space`,
      summary: algo.tagline,
      studioLabel: 'Algorithms Studio',
      category: 'dsa',
      keywords: [algo.shortName, algo.category, algo.timeComplexity, algo.spaceComplexity, 'algorithm', 'dsa'],
      action: { type: 'algorithm', algorithmId: algo.id },
      priority: 6,
    });
  }

  // 3. Deep DSA Curriculum Topics (22 Tracks)
  for (const topic of CURRICULUM_TOPICS) {
    docs.push({
      id: `curriculum:${topic.id}`,
      title: topic.title,
      subtitle: `${topic.category} · ${topic.tier}`,
      summary: topic.tagline,
      studioLabel: 'DSA Curriculum',
      category: 'dsa',
      keywords: [...topic.keywords, topic.shortTitle, topic.category, 'curriculum', 'dsa'],
      action: { type: 'curriculum-topic', topicId: topic.id },
      priority: 7,
    });
  }

  // 4. 28-Pattern DSA Roadmap + Curated Problems
  for (const pat of DSA28_PATTERNS) {
    docs.push({
      id: `pattern28:${pat.id}`,
      title: `Pattern #${pat.number}: ${pat.title}`,
      subtitle: `${pat.problems.length} curated problems`,
      summary: `${pat.summary} ${pat.mentalModel}`,
      studioLabel: '28-Pattern Roadmap',
      category: 'dsa',
      keywords: [...pat.triggerSignals, pat.shortTitle, 'pattern', 'dsa', 'interview'],
      action: { type: 'pattern28', patternId: pat.id },
      priority: 7,
    });
    for (const prob of pat.problems) {
      docs.push({
        id: `p28-prob:${pat.id}:${prob.leetcodeNumber}`,
        title: `#${prob.leetcodeNumber} ${prob.title}`,
        subtitle: `${prob.difficulty} · ${pat.shortTitle}`,
        summary: prob.keyIdea,
        studioLabel: '28-Pattern Roadmap',
        category: 'dsa',
        keywords: [pat.shortTitle, pat.title, prob.difficulty, `lc ${prob.leetcodeNumber}`, 'leetcode', 'problem'],
        action: { type: 'pattern28', patternId: pat.id },
        priority: 3,
      });
    }
  }

  // 5. 5-Stage Interactive Classic Lab Problems (23)
  for (const prob of PROBLEMS) {
    docs.push({
      id: `lab:${prob.id}`,
      title: `Interactive Lab: ${prob.title}`,
      subtitle: `#${prob.number} · ${prob.difficulty} · ${prob.patternName}`,
      summary: prob.summary,
      studioLabel: '5-Stage Interactive Lab',
      category: 'dsa',
      keywords: [prob.patternName, prob.difficulty, 'sandbox', 'lab', 'polya', 'interactive'],
      action: { type: 'classic-problem', problemId: prob.id },
      priority: 6,
    });
  }

  // 6. High-ROI 50 Problems (legacy export: HIGH_ROI_45_PROBLEMS)
  for (const prob of HIGH_ROI_45_PROBLEMS) {
    docs.push({
      id: `roi45:${prob.number}`,
      title: `${prob.title} (High-ROI #${prob.number})`,
      subtitle: `${prob.difficulty} · ${prob.primaryPattern} · ${prob.secondaryStructure}`,
      summary: `${prob.ahaInsight} Optimal: ${prob.optimalApproach}`,
      studioLabel: 'High-ROI 50 Sheet',
      category: 'dsa',
      keywords: [...prob.signalPhrases, prob.primaryPattern, prob.secondaryStructure, ...prob.collections],
      action: prob.labProblemId
        ? { type: 'classic-problem', problemId: prob.labProblemId }
        : { type: 'roadmap-tab', tab: 'highroi45' },
      priority: 4,
    });
  }

  // 7. N-Gram & Fuzzy Search Lab (33 Algorithms + 5 Curriculum Modules)
  for (const ng of NGRAM_ALGORITHMS) {
    docs.push({
      id: `ngram:${ng.id}`,
      title: ng.name,
      subtitle: `Stage: ${ng.stage} · ${ng.subGroup}`,
      summary: ng.summary,
      studioLabel: 'N-Gram Fuzzy Lab',
      category: 'dsa',
      keywords: [ng.shortName, ng.stage, ng.subGroup, 'ngram', 'fuzzy', 'search', 'similarity', 'typo'],
      action: { type: 'ngram', ngramId: ng.id },
      priority: 5,
    });
  }
  for (const mod of FUZZY_CURRICULUM_MODULES) {
    docs.push({
      id: `fuzzy-mod:${mod.id}`,
      title: `Fuzzy Module ${mod.number}: ${mod.title}`,
      subtitle: mod.stageTag,
      summary: mod.goal,
      studioLabel: 'N-Gram Fuzzy Lab',
      category: 'dsa',
      keywords: [mod.shortTitle, mod.stageTag, 'fuzzy', 'ngram', 'search', 'pruning'],
      action: { type: 'view', view: 'fuzzy-search', subSection: mod.id },
      priority: 5,
    });
  }

  // 8. OOPs, SOLID & GoF Design Patterns
  for (const concept of [...OOPS_AND_SOLID_CONCEPTS, ...PATTERNS_AND_OOD_CONCEPTS, ...EXTENDED_GOF_PATTERNS]) {
    docs.push({
      id: `ood:${concept.id}`,
      title: concept.title,
      subtitle: `${concept.trackLabel} · ${concept.difficulty}`,
      summary: `${concept.oneSentenceRule} Analogy: ${concept.realWorldAnalogy}`,
      studioLabel: 'OOPs & OOD Studio',
      category: 'ood-lang',
      keywords: [concept.shortTitle, concept.trackLabel, concept.difficulty, 'ood', 'oop', 'solid', 'gof', 'design pattern', 'lld'],
      action: { type: 'view', view: 'ood', subSection: concept.id },
      priority: 5,
    });
  }

  // 9. Operating Systems Mastery Studio
  for (const [key, model] of Object.entries(OS_MODULE_DESI_MODELS)) {
    docs.push({
      id: `os-mod:${key}`,
      title: model.title,
      subtitle: `OS Lab · ${model.complexityOrSlo}`,
      summary: model.analogyTagline,
      studioLabel: 'Operating Systems Studio',
      category: 'os-db',
      keywords: ['operating systems', 'os', key, model.shortTitle, 'kernel', 'desi'],
      desiHook: model.analogyTagline,
      action: { type: 'view', view: 'os-internals', subSection: key },
      priority: 7,
    });
  }
  for (const lens of OS_DEFINITION_LENSES) {
    docs.push({
      id: `os-lens:${lens.id}`,
      title: `OS Foundation: ${lens.title}`,
      subtitle: lens.perspective,
      summary: lens.summary,
      studioLabel: 'Operating Systems Studio',
      category: 'os-db',
      keywords: ['os', 'operating system', lens.perspective, ...lens.examples],
      desiHook: lens.desiAnalogy,
      action: { type: 'view', view: 'os-internals', subSection: 'foundations' },
      priority: 4,
    });
  }
  for (const profile of OS_TYPE_PROFILES) {
    docs.push({
      id: `os-type:${profile.id}`,
      title: `OS Architecture: ${profile.name}`,
      subtitle: `${profile.era} · CPU ${profile.cpuUtilization}`,
      summary: `Response time: ${profile.responseTime}. Hardware: ${profile.hardwareReqs.join(', ')}.`,
      studioLabel: 'Operating Systems Studio',
      category: 'os-db',
      keywords: ['os', 'operating system', profile.name, 'multiprogramming', 'multitasking'],
      desiHook: profile.desiAnalogy,
      action: { type: 'view', view: 'os-internals', subSection: 'foundations' },
      priority: 4,
    });
  }
  for (const st of PROCESS_STATES_7) {
    docs.push({
      id: `os-state:${st.id}`,
      title: `OS Process State: ${st.label}`,
      subtitle: st.memoryLocation,
      summary: st.description,
      studioLabel: 'Operating Systems Studio',
      category: 'os-db',
      keywords: ['os', 'process', 'pcb', 'scheduler', st.label, st.memoryLocation],
      desiHook: st.desiAnalogy,
      action: { type: 'view', view: 'os-internals', subSection: 'processes' },
      priority: 4,
    });
  }

  // 10. Database Internals & Named DB Algorithms
  for (const algo of DB_NAMED_ALGORITHMS) {
    docs.push({
      id: `db-algo:${algo.id}`,
      title: algo.name,
      subtitle: `${algo.domain} · Used by ${algo.usedBy.slice(0, 3).join(', ')}`,
      summary: algo.plainEnglish,
      studioLabel: 'DB Internals Studio',
      category: 'os-db',
      keywords: [algo.shortName, algo.domain, ...algo.usedBy, 'database', 'storage', 'internals', 'sql'],
      action: { type: 'view', view: 'db-internals', subSection: algo.id },
      priority: 6,
    });
  }
  for (const stage of QUERY_PIPELINE_STAGES) {
    docs.push({
      id: `db-stage:${stage.id}`,
      title: `SQL Query Stage ${stage.step}: ${stage.name}`,
      subtitle: `~${stage.latencySharePct}% latency share`,
      summary: stage.summary,
      studioLabel: 'DB Internals Studio',
      category: 'os-db',
      keywords: [stage.shortName, 'sql', 'query planner', 'optimizer', 'parser', 'executor'],
      action: { type: 'view', view: 'db-internals', subSection: 'query-pipeline' },
      priority: 4,
    });
  }
  for (const join of JOIN_ALGORITHMS) {
    docs.push({
      id: `db-join:${join.id}`,
      title: `SQL ${join.name}`,
      subtitle: `${join.complexity} · ${join.memoryFootprint}`,
      summary: `${join.mechanism} Best when: ${join.bestWhen}`,
      studioLabel: 'DB Internals Studio',
      category: 'os-db',
      keywords: ['sql', 'join', join.name, 'nested loop', 'hash join', 'merge join', 'query'],
      action: { type: 'view', view: 'db-internals', subSection: 'joins' },
      priority: 5,
    });
  }
  for (const outage of OUTAGE_SCENARIOS) {
    docs.push({
      id: `db-outage:${outage.id}`,
      title: `DB Outage Lab: ${outage.title}`,
      subtitle: `${outage.engine} · ${outage.severity}`,
      summary: outage.alertTitle,
      studioLabel: 'DB Internals Studio',
      category: 'os-db',
      keywords: ['database', 'outage', outage.engine, outage.severity, 'deadlock', 'pitr', 'recovery', 'sre'],
      action: { type: 'view', view: 'db-internals', subSection: 'outage-lab' },
      priority: 5,
    });
  }

  // 11. System Design: Live Playgrounds, 30 Case Studies, 30-Day Backend, Handbook, BookMyShow, Frontier LLMs
  for (const bp of BLUEPRINT_LIST) {
    docs.push({
      id: `sd-bp:${bp.id}`,
      title: `Live Playground: ${bp.name}`,
      subtitle: `${bp.scaleTag} · ${bp.recommendedEntryRps.toLocaleString()} RPS`,
      summary: bp.description,
      studioLabel: 'System Design Playground',
      category: 'system-design',
      keywords: [bp.shortName, bp.scaleTag, 'live playground', 'system design', 'architecture', 'traffic'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 7,
    });
  }
  for (const cs of THIRTY_CASE_STUDIES) {
    docs.push({
      id: `sd-case:${cs.id}`,
      title: `Case Study #${cs.number}: ${cs.name}`,
      subtitle: cs.tagline,
      summary: cs.summary,
      studioLabel: '30 System Design Case Studies',
      category: 'system-design',
      keywords: [cs.name, cs.domain, 'system design', 'case study', 'hld', 'architecture'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 6,
    });
  }
  for (const day of MASTERBOOK_30_DAYS) {
    docs.push({
      id: `sd-day:${day.day}`,
      title: `Day ${day.day}: ${day.title}`,
      subtitle: `30-Day Backend Masterbook · ${day.phase}`,
      summary: day.summary,
      studioLabel: '30-Day Backend Masterbook',
      category: 'system-design',
      keywords: [...day.coreConcepts, day.phase, 'backend', 'system design', `day ${day.day}`],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 5,
    });
  }
  for (const concept of SYSTEM_DESIGN_30_CONCEPTS) {
    docs.push({
      id: `sd-concept:${concept.id}`,
      title: `#${concept.num} ${concept.name}`,
      subtitle: concept.group,
      summary: `${concept.plainDefinition} ${concept.whyItMatters}`,
      studioLabel: 'System Design 30 Concepts',
      category: 'system-design',
      keywords: [concept.name, concept.group, 'system design', 'distributed'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 5,
    });
  }
  for (const hcs of HANDBOOK_CASE_STUDIES_10) {
    docs.push({
      id: `sd-hb:${hcs.id}`,
      title: `Handbook Walkthrough: ${hcs.title}`,
      subtitle: hcs.group,
      summary: `${hcs.plainEnglish} ${hcs.whyItMatters}`,
      studioLabel: 'System Design Handbook',
      category: 'system-design',
      keywords: [hcs.title, hcs.group, 'handbook', 'system design'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 5,
    });
  }
  docs.push({
    id: 'sd-bookmyshow:core',
    title: 'BookMyShow Distributed Seat Locking & Flash Sale Architecture',
    subtitle: `${BOOKMYSHOW_TABLES.length} DB tables · ${BOOKMYSHOW_APIS.length} APIs · Redis Lua atomic lock`,
    summary: 'Complete HLD + LLD for movie/concert ticket booking with 10-minute Redis Lua seat locks, payment idempotency, and Kafka reconciliation.',
    studioLabel: 'BookMyShow Architecture Lab',
    category: 'system-design',
    keywords: ['bookmyshow', 'ticket booking', 'seat lock', 'redis lua', 'flash sale', 'distributed lock', 'idempotency'],
    action: { type: 'hub-tab', view: 'system-design' },
    priority: 7,
  });
  for (const plat of FRONTIER_LLM_PLATFORMS) {
    docs.push({
      id: `sd-llm:${plat.id}`,
      title: `${plat.name} Architecture (${plat.vendor})`,
      subtitle: plat.flagshipStack,
      summary: `${plat.formalDefinition} Hardware: ${plat.hardwareFabric}`,
      studioLabel: 'Frontier LLM Architecture Lab',
      category: 'ai',
      keywords: [plat.name, plat.vendor, 'llm', 'frontier', 'inference', 'kv cache', 'streaming', 'chatgpt', 'gemini', 'claude'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 6,
    });
  }
  for (const lalgo of LLM_INTERNAL_ALGORITHMS) {
    docs.push({
      id: `llm-algo:${lalgo.id}`,
      title: `LLM Internals: ${lalgo.name}`,
      subtitle: lalgo.category,
      summary: `${lalgo.name} inside frontier large language models (${lalgo.category}).`,
      studioLabel: 'Frontier LLM Architecture Lab',
      category: 'ai',
      keywords: [lalgo.name, lalgo.category, 'llm', 'transformer', 'attention', 'inference', 'ai'],
      action: { type: 'hub-tab', view: 'system-design' },
      priority: 4,
    });
  }

  // 12. DevOps, Cloud, FinTech Deployment & Flight Simulator
  for (const mod of SDLC_PIPELINE_MODULES) {
    docs.push({
      id: `devops-sdlc:${mod.id}`,
      title: `DevOps ${mod.code}: ${mod.title}`,
      subtitle: 'SDLC & Production Pipeline',
      summary: `${mod.stageSummary} ${mod.plainEnglish.whatItIs}`,
      studioLabel: 'DevOps & Cloud Studio',
      category: 'cloud-devops',
      keywords: [mod.code, mod.title, 'devops', 'sdlc', 'cicd', 'pipeline'],
      action: { type: 'view', view: 'devops-cloud', subSection: mod.id },
      priority: 5,
    });
  }
  for (const strat of DEPLOYMENT_STRATEGIES) {
    docs.push({
      id: `devops-strat:${strat.id}`,
      title: `Deployment Strategy: ${strat.name}`,
      subtitle: `Downtime: ${strat.downtime} · Cost: ${strat.infraCost}`,
      summary: strat.summary,
      studioLabel: 'DevOps & Cloud Studio',
      category: 'cloud-devops',
      keywords: [strat.name, strat.code, 'deployment', 'canary', 'blue green', 'rolling', 'rollout', 'devops'],
      action: { type: 'view', view: 'devops-cloud', subSection: 'strategies' },
      priority: 6,
    });
  }
  for (const bp of DOMAIN_CLOUD_BLUEPRINTS) {
    docs.push({
      id: `cloud-bp:${bp.id}`,
      title: `Cloud Blueprint: ${bp.name}`,
      subtitle: `${bp.category} · ${bp.scaleHeadline} · SLO ${bp.latencySlo}`,
      summary: `AWS & GCP production blueprint for ${bp.name}. RPO/RTO: ${bp.rpoRto}. Compliance: ${bp.regulatoryFrameworks.join(', ')}.`,
      studioLabel: 'Cloud & FinTech Deployment',
      category: 'cloud-devops',
      keywords: [bp.shortName, bp.category, ...bp.regulatoryFrameworks, 'aws', 'gcp', 'cloud', 'deployment', 'fintech'],
      action: { type: 'view', view: 'devops-cloud', subSection: 'cloud-fintech' },
      priority: 7,
    });
  }
  for (const layer of CLOUD_14_LAYER_MATRIX) {
    docs.push({
      id: `cloud-layer:${layer.layer.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `AWS vs GCP: ${layer.layer}`,
      subtitle: `${layer.aws} ↔ ${layer.gcp}`,
      summary: `${layer.purpose} FinTech/Banking variant: ${layer.bankingFintechVariant}`,
      studioLabel: 'Cloud & FinTech Deployment',
      category: 'cloud-devops',
      keywords: [layer.layer, layer.aws, layer.gcp, 'aws', 'gcp', 'cloud', 'comparison'],
      action: { type: 'view', view: 'devops-cloud', subSection: 'cloud-fintech' },
      priority: 5,
    });
  }
  for (const phase of DEPLOYMENT_6_PHASES) {
    docs.push({
      id: `cloud-phase:${phase.id}`,
      title: `Cloud Deploy Phase ${phase.phaseNumber}: ${phase.title}`,
      subtitle: phase.verificationGate,
      summary: phase.goal,
      studioLabel: 'Cloud & FinTech Deployment',
      category: 'cloud-devops',
      keywords: ['cloud deployment', 'aws', 'gcp', 'terraform', 'kubernetes', phase.title],
      action: { type: 'view', view: 'devops-cloud', subSection: 'cloud-fintech' },
      priority: 5,
    });
  }
  for (const tpl of DOMAIN_TEMPLATES) {
    docs.push({
      id: `flight:${tpl.id}`,
      title: `Flight Sim Scenario: ${tpl.name}`,
      subtitle: `${tpl.defaultDau.toLocaleString()} DAU · ${tpl.defaultLatencyMs}ms target`,
      summary: tpl.tagline,
      studioLabel: 'SDLC Flight Simulator',
      category: 'cloud-devops',
      keywords: [tpl.name, 'flight simulator', 'sdlc', 'architecture', 'traffic'],
      action: { type: 'view', view: 'flight-simulator', subSection: tpl.id },
      priority: 4,
    });
  }

  // 13. AI Engineering, Spring AI 2.x, Agentic AI 200+ & AI Academy
  for (const phase of AI_ENGINEERING_PHASES) {
    docs.push({
      id: `ai-phase:${phase.id}`,
      title: `AI Phase ${phase.phaseNumber}: ${phase.title}`,
      subtitle: phase.subtitle,
      summary: phase.coreOutcome,
      studioLabel: 'AI Engineering Studio',
      category: 'ai',
      keywords: [phase.shortTitle, 'ai engineering', 'rag', 'llm', 'agents', 'evals'],
      action: { type: 'view', view: 'ai-engineering', subSection: phase.id },
      priority: 6,
    });
  }
  for (const mod of SPRING_AI_2_MODULES) {
    docs.push({
      id: `spring-ai:${mod.id}`,
      title: `Spring AI 2.x Module ${mod.number}: ${mod.title}`,
      subtitle: mod.springApis.slice(0, 4).join(' · '),
      summary: `${mod.subtitle} ${mod.springAi2Highlight}`,
      studioLabel: 'Spring AI 2.x Master Studio',
      category: 'ai',
      keywords: [...mod.springApis, mod.shortTitle, 'spring ai', 'spring boot 4', 'java 21', 'llm', 'mcp', 'ollama'],
      action: { type: 'view', view: 'ai-engineering', subSection: 'spring-ai-2' },
      priority: 7,
    });
  }
  for (const ch of AGENTIC_CHAPTERS_20) {
    docs.push({
      id: `agentic-ch:${ch.id}`,
      title: `Agentic AI Ch: ${ch.title}`,
      subtitle: `${ch.qRange} · Pillar: ${ch.pillar}`,
      summary: ch.summary,
      studioLabel: 'Agentic AI 200+ Masterbook',
      category: 'ai',
      keywords: [ch.title, ch.pillar, 'agentic ai', 'agents', 'llm', 'rag', 'mcp', 'tool calling'],
      action: { type: 'view', view: 'ai-engineering', subSection: 'agentic-200' },
      priority: 6,
    });
  }
  for (const qa of AGENTIC_QA_200) {
    docs.push({
      id: `agentic-qa:${qa.number}`,
      title: `Agentic Q#${qa.number}: ${qa.question}`,
      subtitle: `Pillar: ${qa.pillar}`,
      summary: qa.answer.slice(0, 220),
      studioLabel: 'Agentic AI 200+ Masterbook',
      category: 'ai',
      keywords: [qa.pillar, 'agentic ai', 'interview qa', 'agents', 'llm'],
      action: { type: 'view', view: 'ai-engineering', subSection: 'agentic-200' },
      priority: 2,
    });
  }
  for (const phase of AI_ENGINEERING_CURRICULUM) {
    docs.push({
      id: `ai-acad-phase:${phase.id}`,
      title: `AI Academy: ${phase.title}`,
      subtitle: phase.subtitle,
      summary: phase.outcome,
      studioLabel: 'AI Engineering Academy',
      category: 'ai',
      keywords: [phase.title, phase.subtitle, 'ai academy', 'deep learning', 'transformers', 'rag', 'fine tuning'],
      action: { type: 'view', view: 'ai-academy', subSection: phase.id },
      priority: 6,
    });
    for (const mod of phase.modules) {
      docs.push({
        id: `ai-acad-mod:${phase.id}:${mod.id}`,
        title: mod.title,
        subtitle: `${phase.title} · ${mod.lessons.length} lessons`,
        summary: mod.outcome,
        studioLabel: 'AI Engineering Academy',
        category: 'ai',
        keywords: [mod.title, phase.title, 'ai academy', 'ai'],
        action: { type: 'view', view: 'ai-academy', subSection: mod.id },
        priority: 4,
      });
    }
  }

  // 14. Networking, Internet-to-Pixels & Full-Stack Systems
  for (const nmod of NETWORK_8_MODULES) {
    docs.push({
      id: `net-mod:${nmod.id}`,
      title: `Networking M${nmod.number}: ${nmod.title}`,
      subtitle: nmod.layerScope,
      summary: nmod.summary,
      studioLabel: 'Computer Networking Mastery',
      category: 'network-web',
      keywords: [nmod.shortTitle, nmod.layerScope, 'networking', 'lan', 'wan', 'vpn', 'dns', 'tcp', 'bgp', 'ospf', 'cidr', 'osi'],
      action: { type: 'view', view: 'full-stack', subSection: 'networking' },
      priority: 7,
    });
    for (const card of nmod.topics) {
      docs.push({
        id: `net-topic:${nmod.id}:${card.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        title: card.title,
        subtitle: `${nmod.shortTitle} · ${nmod.layerScope}`,
        summary: card.summary,
        studioLabel: 'Computer Networking Mastery',
        category: 'network-web',
        keywords: [nmod.shortTitle, nmod.layerScope, 'networking', 'internet', 'lan', 'wan', 'vpn'],
        action: { type: 'view', view: 'full-stack', subSection: 'networking' },
        priority: 4,
      });
    }
  }
  for (const part of WEB_LIFECYCLE_5_PARTS) {
    docs.push({
      id: `web-part:${part.id}`,
      title: `Internet-to-Pixels Part ${part.partNumber}: ${part.title}`,
      subtitle: `Latency slice: ${part.latencySlice}`,
      summary: part.summary,
      studioLabel: 'Internet, Search AI & Browser Lab',
      category: 'network-web',
      keywords: [part.shortTitle, 'internet', 'dns', 'tls', 'google search', 'browser crp', 'subsea', 'tcp'],
      action: { type: 'view', view: 'full-stack', subSection: 'internet-web' },
      priority: 7,
    });
  }
  for (const fw of BACKEND_FRAMEWORKS) {
    docs.push({
      id: `fs-fw:${fw.id}`,
      title: `${fw.framework} (${fw.language})`,
      subtitle: `${fw.runtime} · ${fw.server} · ${fw.concurrencyModel}`,
      summary: `Backend framework internals for ${fw.framework} running on ${fw.runtime} with ${fw.concurrencyModel} concurrency (${fw.baseMemoryMb}MB baseline).`,
      studioLabel: 'Full-Stack Systems Lab',
      category: 'network-web',
      keywords: [fw.framework, fw.language, fw.runtime, fw.server, fw.concurrencyModel, 'backend', 'framework', 'full stack'],
      action: { type: 'view', view: 'full-stack', subSection: 'frameworks' },
      priority: 5,
    });
  }
  for (const eng of LLM_INFERENCE_ENGINES) {
    docs.push({
      id: `fs-gpu:${eng.id}`,
      title: `LLM Inference Engine: ${eng.name}`,
      subtitle: eng.kvCacheStrategy,
      summary: `${eng.coreStrength} Batching: ${eng.batchingAndSpeed}. Quantization: ${eng.quantizationSupport}.`,
      studioLabel: 'Full-Stack GPU & LLM Lab',
      category: 'ai',
      keywords: [eng.name, 'vllm', 'pagedattention', 'gpu', 'kv cache', 'inference', 'quantization'],
      action: { type: 'view', view: 'full-stack', subSection: 'gpu' },
      priority: 5,
    });
  }
  for (const rb of FAILURE_MODE_RUNBOOKS) {
    docs.push({
      id: `fs-runbook:${rb.id}`,
      title: `SRE Runbook: ${rb.title}`,
      subtitle: rb.layer,
      summary: `Symptom: ${rb.symptom} Root cause: ${rb.rootCause}`,
      studioLabel: 'Full-Stack SRE Runbooks',
      category: 'cloud-devops',
      keywords: [rb.layer, 'sre', 'runbook', 'outage', 'debugging', 'production'],
      action: { type: 'view', view: 'full-stack', subSection: 'runbooks' },
      priority: 4,
    });
  }

  // 15. Python 3.13 & Java 21 Language Concepts
  for (const lc of LANGUAGE_CONCEPTS) {
    docs.push({
      id: `lang:${lc.id}`,
      title: `${lc.title} (${lc.versionTag})`,
      subtitle: `${lc.category} · ${lc.level}`,
      summary: `${lc.simpleEnglish} ${lc.standardDefinition}`,
      studioLabel: 'Python 3.13 & Java 21 Studio',
      category: 'ood-lang',
      keywords: [lc.language, lc.versionTag, lc.category, lc.level, 'python', 'java', 'runtime'],
      action: { type: 'view', view: 'languages', subSection: lc.id },
      priority: 5,
    });
  }

  // 16. All 60 Desi Mental Models (with direct topic deep-linking & full Indian analogy keywords)
  for (const desi of DESI_MENTAL_MODEL_TOPICS) {
    const guide = getDesiPracticalGuide(desi.id);
    const analogyKeywords = [
      desi.shortTitle,
      desi.analogyTagline,
      desi.domainLabel,
      desi.domain,
      ...desi.mappingTable.flatMap((row) => [row.indianElement, row.technicalComponent]),
      'desi',
      'analogy',
      'mental model',
      'indian',
    ];
    docs.push({
      id: `desi:${desi.id}`,
      title: `${desi.title}`,
      subtitle: `Desi Mental Model · ${desi.domainLabel} · ${desi.complexityOrSlo}`,
      summary: guide ? `${desi.analogyTagline} — ${guide.simpleOneLiner}` : desi.analogyTagline,
      studioLabel: 'Desi Mental Models (60 Topics)',
      category: 'desi',
      keywords: analogyKeywords,
      desiHook: desi.analogyTagline,
      action: { type: 'hub-tab', view: 'revision', subSection: desi.id },
      priority: 7,
    });
  }

  // 17. AlgoForge Games Arcade items (300 DSA Missions, 16 System Design Crisis Sims, 6 SQL Missions, 4 Quiz Blitz Domains)
  for (const ch of DSA_GAME_CHALLENGES) {
    docs.push({
      id: `game-dsa:${ch.id}`,
      title: `Play DSA Game: ${ch.title}`,
      subtitle: `Mission #${ch.number} · ${ch.difficulty} · ${ch.pattern} · ${ch.targetTime}/${ch.targetSpace}`,
      summary: ch.summary,
      studioLabel: 'Games Arcade · DSA',
      category: 'dsa',
      keywords: ['game', 'play', 'puzzle', 'dsa arcade', ch.pattern, ch.difficulty, ch.title, ch.targetTime, ch.targetSpace],
      desiHook: ch.desiAnalogy.hook,
      action: { type: 'game', target: { mode: 'arcade', challengeId: ch.id, stage: 'foundation' } },
      priority: 8,
    });
  }
  for (const sc of SYSTEM_CRISIS_SCENARIOS) {
    docs.push({
      id: `game-sd:${sc.id}`,
      title: `Play Crisis Sim: ${sc.title}`,
      subtitle: `${sc.severity} · ${sc.incomingRps.toLocaleString()} RPS · System Design Simulator`,
      summary: sc.incidentStory,
      studioLabel: 'Games Arcade · System Design',
      category: 'system-design',
      keywords: ['game', 'crisis', 'simulator', 'outage', 'system design', sc.severity, sc.title, '1m rps'],
      action: { type: 'game', target: { mode: 'system-design', scenarioId: sc.id } },
      priority: 8,
    });
  }
  for (const sql of SQL_GAME_CHALLENGES) {
    docs.push({
      id: `game-sql:${sql.id}`,
      title: `Play SQL Arena: ${sql.title}`,
      subtitle: `${sql.category} · ${sql.difficulty} · Interactive SQL Judge`,
      summary: sql.goalSummary,
      studioLabel: 'Games Arcade · SQL',
      category: 'os-db',
      keywords: ['game', 'sql', 'sql arena', sql.category, sql.difficulty, sql.title, 'ddl', 'dml', 'query'],
      action: { type: 'game', target: { mode: 'sql', sqlId: sql.id } },
      priority: 8,
    });
  }
  for (const domain of ['DSA', 'System Design', 'SQL & DB', 'FDE'] as const) {
    docs.push({
      id: `game-quiz:${domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: `Play Quiz Blitz: ${domain}`,
      subtitle: 'Streak Multiplier Interview Quiz',
      summary: `Rapid-fire ${domain} interview practice quiz with instant explanations and streak bonus points.`,
      studioLabel: 'Games Arcade · Quiz Blitz',
      category: domain === 'DSA' ? 'dsa' : domain === 'System Design' ? 'system-design' : domain === 'FDE' ? 'ai' : 'os-db',
      keywords: ['game', 'quiz', 'quiz blitz', 'interview quiz', domain.toLowerCase()],
      action: { type: 'game', target: { mode: 'quiz', quizDomain: domain } },
      priority: 7,
    });
  }

  // 18. Forward Deployed Engineer (FDE) Academy lessons (24 lessons across 8 phases)
  for (const phase of FDE_PHASES) {
    for (const lesson of phase.lessons) {
      docs.push({
        id: `fde:${lesson.id}`,
        title: `FDE: ${lesson.title}`,
        subtitle: `Phase ${phase.number}: ${phase.title} · ${lesson.level} · ${lesson.durationMin}m`,
        summary: lesson.summary || lesson.customerScenario,
        studioLabel: 'FDE Academy',
        category: 'ai',
        keywords: [
          'fde',
          'forward deployed engineer',
          lesson.level.toLowerCase(),
          phase.title.toLowerCase(),
          lesson.title.toLowerCase(),
          lesson.deliverable.toLowerCase(),
          ...lesson.tags.map((t) => t.toLowerCase()),
        ],
        action: { type: 'view', view: 'fde-academy', subSection: lesson.id },
        priority: 9,
      });
    }
  }

  // 19. Senior Mastery Guide (canonical studio destinations — all 27 addressable datasets)
  for (const topic of SENIOR_MASTERY_GUIDE.topics) {
    docs.push({
      id: `sm-topic:${topic.id}`,
      title: topic.title,
      subtitle: `${topic.level} · Week ${topic.week} · ${topic.patterns.length} patterns`,
      summary: topic.mentalModel,
      studioLabel: 'Complete Mastery Guide',
      category: 'dsa',
      keywords: [topic.shortTitle, topic.level, ...topic.indications.slice(0, 6), 'dsa', 'mastery guide', 'java'],
      action: { type: 'view', view: 'roadmap', subSection: `senior-guide:${topic.id}` },
      priority: 8,
    });
  }
  for (const prob of SENIOR_MASTERY_GUIDE.problemBank) {
    docs.push({
      id: `sm-prob:${prob.id}`,
      title: `${prob.name} (Top-450 #${prob.id})`,
      subtitle: `${prob.difficulty} · ${prob.topic} · ${prob.source}`,
      summary: `Signal: ${prob.keyword} — Optimal: ${prob.optimal}`,
      studioLabel: 'Top-450 Interview Bank',
      category: 'dsa',
      keywords: [prob.topic, prob.difficulty, prob.source, prob.keyword, 'top 450', 'leetcode', 'dsa'],
      action: { type: 'view', view: 'roadmap', subSection: `senior-guide:${prob.topicId}` },
      priority: 4,
    });
  }
  SENIOR_MASTERY_GUIDE.bruteForcePlaybook.forEach((bf, i) => {
    docs.push({
      id: `sm-bf:${i + 1}`,
      title: `Brute-Force Jump: ${bf.family}`,
      subtitle: `${bf.bruteComp} → ${bf.optimalJump}`,
      summary: `${bf.when} — ${bf.bottleneckQ}`,
      studioLabel: 'Quick Revision · Signals',
      category: 'dsa',
      keywords: [bf.family, bf.when, bf.bruteComp, 'brute force', 'optimization', 'playbook'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });
  const usedCheatSheetIds = new Set<string>();
  SENIOR_MASTERY_GUIDE.cheatSheet.forEach((row) => {
    let csId = row.topicId;
    for (let k = 2; usedCheatSheetIds.has(csId); k++) csId = `${row.topicId}-${k}`;
    usedCheatSheetIds.add(csId);
    docs.push({
      id: `sm-cs:${csId}`,
      title: `Pattern Signal: ${row.pattern}`,
      subtitle: `${row.time} time · ${row.space} space · ${row.java}`,
      summary: row.signal,
      studioLabel: 'Complete Mastery Guide',
      category: 'dsa',
      keywords: [row.pattern, row.signal, row.java, 'cheat sheet', 'pattern'],
      action: { type: 'view', view: 'roadmap', subSection: `senior-guide:${row.topicId}` },
      priority: 6,
    });
  });
  SENIOR_MASTERY_GUIDE.bigOChart.forEach((pt, i) => {
    docs.push({
      id: `sm-bigo:${i + 1}`,
      title: `Big-O Growth Curve (N = ${pt.n})`,
      subtitle: `O(1)=${pt.O_1} · O(N)=${pt.O_N} · O(N log N)=${pt.O_NlogN} · O(N^2)=${pt.O_N2}`,
      summary: `Complexity growth snapshot at N=${pt.n} including O(2^N)=${pt.O_2N}.`,
      studioLabel: 'Quick Revision · Signals',
      category: 'dsa',
      keywords: ['big o', 'complexity', 'growth curve', `n=${pt.n}`],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 3,
    });
  });
  SENIOR_MASTERY_GUIDE.constraintsTable.forEach((row, i) => {
    docs.push({
      id: `sm-const:${i + 1}`,
      title: `Constraint Rule: ${row.n} → ${row.target}`,
      subtitle: 'Complexity Deduction Table',
      summary: row.algos,
      studioLabel: 'Quick Revision · Signals',
      category: 'dsa',
      keywords: [row.n, row.target, row.algos, 'constraint', 'tle', 'big o'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.keywordDecoder.forEach((kw, i) => {
    docs.push({
      id: `sm-kw:${i + 1}`,
      title: `Signal: ${kw.keyword} → ${kw.pattern}`,
      subtitle: `Keyword-to-Pattern Rule`,
      summary: `${kw.why} Example: ${kw.example}`,
      studioLabel: 'Quick Revision · Signals',
      category: 'dsa',
      keywords: [kw.keyword, kw.pattern, kw.example, 'signal', 'keyword decoder', 'brute force'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });
  for (const cds of SENIOR_MASTERY_GUIDE.customDataStructures) {
    docs.push({
      id: `sm-cds:${cds.id}`,
      title: cds.name,
      subtitle: `Custom DS · ${cds.complexity} · ${cds.frequency}`,
      summary: `${cds.signal} — ${cds.architecture}`,
      studioLabel: 'Languages · Custom DS',
      category: 'ood-lang',
      keywords: [cds.name, cds.signal, 'custom data structure', 'java', 'lld', 'design'],
      action: { type: 'view', view: 'languages', subSection: 'java-toolkit-custom-ds' },
      priority: 7,
    });
  }
  SENIOR_MASTERY_GUIDE.systemDesign.interviewFramework.forEach((st, i) => {
    docs.push({
      id: `sm-sd-fw:${i + 1}`,
      title: `SD Interview Step: ${st.step}`,
      subtitle: st.time,
      summary: st.whatToDo,
      studioLabel: 'System Design · Core Guide',
      category: 'system-design',
      keywords: [st.step, 'system design interview', 'framework'],
      action: { type: 'view', view: 'system-design', subSection: 'senior-core-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.systemDesign.estimationNumbers.forEach((num, i) => {
    docs.push({
      id: `sm-sd-num:${i + 1}`,
      title: `Scale Number: ${num.metric} (${num.value})`,
      subtitle: 'Back-of-the-Envelope Estimation',
      summary: num.usage,
      studioLabel: 'System Design · Core Guide',
      category: 'system-design',
      keywords: [num.metric, num.value, 'estimation', 'latency', 'qps'],
      action: { type: 'view', view: 'system-design', subSection: 'senior-core-playbook' },
      priority: 4,
    });
  });
  SENIOR_MASTERY_GUIDE.systemDesign.estimationFormulas.forEach((f, i) => {
    docs.push({
      id: `sm-sd-form:${i + 1}`,
      title: `Estimation Formula: ${f.metric}`,
      subtitle: f.formula,
      summary: f.example,
      studioLabel: 'System Design · Core Guide',
      category: 'system-design',
      keywords: [f.metric, 'capacity estimation', 'formula', 'qps', 'storage'],
      action: { type: 'view', view: 'system-design', subSection: 'senior-core-playbook' },
      priority: 4,
    });
  });
  SENIOR_MASTERY_GUIDE.systemDesign.tradeoffMatrix.forEach((tr, i) => {
    docs.push({
      id: `sm-sd-trade:${i + 1}`,
      title: `SD Tradeoff: ${tr.decision}`,
      subtitle: 'Architecture Decision Matrix',
      summary: `${tr.optionA} vs ${tr.optionB}`,
      studioLabel: 'System Design · Core Guide',
      category: 'system-design',
      keywords: [tr.decision, 'tradeoff', 'system design', 'architecture'],
      action: { type: 'view', view: 'system-design', subSection: 'senior-core-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.systemDesign.seniorRedFlags.forEach((rf, i) => {
    docs.push({
      id: `sm-sd-flag:${i + 1}`,
      title: `SD Red Flag: ${rf.mistake}`,
      subtitle: 'Senior Interview Pitfall',
      summary: `${rf.whyFails} Say instead: ${rf.sayInstead}`,
      studioLabel: 'System Design · Core Guide',
      category: 'system-design',
      keywords: ['red flag', 'system design', 'interview mistake', 'senior'],
      action: { type: 'view', view: 'system-design', subSection: 'senior-core-playbook' },
      priority: 4,
    });
  });
  for (const core of SENIOR_MASTERY_GUIDE.systemDesign.coreTopics) {
    docs.push({
      id: `sm-sd-core:${core.id}`,
      title: core.title,
      subtitle: `System Design Core · ${core.category}`,
      summary: core.summary,
      studioLabel: 'System Design · Core Guide',
      category: 'system-design',
      keywords: [core.shortTitle, core.category, 'system design', 'hld', 'interview'],
      action: { type: 'view', view: 'system-design', subSection: 'senior-core-playbook' },
      priority: 7,
    });
  }
  for (const app of SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps) {
    docs.push({
      id: `sm-sd-app:${app.id}`,
      title: app.name,
      subtitle: `${app.domain} · ${app.difficulty}`,
      summary: `${app.architecture} — ${app.estimation}`,
      studioLabel: 'System Design · 15 Real-World Apps',
      category: 'system-design',
      keywords: [app.name, app.domain, app.difficulty, 'system design', 'architecture', 'real world'],
      action: { type: 'view', view: 'system-design', subSection: `senior-15-apps:${app.id}` },
      priority: 7,
    });
  }
  SENIOR_MASTERY_GUIDE.dbGuide.sqlExecutionOrder.forEach((st, i) => {
    docs.push({
      id: `sm-sql-ord:${i + 1}`,
      title: `SQL Execution Order: ${st.step}`,
      subtitle: 'Logical Query Pipeline',
      summary: `${st.what} ${st.perfTip}`,
      studioLabel: 'DB Internals · SQL Playbook',
      category: 'os-db',
      keywords: [st.step, 'sql execution order', 'query', 'postgres'],
      action: { type: 'view', view: 'db-internals', subSection: 'db-sql-playbook' },
      priority: 5,
    });
  });
  for (const pat of SENIOR_MASTERY_GUIDE.dbGuide.sqlQueryPatterns) {
    docs.push({
      id: `sm-sql-pat:${pat.id}`,
      title: `SQL Pattern: ${pat.title}`,
      subtitle: pat.category,
      summary: pat.summary,
      studioLabel: 'DB Internals · SQL Playbook',
      category: 'os-db',
      keywords: [pat.title, pat.category, 'sql', 'query pattern', 'join', 'cte', 'window'],
      action: { type: 'view', view: 'db-internals', subSection: 'db-sql-playbook' },
      priority: 6,
    });
  }
  SENIOR_MASTERY_GUIDE.dbGuide.sqlAntiPatterns.forEach((ap, i) => {
    docs.push({
      id: `sm-sql-anti:${i + 1}`,
      title: `SQL Anti-Pattern: ${ap.bad}`,
      subtitle: 'Query Optimization Fix',
      summary: `${ap.why} Optimal: ${ap.optimal}`,
      studioLabel: 'DB Internals · SQL Playbook',
      category: 'os-db',
      keywords: ['sql anti-pattern', 'index', 'seq scan', 'optimization'],
      action: { type: 'view', view: 'db-internals', subSection: 'db-sql-playbook' },
      priority: 4,
    });
  });
  docs.push({
    id: `sm-db-exp:1`,
    title: `EXPLAIN ANALYZE: ${SENIOR_MASTERY_GUIDE.dbGuide.explainWalkthrough.title}`,
    subtitle: 'Slow Plan vs Optimal Plan Walkthrough',
    summary: 'Compare a slow sequential scan plan against an optimal zero-heap index-only scan.',
    studioLabel: 'DB Internals · SQL Playbook',
    category: 'os-db',
    keywords: ['explain analyze', 'query plan', 'seq scan', 'index only scan', 'postgres'],
    action: { type: 'view', view: 'db-internals', subSection: 'db-sql-playbook' },
    priority: 6,
  });
  SENIOR_MASTERY_GUIDE.dbGuide.seniorDbQuestions.forEach((qa, i) => {
    docs.push({
      id: `sm-db-qa:${i + 1}`,
      title: `DB Q&A: ${qa.q}`,
      subtitle: '10-Yr DB & SQL Playbook',
      summary: qa.optimal,
      studioLabel: 'DB Internals · SQL Playbook',
      category: 'os-db',
      keywords: ['database', 'sql', 'postgres', 'optimization', 'senior', 'interview'],
      action: { type: 'view', view: 'db-internals', subSection: 'db-sql-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.dbGuide.sqlCookbook.forEach((entry, i) => {
    docs.push({
      id: `sm-sql:${i + 1}`,
      title: `SQL Recipe: ${entry.title}`,
      subtitle: 'SQL Optimization Cookbook',
      summary: entry.whyOptimal,
      studioLabel: 'DB Internals · SQL Playbook',
      category: 'os-db',
      keywords: [entry.title, 'sql', 'cookbook', 'query optimization', 'index'],
      action: { type: 'view', view: 'db-internals', subSection: 'db-sql-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.javaToolkit.forEach((row, i) => {
    docs.push({
      id: `sm-java:${i + 1}`,
      title: `Java Toolkit: ${row.ds} → ${row.java}`,
      subtitle: 'Java Interview Cheat Sheet',
      summary: `${row.ops} Pitfall: ${row.pitfall}`,
      studioLabel: 'Languages · Java Toolkit',
      category: 'ood-lang',
      keywords: [row.ds, row.java, 'java', 'collections', 'toolkit', 'interview'],
      action: { type: 'view', view: 'languages', subSection: 'java-toolkit-custom-ds' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.studyPlan.forEach((row, i) => {
    docs.push({
      id: `sm-plan:${i + 1}`,
      title: `8-Week Plan · ${row.week}: ${row.level}`,
      subtitle: row.topics,
      summary: row.goal,
      studioLabel: 'Quick Revision · 8-Week Plan',
      category: 'dsa',
      keywords: [row.week, row.level, row.topics, 'study plan', '8 week', 'roadmap'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.seniorPlaybook.rubricComparison.forEach((r, i) => {
    docs.push({
      id: `sm-rubric:${i + 1}`,
      title: `Interview Rubric: ${r.round}`,
      subtitle: '3-Yr Junior vs 10-Yr Senior Bar',
      summary: r.senior10Yr,
      studioLabel: 'Quick Revision · 10-Yr Playbook',
      category: 'dsa',
      keywords: [r.round, 'rubric', 'senior interview', '10 year'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.seniorPlaybook.learningTips.forEach((t, i) => {
    docs.push({
      id: `sm-tip:${i + 1}`,
      title: `Learning Tip: ${t.title}`,
      subtitle: '10-Yr Senior Playbook',
      summary: t.how,
      studioLabel: 'Quick Revision · 10-Yr Playbook',
      category: 'dsa',
      keywords: [t.title, 'learning tip', 'spaced repetition', 'senior'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 4,
    });
  });
  SENIOR_MASTERY_GUIDE.seniorPlaybook.interviewScripts.forEach((sc, i) => {
    docs.push({
      id: `sm-script:${i + 1}`,
      title: `Interview Script: ${sc.round}`,
      subtitle: 'Exact Opening, Clarify, Pushback & Closing',
      summary: sc.opening,
      studioLabel: 'Quick Revision · 10-Yr Playbook',
      category: 'dsa',
      keywords: [sc.round, 'interview script', 'communication', 'pushback'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });
  SENIOR_MASTERY_GUIDE.seniorPlaybook.ninetyDayPlan.forEach((ph, i) => {
    docs.push({
      id: `sm-90day:${i + 1}`,
      title: `90-Day Plan · ${ph.phase}: ${ph.focus}`,
      subtitle: 'Daily Cadence',
      summary: ph.daily,
      studioLabel: 'Quick Revision · 8-Week Plan',
      category: 'dsa',
      keywords: [ph.phase, ph.focus, '90 day plan', 'study schedule'],
      action: { type: 'hub-tab', view: 'revision', subSection: 'senior-playbook' },
      priority: 5,
    });
  });

  return docs;
}

let cachedStaticDocs: GlobalSearchDocument[] | null = null;
let cachedDefaultIndex: HybridGlobalSearchIndex | null = null;

export function getStaticSearchDocuments(): GlobalSearchDocument[] {
  if (!cachedStaticDocs) {
    cachedStaticDocs = buildStaticDocuments();
  }
  return cachedStaticDocs;
}

export function getGlobalSearchIndex(customProblems: CustomPattern28Problem[] = []): HybridGlobalSearchIndex {
  if (customProblems.length === 0) {
    if (!cachedDefaultIndex) {
      cachedDefaultIndex = new HybridGlobalSearchIndex(getStaticSearchDocuments());
    }
    return cachedDefaultIndex;
  }

  const customDocs: GlobalSearchDocument[] = customProblems.map((cp) => ({
    id: `custom:${cp.id}`,
    title: `${cp.title} (Custom Problem)`,
    subtitle: `${cp.difficulty} · ${cp.sourcePlatform ?? 'Custom'}`,
    summary: cp.keyIdea || cp.statement || 'User-added custom DSA problem.',
    studioLabel: 'Custom Problems',
    category: 'dsa',
    keywords: [...(cp.topics ?? []), cp.difficulty, 'custom', 'problem'],
    action: {
      type: 'solver-problem',
      title: cp.title,
      statement: cp.statement || cp.keyIdea,
      difficulty: cp.difficulty,
      topics: cp.topics,
    },
    priority: 8,
  }));

  return new HybridGlobalSearchIndex([...customDocs, ...getStaticSearchDocuments()]);
}
