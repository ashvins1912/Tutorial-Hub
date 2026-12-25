import type { TopView } from '../../store/usePatternForgeStore';
import { initialStudio } from '../start/version';

export const subjects = {
  dsa: [
    'Data structures & algorithms',
    'Start with arrays and complexity. Trace algorithms, then work through problem banks and interviews.',
  ],
  design: [
    'System design',
    'Follow a request through real architectures, estimate capacity and practise design interviews.',
  ],
  ai: [
    'AI engineering',
    'From Python and maths to transformers, retrieval, agents, model evaluation and production labs.',
  ],
  software: [
    'Programming & web',
    'Study languages, object design, full-stack applications and hands-on search techniques.',
  ],
  infrastructure: [
    'Systems & cloud',
    'Explore operating systems, databases, networking, deployment and production incidents.',
  ],
  revision: ['Revision & community', 'Plan a review, test yourself, collaborate and check your progress.'],
} as const;
export type Subject = keyof typeof subjects;
export type Studio = Exclude<TopView, 'start'>;

// A new TopView must be assigned to a subject before the app can compile.
export const studios = {
  workspace: ['dsa', 'DSA curriculum'],
  algorithms: ['dsa', 'Algorithm lab'],
  'dsa-games': ['dsa', 'Games arcade'],
  'pattern-forge': ['dsa', 'Pattern Forge'],
  roadmap: ['dsa', 'Problem banks'],
  solver: ['dsa', 'Logic solver'],
  sprint: ['dsa', 'Interview sprint'],
  'system-design': ['design', 'System Design Studio'],
  microservices: ['design', 'Microservices'],
  schemas: ['design', 'Database & API schemas'],
  'ai-academy': ['ai', 'AI Academy'],
  'ai-engineering': ['ai', 'AI Engineering Studio'],
  languages: ['software', 'Programming languages'],
  ood: ['software', 'Object-oriented design'],
  'full-stack': ['software', 'Full-stack systems'],
  'fde-academy': ['software', 'FDE academy'],
  'fuzzy-search': ['software', 'N-gram & fuzzy search'],
  'os-internals': ['infrastructure', 'Operating systems'],
  'db-internals': ['infrastructure', 'Database internals'],
  'devops-cloud': ['infrastructure', 'DevOps & cloud'],
  'flight-simulator': ['infrastructure', 'Release simulator'],
  'knowledge-engine': ['revision', 'Concept engine'],
  revision: ['revision', 'Quick revision'],
  'skill-tree': ['revision', 'Skill tree'],
  community: ['revision', 'Community'],
  profile: ['revision', 'Profile & progress'],
} as const satisfies Record<Studio, readonly [Subject, string]>;

export const systemModes = {
  'mermaid-flows': 'Interactive architecture diagrams',
  'llm-internals': 'LLM internals',
  'real-world-interview': 'Blueprints & mock interviews',
  'masterbook-30d': '30-day backend masterbook',
  'bookmyshow-lab': 'BookMyShow lab',
  'case-studies-30': '30 real-world case studies',
  'cloud-fintech-blueprints': 'Cloud & payments',
  'internet-search-ai': 'Internet, search & rendering',
  'networking-lan-wan-vpn': 'Networking',
  'dfd-simulator': 'Data flow simulator',
  playground: 'Live traffic playground',
  'db-dfd': 'Database animations',
  roadmap: 'Master roadmap',
  builder: 'Tier estimator',
  animations: 'System animations',
  probabilistic: 'Probabilistic lab',
  academy: 'Deep academy',
  handbook: 'Learning handbook',
  'senior-core-playbook': 'Core & interview guide',
  'senior-15-apps': '15 real-world architectures',
};
export const aiModes = {
  'ontology-dfd': 'Concepts & data flow',
  patterns: 'AI patterns',
  lab: 'Project lab',
  quiz: 'Reasoning quiz',
  'spring-ai-2': 'Spring AI',
  'agentic-200': 'Agentic AI masterbook',
  'weights-ops': 'Model weights & operations',
  handbooks: 'ML & harness handbooks',
};
export const bankModes = {
  explorer: 'Unified explorer',
  patterns28: '28 patterns',
  'product-master': 'Product companies',
  bigtech48: 'Big tech',
  highroi45: 'High ROI',
  skilltree: 'Skill tree',
  'senior-guide': 'Complete mastery guide',
};
export type Destination = {
  view?: TopView;
  subject?: Subject;
  shelf?: string;
  item?: string;
  mode?: string;
  q?: string;
};
export function hrefFor(destination: Destination) {
  const p = new URLSearchParams({ version: '2' });
  for (const [key, value] of Object.entries(destination)) if (value) p.set(key, value);
  return '?' + p.toString();
}

export function parseLocation(search: string): Destination {
  const p = new URLSearchParams(search);
  const view = p.get('view');
  const subject = p.get('subject');
  const item = p.get('item') || undefined;
  if (view === 'start' || (view && Object.hasOwn(studios, view)))
    return {
      view: view as TopView,
      shelf: p.get('shelf') || undefined,
      mode: p.get('mode') || undefined,
      item,
    };
  return {
    subject: subject && Object.hasOwn(subjects, subject) ? (subject as Subject) : undefined,
    shelf: p.get('shelf') || undefined,
    item,
    q: p.get('q') || undefined,
  };
}

export function initialView(search: string): TopView {
  return isVersionTwo(search) ? (parseLocation(search).view ?? 'start') : initialStudio(search);
}
export function isVersionTwo(search: string) {
  return initialStudio(search) === 'start';
}

// Global search has its own document ids. Keep old links actionable while in V2.
const searchShelves: Record<string, string> = {
  'sd-bp': 'system-design-blueprints',
  'sd-case': 'case-studies',
  'sd-day': 'backend-days',
  'sd-concept': 'system-concepts',
  'sd-hb': 'handbook-cases',
  'sd-llm': 'llm-platforms',
  'llm-algo': 'llm-internals',
  'ai-phase': 'ai-engineering-phases',
  'spring-ai': 'spring',
  'agentic-ch': 'agents',
  'agentic-qa': 'agent-qa',
  'os-lens': 'os',
  'os-type': 'os-types',
  'os-state': 'os-state',
  'db-algo': 'database',
  'db-stage': 'pipeline',
  'db-join': 'join',
  'db-outage': 'db-outage',
  'devops-sdlc': 'delivery',
  'devops-strat': 'deployments',
  'cloud-bp': 'cloud',
  'cloud-phase': 'cloud-phase',
  flight: 'simulation',
  'net-mod': 'networking',
  'net-topic': 'networking',
  'web-part': 'browser',
  'fs-fw': 'backend',
  'fs-gpu': 'inference',
  'fs-runbook': 'runbooks',
  lang: 'languages',
  desi: 'mental-models',
  'fuzzy-mod': 'ngram-fuzzy-catalog.curriculumModules',
  roi45: 'high-roi-45',
  'sm-topic': 'senior-topics',
  'sm-prob': 'senior-problems',
  'sm-kw': 'senior-keywords',
  'sm-cds': 'senior-custom-ds',
  'sm-sd-core': 'senior-sd-core',
  'sm-sd-app': 'senior-sd-apps',
  'sm-db-qa': 'senior-db-qa',
  'sm-sql': 'senior-sql-cookbook',
  'sm-java': 'senior-java-toolkit',
  'sm-plan': 'senior-study-plan',
  'sm-bf': 'senior-brute-force',
  'sm-cs': 'senior-cheat-sheet',
  'sm-bigo': 'senior-big-o',
  'sm-const': 'senior-constraints',
  'sm-sd-fw': 'senior-sd-framework',
  'sm-sd-num': 'senior-sd-numbers',
  'sm-sd-form': 'senior-sd-formulas',
  'sm-sd-trade': 'senior-sd-tradeoffs',
  'sm-sd-flag': 'senior-sd-redflags',
  'sm-sql-ord': 'senior-sql-order',
  'sm-sql-pat': 'senior-sql-patterns',
  'sm-sql-anti': 'senior-sql-antipatterns',
  'sm-db-exp': 'senior-db-explain',
  'sm-rubric': 'senior-rubric',
  'sm-tip': 'senior-tips',
  'sm-script': 'senior-scripts',
  'sm-90day': 'senior-90day',
};
export function searchDestination(doc: { id: string; title: string }): Destination | undefined {
  const [type, id] = doc.id.split(':');
  if (!id) return;
  if (type === 'ai-acad-phase' || type === 'ai-acad-mod')
    return { shelf: 'academy-' + id, q: type === 'ai-acad-mod' ? doc.title : undefined };
  if (type === 'sd-bookmyshow') return { shelf: 'booking' };
  if (Object.hasOwn(searchShelves, type)) return { shelf: searchShelves[type], item: id };
}
