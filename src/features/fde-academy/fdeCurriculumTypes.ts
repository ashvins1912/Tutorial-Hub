export type FdeLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Staff/Lead';

export interface FdeLessonCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FdeLesson {
  id: string;
  title: string;
  level: FdeLevel;
  durationMin: number;
  summary: string;
  customerScenario: string;
  whyItMatters: string;
  architectureFlow: string;
  practicalSteps: string[];
  codeSnippet: {
    label: string;
    language: 'sql' | 'ts' | 'python' | 'yaml' | 'bash';
    code: string;
  };
  tradeoffs: string[];
  pitfalls: string[];
  deliverable: string;
  tags: string[];
  check: FdeLessonCheck;
  linkedGameScenarioId?: string;
}

export interface FdePhase {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  levelBand: string;
  outcome: string;
  lessons: FdeLesson[];
}

export interface FdeFieldDecisionOption {
  id: string;
  label: string;
  detail: string;
  deltas: {
    trust: number;
    velocity: number;
    security: number;
    productization: number;
  };
  outcome: string;
  isOptimal?: boolean;
}

export interface FdeFieldScenario {
  id: string;
  title: string;
  customer: string;
  urgency: 'P0' | 'P1';
  situation: string;
  options: FdeFieldDecisionOption[];
}

export interface FdeAssessmentQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}
