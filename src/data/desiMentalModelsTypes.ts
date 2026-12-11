export type DesiDomainId =
  | 'dsa'
  | 'os-db-core'
  | 'ood-microservices'
  | 'devops'
  | 'cloud-system-design'
  | 'ai-llm'
  | 'fullstack-network';

export interface DesiMappingRow {
  indianElement: string;
  technicalComponent: string;
  roleInSystem: string;
}

export interface DesiMentalModelTopic {
  id: string;
  domain: DesiDomainId;
  domainLabel: string;
  title: string;
  shortTitle: string;
  analogyTagline: string;
  complexityOrSlo: string;
  // Layer 1: The Desi Mental Model
  desiStory: string[];
  // Layer 2: Concept-to-Code Mapping Table
  mappingTable: DesiMappingRow[];
  // Layer 3: Deep-Dive Technical Breakdown
  technicalBreakdownSteps: {
    stepTitle: string;
    detail: string;
  }[];
  mermaidTitle: string;
  mermaidCode: string;
  // Layer 4: Hands-On Implementation
  codeLanguage: string;
  codeFileName: string;
  codeSnippet: string;
  // Layer 5: Production Reality Check
  productionReality: {
    tatkalSpikeFailure: string;
    seniorEngineerFix: string;
    beginnerJugaadMistake: string;
  };
}
