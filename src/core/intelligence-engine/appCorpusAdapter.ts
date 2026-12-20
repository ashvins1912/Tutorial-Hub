import { getStaticSearchDocuments } from '../../data/globalSearchCatalog';
import { BEGINNER_TO_ADVANCED_PATH, STUDIO_KNOWLEDGE_PROFILES } from '../../data/knowledgeLinkRegistry';
import type { CustomPattern28Problem } from '../../data/dsa28Patterns';
import {
  DSA_CHALLENGE_CONTENT_LINKS,
  SD_SCENARIO_CONTENT_LINKS,
  SQL_CHALLENGE_CONTENT_LINKS,
  VIEW_TO_GAME_LINKS,
  type ContentLinkTarget,
} from '../../features/dsa-games/data/contentGameLinks';
import { SEED_CONCEPT_PACK } from '../intelligent-engine/seedConceptPack';
import type { CustomConceptInput } from '../intelligent-engine/intelligent-engine.types';
import { buildConceptNodeFromCustomSpec } from '../intelligent-engine/IntelligentLearningEngine';
import type { GlobalSearchAction } from '../../utils/globalSearchEngine';
import { GenericIntelligenceEngine } from './GenericIntelligenceEngine';
import type { KnowledgeEdge, KnowledgeEdgeRelation, KnowledgeNode } from './types';

function mapStudioRelationship(rel: 'Prerequisite' | 'Deep Dive' | 'Applies In'): KnowledgeEdgeRelation {
  if (rel === 'Prerequisite') return 'prerequisite';
  if (rel === 'Deep Dive') return 'deep_dive';
  return 'applies_in';
}

function resolveContentNodeId(target: ContentLinkTarget, docIds: Set<string>): string | null {
  if (target.algorithmId) {
    const algId = `alg:${target.algorithmId}`;
    if (docIds.has(algId)) return algId;
  }
  if (target.topicId) {
    const topicId = `topic:${target.topicId}`;
    if (docIds.has(topicId)) return topicId;
  }
  if (target.patternId) {
    const patId = `p28:${target.patternId}`;
    if (docIds.has(patId)) return patId;
  }
  const studioId = `studio:${target.view}`;
  if (docIds.has(studioId)) return studioId;
  return null;
}

export interface AppCorpusOverlay {
  customProblems?: CustomPattern28Problem[];
  customConcepts?: CustomConceptInput[];
  masterySnapshot?: Record<string, number>;
}

/**
 * Connects ALL available application engines and knowledge sources as live inputs
 * into a single unified GenericIntelligenceEngine:
 *   - Full Global Search Catalog (studios, algorithms, curriculum, patterns, OS/DB, SD, AI, Cloud, Networking, Desi)
 *   - STUDIO_KNOWLEDGE_PROFILES & BEGINNER_TO_ADVANCED_PATH (typed prerequisite/deep-dive/applies-in edges)
 *   - Games Arcade bi-directional Content <-> Game link registry
 *   - Concept Engine SEED_CONCEPT_PACK + user custom concepts + adaptive mastery snapshot
 */
export function buildAppIntelligenceEngine(
  overlay: AppCorpusOverlay = {}
): GenericIntelligenceEngine<GlobalSearchAction> {
  const engine = new GenericIntelligenceEngine<GlobalSearchAction>();
  const staticDocs = getStaticSearchDocuments();
  const docIds = new Set<string>();
  const nodes: KnowledgeNode<GlobalSearchAction>[] = [];
  const edges: KnowledgeEdge[] = [];

  // 1. Ingest every indexed document across all 26 app views
  for (const doc of staticDocs) {
    docIds.add(doc.id);
    nodes.push({
      id: doc.id,
      title: doc.title,
      subtitle: doc.subtitle,
      summary: doc.summary,
      domain: doc.category,
      sourceLabel: doc.studioLabel,
      tags: doc.keywords,
      content: doc.desiHook,
      baseAuthority: doc.priority ?? 5,
      action: doc.action,
    });
  }

  // 2. Ingest custom Pattern28 problems if present
  for (const cp of overlay.customProblems ?? []) {
    const id = `custom-problem:${cp.id}`;
    docIds.add(id);
    nodes.push({
      id,
      title: `${cp.title} (Custom Problem)`,
      subtitle: `${cp.difficulty} · ${cp.sourcePlatform ?? 'Custom'}`,
      summary: cp.keyIdea || cp.statement || 'User-added custom DSA problem.',
      domain: 'dsa',
      sourceLabel: 'Custom Problems',
      tags: [...(cp.topics ?? []), cp.difficulty, 'custom', 'problem'],
      content: cp.statement,
      baseAuthority: 8,
      action: {
        type: 'solver-problem',
        title: cp.title,
        statement: cp.statement || cp.keyIdea,
        difficulty: cp.difficulty,
        topics: cp.topics,
      },
      isCustom: true,
    });
  }

  // 3. Ingest Concept Engine SEED_CONCEPT_PACK + user custom hot-plugged concepts
  const allConcepts = [
    ...SEED_CONCEPT_PACK,
    ...(overlay.customConcepts ?? []).map((spec) => buildConceptNodeFromCustomSpec(spec)),
  ];
  for (const concept of allConcepts) {
    const mastery = overlay.masterySnapshot?.[concept.id];
    const masteryBoost = typeof mastery === 'number' ? Math.round((mastery - 50) / 15) : 0;
    const nodeId = `concept:${concept.id}`;
    docIds.add(nodeId);
    nodes.push({
      id: nodeId,
      title: concept.title,
      subtitle: `${concept.category} · ${concept.complexity.time}`,
      summary: concept.coreMentalModel,
      content: `Invariant: ${concept.invariantRule}. Stores: ${concept.visualSpec.dataStores.join(', ')}. Stages: ${concept.visualSpec.processes.join(' -> ')}.`,
      domain: concept.category.toLowerCase().includes('system') || concept.category.toLowerCase().includes('distributed')
        ? 'system-design'
        : concept.category.toLowerCase().includes('search')
          ? 'dsa'
          : concept.category.toLowerCase().includes('database') || concept.category.toLowerCase().includes('storage')
            ? 'os-db'
            : 'dsa',
      sourceLabel: 'Concept Engine Blueprint',
      tags: [...concept.tags, concept.category, concept.complexity.time, 'blueprint'],
      baseAuthority: Math.max(4, 11 + masteryBoost),
      metadata: typeof mastery === 'number' ? { masteryPct: mastery } : undefined,
      action: { type: 'view', view: 'knowledge-engine', subSection: concept.id },
      isCustom: concept.isCustom,
    });

    // Link concept blueprint back into Concept Engine studio hub
    if (docIds.has('studio:knowledge-engine')) {
      edges.push({
        source: nodeId,
        target: 'studio:knowledge-engine',
        relation: 'links_to',
        weight: 2.0,
        bidirectional: true,
      });
    }
  }

  engine.registerNodes(nodes);

  // 4. Wire explicit typed links from STUDIO_KNOWLEDGE_PROFILES
  for (const profile of Object.values(STUDIO_KNOWLEDGE_PROFILES)) {
    const fromId = `studio:${profile.viewId}`;
    if (!docIds.has(fromId)) continue;
    for (const link of profile.links) {
      const toId = `studio:${link.targetView}`;
      if (!docIds.has(toId)) continue;
      edges.push({
        source: fromId,
        target: toId,
        relation: mapStudioRelationship(link.relationship),
        weight: link.relationship === 'Prerequisite' ? 4.2 : 3.6,
        label: link.relationship,
        bidirectional: link.relationship !== 'Prerequisite',
      });
    }
  }

  // 5. Wire progression edges from BEGINNER_TO_ADVANCED_PATH
  const orderedStageItems = BEGINNER_TO_ADVANCED_PATH.flatMap((stage) => stage.items);
  for (let i = 0; i < orderedStageItems.length - 1; i++) {
    const a = `studio:${orderedStageItems[i].viewId}`;
    const b = `studio:${orderedStageItems[i + 1].viewId}`;
    if (docIds.has(a) && docIds.has(b)) {
      edges.push({
        source: a,
        target: b,
        relation: 'deep_dive',
        weight: 2.4,
      });
    }
  }

  // 6. Wire bi-directional Content <-> Game edges (DSA, SD Crisis, SQL Arena, Studio Bars)
  for (const [challengeId, contentTarget] of Object.entries(DSA_CHALLENGE_CONTENT_LINKS)) {
    const gameId = `game-dsa:${challengeId}`;
    const targetId = resolveContentNodeId(contentTarget, docIds);
    if (docIds.has(gameId) && targetId) {
      edges.push({ source: targetId, target: gameId, relation: 'practice_game', weight: 4.4 });
      edges.push({ source: gameId, target: targetId, relation: 'teaches_concept', weight: 4.4 });
    }
    const studioFallback = `studio:${contentTarget.view}`;
    if (docIds.has(gameId) && studioFallback !== targetId && docIds.has(studioFallback)) {
      edges.push({ source: gameId, target: studioFallback, relation: 'links_to', weight: 2.1, bidirectional: true });
    }
  }

  for (const [scenarioId, contentTarget] of Object.entries(SD_SCENARIO_CONTENT_LINKS)) {
    const gameId = `game-sd:${scenarioId}`;
    const targetId = resolveContentNodeId(contentTarget, docIds);
    if (docIds.has(gameId) && targetId) {
      edges.push({ source: targetId, target: gameId, relation: 'practice_game', weight: 4.4 });
      edges.push({ source: gameId, target: targetId, relation: 'teaches_concept', weight: 4.4 });
    }
  }

  for (const [sqlId, contentTarget] of Object.entries(SQL_CHALLENGE_CONTENT_LINKS)) {
    const gameId = `game-sql:${sqlId}`;
    const targetId = resolveContentNodeId(contentTarget, docIds);
    if (docIds.has(gameId) && targetId) {
      edges.push({ source: targetId, target: gameId, relation: 'practice_game', weight: 4.4 });
      edges.push({ source: gameId, target: targetId, relation: 'teaches_concept', weight: 4.4 });
    }
  }

  for (const [view, rec] of Object.entries(VIEW_TO_GAME_LINKS)) {
    const studioId = `studio:${view}`;
    if (!docIds.has(studioId)) continue;
    const targets = [
      { t: rec.target, weight: 3.8 },
      ...(rec.secondaryTarget ? [{ t: rec.secondaryTarget, weight: 2.9 }] : []),
    ];
    for (const { t, weight } of targets) {
      const gameTargetId = t.challengeId
        ? `game-dsa:${t.challengeId}`
        : t.scenarioId
          ? `game-sd:${t.scenarioId}`
          : t.sqlId
            ? `game-sql:${t.sqlId}`
            : t.quizDomain && t.quizDomain !== 'ALL'
              ? `game-quiz:${t.quizDomain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
              : 'studio:dsa-games';
      if (docIds.has(gameTargetId)) {
        edges.push({ source: studioId, target: gameTargetId, relation: 'practice_game', weight });
        edges.push({ source: gameTargetId, target: studioId, relation: 'teaches_concept', weight: weight - 0.6 });
      }
    }
  }

  // 7. Wire action-target links so child items link cleanly into their owning studios
  const categoryStudioMap: Record<string, string> = {
    dsa: 'studio:algorithms',
    'system-design': 'studio:system-design',
    ai: 'studio:ai-engineering',
    'cloud-devops': 'studio:devops-cloud',
    'os-db': 'studio:db-internals',
    'network-web': 'studio:full-stack',
    'ood-lang': 'studio:ood',
    desi: 'studio:knowledge-engine',
  };
  for (const node of nodes) {
    if (node.id.startsWith('studio:')) continue;
    const owner = categoryStudioMap[node.domain];
    if (owner && docIds.has(owner)) {
      edges.push({ source: node.id, target: owner, relation: 'links_to', weight: 1.4 });
    }
    if (node.action && typeof node.action === 'object' && 'view' in node.action) {
      const actionView = (node.action as { view?: string }).view;
      const viewStudioId = actionView ? `studio:${actionView}` : '';
      if (viewStudioId && docIds.has(viewStudioId) && viewStudioId !== node.id) {
        edges.push({ source: node.id, target: viewStudioId, relation: 'links_to', weight: 1.9 });
      }
    }
  }

  engine.registerEdges(edges);
  engine.rebuildIndex();
  return engine;
}

let cachedDefaultEngine: GenericIntelligenceEngine<GlobalSearchAction> | null = null;

/** Returns the shared zero-LLM intelligence engine wired over all static app knowledge. */
export function getAppIntelligenceEngine(): GenericIntelligenceEngine<GlobalSearchAction> {
  if (!cachedDefaultEngine) {
    cachedDefaultEngine = buildAppIntelligenceEngine();
  }
  return cachedDefaultEngine;
}
