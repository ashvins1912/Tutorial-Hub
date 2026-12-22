import { getStaticSearchDocuments } from '../../data/globalSearchCatalog';
import { ALGORITHMS_CATALOG } from '../../data/algorithmsCatalog';
import { DSA28_PATTERNS, type CustomPattern28Problem } from '../../data/dsa28Patterns';
import { CURRICULUM_TOPICS } from '../../features/topics/data/curriculumIndex';
import { BEGINNER_TO_ADVANCED_PATH, STUDIO_KNOWLEDGE_PROFILES } from '../../data/knowledgeLinkRegistry';
import {
  DSA_CHALLENGE_CONTENT_LINKS,
  SD_SCENARIO_CONTENT_LINKS,
  SQL_CHALLENGE_CONTENT_LINKS,
  VIEW_TO_GAME_LINKS,
  type ContentLinkTarget,
} from '../../features/dsa-games/data/contentGameLinks';
import { getTopicIdsForChallengeLink } from '../../features/dsa-games/data/topicPuzzleLinks';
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

/**
 * Resolves a ContentLinkTarget to the exact canonical node ID used in globalSearchCatalog.ts:
 *   - algo:${algorithmId}
 *   - curriculum:${topicId}
 *   - pattern28:${patternId}
 *   - studio:${view}
 */
function resolveContentNodeId(target: ContentLinkTarget, docIds: Set<string>): string | null {
  if (target.algorithmId) {
    const algId = `algo:${target.algorithmId}`;
    if (docIds.has(algId)) return algId;
  }
  if (target.topicId) {
    const topicId = `curriculum:${target.topicId}`;
    if (docIds.has(topicId)) return topicId;
  }
  if (target.patternId) {
    const patId = `pattern28:${target.patternId}`;
    if (docIds.has(patId)) return patId;
  }
  const studioId = `studio:${target.view}`;
  if (docIds.has(studioId)) return studioId;
  return null;
}

/** Extracts compact code signature keywords (identifiers/structures) without bloating token length */
function extractCodeKeywords(codeText: string): string[] {
  const patterns: Array<[RegExp, string]> = [
    [/\b(dict|Map|HashMap|unordered_map|new Map|new Set|HashSet|set\(\))/i, 'hash map set'],
    [/\b(heapq|PriorityQueue|heappush|heappop)/i, 'heap priority queue'],
    [/\b(deque|Queue|queue\.append|popleft|shift\(\))/i, 'bfs queue deque'],
    [/\b(mid\s*=|lo\s*<=?\s*hi|left\s*<=?\s*right)/i, 'binary search midpoint'],
    [/\b(dp\[|memo|lru_cache|@cache)/i, 'dynamic programming memo'],
    [/\b(parent\[|find\(|union\()/i, 'union find dsu'],
    [/\b(indegree|topo)/i, 'topological sort kahn'],
    [/\b(TrieNode|children\[|is_end|isEnd)/i, 'trie prefix tree'],
    [/\b(prev\s*,?\s*curr|curr\.next|slow\.next|fast\.next)/i, 'linked list pointers'],
    [/\b(bit\[|lowbit|i\s*&\s*-i|seg\[|build\()/i, 'fenwick segment tree'],
    [/\b(append|push|pop\(|backtrack|dfs\()/i, 'dfs recursion backtrack'],
    [/\b(prefix|running_?sum|curr_?sum)/i, 'prefix sum'],
    [/\b(while\s*\(?\s*left\s*<\s*right|window)/i, 'two pointers sliding window'],
  ];
  const hits: string[] = [];
  for (const [re, label] of patterns) {
    if (re.test(codeText)) hits.push(label);
  }
  return hits;
}

function scoreTokenOverlap(aTerms: Set<string>, bText: string): number {
  const lower = bText.toLowerCase();
  let score = 0;
  for (const term of aTerms) {
    if (term.length >= 4 && lower.includes(term)) {
      score += term.length >= 7 ? 2 : 1;
    }
  }
  return score;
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
 *   - Deep DSA enrichment on curriculum:* (22 topics), algo:* (108 algorithms), pattern28:* (28 patterns)
 *   - Code-Level Blueprint Nodes code:${topicId}:brute|better|optimal (66 multi-language code tiers with line annotations)
 *   - Explicit cross-layer edges: curriculum <-> code (with brute->better->optimal progression), curriculum <-> algo, curriculum <-> pattern28
 *   - STUDIO_KNOWLEDGE_PROFILES & BEGINNER_TO_ADVANCED_PATH (typed prerequisite/deep-dive/applies-in edges)
 *   - Games Arcade bi-directional Content <-> Game link registry (fixed to match canonical ID prefixes!)
 *   - Concept Engine SEED_CONCEPT_PACK + user custom concepts + adaptive mastery snapshot
 */
export function buildAppIntelligenceEngine(
  overlay: AppCorpusOverlay = {}
): GenericIntelligenceEngine<GlobalSearchAction> {
  const engine = new GenericIntelligenceEngine<GlobalSearchAction>();
  const staticDocs = getStaticSearchDocuments();
  const docIds = new Set<string>();
  const nodes: KnowledgeNode<GlobalSearchAction>[] = [];
  const nodeById = new Map<string, KnowledgeNode<GlobalSearchAction>>();
  const edges: KnowledgeEdge[] = [];

  // 1. Ingest every indexed document across all 26 app views
  for (const doc of staticDocs) {
    docIds.add(doc.id);
    const node: KnowledgeNode<GlobalSearchAction> = {
      id: doc.id,
      title: doc.title,
      subtitle: doc.subtitle,
      summary: doc.summary,
      domain: doc.category,
      sourceLabel: doc.studioLabel,
      tags: [...doc.keywords],
      content: doc.desiHook,
      baseAuthority: doc.priority ?? 5,
      action: doc.action,
    };
    nodes.push(node);
    nodeById.set(node.id, node);
  }

  // 1b. Enrich Algorithm-level nodes (algo:*) with invariant, mental model, failure modes & code signals
  const algoById = new Map(ALGORITHMS_CATALOG.map((a) => [a.id, a]));
  for (const algo of ALGORITHMS_CATALOG) {
    const node = nodeById.get(`algo:${algo.id}`);
    if (!node) continue;
    const templateBlob = `${algo.templates.python ?? ''}\n${algo.templates.js ?? ''}`;
    const codeTags = extractCodeKeywords(templateBlob);
    node.content = [
      node.content,
      algo.coreIdea,
      `Invariant: ${algo.loopInvariant}`,
      `Complexity leap: ${algo.complexityLeap}`,
      `When to use: ${algo.whenToUse.join('; ')}`,
      `Fails when: ${algo.whenItFails}`,
    ]
      .filter(Boolean)
      .join(' ');
    node.tags = Array.from(
      new Set([
        ...node.tags,
        ...algo.linkedTopics.map((t) => t.toLowerCase()),
        ...codeTags,
        algo.visualType,
      ])
    );
    node.metadata = {
      ...(node.metadata ?? {}),
      layer: 'algorithm',
      timeComplexity: algo.timeComplexity,
      spaceComplexity: algo.spaceComplexity,
    };
  }

  // 1c. Enrich DSA Curriculum nodes (curriculum:*) & create 66 Code-Level Blueprint nodes (code:*)
  const tiers = ['brute', 'better', 'optimal'] as const;
  for (const topic of CURRICULUM_TOPICS) {
    const topicNodeId = `curriculum:${topic.id}`;
    const topicNode = nodeById.get(topicNodeId);
    if (topicNode) {
      topicNode.content = [
        topicNode.content,
        topic.mentalModelSteps.join(' '),
        `Logic blocks: ${topic.logicBlocks.map((b) => b.label).join(', ')}`,
        `Optimal: ${topic.solutions.optimal.timeComplexity} / ${topic.solutions.optimal.spaceComplexity} — ${topic.solutions.optimal.intuition}`,
      ]
        .filter(Boolean)
        .join(' ');
      topicNode.metadata = {
        ...(topicNode.metadata ?? {}),
        layer: 'dsa-topic',
        tier: topic.tier,
      };
    }

    // Create 3 Code-Level nodes per curriculum topic (Brute -> Better -> Optimal)
    for (const tierKey of tiers) {
      const spec = topic.solutions[tierKey];
      const codeNodeId = `code:${topic.id}:${tierKey}`;
      const pyCode = spec.code.python.map((l) => l.code).join('\n');
      const pyNotes = spec.code.python.map((l) => l.annotation).filter(Boolean).slice(0, 6).join(' ');
      const javaNotes = spec.code.java.map((l) => l.annotation).filter(Boolean).slice(0, 2).join(' ');
      const codeSignals = extractCodeKeywords(pyCode);

      docIds.add(codeNodeId);
      const codeNode: KnowledgeNode<GlobalSearchAction> = {
        id: codeNodeId,
        title: `${topic.shortTitle} · ${spec.title}`,
        subtitle: `${tierKey.toUpperCase()} Code · ${spec.timeComplexity} time · ${spec.spaceComplexity} space`,
        summary: `${spec.intuition} ${spec.bottleneckOrUpgrade}`,
        content: [
          `Line annotations: ${pyNotes}`,
          javaNotes ? `Java: ${javaNotes}` : '',
          `Edge cases: ${spec.edgeCases.join('; ')}`,
        ]
          .filter(Boolean)
          .join(' '),
        domain: 'dsa',
        sourceLabel: 'Code Implementation Tier',
        tags: Array.from(
          new Set([
            ...topic.keywords,
            topic.shortTitle,
            tierKey,
            'code',
            spec.timeComplexity,
            spec.spaceComplexity,
            ...codeSignals,
          ])
        ),
        baseAuthority: tierKey === 'optimal' ? 7.5 : tierKey === 'better' ? 6.0 : 5.0,
        metadata: {
          layer: 'code',
          topicId: topic.id,
          tier: tierKey,
          timeComplexity: spec.timeComplexity,
          spaceComplexity: spec.spaceComplexity,
          lineCountPy: spec.code.python.length,
          lineCountJava: spec.code.java.length,
          lineCountJs: spec.code.javascript.length,
        },
        action: { type: 'curriculum-topic', topicId: topic.id },
      };
      nodes.push(codeNode);
      nodeById.set(codeNodeId, codeNode);

      if (docIds.has(topicNodeId)) {
        edges.push({ source: topicNodeId, target: codeNodeId, relation: 'deep_dive', weight: 3.4 });
        edges.push({ source: codeNodeId, target: topicNodeId, relation: 'teaches_concept', weight: 3.6 });
      }
    }

    // Connect Brute -> Better -> Optimal code progression chain
    edges.push({
      source: `code:${topic.id}:brute`,
      target: `code:${topic.id}:better`,
      relation: 'deep_dive',
      weight: 3.5,
      label: 'Optimize',
    });
    edges.push({
      source: `code:${topic.id}:better`,
      target: `code:${topic.id}:optimal`,
      relation: 'deep_dive',
      weight: 4.0,
      label: 'Optimal',
    });

    // Cross-link curriculum topic <-> top matching Algorithms (up to 3 strong semantic edges)
    const topicTerms = new Set(
      [topic.title, topic.shortTitle, ...topic.keywords]
        .join(' ')
        .toLowerCase()
        .split(/[^a-z0-9+]+/)
        .filter((t) => t.length >= 4)
    );
    const algoMatches: Array<{ id: string; score: number }> = [];
    for (const algo of ALGORITHMS_CATALOG) {
      const algoBlob = `${algo.name} ${algo.shortName} ${algo.category} ${algo.tagline} ${algo.linkedTopics.join(' ')}`;
      const score = scoreTokenOverlap(topicTerms, algoBlob);
      if (score >= 2) algoMatches.push({ id: algo.id, score });
    }
    algoMatches.sort((a, b) => b.score - a.score);
    for (const m of algoMatches.slice(0, 3)) {
      const algNodeId = `algo:${m.id}`;
      if (docIds.has(algNodeId) && docIds.has(topicNodeId)) {
        edges.push({ source: topicNodeId, target: algNodeId, relation: 'deep_dive', weight: 3.2 });
        edges.push({ source: algNodeId, target: topicNodeId, relation: 'teaches_concept', weight: 3.0 });
      }
    }

    // Cross-link curriculum topic <-> top matching 28-Pattern Roadmap cards (up to 2 strong edges)
    const patMatches: Array<{ id: string; score: number }> = [];
    for (const pat of DSA28_PATTERNS) {
      const patBlob = `${pat.title} ${pat.shortTitle} ${pat.summary} ${pat.triggerSignals.join(' ')}`;
      const score = scoreTokenOverlap(topicTerms, patBlob);
      if (score >= 2) patMatches.push({ id: pat.id, score });
    }
    patMatches.sort((a, b) => b.score - a.score);
    for (const m of patMatches.slice(0, 2)) {
      const patNodeId = `pattern28:${m.id}`;
      if (docIds.has(patNodeId) && docIds.has(topicNodeId)) {
        edges.push({ source: topicNodeId, target: patNodeId, relation: 'applies_in', weight: 3.1 });
        edges.push({ source: patNodeId, target: topicNodeId, relation: 'prerequisite', weight: 2.8 });
      }
    }
  }

  // Ensure every algorithm node also links to its matching 28-pattern card (so all 108 algo nodes are deeply integrated!)
  for (const algo of ALGORITHMS_CATALOG) {
    const algNodeId = `algo:${algo.id}`;
    if (!docIds.has(algNodeId)) continue;
    const algoTerms = new Set(
      [algo.name, algo.shortName, algo.category, ...algo.linkedTopics]
        .join(' ')
        .toLowerCase()
        .split(/[^a-z0-9+]+/)
        .filter((t) => t.length >= 4)
    );
    let bestPatId: string | null = null;
    let bestScore = 0;
    for (const pat of DSA28_PATTERNS) {
      const score = scoreTokenOverlap(algoTerms, `${pat.title} ${pat.shortTitle} ${pat.triggerSignals.join(' ')}`);
      if (score > bestScore) {
        bestScore = score;
        bestPatId = pat.id;
      }
    }
    if (bestPatId && bestScore >= 2 && docIds.has(`pattern28:${bestPatId}`)) {
      edges.push({ source: algNodeId, target: `pattern28:${bestPatId}`, relation: 'applies_in', weight: 2.7 });
      edges.push({ source: `pattern28:${bestPatId}`, target: algNodeId, relation: 'deep_dive', weight: 2.5 });
    }
  }

  // 2. Ingest custom Pattern28 problems if present
  for (const cp of overlay.customProblems ?? []) {
    const id = `custom-problem:${cp.id}`;
    docIds.add(id);
    const node: KnowledgeNode<GlobalSearchAction> = {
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
    };
    nodes.push(node);
    nodeById.set(id, node);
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
    const node: KnowledgeNode<GlobalSearchAction> = {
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
    };
    nodes.push(node);
    nodeById.set(nodeId, node);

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
    // Wire direct curriculum:* <-> game-dsa:* edges so ALL 22 curriculum topics are linked in the KG
    if (docIds.has(gameId)) {
      for (const topicId of getTopicIdsForChallengeLink(contentTarget)) {
        const topicNodeId = `curriculum:${topicId}`;
        if (topicNodeId !== targetId && docIds.has(topicNodeId)) {
          edges.push({ source: topicNodeId, target: gameId, relation: 'practice_game', weight: 3.9 });
          edges.push({ source: gameId, target: topicNodeId, relation: 'teaches_concept', weight: 3.9 });
        }
      }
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

  // Ensure every algorithm node's category is discoverable via owning studio (avoid unused lint on algoById)
  void algoById;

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
