import type { Studio } from './navigation';
import { CONSTRAINT_DRILLS } from '../quiz/data/constraintDrills';
import { RECURSION_PROBLEMS, BUILDING_BLOCKS_CHALLENGES } from '../recursion-lab/data/recursionLabData';
import { CALIBRATED_ALGORITHM_PROFILES } from '../visualizer/data/algorithmComplexityProfiles';
import {
  TOPIC_COMPLEXITY_PROFILES,
  RECURSION_LAB_COMPLEXITY_PROFILES,
} from '../visualizer/data/complexityComparisonData';
import { COIN_CHANGE_SRTBOT } from '../../data/academyResources';
import {
  AGENTIC_COMPARISON_MATRICES,
  AGENTIC_READINESS_CHECKLISTS,
} from '../../data/agenticAiMasterbook200Data';
import { AGENTIC_PILLARS } from '../../data/agenticAiMasterbookPart1';
import { VECTOR_DB_COMPARISON, HARNESS_LEH_TRIP_WORKFLOW } from '../../data/aiMlHarnessHandbookData';
import { AI_PHASE_DEEP_SPECS, AI_PATTERN_DEEP_SPECS } from '../../data/aiStudioDeepEnrichmentData';
import { RESIDUAL_LAYER_STEPS, ACL_DOC_CORPUS, WEIGHTS_OPS_QUIZ } from '../../data/aiWeightsAndOpsData';
import { ALGORITHM_LOGIC_BOARDS } from '../../data/algorithmLogicBoards';
import {
  MASTER_40_COMPLEXITY_PROFILES,
  MASTER_BESPOKE_UPGRADE_SPECS,
} from '../../data/algorithmMasterMetadata';
import { ALGORITHM_TUTOR_GUIDES } from '../../data/algorithmTutorGuides';
import { ALL_PRACTICE_CHALLENGES } from '../../data/algorithmsCatalog';
import { DOCKER_VM_VS_CONTAINER } from '../../data/backendDevopsHandbooksData';
import {
  MASTERBOOK_PHASES,
  ORDER_PLATFORM_CASE_STUDY,
  MASTERBOOK_REVISION_PLAN,
  ONE_DAY_FINAL_REVISION,
  MASTERBOOK_TOP_8_QUESTIONS,
  MASTERBOOK_COMMON_TRADEOFFS,
  INTERVIEW_READINESS_CHECKLIST,
} from '../../data/backendMasterbook30DaysData';
import {
  BOOKMYSHOW_ROLES,
  BOOKMYSHOW_FUNCTIONAL_REQUIREMENTS,
  BOOKMYSHOW_NON_FUNCTIONAL_REQUIREMENTS,
  BOOKMYSHOW_DEFAULT_CAPACITY,
  BOOKMYSHOW_STORAGE_BREAKDOWN,
  BOOKMYSHOW_USER_JOURNEY,
  BOOKMYSHOW_HLD_MERMAID,
  BOOKMYSHOW_TABLES,
  BOOKMYSHOW_REDIS_LUA_SNIPPET,
  BOOKMYSHOW_LOCK_JSON_EXAMPLE,
  BOOKMYSHOW_APIS,
  BOOKMYSHOW_KAFKA_TOPICS,
  BOOKMYSHOW_CACHE_TTL_TABLE,
  BOOKMYSHOW_FAILURE_MATRIX,
  BOOKMYSHOW_SECURITY_THREATS,
  BOOKMYSHOW_DEVOPS_STACK,
  BOOKMYSHOW_TRADEOFFS,
  BOOKMYSHOW_KPIS,
  BOOKMYSHOW_ENHANCEMENTS,
  BOOKMYSHOW_INTERVIEW_QA,
  BOOKMYSHOW_CHECKLIST_12,
} from '../../data/bookMyShowHandbookData';
import {
  SYSTEM_DESIGN_FUNDAMENTALS,
  CAPACITY_ESTIMATOR_PRESETS,
  UPI_DEEP_DIVE,
  FINAL_REVISION_CHECKLIST_9,
  FINAL_KEY_TAKEAWAYS,
  FINAL_NEXT_STEPS,
} from '../../data/caseStudies30MasterbookData';
import { CLOUD_CHAPTER_VISUAL_SPECS, AWS_VS_GCP_MERMAID } from '../../data/cloudDevVisualAnimationsData';
import {
  CLOUD_14_LAYER_MATRIX,
  DEPLOYMENT_6_PHASES,
  CORE_CLOUD_PRINCIPLES,
  ROLLOUT_PATTERNS,
  PRODUCTION_TEMPLATES,
} from '../../data/cloudFintechDeploymentData';
import {
  OSI_7_ENCAPSULATION_LAYERS,
  NETWORK_COMPARISON_MATRICES,
  NETWORK_CLI_PLAYBOOKS,
  SUBNET_PRESETS,
} from '../../data/computerNetworkingMasteryData';
import { DATA_ENG_AI_DB_TOPICS, HYBRID_RAG_QUERIES, HYBRID_RAG_CORPUS } from '../../data/dataEngAndAiDbData';
import {
  OUTAGE_SCENARIOS,
  DATABASE_MASTERY_QUIZ,
  STORAGE_ENGINE_COMPARISON,
  ISOLATION_LEVELS_MATRIX,
  EXPLAIN_BOTTLENECKS,
  STACK_CHEAT_SHEETS,
  PRODUCTION_CHECKLIST,
  CONTINUOUS_AI_TASKS,
  DYNAMO_VS_PG_COMPARISON,
} from '../../data/databaseInternalsData';
import {
  DATABASE_PARADIGMS,
  WORKLOAD_MATCHER_PRESETS,
  SQL_MASTERY_PATTERNS,
  SHARDING_STRATEGIES,
  STANDARD_DFD_BLUEPRINTS,
} from '../../data/databaseTaxonomyAndSqlData';
import { ARCHITECT_CONCEPTS, VISUAL_FLOW_SCENARIOS } from '../../data/databaseVisualData';
import {
  DB_OBJECT_AND_ASSOC_MODULES,
  DB_SCHEMA_DESIGN_TECHNIQUES,
  SQL_PROGRESSIVE_SCENARIOS,
} from '../../data/dbCompleteObjectsAndSchemaData';
import { DB_DEEP_GAP_VISUAL_TOPICS } from '../../data/dbDeepGapVisualTopicsData';
import { DB_QUERY_DATA_FLOW_SCENARIOS } from '../../data/dbQueryDataFlowData';
import { DESI_PRACTICAL_GUIDES } from '../../data/desiPracticalGuides';
import {
  CLI_OUTAGE_SCENARIOS,
  DEVOPS_CLOUD_MAPPING_MATRIX,
  ENVIRONMENT_PROGRESSION_STAGES,
  HYBRID_AIRGAPPED_BLUEPRINT,
  MASTER_DEVOPS_DFDS,
} from '../../data/devopsCloudCurriculumData';
import { DEVOPS_CLOUD_DEEP_TOPICS } from '../../data/devopsCloudDeepGapsData';
import {
  SECTION2_ENV_FIVE_PART,
  SECTION3_ROLLOUT_FIVE_PART,
  SECTION4_CLOUD_VS_INHOUSE_FIVE_PART,
  SECTION6_SIMULATOR_ENGINE_BLUEPRINTS,
} from '../../data/devopsMasterclassBlueprints';
import {
  CLOUD_DEV_CHAPTERS,
  DOCKER_BUILD_PROFILES,
  AWS_GCP_DEVELOPER_MAPPINGS,
} from '../../data/dockerK8sCloudDevTutorialData';
import { DSA28_COMPACT_REVISION_LIST } from '../../data/dsa28Patterns';
import { INFRA_NODE_CATALOG, FEATURE_MODULES } from '../../data/flightSimulatorData';
import {
  FOUNDATIONAL_MENTAL_MODEL,
  LEVEL0_MERMAID,
  LEVEL1_MERMAID,
  ASCII_MEMORY_LAYOUT,
  STORYBOARD_FRAMES,
  RUNTIME_VM_SPECS,
  POLYGLOT_IMPLEMENTATIONS,
} from '../../data/fullStackArchitectureData';
import {
  INFRA_ALGO_DEEP_SPECS,
  FRAMEWORK_DEEP_SPECS,
  POLYGLOT_DEEP_SPECS,
  AI_GPU_ARCHITECTURE_MERMAID,
  AI_GPU_DEEP_ALGORITHMS,
  STORAGE_DIAGNOSTICS_MERMAID,
  STORAGE_DEEP_ALGORITHMS,
} from '../../data/fullStackDeepEnrichmentData';
import {
  BENGALURU_WEATHER_WALKTHROUGH,
  HANDS_ON_ZOOM_LABS,
  AI_WEB_COMPARISON_ROWS,
  CRP_6_STAGES,
  INVERTED_INDEX_CORPUS,
} from '../../data/internetSearchAiWebData';
import { JAVA_PYTHON_MASTERY_LESSONS } from '../../data/javaPythonCodingMasteryData';
import {
  JAVA_TO_PYTHON_MODULES,
  CORE_FOUNDATION_CONCEPTS,
  CORE_LANGUAGE_VISUAL_FLOWS,
  CORE_PRACTICE_CHALLENGES,
  CORE_QUIZ_QUESTIONS,
} from '../../data/javaToPythonThinkingData';
import { STUDIO_KNOWLEDGE_PROFILES, BEGINNER_TO_ADVANCED_PATH } from '../../data/knowledgeLinkRegistry';
import {
  COLLECTION_MATRIX_ROWS,
  THREAD_FSM_NODES,
  THREAD_FSM_ACTIONS,
  CONCURRENCY_RUNTIME_SPECS,
} from '../../data/langCollectionsConcurrencyData';
import { LANG_CONCURRENCY_EXCEPTIONS_MODULES } from '../../data/langConcurrencyExceptionsData';
import { OOP_CODING_MODULES, CUSTOM_DS_BLUEPRINTS } from '../../data/langOopCustomDsData';
import {
  LANGUAGE_VISUAL_FLOWS,
  LANGUAGE_COMPARISON_PAIRS,
  LANGUAGE_MASTERY_QUIZ,
} from '../../data/languagesTutorialData';
import {
  CLIENT_TOKEN_STREAMING_STAGES,
  PLATFORM_COMPARISON_ROWS,
} from '../../data/llmFrontierArchitectureData';
import { MULTITHREADING_CONCURRENCY_SCENARIOS } from '../../data/multithreadingConcurrencyLabData';
import { NETWORKING_ADVANCED_DEPTH } from '../../data/networkingAdvancedDepthData';
import {
  PROCESS_STATES_7,
  VON_NEUMANN_STAGES,
  MODE_SHIFT_STEPS,
  PCB_ATTRIBUTES,
  OS_MASTERY_QUIZ,
} from '../../data/operatingSystemsData';
import { OS_MODULE_DESI_MODELS } from '../../data/osDesiMentalModelsData';
import {
  REAL_WORLD_BLUEPRINT_DEEP_SPECS,
  COMM_PROTOCOL_MERMAID_DFDS,
} from '../../data/realWorldBlueprintMermaidDfdData';
import { PLAYGROUND_ARCHITECTURE_EXPLANATIONS } from '../../data/realWorldPlaygroundBlueprints';
import { COMM_ARCHITECTURE_PRIMITIVES } from '../../data/realWorldSystemBlueprintsData';
import { SYSTEM_INTERNAL_BLUEPRINTS } from '../../data/runtimeAndInfraInternalsData';
import { SPRING_AI_2_ADVANCED_DEPTH } from '../../data/springAi2AdvancedDepthData';
import { SPRING_AI_2_UPGRADE_MATRIX } from '../../data/springAi2CurriculumData';
import {
  SQL_JOIN_SPECS,
  SQL_INTELLIGENCE_PRESETS,
  FAST_FETCH_TO_COMPRESS_STAGES,
} from '../../data/sqlMasteryIntelligenceData';
import {
  DATA_STRUCTURE_CARDS,
  ALGORITHM_FAMILIES,
  ALGORITHM_SELECTION_CHECKLIST,
  COMPLEXITY_REFERENCE_ROWS,
  CAPACITY_FORMULAS,
  CAPACITY_PRESETS,
  ESTIMATION_MISTAKES,
  INTERVIEW_7_STEPS,
  INTERVIEW_COMMUNICATION_CHECKLIST,
  FIVE_PASS_STUDY_METHOD,
  EXPLANATION_8_STEP_FRAMEWORK,
  MASTERY_LEVEL_CHECKPOINTS,
  ROADMAP_13_WEEKS,
  WEEKLY_LEARNING_LOOP,
  TOPIC_DOCUMENTATION_TEMPLATE_22,
  FINAL_DESIGN_REVIEW_CHECKLIST_12,
  RESOURCE_STUDY_TIPS,
  HANDBOOK_SCOPE_NOTE,
  ENGINEERING_GLOSSARY_16,
  OOP_DESIGN_PATTERNS_24,
} from '../../data/systemDesignHandbookData';
import { TOPIC_DESI_ENRICHMENTS } from '../../data/topicDesiEnrichments';
import { TOPIC_LOGIC_BOARDS } from '../../data/topicLogicBoards';
import { VERSION_EVOLUTION_TOPICS } from '../../data/versionEvolutionData';

// Some studios maintain a keyed lookup for teaching notes rather than a list.
function byKey(records: Record<string, unknown>) {
  return Object.entries(records).map(([id, data]) => ({
    title: id.replaceAll('-', ' '),
    ...(data as object),
    id,
  }));
}
export const supplement: [
  id: string,
  title: string,
  view: Studio,
  rows: readonly unknown[],
  mode?: string,
][] = [
  ['alg-guides', 'Algorithm study guides', 'algorithms', byKey(ALGORITHM_TUTOR_GUIDES)],
  ['alg-boards', 'Algorithm logic boards', 'algorithms', byKey(ALGORITHM_LOGIC_BOARDS)],
  ['alg-practice', 'Algorithm coding challenges', 'algorithms', byKey(ALL_PRACTICE_CHALLENGES)],
  ['alg-complexity', 'Recursive and iterative costs', 'algorithms', byKey(MASTER_40_COMPLEXITY_PROFILES)],
  ['alg-upgrades', 'From brute force to optimal', 'algorithms', byKey(MASTER_BESPOKE_UPGRADE_SPECS)],
  ['topic-boards', 'Topic logic boards', 'workspace', byKey(TOPIC_LOGIC_BOARDS)],
  ['topic-examples', 'DSA through analogies', 'workspace', TOPIC_DESI_ENRICHMENTS],
  ['pattern-revision', 'Pattern revision notes', 'workspace', DSA28_COMPACT_REVISION_LIST],
  ['data-structures', 'Data structure reference cards', 'workspace', DATA_STRUCTURE_CARDS],
  ['families', 'Algorithm families', 'workspace', ALGORITHM_FAMILIES],
  ['selection', 'Choosing an algorithm', 'workspace', ALGORITHM_SELECTION_CHECKLIST],
  ['complexity', 'Growth rates and examples', 'workspace', COMPLEXITY_REFERENCE_ROWS],
  [
    'coin-change',
    'Coin change walkthrough',
    'workspace',
    [{ title: 'Coin change srtbot', content: COIN_CHANGE_SRTBOT }],
  ],
  ['agent-tables', 'Agent comparisons', 'ai-engineering', AGENTIC_COMPARISON_MATRICES, 'agentic-200'],
  [
    'agent-readiness',
    'Agent readiness checklists',
    'ai-engineering',
    AGENTIC_READINESS_CHECKLISTS,
    'agentic-200',
  ],
  ['agent-pillars', 'Core ideas in agentic AI', 'ai-engineering', AGENTIC_PILLARS, 'agentic-200'],
  ['vector-db', 'Vector databases', 'ai-engineering', VECTOR_DB_COMPARISON, 'handbooks'],
  ['harness-example', 'Trip planning workflow', 'ai-engineering', HARNESS_LEH_TRIP_WORKFLOW, 'handbooks'],
  ['ai-depth', 'AI architecture deep dives', 'ai-engineering', byKey(AI_PHASE_DEEP_SPECS), 'ontology-dfd'],
  ['ai-patterns', 'AI pattern internals', 'ai-engineering', byKey(AI_PATTERN_DEEP_SPECS), 'patterns'],
  ['residual', 'Residual layers', 'ai-engineering', RESIDUAL_LAYER_STEPS, 'weights-ops'],
  ['permissions', 'Retrieval permissions example', 'ai-engineering', ACL_DOC_CORPUS, 'weights-ops'],
  ['weights-quiz', 'Model weights quiz', 'ai-engineering', WEIGHTS_OPS_QUIZ, 'weights-ops'],
  [
    'spring-depth',
    'Spring AI advanced internals',
    'ai-engineering',
    byKey(SPRING_AI_2_ADVANCED_DEPTH),
    'spring-ai-2',
  ],
  ['spring-matrix', 'Spring AI migration', 'ai-engineering', SPRING_AI_2_UPGRADE_MATRIX, 'spring-ai-2'],
  [
    'backend-review',
    'Backend revision and interview practice',
    'system-design',
    [
      { title: 'Masterbook phases', content: MASTERBOOK_PHASES },
      { title: 'Order platform case study', content: ORDER_PLATFORM_CASE_STUDY },
      { title: 'Masterbook revision plan', content: MASTERBOOK_REVISION_PLAN },
      { title: 'One day final revision', content: ONE_DAY_FINAL_REVISION },
      { title: 'Masterbook top 8 questions', content: MASTERBOOK_TOP_8_QUESTIONS },
      { title: 'Masterbook common tradeoffs', content: MASTERBOOK_COMMON_TRADEOFFS },
      { title: 'Interview readiness checklist', content: INTERVIEW_READINESS_CHECKLIST },
    ],
    'masterbook-30d',
  ],
  [
    'booking',
    'BookMyShow design lab',
    'system-design',
    [
      { title: 'Roles', content: BOOKMYSHOW_ROLES },
      { title: 'Functional requirements', content: BOOKMYSHOW_FUNCTIONAL_REQUIREMENTS },
      { title: 'Non functional requirements', content: BOOKMYSHOW_NON_FUNCTIONAL_REQUIREMENTS },
      { title: 'Default capacity', content: BOOKMYSHOW_DEFAULT_CAPACITY },
      { title: 'Storage breakdown', content: BOOKMYSHOW_STORAGE_BREAKDOWN },
      { title: 'User journey', content: BOOKMYSHOW_USER_JOURNEY },
      { title: 'Hld mermaid', content: BOOKMYSHOW_HLD_MERMAID },
      { title: 'Tables', content: BOOKMYSHOW_TABLES },
      { title: 'Redis lua snippet', content: BOOKMYSHOW_REDIS_LUA_SNIPPET },
      { title: 'Lock json example', content: BOOKMYSHOW_LOCK_JSON_EXAMPLE },
      { title: 'Apis', content: BOOKMYSHOW_APIS },
      { title: 'Kafka topics', content: BOOKMYSHOW_KAFKA_TOPICS },
      { title: 'Cache ttl table', content: BOOKMYSHOW_CACHE_TTL_TABLE },
      { title: 'Failure matrix', content: BOOKMYSHOW_FAILURE_MATRIX },
      { title: 'Security threats', content: BOOKMYSHOW_SECURITY_THREATS },
      { title: 'Devops stack', content: BOOKMYSHOW_DEVOPS_STACK },
      { title: 'Tradeoffs', content: BOOKMYSHOW_TRADEOFFS },
      { title: 'Kpis', content: BOOKMYSHOW_KPIS },
      { title: 'Enhancements', content: BOOKMYSHOW_ENHANCEMENTS },
      { title: 'Interview qa', content: BOOKMYSHOW_INTERVIEW_QA },
      { title: 'Checklist 12', content: BOOKMYSHOW_CHECKLIST_12 },
    ],
    'bookmyshow-lab',
  ],
  [
    'case-review',
    'Case study foundations and review',
    'system-design',
    [
      { title: 'System design fundamentals', content: SYSTEM_DESIGN_FUNDAMENTALS },
      { title: 'Capacity estimator presets', content: CAPACITY_ESTIMATOR_PRESETS },
      { title: 'Upi deep dive', content: UPI_DEEP_DIVE },
      { title: 'Final revision checklist 9', content: FINAL_REVISION_CHECKLIST_9 },
      { title: 'Final key takeaways', content: FINAL_KEY_TAKEAWAYS },
      { title: 'Final next steps', content: FINAL_NEXT_STEPS },
    ],
    'case-studies-30',
  ],
  [
    'estimation',
    'Capacity planning',
    'system-design',
    [
      { title: 'Capacity formulas', content: CAPACITY_FORMULAS },
      { title: 'Capacity presets', content: CAPACITY_PRESETS },
      { title: 'Estimation mistakes', content: ESTIMATION_MISTAKES },
    ],
    'handbook',
  ],
  [
    'study-plan',
    'Design interview preparation',
    'system-design',
    [
      { title: 'Interview 7 steps', content: INTERVIEW_7_STEPS },
      { title: 'Interview communication checklist', content: INTERVIEW_COMMUNICATION_CHECKLIST },
      { title: 'Five pass study method', content: FIVE_PASS_STUDY_METHOD },
      { title: 'Explanation 8 step framework', content: EXPLANATION_8_STEP_FRAMEWORK },
      { title: 'Mastery level checkpoints', content: MASTERY_LEVEL_CHECKPOINTS },
      { title: 'Roadmap 13 weeks', content: ROADMAP_13_WEEKS },
      { title: 'Weekly learning loop', content: WEEKLY_LEARNING_LOOP },
      { title: 'Topic documentation template 22', content: TOPIC_DOCUMENTATION_TEMPLATE_22 },
      { title: 'Final design review checklist 12', content: FINAL_DESIGN_REVIEW_CHECKLIST_12 },
      { title: 'Resource study tips', content: RESOURCE_STUDY_TIPS },
      { title: 'Handbook scope note', content: HANDBOOK_SCOPE_NOTE },
    ],
    'handbook',
  ],
  ['design-glossary', 'Engineering glossary', 'system-design', ENGINEERING_GLOSSARY_16, 'handbook'],
  [
    'stream',
    'Token streaming and platform comparison',
    'system-design',
    [
      { title: 'Client token streaming stages', content: CLIENT_TOKEN_STREAMING_STAGES },
      { title: 'Platform comparison rows', content: PLATFORM_COMPARISON_ROWS },
    ],
    'llm-internals',
  ],
  [
    'blueprint-depth',
    'Blueprint internals',
    'system-design',
    byKey(REAL_WORLD_BLUEPRINT_DEEP_SPECS),
    'real-world-interview',
  ],
  [
    'protocols',
    'Communication patterns',
    'system-design',
    COMM_ARCHITECTURE_PRIMITIVES,
    'real-world-interview',
  ],
  [
    'protocol-flows',
    'Protocol diagrams',
    'system-design',
    byKey(COMM_PROTOCOL_MERMAID_DFDS),
    'real-world-interview',
  ],
  [
    'playground-notes',
    'Traffic architecture walkthroughs',
    'system-design',
    byKey(PLAYGROUND_ARCHITECTURE_EXPLANATIONS),
    'playground',
  ],
  [
    'weather',
    'Weather request walkthrough',
    'system-design',
    BENGALURU_WEATHER_WALKTHROUGH,
    'internet-search-ai',
  ],
  ['zoom', 'Hands-on web labs', 'system-design', HANDS_ON_ZOOM_LABS, 'internet-search-ai'],
  [
    'web-ai',
    'Search, AI and browser rendering',
    'system-design',
    [
      { title: 'Ai web comparison rows', content: AI_WEB_COMPARISON_ROWS },
      { title: 'Crp 6 stages', content: CRP_6_STAGES },
      { title: 'Inverted index corpus', content: INVERTED_INDEX_CORPUS },
    ],
    'internet-search-ai',
  ],
  [
    'net-depth',
    'Network internals',
    'system-design',
    byKey(NETWORKING_ADVANCED_DEPTH),
    'networking-lan-wan-vpn',
  ],
  [
    'network-tools',
    'Network tools and comparisons',
    'system-design',
    [
      { title: 'Osi 7 encapsulation layers', content: OSI_7_ENCAPSULATION_LAYERS },
      { title: 'Network comparison matrices', content: NETWORK_COMPARISON_MATRICES },
      { title: 'Network cli playbooks', content: NETWORK_CLI_PLAYBOOKS },
      { title: 'Subnet presets', content: SUBNET_PRESETS },
    ],
    'networking-lan-wan-vpn',
  ],
  ['cloud-layer', 'Cloud service layers', 'system-design', CLOUD_14_LAYER_MATRIX, 'cloud-fintech-blueprints'],
  ['cloud-phase', 'Deployment phases', 'system-design', DEPLOYMENT_6_PHASES, 'cloud-fintech-blueprints'],
  [
    'cloud-examples',
    'Cloud deployments and examples',
    'system-design',
    [
      { title: 'Core cloud principles', content: CORE_CLOUD_PRINCIPLES },
      { title: 'Rollout patterns', content: ROLLOUT_PATTERNS },
      { title: 'Production templates', content: PRODUCTION_TEMPLATES },
    ],
    'cloud-fintech-blueprints',
  ],
  ['java-python', 'Java and Python mastery', 'languages', JAVA_PYTHON_MASTERY_LESSONS],
  ['java-thinking', 'Moving from Java to Python', 'languages', JAVA_TO_PYTHON_MODULES],
  ['language-flows', 'Language diagrams', 'languages', LANGUAGE_VISUAL_FLOWS],
  ['language-pairs', 'Language comparisons', 'languages', LANGUAGE_COMPARISON_PAIRS],
  ['language-quiz', 'Language quiz', 'languages', LANGUAGE_MASTERY_QUIZ],
  ['core', 'Language fundamentals', 'languages', CORE_FOUNDATION_CONCEPTS],
  [
    'core-exercises',
    'Core exercises and diagrams',
    'languages',
    [
      { title: 'Core language visual flows', content: CORE_LANGUAGE_VISUAL_FLOWS },
      { title: 'Core practice challenges', content: CORE_PRACTICE_CHALLENGES },
      { title: 'Core quiz questions', content: CORE_QUIZ_QUESTIONS },
    ],
  ],
  ['concurrency', 'Concurrency and exceptions', 'languages', LANG_CONCURRENCY_EXCEPTIONS_MODULES],
  ['threads', 'Multithreading lab', 'languages', MULTITHREADING_CONCURRENCY_SCENARIOS],
  [
    'collections',
    'Collections and thread states',
    'languages',
    [
      { title: 'Collection matrix rows', content: COLLECTION_MATRIX_ROWS },
      { title: 'Thread fsm nodes', content: THREAD_FSM_NODES },
      { title: 'Thread fsm actions', content: THREAD_FSM_ACTIONS },
      { title: 'Concurrency runtime specs', content: CONCURRENCY_RUNTIME_SPECS },
    ],
  ],
  ['oop', 'Object-oriented coding', 'languages', OOP_CODING_MODULES],
  ['custom', 'Building data structures', 'languages', CUSTOM_DS_BLUEPRINTS],
  ['evolution', 'Language evolution', 'languages', VERSION_EVOLUTION_TOPICS],
  ['oop-design', 'Object design patterns', 'ood', OOP_DESIGN_PATTERNS_24],
  ['runtime', 'Runtime and infrastructure', 'full-stack', SYSTEM_INTERNAL_BLUEPRINTS],
  ['runtime-depth', 'Infrastructure algorithms', 'full-stack', byKey(INFRA_ALGO_DEEP_SPECS)],
  ['framework-depth', 'Framework internals', 'full-stack', byKey(FRAMEWORK_DEEP_SPECS)],
  ['polyglot', 'Comparing language stacks', 'full-stack', byKey(POLYGLOT_DEEP_SPECS)],
  [
    'stack-flow',
    'From request to storage',
    'full-stack',
    [
      { title: 'Foundational mental model', content: FOUNDATIONAL_MENTAL_MODEL },
      { title: 'Level0 mermaid', content: LEVEL0_MERMAID },
      { title: 'Level1 mermaid', content: LEVEL1_MERMAID },
      { title: 'Ascii memory layout', content: ASCII_MEMORY_LAYOUT },
      { title: 'Storyboard frames', content: STORYBOARD_FRAMES },
      { title: 'Runtime vm specs', content: RUNTIME_VM_SPECS },
      { title: 'Polyglot implementations', content: POLYGLOT_IMPLEMENTATIONS },
      { title: 'Ai gpu architecture mermaid', content: AI_GPU_ARCHITECTURE_MERMAID },
      { title: 'Ai gpu deep algorithms', content: AI_GPU_DEEP_ALGORITHMS },
      { title: 'Storage diagnostics mermaid', content: STORAGE_DIAGNOSTICS_MERMAID },
      { title: 'Storage deep algorithms', content: STORAGE_DEEP_ALGORITHMS },
    ],
  ],
  ['os-state', 'Process states', 'os-internals', PROCESS_STATES_7],
  [
    'os-hardware',
    'Processor, memory and execution modes',
    'os-internals',
    [
      { title: 'Von neumann stages', content: VON_NEUMANN_STAGES },
      { title: 'Mode shift steps', content: MODE_SHIFT_STEPS },
      { title: 'Pcb attributes', content: PCB_ATTRIBUTES },
    ],
  ],
  ['os-model', 'Operating systems through analogies', 'os-internals', byKey(OS_MODULE_DESI_MODELS)],
  ['os-quiz', 'Operating systems quiz', 'os-internals', OS_MASTERY_QUIZ],
  ['data-eng', 'Data engineering and AI databases', 'db-internals', DATA_ENG_AI_DB_TOPICS],
  ['db-outage', 'Database outage scenarios', 'db-internals', OUTAGE_SCENARIOS],
  ['db-engines', 'Database families', 'db-internals', DATABASE_PARADIGMS],
  ['db-architecture', 'Database architecture', 'db-internals', ARCHITECT_CONCEPTS],
  ['db-objects', 'Database objects and associations', 'db-internals', DB_OBJECT_AND_ASSOC_MODULES],
  ['db-design', 'Database design techniques', 'db-internals', DB_SCHEMA_DESIGN_TECHNIQUES],
  ['db-deep', 'Database internals diagrams', 'db-internals', DB_DEEP_GAP_VISUAL_TOPICS],
  ['db-flow', 'Query flow examples', 'db-internals', DB_QUERY_DATA_FLOW_SCENARIOS],
  ['db-diagrams', 'Visual flow scenarios', 'db-internals', VISUAL_FLOW_SCENARIOS],
  ['sql-scenarios', 'Progressive SQL exercises', 'db-internals', SQL_PROGRESSIVE_SCENARIOS],
  ['sql-joins', 'SQL joins in detail', 'db-internals', SQL_JOIN_SPECS],
  ['db-quiz', 'Database quiz', 'db-internals', DATABASE_MASTERY_QUIZ],
  [
    'db-lab',
    'Database lab reference',
    'db-internals',
    [
      { title: 'Hybrid rag queries', content: HYBRID_RAG_QUERIES },
      { title: 'Hybrid rag corpus', content: HYBRID_RAG_CORPUS },
      { title: 'Storage engine comparison', content: STORAGE_ENGINE_COMPARISON },
      { title: 'Isolation levels matrix', content: ISOLATION_LEVELS_MATRIX },
      { title: 'Explain bottlenecks', content: EXPLAIN_BOTTLENECKS },
      { title: 'Stack cheat sheets', content: STACK_CHEAT_SHEETS },
      { title: 'Production checklist', content: PRODUCTION_CHECKLIST },
      { title: 'Continuous ai tasks', content: CONTINUOUS_AI_TASKS },
      { title: 'Dynamo vs pg comparison', content: DYNAMO_VS_PG_COMPARISON },
      { title: 'Workload matcher presets', content: WORKLOAD_MATCHER_PRESETS },
      { title: 'Sql mastery patterns', content: SQL_MASTERY_PATTERNS },
      { title: 'Sharding strategies', content: SHARDING_STRATEGIES },
      { title: 'Standard dfd blueprints', content: STANDARD_DFD_BLUEPRINTS },
      { title: 'Sql intelligence presets', content: SQL_INTELLIGENCE_PRESETS },
      { title: 'Fast fetch to compress stages', content: FAST_FETCH_TO_COMPRESS_STAGES },
    ],
  ],
  ['cloud-chapters', 'Cloud developer handbook', 'devops-cloud', CLOUD_DEV_CHAPTERS],
  ['cloud-diagrams', 'Cloud architecture visuals', 'devops-cloud', byKey(CLOUD_CHAPTER_VISUAL_SPECS)],
  ['cloud-depth', 'Advanced DevOps', 'devops-cloud', DEVOPS_CLOUD_DEEP_TOPICS],
  ['outages', 'Command line incident exercises', 'devops-cloud', CLI_OUTAGE_SCENARIOS],
  [
    'cloud-exercises',
    'Cloud comparisons and rollouts',
    'devops-cloud',
    [
      { title: 'Devops cloud mapping matrix', content: DEVOPS_CLOUD_MAPPING_MATRIX },
      { title: 'Environment progression stages', content: ENVIRONMENT_PROGRESSION_STAGES },
      { title: 'Hybrid airgapped blueprint', content: HYBRID_AIRGAPPED_BLUEPRINT },
      { title: 'Master devops dfds', content: MASTER_DEVOPS_DFDS },
      { title: 'Section2 env five part', content: SECTION2_ENV_FIVE_PART },
      { title: 'Section3 rollout five part', content: SECTION3_ROLLOUT_FIVE_PART },
      { title: 'Section4 cloud vs inhouse five part', content: SECTION4_CLOUD_VS_INHOUSE_FIVE_PART },
      { title: 'Section6 simulator engine blueprints', content: SECTION6_SIMULATOR_ENGINE_BLUEPRINTS },
      { title: 'Docker build profiles', content: DOCKER_BUILD_PROFILES },
      { title: 'Aws gcp developer mappings', content: AWS_GCP_DEVELOPER_MAPPINGS },
      { title: 'Aws vs gcp mermaid', content: AWS_VS_GCP_MERMAID },
      { title: 'Docker vm vs container', content: DOCKER_VM_VS_CONTAINER },
    ],
  ],
  [
    'sim-tools',
    'Simulator components',
    'flight-simulator',
    [
      { title: 'Infra node catalog', content: INFRA_NODE_CATALOG },
      { title: 'Feature modules', content: FEATURE_MODULES },
    ],
  ],
  ['practical', 'Everyday walkthroughs', 'knowledge-engine', byKey(DESI_PRACTICAL_GUIDES)],
  [
    'learning',
    'Studio learning paths',
    'knowledge-engine',
    [
      { title: 'Studio knowledge profiles', content: STUDIO_KNOWLEDGE_PROFILES },
      { title: 'Beginner to advanced path', content: BEGINNER_TO_ADVANCED_PATH },
    ],
  ],
  ['recursion', 'Recursion traces', 'workspace', byKey(RECURSION_PROBLEMS)],
  ['blocks', 'Recursion challenges', 'workspace', BUILDING_BLOCKS_CHALLENGES],
  ['constraints', 'Constraint drills', 'workspace', CONSTRAINT_DRILLS],
  ['topic-costs', 'Topic cost comparisons', 'workspace', byKey(TOPIC_COMPLEXITY_PROFILES)],
  ['recursion-costs', 'Recursion cost comparisons', 'workspace', byKey(RECURSION_LAB_COMPLEXITY_PROFILES)],
  ['alg-costs', 'Algorithm cost comparisons', 'algorithms', byKey(CALIBRATED_ALGORITHM_PROFILES)],
];
