export type KnowledgeKind = 'raw' | 'reflection' | 'summary';

export interface ReflectionInput {
  sourceId: string;
  novelty: string;
  topic: string;
  relatedSourceIds: string[];
  relatedTopics: string[];
  openQuestion: string;
}

export interface ReflectionRecord {
  id: string;
  kind: 'reflection';
  sentences: [string, string, string];
  sourceIds: string[];
}

export interface ConsolidatedRecord {
  id: string;
  kind: 'summary';
  content: string;
  sourceIds: string[];
  evidenceSourceIds: string[];
}

export const KNOWLEDGE_TYPE_WEIGHTS: Record<KnowledgeKind, number> = {
  raw: 1,
  reflection: 1.5,
  summary: 1.8,
};

/** Deterministic teaching fixture; a real system would ask a model and validate its claims. */
export function createReflection(input: ReflectionInput): ReflectionRecord {
  const sourceIds = [...new Set([input.sourceId, ...input.relatedSourceIds])].sort();
  if (!input.sourceId.trim() || sourceIds.length < 2) {
    throw new Error('A reflection needs one new source and at least one related source.');
  }
  const related = input.relatedTopics.filter(Boolean).join(', ');
  const sentences: [string, string, string] = [
    `The new source adds ${input.novelty.replace(/[.!?]+$/, '')}.`,
    `It connects ${input.topic.replace(/[.!?]+$/, '')} with the existing evidence on ${related.replace(/[.!?]+$/, '')}.`,
    `The remaining question is ${input.openQuestion.replace(/[.!?]+$/, '')}?`,
  ];
  return {
    id: `reflection:${sourceIds.join('+')}`,
    kind: 'reflection',
    sentences,
    sourceIds,
  };
}

/** Deterministic consolidation fixture with stable identity and explicit source lineage. */
export function consolidateReflections(reflections: ReflectionRecord[]): ConsolidatedRecord {
  const unique = new Map(reflections.map((item) => [item.id, item]));
  const sourceIds = [...unique.keys()].sort();
  const evidenceSourceIds = [...new Set([...unique.values()].flatMap((item) => item.sourceIds))].sort();
  if (unique.size < 3) throw new Error('At least three distinct reflections are required to consolidate.');
  if (evidenceSourceIds.length < 3) throw new Error('Consolidation requires at least three distinct evidence records.');
  const id = `summary:${sourceIds.join('|')}`;
  return {
    id,
    kind: 'summary',
    sourceIds,
    evidenceSourceIds,
    content: `Across ${unique.size} reflections, the recurring pattern links ${evidenceSourceIds.length} raw evidence records into one traceable knowledge thread. The critical open question is whether the observed pattern remains valid across all source versions and contexts.`,
  };
}

export function boostedKnowledgeScore(similarity: number, kind: KnowledgeKind): number {
  if (!Number.isFinite(similarity) || similarity < 0 || similarity > 1) {
    throw new Error('Similarity must be a finite value between 0 and 1.');
  }
  return similarity * KNOWLEDGE_TYPE_WEIGHTS[kind];
}
