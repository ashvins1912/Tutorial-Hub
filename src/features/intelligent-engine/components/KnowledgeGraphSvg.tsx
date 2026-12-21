import type { KnowledgeEdgeRelation, SubgraphNode, SubgraphView } from '../../../core/intelligence-engine/types';
import { formatRelation } from '../../../core/intelligence-engine/knowledgeGraph';

interface KnowledgeGraphSvgProps {
  subgraph: SubgraphView;
  onSelectNode: (nodeId: string) => void;
}

const RELATION_STROKE: Record<KnowledgeEdgeRelation, string> = {
  prerequisite: 'stroke-amber-500 dark:stroke-amber-400',
  deep_dive: 'stroke-sky-500 dark:stroke-sky-400',
  applies_in: 'stroke-indigo-500 dark:stroke-indigo-400',
  practice_game: 'stroke-emerald-500 dark:stroke-emerald-400',
  teaches_concept: 'stroke-emerald-500 dark:stroke-emerald-400',
  links_to: 'stroke-slate-400 dark:stroke-slate-500',
  keyword_overlap: 'stroke-cyan-500 dark:stroke-cyan-400',
  shared_cluster: 'stroke-slate-300 dark:stroke-slate-600',
  same_domain: 'stroke-slate-300 dark:stroke-slate-700',
};

const ROLE_STYLE: Record<SubgraphNode['role'], { fill: string; stroke: string; text: string; tag: string }> = {
  center: {
    fill: 'fill-slate-900 dark:fill-sky-500',
    stroke: 'stroke-sky-500 dark:stroke-sky-200',
    text: 'fill-white dark:fill-slate-950',
    tag: 'Center',
  },
  prerequisite: {
    fill: 'fill-amber-50 dark:fill-amber-950',
    stroke: 'stroke-amber-500 dark:stroke-amber-400',
    text: 'fill-amber-950 dark:fill-amber-100',
    tag: 'Prereq',
  },
  deep_dive: {
    fill: 'fill-sky-50 dark:fill-sky-950',
    stroke: 'stroke-sky-500 dark:stroke-sky-400',
    text: 'fill-sky-950 dark:fill-sky-100',
    tag: 'Deep Dive',
  },
  applies_in: {
    fill: 'fill-indigo-50 dark:fill-indigo-950',
    stroke: 'stroke-indigo-500 dark:stroke-indigo-400',
    text: 'fill-indigo-950 dark:fill-indigo-100',
    tag: 'Applies',
  },
  game: {
    fill: 'fill-emerald-50 dark:fill-emerald-950',
    stroke: 'stroke-emerald-500 dark:stroke-emerald-400',
    text: 'fill-emerald-950 dark:fill-emerald-100',
    tag: 'Game',
  },
  anchor: {
    fill: 'fill-cyan-50 dark:fill-cyan-950',
    stroke: 'stroke-cyan-500 dark:stroke-cyan-400',
    text: 'fill-cyan-950 dark:fill-cyan-100',
    tag: 'Anchor',
  },
  neighbor: {
    fill: 'fill-slate-50 dark:fill-slate-900',
    stroke: 'stroke-slate-300 dark:stroke-slate-600',
    text: 'fill-slate-900 dark:fill-slate-100',
    tag: 'Related',
  },
};

function shortLabel(title: string, maxLen = 20): string {
  const clean = title.replace(/^Play\s+(Crisis Sim|SQL Arena|Quiz Blitz):\s*/i, '');
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trim()}…`;
}

/**
 * Deterministic radial Knowledge Graph ego-subgraph visualizer.
 * Clicking any node re-centers the multi-hop graph walk onto that concept.
 */
export function KnowledgeGraphSvg({ subgraph, onSelectNode }: KnowledgeGraphSvgProps) {
  const width = 560;
  const height = 440;
  const cx = width / 2;
  const cy = height / 2;

  if (subgraph.nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
        Run a query or select a node to visualize its weighted Knowledge Graph neighborhood.
      </div>
    );
  }

  const centerNode = subgraph.nodes.find((n) => n.id === subgraph.centerNodeId) ?? subgraph.nodes[0];
  const hop1Nodes = subgraph.nodes.filter((n) => n.id !== centerNode.id && n.hop <= 1);
  const hop2Nodes = subgraph.nodes.filter((n) => n.id !== centerNode.id && n.hop >= 2);

  const positions = new Map<string, { x: number; y: number }>();
  positions.set(centerNode.id, { x: cx, y: cy });

  const r1x = 148;
  const r1y = 108;
  const hop1Angles: number[] = [];
  hop1Nodes.forEach((node, idx) => {
    const angle = (idx / Math.max(1, hop1Nodes.length)) * Math.PI * 2 - Math.PI / 2;
    hop1Angles.push(angle);
    positions.set(node.id, {
      x: cx + Math.cos(angle) * r1x,
      y: cy + Math.sin(angle) * r1y,
    });
  });

  const r2x = 224;
  const r2y = 178;
  // Find widest angular midpoints between consecutive hop-1 nodes so hop-2 boxes never cover hop-1 boxes
  const hop2AngleSlots: number[] = [];
  if (hop1Angles.length >= 2) {
    const sorted = [...hop1Angles].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
      const a1 = sorted[i];
      const a2 = i === sorted.length - 1 ? sorted[0] + Math.PI * 2 : sorted[i + 1];
      hop2AngleSlots.push((a1 + a2) / 2);
    }
  }
  hop2Nodes.forEach((node, idx) => {
    const angle =
      hop2AngleSlots.length > 0
        ? hop2AngleSlots[idx % hop2AngleSlots.length]
        : (idx / Math.max(1, hop2Nodes.length)) * Math.PI * 2 - Math.PI / 4;
    positions.set(node.id, {
      x: cx + Math.cos(angle) * r2x,
      y: cy + Math.sin(angle) * r2y,
    });
  });

  // Deterministic box-overlap relaxation so outer rectangles never cover each other or the center
  const getBoxSize = (id: string) => (id === centerNode.id ? { w: 132, h: 42 } : { w: 98, h: 30 });
  const movableIds = subgraph.nodes.map((n) => n.id).filter((id) => id !== centerNode.id);
  const gapX = 10;
  const gapY = 8;
  for (let pass = 0; pass < 10; pass++) {
    for (let i = 0; i < subgraph.nodes.length; i++) {
      for (let j = i + 1; j < subgraph.nodes.length; j++) {
        const idA = subgraph.nodes[i].id;
        const idB = subgraph.nodes[j].id;
        const pA = positions.get(idA);
        const pB = positions.get(idB);
        if (!pA || !pB) continue;
        const sA = getBoxSize(idA);
        const sB = getBoxSize(idB);
        const dx = pB.x - pA.x;
        const dy = pB.y - pA.y;
        const minX = (sA.w + sB.w) / 2 + gapX;
        const minY = (sA.h + sB.h) / 2 + gapY;
        const overlapX = minX - Math.abs(dx);
        const overlapY = minY - Math.abs(dy);
        if (overlapX > 0 && overlapY > 0) {
          const pushX = overlapX < overlapY ? (dx >= 0 ? overlapX : -overlapX) * 0.55 : 0;
          const pushY = overlapX >= overlapY ? (dy >= 0 ? overlapY : -overlapY) * 0.55 : 0;
          if (idA !== centerNode.id && idB !== centerNode.id) {
            pA.x -= pushX;
            pA.y -= pushY;
            pB.x += pushX;
            pB.y += pushY;
          } else if (idA === centerNode.id) {
            pB.x += pushX * 1.8;
            pB.y += pushY * 1.8;
          } else {
            pA.x -= pushX * 1.8;
            pA.y -= pushY * 1.8;
          }
        }
      }
    }
    for (const id of movableIds) {
      const p = positions.get(id);
      if (!p) continue;
      const s = getBoxSize(id);
      p.x = Math.max(s.w / 2 + 6, Math.min(width - s.w / 2 - 6, p.x));
      p.y = Math.max(s.h / 2 + 6, Math.min(height - s.h / 2 - 6, p.y));
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/80">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Knowledge graph centered on ${centerNode.title} with ${subgraph.nodes.length} nodes and ${subgraph.edges.length} edges`}
          className="h-[310px] w-full select-none sm:h-[360px]"
        >
          {/* Orbit guide ellipses */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={r1x}
            ry={r1y}
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeDasharray="4 6"
            strokeWidth={1}
          />
          {hop2Nodes.length > 0 && (
            <ellipse
              cx={cx}
              cy={cy}
              rx={r2x}
              ry={r2y}
              fill="none"
              className="stroke-slate-200/70 dark:stroke-slate-800/70"
              strokeDasharray="2 6"
              strokeWidth={1}
            />
          )}

          {/* Weighted graph edges */}
          {subgraph.edges.map((edge, idx) => {
            const p1 = positions.get(edge.source);
            const p2 = positions.get(edge.target);
            if (!p1 || !p2) return null;
            const strokeClass = RELATION_STROKE[edge.relation];
            const strokeW = Math.min(2.8, Math.max(1, edge.weight * 0.48));
            const isCenterEdge = edge.source === centerNode.id || edge.target === centerNode.id;
            const outer = edge.source === centerNode.id ? p2 : p1;
            const labelX = cx + (outer.x - cx) * 0.56;
            const labelY = cy + (outer.y - cy) * 0.56;
            const showEdgeLabel =
              isCenterEdge &&
              edge.relation !== 'shared_cluster' &&
              (Math.abs(outer.y - cy) >= 24 || edge.relation !== 'keyword_overlap');

            return (
              <g key={`${edge.source}-${edge.target}-${idx}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  className={strokeClass}
                  strokeOpacity={isCenterEdge ? 0.78 : 0.35}
                  strokeWidth={strokeW}
                />
                {showEdgeLabel && (
                  <text
                    x={labelX}
                    y={labelY - 5}
                    textAnchor="middle"
                    className="fill-slate-500 text-[8.5px] font-mono dark:fill-slate-400"
                  >
                    {formatRelation(edge.relation)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Interactive nodes */}
          {subgraph.nodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const style = ROLE_STYLE[node.role];
            const isCenter = node.id === centerNode.id;
            const { w: boxW, h: boxH } = getBoxSize(node.id);
            const x = Math.max(6, Math.min(width - boxW - 6, pos.x - boxW / 2));
            const y = Math.max(6, Math.min(height - boxH - 6, pos.y - boxH / 2));

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Focus graph on ${node.title} (${style.tag})`}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <title>{`${node.title} · ${node.domain} · ${style.tag}`}</title>
                <rect
                  x={x}
                  y={y}
                  width={boxW}
                  height={boxH}
                  rx={isCenter ? 10 : 8}
                  strokeWidth={isCenter ? 2 : 1.25}
                  className={`${style.fill} ${style.stroke} transition-opacity hover:opacity-90`}
                />
                <text
                  x={x + boxW / 2}
                  y={y + (isCenter ? 18 : 13)}
                  textAnchor="middle"
                  className={`${style.text} ${isCenter ? 'text-[10.5px] font-semibold' : 'text-[8.5px] font-medium'}`}
                >
                  {shortLabel(node.title, isCenter ? 19 : 14)}
                </text>
                <text
                  x={x + boxW / 2}
                  y={y + (isCenter ? 33 : 24)}
                  textAnchor="middle"
                  className={
                    isCenter
                      ? 'fill-slate-300 text-[8.5px] font-mono dark:fill-slate-800'
                      : 'fill-slate-500 text-[8px] font-mono dark:fill-slate-400'
                  }
                >
                  {node.isCustom ? 'Custom · ' : ''}
                  {style.tag} · h{node.hop}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Clean legend with both color swatches AND explicit text labels */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-3.5 rounded-xs bg-amber-500" aria-hidden="true" />
          Prerequisite
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-3.5 rounded-xs bg-sky-500" aria-hidden="true" />
          Deep Dive
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-3.5 rounded-xs bg-indigo-500" aria-hidden="true" />
          Applies In
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-3.5 rounded-xs bg-emerald-500" aria-hidden="true" />
          Practice Game
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-3.5 rounded-xs bg-cyan-500" aria-hidden="true" />
          Shared Terms
        </span>
      </div>
    </div>
  );
}
