import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Cpu,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Lightbulb,
  ListChecks,
  MessageSquareQuote,
  ShieldCheck,
  Table2,
  Wrench,
} from 'lucide-react';
import {
  DESI_MENTAL_MODEL_TOPICS,
  type DesiDomainId,
  type DesiMentalModelTopic,
} from '../../data/desiMentalModelsData';
import { getDesiPracticalGuide } from '../../data/desiPracticalGuides';
import { resolveTopicDesiEnrichment } from '../../data/topicDesiEnrichments';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { DesiRichText } from './DesiRichText';

interface InlineDesiMentalModelBannerProps {
  /** Direct 5-layer topic object (used when a module defines its own bespoke content-level Desi model) */
  topic?: DesiMentalModelTopic;
  /** Domain to match within when resolving dynamically from contextHint */
  domain?: DesiDomainId;
  /** Active tab, lesson title, concept name, or algorithm keywords to match the closest Desi model */
  contextHint?: string;
  /** Exact active topic, lesson, problem, or concept title currently on screen */
  subjectLabel?: string;
  /** Optional explicit topic ID override from DESI_MENTAL_MODEL_TOPICS */
  topicId?: string;
  /** Allow switching across related models in the same domain inline */
  allowDomainSwitcher?: boolean;
  /** Compact mode fits cleanly inside inner topic/lesson/card panels */
  variant?: 'full' | 'compact';
}

const KEYWORD_RULES: { match: RegExp; topicId: string }[] = [
  // DSA (10)
  { match: /binary\s*search|sliding\s*window|two\s*pointer|subarray/i, topicId: 'dsa-binary-search-sliding-window' },
  { match: /tree|bst|heap|priority\s*queue|avl|red-black|top.?k/i, topicId: 'dsa-trees-bst-heaps' },
  { match: /trie|prefix|fuzzy|n.?gram|autocomplete|levenshtein/i, topicId: 'dsa-tries-ngram-fuzzy' },
  { match: /recursion|backtrack|n-queen|subset|permutation|divide/i, topicId: 'dsa-recursion-backtracking' },
  { match: /sort|merge\s*sort|quick\s*sort|union.?find|dsu|topo|kahn|kruskal/i, topicId: 'dsa-sorting-dsu-toposort' },
  { match: /array|linked\s*list|pointer|matrix/i, topicId: 'dsa-arrays-vs-linked-lists' },
  { match: /stack|queue|deque|monotonic|bfs/i, topicId: 'dsa-stacks-and-queues' },
  { match: /hash|map|set|frequency|anagram|two\s*sum/i, topicId: 'dsa-hash-maps' },
  { match: /dp|dynamic\s*prog|memo|knapsack|lcs|coin/i, topicId: 'dsa-dynamic-programming' },
  { match: /graph|dijkstra|shortest\s*path|bellman|floyd/i, topicId: 'dsa-graphs-dijkstra-bfs' },

  // OS & Databases (8)
  { match: /process|thread|deadlock|mutex|semaphore|sync|lock|concurrency|pessimistic|optimistic/i, topicId: 'os-processes-threads-deadlock' },
  { match: /memory|paging|tlb|virtual\s*mem|gc|cache\s*local|heap/i, topicId: 'os-virtual-memory-paging-gc' },
  { match: /mvcc|isolation|wal|pitr|recovery|acid|transaction/i, topicId: 'db-mvcc-isolation-wal' },
  { match: /lsm|b\+?tree|shard|partition|replic|oltp|olap|storage/i, topicId: 'db-lsm-btree-sharding' },
  { match: /nosql|cap|pacelc|mongo|cassandra|graph\s*db|vector|hnsw|ivf/i, topicId: 'db-nosql-cap-theorem' },
  { match: /sql|join|explain|optimizer|query|index|schema|view|trigger|window/i, topicId: 'db-sql-optimizer-joins-explain' },
  { match: /bloom|hyperloglog|probabilistic|sketch|cardinality/i, topicId: 'db-probabilistic-bloom-hll' },
  { match: /compiler|ast|bytecode|jit|vm|internals/i, topicId: 'os-compilers-ast-jit' },

  // OOP, Patterns, Microservices & Runtimes (7)
  { match: /solid|encapsul|polymorph|abstract|inherit|oop/i, topicId: 'ood-oop-solid-principles' },
  { match: /factory|builder|adapter|decorator|facade|proxy|singleton|creational|structural/i, topicId: 'ood-creational-structural-patterns' },
  { match: /observer|strategy|circuit|resilience|bulkhead|behavioral|retry|state/i, topicId: 'ood-behavioral-circuit-breaker' },
  { match: /gateway|mesh|istio|mtls|bff|monolith|sidecar|strangler/i, topicId: 'ood-microservices-gateway-mesh' },
  { match: /saga|outbox|2pc|distributed\s*tx|compensat|debezium|cdc|idempoten/i, topicId: 'ood-saga-outbox-distributed-tx' },
  { match: /jvm|python|gil|node|event\s*loop|goroutine|thread|async|future|version|coding/i, topicId: 'ood-polyglot-runtimes-jvm-node-go-python' },
  { match: /ddd|hexagonal|aggregate|bounded\s*context|clean\s*arch|value\s*object/i, topicId: 'ood-ddd-hexagonal-clean' },

  // DevOps & SRE (8)
  { match: /git|gitops|argocd|rebase|branch/i, topicId: 'devops-git-gitops-argocd' },
  { match: /namespace|cgroup|nginx|envoy|reverse\s*proxy|linux/i, topicId: 'devops-linux-namespaces-nginx' },
  { match: /sre|slo|sli|error\s*budget|chaos|postmortem/i, topicId: 'devops-sre-slo-chaos' },
  { match: /docker|container|image|dockerfile/i, topicId: 'devops-docker-containers' },
  { match: /k8s|kubernetes|pod|helm|cluster|orchestr/i, topicId: 'devops-kubernetes' },
  { match: /ci\/?cd|pipeline|sdlc|jenkins|actions|build|flight/i, topicId: 'devops-cicd-pipeline' },
  { match: /blue.?green|canary|rollout|env|deploy/i, topicId: 'devops-blue-green-canary' },
  { match: /terraform|iac|observability|otel|metric|log|trace|cloud-vs-onprem/i, topicId: 'devops-iac-observability' },

  // Cloud, System Design & FinTech (9)
  { match: /consistent\s*hash|rate\s*limit|token\s*bucket|throttl/i, topicId: 'cloud-consistent-hashing-rate-limiting' },
  { match: /upi|payment|idempoten|npci|fintech/i, topicId: 'cloud-upi-idempotency-payments' },
  { match: /nse|bse|trading|stock|matching\s*engine|order\s*book|lmax/i, topicId: 'cloud-nse-bse-matching-engine' },
  { match: /bank|ledger|event\s*sourc|vpc|iam|dr|region|disaster|cloud-fintech/i, topicId: 'cloud-bahi-khata-vpc-dr' },
  { match: /load\s*balanc|alb|l4|l7|traffic/i, topicId: 'cloud-load-balancer' },
  { match: /redis|cach|ttl|evict|stampede/i, topicId: 'cloud-caching-redis' },
  { match: /auto.?scal|hpa|scale|elastic/i, topicId: 'cloud-auto-scaling' },
  { match: /kafka|queue|broker|dlq|pub.?sub|async|event|dfd/i, topicId: 'cloud-kafka-queues' },
  { match: /cdn|bookmyshow|seat|lock|edge|akamai|cloudfront/i, topicId: 'cloud-cdn-distributed-db' },

  // AI, LLMs & Spring AI 2.x (9)
  { match: /transformer|attention|bpe|tokeniz|rope|flash/i, topicId: 'ai-transformers-attention-bpe' },
  { match: /kv\s*cache|quantiz|vllm|gpu|hbm|inference|serving|fp8|int4/i, topicId: 'ai-kv-cache-quantization-gpu' },
  { match: /lora|qlora|fine.?tun|rlhf|dpo|align|grpo|weight/i, topicId: 'ai-lora-rlhf-dpo-alignment' },
  { match: /multi.?agent|langgraph|hitl|spring.?ai|chatclient|eval|beanoutput|structured/i, topicId: 'ai-multi-agent-spring-ai-evals' },
  { match: /train|pretrain|backprop|foundation/i, topicId: 'ai-training-vs-inference' },
  { match: /embed|vector|cosine|semantic|similarity/i, topicId: 'ai-embeddings-vector-search' },
  { match: /rag|retriev|chunk|rerank|questionanswer/i, topicId: 'ai-rag-open-book' },
  { match: /agent|@tool|tool\s*call|mcp|react|agentic/i, topicId: 'ai-agents-tools-mcp' },
  { match: /advisor|guardrail|safety|memory|compact|red.?team|security/i, topicId: 'ai-advisors-guardrails-memory' },

  // Full-Stack, Networking & Security (9)
  { match: /tcp|tls|ssl|bgp|handshake|anycast|encrypt/i, topicId: 'net-tcp-tls13-bgp-routing' },
  { match: /websocket|sse|webhook|poll|stream|real.?time/i, topicId: 'web-websockets-sse-webhooks' },
  { match: /react|fiber|hydrat|virtual\s*dom|frontend|ui|state/i, topicId: 'web-react-fiber-hydration-state' },
  { match: /cors|csrf|xss|sqli|security|graphql|grpc|protobuf|polyglot/i, topicId: 'web-security-graphql-grpc-rest' },
  { match: /internet|dns|http\/?3|quic|pixel|search|browser/i, topicId: 'fs-internet-dns-quic' },
  { match: /lan|wan|vlan|nat|vpn|wireguard|cidr|subnet|network/i, topicId: 'fs-lan-vlan-nat-vpn' },
  { match: /rest|oauth|jwt|auth|token|session/i, topicId: 'fs-rest-jwt-oauth2' },
  { match: /postgres|hikari|jpa|pool|storage/i, topicId: 'fs-postgres-indexes-pooling' },
  { match: /virtual\s*thread|crp|render|framework|storyboard/i, topicId: 'fs-virtual-threads-browser-crp' },
];

function resolveContextualTopic(
  domain?: DesiDomainId,
  contextHint?: string,
  subjectLabel?: string,
  topicId?: string
): DesiMentalModelTopic {
  if (topicId) {
    const exact = DESI_MENTAL_MODEL_TOPICS.find((t) => t.id === topicId);
    if (exact) return exact;
  }

  const domainPool = domain
    ? DESI_MENTAL_MODEL_TOPICS.filter((t) => t.domain === domain)
    : DESI_MENTAL_MODEL_TOPICS;

  const combinedHint = `${subjectLabel ?? ''} ${contextHint ?? ''}`.trim();

  // Check granular topic-level enrichment deepTopicId first (domain-aware!)
  const topicEnrichment = resolveTopicDesiEnrichment(contextHint, subjectLabel, domain);
  if (topicEnrichment) {
    const exactEnriched = DESI_MENTAL_MODEL_TOPICS.find((t) => t.id === topicEnrichment.deepTopicId);
    if (exactEnriched) return exactEnriched;
  }

  if (combinedHint) {
    // 1. Prefer a keyword match within the requested domain first
    for (const rule of KEYWORD_RULES) {
      if (rule.match.test(combinedHint)) {
        const inDomain = domainPool.find((t) => t.id === rule.topicId);
        if (inDomain) return inDomain;
      }
    }
    // 2. Allow cross-domain exact keyword match
    for (const rule of KEYWORD_RULES) {
      if (rule.match.test(combinedHint)) {
        const anywhere = DESI_MENTAL_MODEL_TOPICS.find((t) => t.id === rule.topicId);
        if (anywhere) return anywhere;
      }
    }
  }

  return domainPool[0] ?? DESI_MENTAL_MODEL_TOPICS[0];
}

export const InlineDesiMentalModelBanner: React.FC<InlineDesiMentalModelBannerProps> = ({
  topic: explicitTopic,
  domain,
  contextHint,
  subjectLabel,
  topicId,
  allowDomainSwitcher = true,
  variant = 'full',
}) => {
  const [expanded, setExpanded] = useState(false);
  const [manualTopicId, setManualTopicId] = useState<string | null>(null);
  const [showCheckAnswer, setShowCheckAnswer] = useState(false);
  const [masteredIds, setMasteredIds] = useAccountState<string[]>(
    'desi-mental-models-mastered',
    [],
    'patternforge_desi_mental_models_v1'
  );

  const topicEnrichment = useMemo(
    () => (explicitTopic ? null : resolveTopicDesiEnrichment(contextHint, subjectLabel, domain)),
    [explicitTopic, contextHint, subjectLabel, domain]
  );

  const resolvedDefault = useMemo(
    () => explicitTopic ?? resolveContextualTopic(domain, contextHint, subjectLabel, topicId),
    [explicitTopic, domain, contextHint, subjectLabel, topicId]
  );

  // Reset manual override & self-check answer automatically if the user navigates to a new context/topic
  const contextKey = `${resolvedDefault.id}|${subjectLabel ?? ''}`;
  const [lastContextKey, setLastContextKey] = useState(contextKey);
  if (contextKey !== lastContextKey) {
    setLastContextKey(contextKey);
    if (manualTopicId !== null) {
      setManualTopicId(null);
    }
    if (showCheckAnswer) {
      setShowCheckAnswer(false);
    }
  }

  const activeTopic = useMemo(() => {
    if (explicitTopic) return explicitTopic;
    if (manualTopicId) {
      return (
        DESI_MENTAL_MODEL_TOPICS.find((t) => t.id === manualTopicId) ?? resolvedDefault
      );
    }
    return resolvedDefault;
  }, [explicitTopic, manualTopicId, resolvedDefault]);

  const practicalGuide = useMemo(
    () => getDesiPracticalGuide(activeTopic.id),
    [activeTopic.id]
  );

  const relatedDomainTopics = useMemo(() => {
    if (explicitTopic || !allowDomainSwitcher || variant === 'compact') return [];
    const targetDomain = domain ?? activeTopic.domain;
    const list = DESI_MENTAL_MODEL_TOPICS.filter((t) => t.domain === targetDomain);
    if (!list.some((t) => t.id === activeTopic.id)) {
      return [activeTopic, ...list];
    }
    return list;
  }, [explicitTopic, allowDomainSwitcher, variant, domain, activeTopic]);

  const safeMastered = Array.isArray(masteredIds) ? masteredIds : [];
  const isMastered = safeMastered.includes(activeTopic.id);

  const toggleMastered = () => {
    setMasteredIds((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.includes(activeTopic.id)
        ? list.filter((x) => x !== activeTopic.id)
        : [...list, activeTopic.id];
    });
  };

  const showEnrichmentHook = Boolean(topicEnrichment && !manualTopicId);
  const isCompact = variant === 'compact';
  const plainOneLiner =
    (showEnrichmentHook && topicEnrichment?.plainOneLiner) ||
    practicalGuide?.simpleOneLiner ||
    null;

  return (
    <section
      aria-label={`Desi Mental Model: ${subjectLabel || activeTopic.shortTitle}`}
      className="rounded-xl border border-amber-200/90 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 overflow-hidden"
    >
      {/* Always-Visible Layer 1 (Plain-English Summary + Indian Story + Concrete Example) */}
      <div className={isCompact ? 'p-3.5 sm:p-4 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Desi Mental Model
              </span>
              {(subjectLabel || topicEnrichment?.topicBadge) && (
                <>
                  <span aria-hidden="true" className="text-amber-500/70">
                    ·
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 truncate max-w-[340px]">
                    {subjectLabel || topicEnrichment?.topicBadge}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-amber-500/70">
                ·
              </span>
              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                {activeTopic.complexityOrSlo}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-slate-100">
              <DesiRichText text={activeTopic.analogyTagline} />
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {relatedDomainTopics.length > 1 && (
              <select
                aria-label="Switch related Desi Mental Model"
                value={activeTopic.id}
                onChange={(e) => {
                  setManualTopicId(e.target.value);
                  setShowCheckAnswer(false);
                }}
                className="max-w-[205px] rounded-lg border border-amber-300/80 dark:border-amber-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {relatedDomainTopics.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.shortTitle}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={toggleMastered}
              aria-pressed={isMastered}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isMastered
                  ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-500'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {isMastered ? 'Mastered' : 'Mark Got It'}
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              {expanded ? (
                <>
                  Hide Deep Dive
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  Walkthrough &amp; 5 Layers
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Zero-Jargon 5-Second Plain-English Summary */}
        {plainOneLiner && (
          <div className="rounded-lg border border-amber-200/80 dark:border-amber-800/60 bg-white/90 dark:bg-slate-900/90 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            <span className="font-semibold text-amber-800 dark:text-amber-300">
              In Simple Words:{' '}
            </span>
            <DesiRichText text={plainOneLiner} />
          </div>
        )}

        {/* Topic-Specific Indian Hook + Concrete Example + Bridge */}
        {showEnrichmentHook && topicEnrichment ? (
          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Desi Story:{' '}
              </span>
              <DesiRichText text={topicEnrichment.indianHook} />
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs leading-relaxed">
              <div className="rounded-lg border border-amber-200/70 dark:border-amber-900/50 bg-white/85 dark:bg-slate-900/80 px-3 py-2.5">
                <div className="font-semibold text-amber-800 dark:text-amber-300 mb-0.5">
                  Real Example
                </div>
                <DesiRichText
                  text={topicEnrichment.quickExample}
                  className="text-slate-700 dark:text-slate-300"
                />
              </div>
              <div className="rounded-lg border border-sky-200/70 dark:border-sky-900/50 bg-white/85 dark:bg-slate-900/80 px-3 py-2.5">
                <div className="font-semibold text-sky-800 dark:text-sky-300 mb-0.5">
                  How It Maps Under the Hood
                </div>
                <DesiRichText
                  text={topicEnrichment.technicalBridge}
                  className="text-slate-700 dark:text-slate-300"
                />
              </div>
              <div className="rounded-lg border border-emerald-200/70 dark:border-emerald-900/50 bg-white/85 dark:bg-slate-900/80 px-3 py-2.5">
                <div className="font-semibold text-emerald-800 dark:text-emerald-300 mb-0.5">
                  Production Rule
                </div>
                <DesiRichText
                  text={topicEnrichment.productionTakeaway}
                  className="text-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {(isCompact ? activeTopic.desiStory.slice(0, 1) : activeTopic.desiStory).map(
              (para, idx) => (
                <p key={idx}>
                  <DesiRichText text={para} />
                </p>
              )
            )}
            {practicalGuide && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs leading-relaxed pt-0.5">
                <div className="rounded-lg border border-amber-200/70 dark:border-amber-900/50 bg-white/85 dark:bg-slate-900/80 px-3 py-2">
                  <span className="font-semibold text-amber-800 dark:text-amber-300">
                    Concrete Example:{' '}
                  </span>
                  <DesiRichText
                    text={practicalGuide.walkthroughSteps[0]}
                    className="text-slate-700 dark:text-slate-300"
                  />
                </div>
                <div className="rounded-lg border border-emerald-200/70 dark:border-emerald-900/50 bg-white/85 dark:bg-slate-900/80 px-3 py-2">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                    When To Use:{' '}
                  </span>
                  <DesiRichText
                    text={practicalGuide.whenToUse}
                    className="text-slate-700 dark:text-slate-300"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Compact Inline 1-to-1 Anchor Strip */}
        {!isCompact && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 pt-1">
            {activeTopic.mappingTable.slice(0, 4).map((row) => (
              <div
                key={row.indianElement}
                className="rounded-lg border border-amber-200/70 dark:border-amber-900/50 bg-white/85 dark:bg-slate-900/80 px-3 py-2 space-y-0.5"
              >
                <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 line-clamp-1">
                  <DesiRichText text={row.indianElement} />
                </div>
                <div className="text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-300 line-clamp-1">
                  → {row.technicalComponent}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expandable Practical Walkthrough + Layers 1–5 */}
      {expanded && (
        <div className="border-t border-amber-200/80 dark:border-amber-900/60 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-6">
          {/* Practical Walkthrough, Decision Rules, Interview Takeaway & Self-Check */}
          {practicalGuide && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <ListChecks className="w-4 h-4" aria-hidden="true" />
                <span>Practical Step-by-Step Walkthrough &amp; Quick Self-Check</span>
              </div>

              {/* 3-Step Concrete Worked Example */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {practicalGuide.walkthroughSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1"
                  >
                    <div className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400">
                      Step 0{idx + 1}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <DesiRichText text={step} />
                    </p>
                  </div>
                ))}
              </div>

              {/* Use When vs. Avoid When */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Use This When</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    <DesiRichText text={practicalGuide.whenToUse} />
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-300">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Avoid / Pick Alternative When</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    <DesiRichText text={practicalGuide.whenNotToUse} />
                  </p>
                </div>
              </div>

              {/* 30-Second Interview Answer */}
              <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/20 p-3.5 space-y-1 text-xs leading-relaxed">
                <div className="flex items-center gap-1.5 font-semibold text-sky-800 dark:text-sky-300">
                  <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>30-Second Interview Answer</span>
                </div>
                <p className="text-slate-800 dark:text-slate-200">
                  <DesiRichText text={practicalGuide.interviewAnswer} />
                </p>
              </div>

              {/* Interactive Active-Recall Self-Check */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                    <HelpCircle
                      className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Quick Self-Check</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCheckAnswer((v) => !v)}
                    aria-expanded={showCheckAnswer}
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
                  >
                    {showCheckAnswer ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        Hide Answer
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        Reveal Answer
                      </>
                    )}
                  </button>
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  <DesiRichText text={practicalGuide.quickCheck.question} />
                </p>
                {showCheckAnswer && (
                  <div className="rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-3 text-slate-800 dark:text-slate-200 leading-relaxed">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Answer:{' '}
                    </span>
                    <DesiRichText text={practicalGuide.quickCheck.answer} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Full Story when enrichment hook replaced it in collapsed state */}
          {(showEnrichmentHook || isCompact) && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                01. Complete Everyday Story — {activeTopic.title}
              </div>
              <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeTopic.desiStory.map((para, idx) => (
                  <p key={idx}>
                    <DesiRichText text={para} />
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Layer 2: Complete 1-to-1 Mapping Table */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <Table2 className="w-4 h-4" aria-hidden="true" />
              <span>02. Complete Concept-to-Code 1-to-1 Mapping</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
                    <th className="py-2 pr-4 font-semibold">Real-World Indian Element</th>
                    <th className="py-2 pr-4 font-semibold text-sky-700 dark:text-sky-400">
                      Technical Component
                    </th>
                    <th className="py-2 font-semibold">Role in the System</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {activeTopic.mappingTable.map((row) => (
                    <tr key={row.indianElement}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                        <DesiRichText text={row.indianElement} />
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-emerald-800 dark:text-emerald-300">
                        {row.technicalComponent}
                      </td>
                      <td className="py-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <DesiRichText text={row.roleInSystem} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Layer 3: Under-the-Hood Mechanics + Mermaid Diagram */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              <span>03. Under-the-Hood Engineering Mechanics</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeTopic.technicalBreakdownSteps.map((step, idx) => (
                <div
                  key={step.stepTitle}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-1"
                >
                  <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    Mechanic 0{idx + 1}
                  </div>
                  <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <DesiRichText text={step.stepTitle} />
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <DesiRichText text={step.detail} />
                  </p>
                </div>
              ))}
            </div>
            <FlightMermaidViewer
              title={activeTopic.mermaidTitle}
              subtitle="Visual flow connecting the Indian mental model directly to production mechanics."
              mermaidCode={activeTopic.mermaidCode}
              trafficDomain={activeTopic.domain === 'devops' ? 'devops' : 'system-design'}
              compact
            />
          </div>

          {/* Layer 4: Production Code */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>04. Production Implementation</span>
                <span className="font-mono text-slate-500 dark:text-slate-400 font-normal">
                  · {activeTopic.codeFileName}
                </span>
              </div>
              <CopyButton
                text={activeTopic.codeSnippet}
                label="Copy Code"
                copiedLabel="Copied"
                size="xs"
              />
            </div>
            <pre className="p-4 text-xs font-mono leading-relaxed text-sky-100 bg-slate-950 overflow-x-auto">
              <code>{activeTopic.codeSnippet}</code>
            </pre>
          </div>

          {/* Layer 5: IPL Final / Tatkal Rush Reality Check */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>05. Production Reality Check (IPL Final / Tatkal Rush Scale)</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs leading-relaxed">
              <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>What Breaks Under Rush</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  <DesiRichText text={activeTopic.productionReality.tatkalSpikeFailure} />
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Senior Engineer Fix</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  <DesiRichText text={activeTopic.productionReality.seniorEngineerFix} />
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                  <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Beginner &quot;Jugaad&quot; Mistake</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  <DesiRichText text={activeTopic.productionReality.beginnerJugaadMistake} />
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
