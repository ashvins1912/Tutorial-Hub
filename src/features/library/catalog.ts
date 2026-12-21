import { supplement } from './supplement';
import {
  getCanonicalFallbackBundle,
  type CanonicalBundlePayloadMap,
  type ContentBundleKey,
} from '../../data/canonicalDataRegistry';
import { AI_ENGINEERING_CURRICULUM } from '../ai-academy/data/aiEngineeringCurriculum';
import { MASTER_INTERVIEW_PROBLEM_ADDITIONS } from '../../../shared/masterInterviewInventory';
import { BIG_TECH_36_PROBLEMS } from '../../../server/seed/bigTechTopicSeed';
import { curriculum } from './designCurriculum';
import { phases } from './microservicesCurriculum';
import { studios, type Subject, type Studio } from './navigation';
import {
  DSA_HANDWRITTEN_TRACKS,
  EVERYDAY_INDIAN_DSA_ANALOGIES,
} from '../../data/dsaHandwrittenQuickNotesData';
import { ALL_20_CODING_PATTERNS, KARUMANCHI_CHAPTER_NOTES } from '../../data/dsaLineByLineMasteryData';
import { DP_GUIDED_LESSONS } from '../../data/dpGuidedLessons';
import { DP_PRACTICE_PROBLEMS } from '../../data/dpPracticeProblems';
import { THIRTY_CASE_STUDIES } from '../../data/caseStudies30MasterbookData';
import { MASTERBOOK_30_DAYS } from '../../data/backendMasterbook30DaysData';
import { SYSTEM_DESIGN_MERMAID_BLUEPRINTS } from '../../data/systemDesignMermaidFlowsData';
import { REAL_WORLD_SYSTEM_BLUEPRINTS } from '../../data/realWorldSystemBlueprintsData';
import { SYSTEM_DFD_PATTERNS } from '../../data/systemDfdLibraryData';
import { SYSTEM_DESIGN_MOCK_INTERVIEWS } from '../../data/systemDesignMockInterviewData';
import {
  HANDBOOK_CASE_STUDIES_10,
  HLD_BUILDING_BLOCKS_18,
  ARCHITECTURAL_PATTERNS_12,
  REFERENCE_LIBRARY_22,
  HANDBOOK_TOPIC_ENRICHMENTS,
} from '../../data/systemDesignHandbookData';
import { SYSTEM_DESIGN_30_CONCEPTS, EDA_HANDBOOK_CHAPTERS } from '../../data/eventDrivenAnd30ConceptsData';
import { FRONTIER_LLM_PLATFORMS, LLM_INTERNAL_ALGORITHMS } from '../../data/llmFrontierArchitectureData';
import { SPRING_AI_2_MODULES } from '../../data/springAi2CurriculumData';
import { AGENTIC_CHAPTERS_20, AGENTIC_QA_200 } from '../../data/agenticAiMasterbook200Data';
import {
  ML_12_ALGORITHMS_NOTES,
  TRANSFORMER_LLM_NOTES,
  RAG_AND_SPRING_AI_NOTES,
  HARNESS_ENGINEERING_NOTES,
} from '../../data/aiMlHarnessHandbookData';
import {
  WEIGHT_DOMAIN_SPECTRUM,
  KNOWLEDGE_CIRCUIT_CASES,
  LANG_STACK_TOOLS,
} from '../../data/aiWeightsAndOpsData';
import { LANGUAGE_CONCEPTS, LANGUAGE_PRACTICE_CHALLENGES } from '../../data/languagesTutorialData';
import {
  BACKEND_FRAMEWORKS,
  FAILURE_MODE_RUNBOOKS,
  LLM_INFERENCE_ENGINES,
} from '../../data/fullStackArchitectureData';
import {
  SPRING_JPA_CHAPTERS,
  NODEJS_INTERNALS_CHAPTERS,
  DOCKER_HANDBOOK_CHAPTERS,
} from '../../data/backendDevopsHandbooksData';
import { WEB_LIFECYCLE_5_PARTS } from '../../data/internetSearchAiWebData';
import { NETWORK_8_MODULES } from '../../data/computerNetworkingMasteryData';
import { OS_DEFINITION_LENSES, OS_TYPE_PROFILES, MEMORY_PROBLEM_BANK } from '../../data/operatingSystemsData';
import { DB_NAMED_ALGORITHMS } from '../../data/dbNamedAlgorithmsArchitectureData';
import {
  QUERY_PIPELINE_STAGES,
  JOIN_ALGORITHMS,
  SQL_PLAYGROUND_PRESETS,
} from '../../data/databaseInternalsData';
import { SQL_COMPLETE_REFERENCE } from '../../data/sqlMasteryIntelligenceData';
import { SDLC_PIPELINE_MODULES, DEPLOYMENT_STRATEGIES } from '../../data/devopsCloudCurriculumData';
import { DOMAIN_CLOUD_BLUEPRINTS } from '../../data/cloudFintechDeploymentData';
import { DOMAIN_TEMPLATES } from '../../data/flightSimulatorData';
import { DESI_MENTAL_MODEL_TOPICS } from '../../data/desiMentalModelsData';
import { SENIOR_MASTERY_GUIDE } from '../../data/seniorMasteryGuide';
import { books } from '../start/books';
import { lessons } from '../start/lessons';

export type Entry = { id: string; title: string; subtitle: string; data: unknown };
export type Collection = {
  id: string;
  title: string;
  view: Studio;
  subject: Subject;
  mode?: string;
  entries: Entry[];
  bundle?: ContentBundleKey;
};
type Course = [title: string, view: Studio, mode?: string];
const bundles: Record<ContentBundleKey, Course> = {
  'dsa-complete-lessons': ['Complete DSA course', 'workspace'],
  'complete-dsa-roadmap': ['DSA mastery roadmap', 'workspace'],
  'curriculum-topics': ['Curriculum workbench', 'workspace'],
  'algorithms-catalog': ['Algorithm visualizations', 'algorithms'],
  'dsa-28-patterns': ['Pattern families & problems', 'pattern-forge'],
  'interactive-problems': ['Classic problem labs', 'workspace', 'classic-lab'],
  'shared-topic-academy': ['Topic academy', 'workspace'],
  'academy-resources': ['Templates & references', 'workspace'],
  'master-73-roadmap': ['Algorithm roadmap', 'algorithms'],
  'algorithm-power-combos': ['Combining algorithms', 'algorithms'],
  'curriculum-patterns': ['Curriculum patterns', 'workspace'],
  'curated-interview-bank': ['Curated interview bank', 'workspace'],
  'product-company-bank': ['Product company bank', 'roadmap', 'product-master'],
  'high-roi-45': ['High ROI problems', 'roadmap', 'highroi45'],
  'leetcode-75': ['LeetCode 75', 'roadmap'],
  'top-interview-100': ['Top interview 100', 'roadmap'],
  'matrix-problems': ['Matrix problems', 'workspace'],
  'pattern-drill-scenarios': ['Recognition drills', 'pattern-forge'],
  'solver-strategies': ['Problem-solving strategies', 'solver'],
  'system-design-blueprints': ['Live playground blueprints', 'system-design', 'playground'],
  'system-design-components': ['Architecture components', 'system-design', 'playground'],
  'system-design-scenarios': ['System scenarios', 'system-design', 'builder'],
  'system-design-roadmap': ['System design roadmap', 'system-design', 'roadmap'],
  'ngram-fuzzy-catalog': ['Fuzzy search', 'fuzzy-search'],
  'ood-principles-catalog': ['Object design', 'ood'],
  'ai-engineering-phases': ['AI engineering phases', 'ai-engineering', 'ontology-dfd'],
};
export const fieldName = (s: string) =>
  s
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
function firstText(row: Record<string, unknown>, fields: string[]) {
  for (const key of fields) if (typeof row[key] === 'string' && row[key]) return row[key] as string;
  return '';
}
export function titleOf(row: Record<string, unknown>) {
  return firstText(row, [
    'title',
    'name',
    'topicTitle',
    'question',
    'label',
    'heading',
    'topic',
    'term',
    'shortTitle',
    'concept',
    'companyTier',
    'structure',
    'framework',
    'pattern',
    'domain',
    'prompt',
    'problem',
    'scenario',
    'command',
    'description',
    'text',
    'patternTitle',
    'area',
    'dimension',
    'axis',
    'signal',
    'phase',
    'capability',
    'queryText',
    'feature',
    'layer',
    'complexity',
    'commandLabel',
    'topicBadge',
    'task',
    'field',
    'shortLabel',
  ]);
}
function entries(rows: readonly unknown[]): Entry[] {
  const used = new Set<string>();
  return rows.map((data, i) => {
    if (typeof data === 'string') return { id: String(i + 1), title: data, subtitle: '', data };
    const row = (data ?? {}) as Record<string, unknown>;
    const base = String(
      row.id ?? row.slug ?? row.number ?? row.day ?? row.patternId ?? row.topicId ?? row.type ?? i + 1,
    );
    let id = base;
    for (let k = 2; used.has(id); k++) id = base + '-' + k;
    used.add(id);
    const title = titleOf(row) || fieldName(base);
    const subtitle = firstText(row, [
      'subtitle',
      'tagline',
      'promise',
      'summary',
      'why',
      'description',
      'goal',
      'outcome',
      'mentalModel',
      'coreOutcome',
      'whatItIs',
      'level',
      'difficulty',
      'category',
    ]);
    return { id, title, subtitle: title === subtitle ? '' : subtitle, data };
  });
}
export function buildLibrary(hydrated: Partial<CanonicalBundlePayloadMap> = {}) {
  const all: Collection[] = [];
  function add(
    id: string,
    title: string,
    view: Studio,
    rows: readonly unknown[],
    mode?: string,
    bundle?: ContentBundleKey,
    subject = studios[view][0],
  ) {
    all.push({ id, title, view, subject, entries: entries(rows), mode, bundle });
  }
  // Keep every part of each bundle, including checklists and related problem banks.
  for (const key of Object.keys(bundles) as ContentBundleKey[]) {
    const [title, view, mode] = bundles[key];
    const data = hydrated[key] ?? getCanonicalFallbackBundle(key);
    if (Array.isArray(data)) add(key, title, view, data, mode, key);
    else
      for (const [part, rows] of Object.entries(data)) {
        if (!Array.isArray(rows)) continue;
        const name =
          (part === 'lessons' && key === 'dsa-complete-lessons') ||
          (key === 'complete-dsa-roadmap' && part === 'topics')
            ? title
            : title + ' · ' + fieldName(part);
        add(key + '.' + part, name, view, rows, mode, key);
      }
  }
  add('interviews', 'Python interview practice', 'workspace', MASTER_INTERVIEW_PROBLEM_ADDITIONS);
  add('big-tech', 'Big tech interviews', 'roadmap', BIG_TECH_36_PROBLEMS, 'bigtech48');
  add('handwritten', 'Handwritten DSA notes', 'roadmap', DSA_HANDWRITTEN_TRACKS);
  add('analogies', 'DSA through everyday examples', 'roadmap', EVERYDAY_INDIAN_DSA_ANALOGIES);
  add('line-by-line', 'Coding patterns line by line', 'roadmap', ALL_20_CODING_PATTERNS);
  add('karumanchi', 'Karumanchi chapter notes', 'roadmap', KARUMANCHI_CHAPTER_NOTES);
  add('dp-lessons', 'Dynamic programming lessons', 'workspace', DP_GUIDED_LESSONS);
  add('dp-practice', 'Dynamic programming problems', 'workspace', DP_PRACTICE_PROBLEMS);
  const design = (id: string, title: string, rows: readonly unknown[], mode: string) =>
    add(id, title, 'system-design', rows, mode);
  design(
    'design-course',
    'System design academy',
    curriculum.flatMap((c) =>
      c.topics.map((t) => ({
        ...t,
        ...HANDBOOK_TOPIC_ENRICHMENTS[t.id],
        category: c.title,
        categoryId: c.id,
      })),
    ),
    'academy',
  );
  design('case-studies', 'Real-world case studies', THIRTY_CASE_STUDIES, 'case-studies-30');
  design('backend-days', '30-day backend masterbook', MASTERBOOK_30_DAYS, 'masterbook-30d');
  design('system-concepts', 'System design concepts', SYSTEM_DESIGN_30_CONCEPTS, 'handbook');
  design('system-architectures', 'Architecture diagrams', SYSTEM_DESIGN_MERMAID_BLUEPRINTS, 'mermaid-flows');
  design('system-real', 'Real-world blueprints', REAL_WORLD_SYSTEM_BLUEPRINTS, 'real-world-interview');
  design('system-dfd', 'Data flow patterns', SYSTEM_DFD_PATTERNS, 'dfd-simulator');
  design('system-interview', 'Mock interviews', SYSTEM_DESIGN_MOCK_INTERVIEWS, 'real-world-interview');
  design('handbook-cases', 'Handbook case studies', HANDBOOK_CASE_STUDIES_10, 'handbook');
  design('hld', 'High-level design building blocks', HLD_BUILDING_BLOCKS_18, 'handbook');
  design('architecture-patterns', 'Architecture patterns', ARCHITECTURAL_PATTERNS_12, 'handbook');
  design('reading', 'Design reference library', REFERENCE_LIBRARY_22, 'handbook');
  design('event-driven', 'Event-driven architecture', EDA_HANDBOOK_CHAPTERS, 'handbook');
  design('llm-platforms', 'Model platforms', FRONTIER_LLM_PLATFORMS, 'llm-internals');
  design('llm-internals', 'LLM algorithms', LLM_INTERNAL_ALGORITHMS, 'llm-internals');
  add(
    'microservices',
    'Microservices academy',
    'microservices',
    phases.flatMap((p) => p.lessons.map((l) => ({ ...l, phase: p.title }))),
  );
  for (const phase of AI_ENGINEERING_CURRICULUM) {
    add(
      'academy-' + phase.id,
      phase.title,
      'ai-academy',
      phase.modules.flatMap((m) =>
        m.lessons.map((l) => ({ ...l, module: m.title, moduleOutcome: m.outcome, phase: phase.id })),
      ),
    );
  }
  add('spring', 'Spring AI modules', 'ai-engineering', SPRING_AI_2_MODULES, 'spring-ai-2');
  add('agents', 'Agentic AI chapters', 'ai-engineering', AGENTIC_CHAPTERS_20, 'agentic-200');
  add('agent-qa', 'Agentic AI questions', 'ai-engineering', AGENTIC_QA_200, 'agentic-200');
  add('ml', 'Machine learning algorithms', 'ai-engineering', ML_12_ALGORITHMS_NOTES, 'handbooks');
  add('transformers', 'Transformers & language models', 'ai-engineering', TRANSFORMER_LLM_NOTES, 'handbooks');
  add('retrieval', 'Retrieval & Spring AI', 'ai-engineering', RAG_AND_SPRING_AI_NOTES, 'handbooks');
  add('harness', 'Harness engineering', 'ai-engineering', HARNESS_ENGINEERING_NOTES, 'handbooks');
  add('weights', 'How model weights work', 'ai-engineering', WEIGHT_DOMAIN_SPECTRUM, 'weights-ops');
  add('circuits', 'Knowledge circuits', 'ai-engineering', KNOWLEDGE_CIRCUIT_CASES, 'weights-ops');
  add('model-tools', 'AI tools', 'ai-engineering', LANG_STACK_TOOLS, 'weights-ops');
  add('masterbooks', 'PDF masterbooks', 'ai-engineering', books);
  add('languages', 'Language concepts', 'languages', LANGUAGE_CONCEPTS);
  add('language-practice', 'Language exercises', 'languages', LANGUAGE_PRACTICE_CHALLENGES);
  add('backend', 'Backend frameworks', 'full-stack', BACKEND_FRAMEWORKS);
  add('spring-jpa', 'Spring & JPA', 'full-stack', SPRING_JPA_CHAPTERS);
  add('node', 'Node.js internals', 'full-stack', NODEJS_INTERNALS_CHAPTERS);
  add('browser', 'Web request lifecycle', 'full-stack', WEB_LIFECYCLE_5_PARTS);
  add('runbooks', 'Failure diagnosis', 'full-stack', FAILURE_MODE_RUNBOOKS);
  add('inference', 'Inference engines', 'full-stack', LLM_INFERENCE_ENGINES);
  add(
    'networking',
    'Computer networks',
    'full-stack',
    NETWORK_8_MODULES,
    undefined,
    undefined,
    'infrastructure',
  );
  add('os', 'Operating system fundamentals', 'os-internals', OS_DEFINITION_LENSES);
  add('os-types', 'Types of operating systems', 'os-internals', OS_TYPE_PROFILES);
  add('memory', 'Memory problems', 'os-internals', MEMORY_PROBLEM_BANK);
  add('database', 'Database algorithms', 'db-internals', DB_NAMED_ALGORITHMS);
  add('pipeline', 'Query pipeline', 'db-internals', QUERY_PIPELINE_STAGES);
  add('join', 'Join algorithms', 'db-internals', JOIN_ALGORITHMS);
  add('sql', 'SQL reference', 'db-internals', SQL_COMPLETE_REFERENCE);
  add('sql-lab', 'SQL playground', 'db-internals', SQL_PLAYGROUND_PRESETS);
  add('delivery', 'Software delivery', 'devops-cloud', SDLC_PIPELINE_MODULES);
  add('deployments', 'Deployment strategies', 'devops-cloud', DEPLOYMENT_STRATEGIES);
  add('containers', 'Docker handbook', 'devops-cloud', DOCKER_HANDBOOK_CHAPTERS);
  add('cloud', 'Cloud blueprints', 'devops-cloud', DOMAIN_CLOUD_BLUEPRINTS);
  add('simulation', 'Release scenarios', 'flight-simulator', DOMAIN_TEMPLATES);
  add('mental-models', 'Desi mental models', 'revision', DESI_MENTAL_MODEL_TOPICS);
  add('basics', 'Beginner lessons', 'revision', lessons);
  add('senior-topics', 'Complete DSA guide topics', 'roadmap', SENIOR_MASTERY_GUIDE.topics, 'senior-guide');
  add('senior-problems', 'Top-450 interview bank', 'roadmap', SENIOR_MASTERY_GUIDE.problemBank, 'senior-guide');
  add('senior-keywords', 'Keyword-to-pattern decoder', 'revision', SENIOR_MASTERY_GUIDE.keywordDecoder);
  add('senior-brute-force', 'Brute-force optimization playbook', 'revision', SENIOR_MASTERY_GUIDE.bruteForcePlaybook);
  add('senior-custom-ds', 'Custom data structures', 'languages', SENIOR_MASTERY_GUIDE.customDataStructures);
  add('senior-java-toolkit', 'Java interview toolkit', 'languages', SENIOR_MASTERY_GUIDE.javaToolkit);
  add('senior-sd-core', 'Senior system design core', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.coreTopics, 'senior-core-playbook');
  add('senior-sd-apps', '15 real-world architectures', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.realWorldApps, 'senior-15-apps');
  add('senior-db-qa', 'Senior database Q&A', 'db-internals', SENIOR_MASTERY_GUIDE.dbGuide.seniorDbQuestions);
  add('senior-sql-cookbook', 'SQL optimization cookbook', 'db-internals', SENIOR_MASTERY_GUIDE.dbGuide.sqlCookbook);
  add('senior-study-plan', '8-week mastery plan', 'revision', SENIOR_MASTERY_GUIDE.studyPlan);
  add('senior-cheat-sheet', 'Master pattern cheat sheet', 'roadmap', SENIOR_MASTERY_GUIDE.cheatSheet, 'senior-guide');
  add('senior-big-o', 'Big-O growth reference', 'revision', SENIOR_MASTERY_GUIDE.bigOChart);
  add('senior-constraints', 'Constraint-to-algorithm table', 'revision', SENIOR_MASTERY_GUIDE.constraintsTable);
  add('senior-sd-framework', 'System design 6-step framework', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.interviewFramework, 'senior-core-playbook');
  add('senior-sd-numbers', 'System design latency & scale numbers', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.estimationNumbers, 'senior-core-playbook');
  add('senior-sd-formulas', 'System design estimation formulas', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.estimationFormulas, 'senior-core-playbook');
  add('senior-sd-tradeoffs', 'System design tradeoff matrix', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.tradeoffMatrix, 'senior-core-playbook');
  add('senior-sd-redflags', 'System design senior red flags', 'system-design', SENIOR_MASTERY_GUIDE.systemDesign.seniorRedFlags, 'senior-core-playbook');
  add('senior-sql-order', 'SQL logical execution order', 'db-internals', SENIOR_MASTERY_GUIDE.dbGuide.sqlExecutionOrder);
  add('senior-sql-patterns', 'SQL query patterns', 'db-internals', SENIOR_MASTERY_GUIDE.dbGuide.sqlQueryPatterns);
  add('senior-sql-antipatterns', 'SQL anti-patterns', 'db-internals', SENIOR_MASTERY_GUIDE.dbGuide.sqlAntiPatterns);
  add('senior-db-explain', 'EXPLAIN ANALYZE walkthrough', 'db-internals', [SENIOR_MASTERY_GUIDE.dbGuide.explainWalkthrough]);
  add('senior-rubric', 'Senior vs junior interview rubric', 'revision', SENIOR_MASTERY_GUIDE.seniorPlaybook.rubricComparison);
  add('senior-tips', 'Senior learning tips', 'revision', SENIOR_MASTERY_GUIDE.seniorPlaybook.learningTips);
  add('senior-scripts', 'Interview scripts', 'revision', SENIOR_MASTERY_GUIDE.seniorPlaybook.interviewScripts);
  add('senior-90day', '90-day mastery plan', 'revision', SENIOR_MASTERY_GUIDE.seniorPlaybook.ninetyDayPlan);
  for (const [id, title, view, rows, mode] of supplement) add(id, title, view, rows, mode);
  const first = [
    'dsa-complete-lessons.lessons',
    'complete-dsa-roadmap.topics',
    'curriculum-topics',
    'algorithms-catalog',
    'dsa-28-patterns.patterns',
    'interactive-problems',
    'interviews',
    'design-course',
    'case-studies',
    'backend-days',
    'system-concepts',
    'microservices',
  ];
  const rank = (c: Collection) => (first.includes(c.id) ? first.indexOf(c.id) : first.length);
  return all.sort((a, b) => rank(a) - rank(b));
}
