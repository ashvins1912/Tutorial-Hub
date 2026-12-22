import type { AlgorithmDefinition } from '../../data/algorithmsCatalog';
import type { CurriculumTopic, SolutionTierKey } from '../../features/topics/types';
import type { GlobalSearchAction } from '../../utils/globalSearchEngine';
import type { GenericIntelligenceEngine } from './GenericIntelligenceEngine';
import { getAppIntelligenceEngine } from './appCorpusAdapter';
import type { RankedKnowledgeResult } from './types';

export interface IntelligenceLinkedItem {
  id: string;
  title: string;
  subtitle: string;
  relationLabel: string;
  confidencePct: number;
  hopDistance: number;
  action: GlobalSearchAction;
}

export interface AlgorithmIntelligenceReport {
  seedNodeId: string;
  reliabilityLabel: string;
  activePasses: number;
  latencyMs: number;
  passPipeline: string;
  items: IntelligenceLinkedItem[];
}

export interface CodeLineIntelligenceReport {
  seedNodeId: string;
  mechanismLabel: string;
  whyItMatters: string;
  bugRisk: string;
  reliabilityLabel: string;
  activePasses: number;
  latencyMs: number;
  relatedItems: IntelligenceLinkedItem[];
}

export interface DsaCoverageLayerStat {
  key: 'curriculum' | 'algorithms' | 'patterns' | 'codeTiers' | 'games';
  label: string;
  indexedCount: number;
  linkedCount: number;
  coveragePct: number;
}

export interface DsaCorpusCoverageAudit {
  totalNodes: number;
  totalEdges: number;
  practiceGameEdges: number;
  deepDiveEdges: number;
  teachesConceptEdges: number;
  layers: DsaCoverageLayerStat[];
  allLayersConnected: boolean;
}

function formatRelationLabel(r: RankedKnowledgeResult<GlobalSearchAction>): string {
  const id = r.node.id;
  if (id.startsWith('game-')) return 'Playable Mission';
  if (id.startsWith('curriculum:')) return 'DSA Topic';
  if (id.startsWith('algo:')) return 'Algorithm';
  if (id.startsWith('code:')) return 'Code Tier';
  if (id.startsWith('pattern28:')) return 'Pattern';
  if (id.startsWith('concept:')) return 'Blueprint';
  if (r.breakdown.hopDistance === 1) return 'Direct Link';
  if (r.breakdown.hopDistance === 2) return '2-Hop Bridge';
  return 'Related';
}

function detectCodeMechanism(codeLine: string, annotation: string): {
  label: string;
  why: string;
  risk: string;
} {
  const text = `${codeLine} ${annotation}`;
  if (/\bmid\s*=|lo\s*<=?\s*hi|left\s*<=?\s*right/i.test(text)) {
    return {
      label: 'Binary Search Midpoint / Bound Guard',
      why: 'Splits the monotonic search space in half each iteration so time stays O(log N).',
      risk: 'Off-by-one (`<` vs `<=`) or `(lo + hi) / 2` overflow can infinite-loop or skip the target.',
    };
  }
  if (/\b(prev|curr\.next|nxt|slow\.next|fast\.next|dummy|sentinel)/i.test(text)) {
    return {
      label: 'Pointer Rewire / Sentinel Guard',
      why: 'Updates linked-list references in-place so auxiliary memory stays O(1).',
      risk: 'Mutating `curr.next` before saving `nxt = curr.next` permanently drops the tail of the list.',
    };
  }
  if (/\b(dict|Map|HashMap|new Map|new Set|HashSet|seen|freq|counts?)\b/i.test(text)) {
    return {
      label: 'O(1) Hash Lookup / Frequency State',
      why: 'Trades linear space for constant-time membership or complement checks, eliminating nested loops.',
      risk: 'Inserting before checking complement causes self-pairing; missing default count (`0`) throws NaN/KeyError.',
    };
  }
  if (/\b(heapq|heappush|heappop|PriorityQueue|pq\b)/i.test(text)) {
    return {
      label: 'Heap / Priority Queue Ordering',
      why: 'Maintains the dynamic min/max boundary in O(log K) instead of re-sorting all elements.',
      risk: 'Using max-heap instead of bounded min-heap for Top-K largest wastes memory and drops winners.',
    };
  }
  if (/\b(dp\[|memo|lru_cache|@cache)/i.test(text)) {
    return {
      label: 'DP State Transition / Memoization',
      why: 'Reuses solved subproblem answers so overlapping recursion collapses from exponential to polynomial.',
      risk: 'Wrong base-case initialization (e.g. `0` with negatives) or wrong loop order poisons every later state.',
    };
  }
  if (/\b(deque|popleft|queue\.|indegree|visited)/i.test(text)) {
    return {
      label: 'BFS Queue / Graph Cycle Guard',
      why: 'Processes frontier nodes in hop order while preventing repeated work across cycles.',
      risk: 'Marking `visited` on pop instead of enqueue duplicates nodes in the queue and blows up memory.',
    };
  }
  if (/\b(bit\[|lowbit|i\s*&\s*-i|seg\[)/i.test(text)) {
    return {
      label: 'Prefix Bit / Segment Aggregation',
      why: 'Answers range queries and point updates in O(log N) by caching power-of-two blocks.',
      risk: 'Using 0-based index inside Fenwick `i & -i` causes an infinite loop at index 0.',
    };
  }
  if (/\b(TrieNode|children\[|is_end|isEnd)/i.test(text)) {
    return {
      label: 'Trie Prefix Branching',
      why: 'Shares common character prefixes so lookup depends on word length L instead of dictionary size N.',
      risk: 'Forgetting `is_end = True` turns valid prefixes into invisible missing words.',
    };
  }
  if (/\b(while|for)\b/.test(codeLine)) {
    return {
      label: 'Loop Driver / Invariant Step',
      why: 'Advances state toward termination while preserving the algorithm’s core loop invariant.',
      risk: 'If no branch strictly shrinks the remaining range or advances an index, the loop can stall.',
    };
  }
  if (/\bif\b|\belif\b|\belse\b/.test(codeLine)) {
    return {
      label: 'Branch / Edge-Case Guard',
      why: 'Routes boundary inputs or invariant violations cleanly before state corruption occurs.',
      risk: 'Checking strict `<` instead of `<=` on duplicate values silently skips valid cases.',
    };
  }
  if (/\breturn\b/.test(codeLine)) {
    return {
      label: 'Terminal Return Contract',
      why: 'Emits the exact post-condition output once the loop invariant covers the full input.',
      risk: 'Returning an internal index/pointer (`curr` instead of `prev`) corrupts the final answer.',
    };
  }
  return {
    label: 'State Initialization / Assignment',
    why: 'Sets up clean baseline variables so the first loop iteration satisfies the invariant immediately.',
    risk: 'Wrong initial sentinel (e.g., `0` instead of `-Infinity` or `null`) breaks extreme test cases.',
  };
}

/**
 * Runs the 6-pass GenericIntelligenceEngine seeded on an AlgorithmDefinition (`algo:${id}`)
 * to return real cross-layer topics, code tiers, patterns, blueprints, and playable missions.
 */
export function getAlgorithmIntelligenceReport(
  algo: AlgorithmDefinition,
  limit = 6,
  engine: GenericIntelligenceEngine<GlobalSearchAction> = getAppIntelligenceEngine()
): AlgorithmIntelligenceReport {
  const seedNodeId = `algo:${algo.id}`;
  const query = `${algo.name} ${algo.shortName} ${algo.category} ${algo.timeComplexity} ${algo.coreIdea.slice(0, 90)}`;
  const res = engine.query(query, {
    limit: limit + 4,
    seedNodeIds: [seedNodeId],
  });

  const items: IntelligenceLinkedItem[] = res.results
    .filter((r) => r.node.id !== seedNodeId)
    .slice(0, limit)
    .map((r) => ({
      id: r.node.id,
      title: r.node.title,
      subtitle: r.node.subtitle || r.node.sourceLabel,
      relationLabel: formatRelationLabel(r),
      confidencePct: Math.round(r.breakdown.confidencePct),
      hopDistance: r.breakdown.hopDistance,
      action: r.node.action,
    }));

  const enabledTraces = res.traces.filter((t) => t.enabled);
  return {
    seedNodeId,
    reliabilityLabel: res.synthesis.reliabilityLabel,
    activePasses: enabledTraces.length,
    latencyMs: Math.round(res.totalDurationMs),
    passPipeline: enabledTraces.map((t) => t.title.split(' ')[0]).join(' → '),
    items,
  };
}

/**
 * Runs the 6-pass GenericIntelligenceEngine on a specific Code Tier & Line
 * (`code:${topic.id}:${tier}`) so learners see line-level mechanism diagnosis,
 * bug risk, and live graph-linked algorithms, topics, and practice missions.
 */
export function getCodeLevelIntelligenceReport(
  topic: CurriculumTopic,
  tier: SolutionTierKey,
  codeLine: string,
  annotation: string,
  limit = 4,
  engine: GenericIntelligenceEngine<GlobalSearchAction> = getAppIntelligenceEngine()
): CodeLineIntelligenceReport {
  const seedNodeId = `code:${topic.id}:${tier}`;
  const spec = topic.solutions[tier];
  const mechanism = detectCodeMechanism(codeLine, annotation);

  const query = `${topic.shortTitle} ${spec.title} ${mechanism.label} ${spec.timeComplexity} ${annotation.slice(0, 80)}`;
  const res = engine.query(query, {
    limit: limit + 4,
    seedNodeIds: [seedNodeId],
  });

  const relatedItems: IntelligenceLinkedItem[] = res.results
    .filter((r) => r.node.id !== seedNodeId && r.node.id !== `curriculum:${topic.id}`)
    .slice(0, limit)
    .map((r) => ({
      id: r.node.id,
      title: r.node.title,
      subtitle: r.node.subtitle || r.node.sourceLabel,
      relationLabel: formatRelationLabel(r),
      confidencePct: Math.round(r.breakdown.confidencePct),
      hopDistance: r.breakdown.hopDistance,
      action: r.node.action,
    }));

  return {
    seedNodeId,
    mechanismLabel: mechanism.label,
    whyItMatters: mechanism.why,
    bugRisk: mechanism.risk,
    reliabilityLabel: res.synthesis.reliabilityLabel,
    activePasses: res.traces.filter((t) => t.enabled).length,
    latencyMs: Math.round(res.totalDurationMs),
    relatedItems,
  };
}

/**
 * Computes a live, deterministic coverage & connectivity audit across EVERY
 * DSA content, algorithm, pattern, code-tier, and game layer inside the engine.
 */
export function getDsaCorpusCoverageAudit(
  engine: GenericIntelligenceEngine<GlobalSearchAction> = getAppIntelligenceEngine()
): DsaCorpusCoverageAudit {
  const telemetry = engine.getTelemetry();
  const snap = engine.getGraphSnapshot();

  const linkedNodeIds = new Set<string>();
  for (const edge of snap.edges) {
    linkedNodeIds.add(edge.source);
    linkedNodeIds.add(edge.target);
  }

  const countLayer = (
    key: DsaCoverageLayerStat['key'],
    label: string,
    prefix: string
  ): DsaCoverageLayerStat => {
    const layerNodes = snap.nodes.filter((n) => n.id.startsWith(prefix));
    const linked = layerNodes.filter((n) => linkedNodeIds.has(n.id)).length;
    const coveragePct = layerNodes.length > 0 ? Math.round((linked / layerNodes.length) * 100) : 0;
    return {
      key,
      label,
      indexedCount: layerNodes.length,
      linkedCount: linked,
      coveragePct,
    };
  };

  const layers: DsaCoverageLayerStat[] = [
    countLayer('curriculum', 'DSA Curriculum Topics', 'curriculum:'),
    countLayer('algorithms', 'Algorithms Catalog', 'algo:'),
    countLayer('patterns', '28-Pattern Roadmap', 'pattern28:'),
    countLayer('codeTiers', 'Brute→Optimal Code Tiers', 'code:'),
    countLayer('games', 'DSA Arcade Missions', 'game-dsa:'),
  ];

  return {
    totalNodes: telemetry.nodeCount,
    totalEdges: telemetry.edgeCount,
    practiceGameEdges: telemetry.edgesByRelation.practice_game ?? 0,
    deepDiveEdges: telemetry.edgesByRelation.deep_dive ?? 0,
    teachesConceptEdges: telemetry.edgesByRelation.teaches_concept ?? 0,
    layers,
    allLayersConnected: layers.every((l) => l.indexedCount > 0 && l.coveragePct === 100),
  };
}
