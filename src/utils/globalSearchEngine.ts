import type { TopView } from '../store/usePatternForgeStore';
import type { GameLaunchTarget } from '../features/dsa-games/data/contentGameLinks';
import { levenshteinDistance } from './ngramEngine';

export type SearchMatchMode = 'engine' | 'hybrid' | 'context' | 'ngram' | 'word';

export type GlobalSearchCategory =
  | 'all'
  | 'studios'
  | 'dsa'
  | 'system-design'
  | 'ai'
  | 'cloud-devops'
  | 'os-db'
  | 'network-web'
  | 'ood-lang'
  | 'desi';

export type GlobalSearchAction =
  | { type: 'view'; view: TopView; subSection?: string; queryHint?: string }
  | { type: 'algorithm'; algorithmId: string }
  | { type: 'ngram'; ngramId: string }
  | { type: 'curriculum-topic'; topicId: string }
  | { type: 'classic-problem'; problemId: string }
  | { type: 'pattern28'; patternId: string }
  | { type: 'solver-problem'; title: string; statement: string; difficulty?: 'Easy' | 'Medium' | 'Hard'; topics?: string[] }
  | { type: 'roadmap-tab'; tab: 'patterns28' | 'product-master' | 'bigtech48' | 'highroi45' | 'skilltree' }
  | { type: 'hub-tab'; view: 'system-design' | 'revision' | 'skill-tree' | 'schemas'; subSection?: string }
  | { type: 'game'; target: GameLaunchTarget };

export interface GlobalSearchDocument {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  studioLabel: string;
  category: Exclude<GlobalSearchCategory, 'all'>;
  keywords: string[];
  desiHook?: string;
  action: GlobalSearchAction;
  /** Higher priority breaks ties in favor of canonical studios/modules */
  priority?: number;
}

export type MatchReasonLabel = 'Exact' | 'Word' | 'N-Gram' | 'Context' | 'Multi-Pass' | 'Graph' | 'KAG';

export interface GlobalSearchResult {
  doc: GlobalSearchDocument;
  score: number;
  confidencePct: number;
  primaryReason: MatchReasonLabel;
  matchedTerms: string[];
  ngramOverlapPct: number;
  contextMatches: string[];
  agreementCount?: number;
  agreementTotal?: number;
  hopDistance?: number;
  cacheStatus?: string;
}

interface IndexedDocument {
  doc: GlobalSearchDocument;
  titleNorm: string;
  subtitleNorm: string;
  summaryNorm: string;
  keywordsNorm: string;
  studioNorm: string;
  fullNorm: string;
  titleTokens: string[];
  keywordTokens: string[];
  bodyTokens: string[];
  titleTokenSet: Set<string>;
  titleStemSet: Set<string>;
  keywordTokenSet: Set<string>;
  keywordStemSet: Set<string>;
  bodyTokenSet: Set<string>;
  allTokenSet: Set<string>;
  titleTrigrams: Set<string>;
  titleBigrams: Set<string>;
  keywordTrigrams: Set<string>;
  contextClusterIds: Set<number>;
}

/**
 * Rich engineering semantic/context clusters.
 * Any query mentioning a concept in a cluster expands contextually to sibling terms
 * so natural-language intent ("prevent double payment", "slow sql join", "k8s crash",
 * "browser render pixels", "typo search") reliably finds the exact right modules.
 */
const CONTEXT_CLUSTERS: string[][] = [
  ['array', 'two pointers', 'sliding window', 'subarray', 'prefix sum', 'kadane', 'window', 'contiguous', 'in-place'],
  ['hash', 'hashmap', 'hashset', 'dictionary', 'dict', 'frequency', 'counting', 'anagram', 'collision', 'bucket', 'o(1)'],
  ['linked list', 'pointer', 'cycle', 'floyd', 'tortoise', 'hare', 'fast slow', 'reverse list', 'lru', 'lfu', 'doubly linked'],
  ['stack', 'queue', 'deque', 'monotonic stack', 'monotonic queue', 'next greater', 'parentheses', 'histogram', 'lifo', 'fifo'],
  ['binary search', 'sorted', 'bisect', 'lower bound', 'upper bound', 'search space', 'monotonic', 'o(log n)', 'rotated array'],
  ['tree', 'binary tree', 'bst', 'avl', 'red black', 'traversal', 'inorder', 'preorder', 'postorder', 'lca', 'diameter', 'serialize'],
  ['trie', 'prefix tree', 'autocomplete', 'typeahead', 'dictionary search', 'word search', 'radix'],
  ['segment tree', 'fenwick', 'binary indexed tree', 'range query', 'lazy propagation', 'rmq', 'sparse table'],
  ['heap', 'priority queue', 'top k', 'kth largest', 'median stream', 'merge k', 'min heap', 'max heap', 'heapq'],
  ['graph', 'bfs', 'dfs', 'shortest path', 'dijkstra', 'bellman ford', 'floyd warshall', 'a*', 'astar', 'weighted graph'],
  ['topological sort', 'dag', 'kahn', 'dependency', 'course schedule', 'cycle detection', 'scc', 'tarjan', 'kosaraju'],
  ['union find', 'dsu', 'disjoint set', 'connected components', 'kruskal', 'prim', 'mst', 'minimum spanning tree'],
  ['dp', 'dynamic programming', 'memoization', 'tabulation', 'knapsack', 'lis', 'lcs', 'coin change', 'edit distance', 'subproblem', 'srtbot', 'state transition'],
  ['recursion', 'backtracking', 'permutations', 'combinations', 'subsets', 'n-queens', 'sudoku', 'branch and bound', 'call stack'],
  ['greedy', 'interval', 'merge intervals', 'meeting rooms', 'scheduling', 'activity selection', 'huffman'],
  ['sorting', 'quicksort', 'mergesort', 'heapsort', 'timsort', 'counting sort', 'radix sort', 'bucket sort', 'stable sort'],
  ['string', 'kmp', 'rabin karp', 'z algorithm', 'manacher', 'aho corasick', 'rolling hash', 'palindrome', 'substring'],
  ['fuzzy', 'ngram', 'n-gram', 'trigram', 'bigram', 'levenshtein', 'damerau', 'jaccard', 'dice', 'cosine', 'bm25', 'tf-idf', 'bk-tree', 'minhash', 'lsh', 'simhash', 'bloom filter', 'soundex', 'metaphone', 'typo', 'misspelling', 'spell check'],
  ['bit manipulation', 'xor', 'bitmask', 'power of two', 'shift', 'hamming'],
  ['os', 'operating system', 'kernel', 'user mode', 'kernel mode', 'syscall', 'system call', 'interrupt', 'trap', 'von neumann'],
  ['process', 'thread', 'pcb', 'context switch', 'fork', 'exec', 'zombie', 'orphan', 'ipc', 'pipe', 'shared memory', 'multithreading'],
  ['cpu scheduling', 'round robin', 'sjf', 'srtf', 'fcfs', 'cfs', 'priority scheduling', 'preemptive', 'starvation', 'convoy effect', 'quantum'],
  ['deadlock', 'mutex', 'semaphore', 'monitor', 'race condition', 'critical section', 'banker', 'coffman', 'dining philosophers', 'producer consumer', 'lock', 'synchronization'],
  ['virtual memory', 'paging', 'page table', 'tlb', 'page fault', 'thrashing', 'lru replacement', 'segmentation', 'swapping', 'mmu', 'ram'],
  ['file system', 'inode', 'ext4', 'disk scheduling', 'scan', 'c-scan', 'elevator', 'ssd', 'nvme', 'raid', 'journaling', 'vfs'],
  ['database', 'db', 'sql', 'postgres', 'postgresql', 'mysql', 'rdbms', 'table', 'schema', 'ddl', 'dml', 'dql', 'normalization'],
  ['index', 'b+ tree', 'b-tree', 'btree', 'lsm', 'lsm-tree', 'sstable', 'memtable', 'compaction', 'gin', 'gist', 'hash index', 'covering index', 'slow query', 'explain', 'query planner'],
  ['join', 'nested loop', 'hash join', 'merge join', 'inner join', 'left join', 'window function', 'cte', 'subquery', 'aggregation'],
  ['transaction', 'acid', 'mvcc', 'wal', 'aries', 'write ahead log', 'isolation', 'serializable', 'snapshot', 'phantom read', 'dirty read', 'pitr', 'crash recovery', 'vacuum'],
  ['rls', 'row level security', 'cdc', 'debezium', 'replication', 'sharding', 'partitioning', 'consistent hashing', 'read replica', 'pgbouncer', 'hikaricp', 'connection pool'],
  ['nosql', 'mongodb', 'mongoose', 'dynamodb', 'cassandra', 'redis', 'document store', 'key value', 'wide column', 'timeseries'],
  ['cache', 'caching', 'redis', 'memcached', 'cdn', 'cache aside', 'write through', 'write back', 'cache stampede', 'thundering herd', 'eviction', 'ttl', 'invalidation'],
  ['system design', 'hld', 'architecture', 'scalability', 'high availability', 'fault tolerance', 'cap', 'pacelc', 'raft', 'paxos', 'consensus', 'leader election', 'quorum'],
  ['load balancer', 'alb', 'nlb', 'nginx', 'envoy', 'l4', 'l7', 'reverse proxy', 'api gateway', 'rate limiter', 'token bucket', 'leaky bucket', 'sliding window log', 'backpressure'],
  ['microservices', 'saga', 'cqrs', 'event sourcing', 'outbox', 'circuit breaker', 'bulkhead', 'retry', 'idempotency', 'service mesh', 'istio', 'grpc', 'protobuf', 'distributed tracing'],
  ['kafka', 'rabbitmq', 'sqs', 'pub sub', 'event driven', 'eda', 'message queue', 'broker', 'consumer group', 'dead letter queue', 'dlq', 'stream', 'backpressure'],
  ['payment', 'upi', 'npci', 'fintech', 'banking', 'double payment', 'idempotent', 'ledger', 'double entry', 'hdfc', 'sbi', 'core banking', 'pci', 'rbi', 'settlement'],
  ['stock exchange', 'nse', 'bse', 'order book', 'matching engine', 'low latency', 'fix protocol', 'trading', 'market data'],
  ['bookmyshow', 'ticket', 'seat lock', 'flash sale', 'inventory', 'distributed lock', 'redlock', 'lua script', 'hotstar', 'ipl', 'cricket', 'spike'],
  ['instagram', 'feed', 'timeline', 'fanout', 'twitter', 'whatsapp', 'chat', 'uber', 'swiggy', 'zomato', 'netflix', 'youtube', 'spotify', 'ecommerce', 'amazon', 'flipkart', 'url shortener'],
  ['cloud', 'aws', 'gcp', 'vpc', 'subnet', 'route 53', 'cloudfront', 'waf', 'cloud armor', 's3', 'gcs', 'eks', 'gke', 'fargate', 'cloud run', 'iam', 'zero trust'],
  ['devops', 'docker', 'container', 'kubernetes', 'k8s', 'pod', 'deployment', 'helm', 'ingress', 'hpa', 'terraform', 'pulumi', 'iac', 'ansible'],
  ['ci cd', 'cicd', 'pipeline', 'github actions', 'jenkins', 'argocd', 'gitops', 'canary', 'blue green', 'rolling update', 'rollback', 'feature flag', 'sdlc', 'flight simulator'],
  ['observability', 'prometheus', 'grafana', 'opentelemetry', 'jaeger', 'elk', 'logging', 'metrics', 'tracing', 'sre', 'slo', 'sli', 'sla', 'error budget', 'incident', 'runbook'],
  ['network', 'networking', 'internet', 'lan', 'wan', 'man', 'pan', 'isp', 'subsea cable', 'fiber', 'router', 'switch', 'hub', 'osi', 'tcp/ip', 'packet switching'],
  ['ip', 'ipv4', 'ipv6', 'cidr', 'subnet', 'subnetting', 'nat', 'pat', 'vlan', 'arp', 'dhcp', 'icmp', 'mac address', 'gateway'],
  ['routing', 'bgp', 'ospf', 'rip', 'autonomous system', 'anycast', 'peering', 'traceroute', 'mtr', 'ping'],
  ['tcp', 'udp', '3-way handshake', 'syn', 'ack', 'congestion control', 'quic', 'http', 'http2', 'http3', 'websocket', 'sse', 'tls', 'ssl', 'https', 'certificate', 'dns', 'resolver', 'nameserver'],
  ['vpn', 'wireguard', 'ipsec', 'openvpn', 'tunnel', 'encryption', 'firewall', 'acl', 'zero trust', 'bastion', 'ssh', 'ddos'],
  ['browser', 'crp', 'critical rendering path', 'dom', 'cssom', 'render tree', 'layout', 'paint', 'composite', 'hydration', 'google search', 'crawler', 'indexer', 'pagerank', 'inverted index'],
  ['ai', 'llm', 'genai', 'transformer', 'attention', 'self attention', 'weights', 'tokenizer', 'bpe', 'embeddings', 'softmax', 'fine tuning', 'lora', 'qlora', 'rlhf', 'dpo', 'alignment'],
  ['rag', 'retrieval', 'vector', 'vector database', 'pgvector', 'hnsw', 'ivf', 'chunking', 'reranking', 'hybrid search', 'hallucination', 'grounding', 'evals', 'guardrails'],
  ['agent', 'agentic', 'tool calling', 'function calling', 'react loop', 'mcp', 'model context protocol', 'multi agent', 'memory', 'planning', 'orchestration', 'langgraph', 'langops'],
  ['spring ai', 'chatclient', 'chatmodel', 'advisor', 'prompttemplate', 'beanoutputconverter', 'structured output', 'vectorstore', 'ollama', 'spring boot 4', 'java 21'],
  ['gpu', 'vllm', 'pagedattention', 'kv cache', 'hbm3', 'quantization', 'fp8', 'int4', 'tensor parallelism', 'inference', 'chatgpt', 'gemini', 'claude', 'streaming tokens'],
  ['oop', 'ood', 'solid', 'srp', 'ocp', 'lsp', 'isp', 'dip', 'encapsulation', 'inheritance', 'polymorphism', 'abstraction', 'composition', 'lld', 'class diagram', 'uml'],
  ['design pattern', 'gof', 'singleton', 'factory', 'abstract factory', 'builder', 'prototype', 'adapter', 'decorator', 'facade', 'proxy', 'bridge', 'composite', 'strategy', 'observer', 'command', 'state', 'chain of responsibility', 'template method', 'iterator', 'visitor', 'mediator'],
  ['python', 'cpython', 'gil', 'asyncio', 'generator', 'decorator', 'mro', 'metaclasses', 'list comprehension', 'pydantic', 'fastapi', 'django', 'uvicorn'],
  ['java', 'jvm', 'gc', 'zgc', 'g1gc', 'virtual threads', 'loom', 'record', 'sealed class', 'stream api', 'completablefuture', 'concurrenthashmap', 'spring boot', 'tomcat', 'netty'],
  ['fullstack', 'full stack', 'backend', 'frontend', 'rest', 'graphql', 'oauth', 'jwt', 'rbac', 'orm', 'prisma', 'hibernate', 'nestjs', 'express', 'go', 'rust', 'rails', 'dotnet'],
  ['desi', 'analogy', 'mental model', 'indian', 'irctc', 'tatkal', 'dabbawala', 'kirana', 'shaadi', 'wedding', 'chai', 'traffic police', 'jugaad', 'mumbai local', 'tiffin', 'token', 'challan', 'parle-g', 'amul', 'haldiram', 'silk board', 'bahi khata', 'biryani', 'rajdhani', 'baraat', 'thali', 'darshan', 'darshini', 'aadhaar'],
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'and', 'or', 'as', 'how', 'what', 'why', 'when',
  'where', 'do', 'does', 'can', 'it', 'its', 'be', 'this', 'that', 'vs', 'into',
]);

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/b\+\s*tree/g, 'btree b+tree')
    .replace(/c\+\+/g, 'cpp')
    .replace(/ci\/cd/g, 'cicd ci cd')
    .replace(/tcp\/ip/g, 'tcp ip tcpip')
    .replace(/[^a-z0-9+.#*\s-]/g, ' ')
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeWords(normalized: string): string[] {
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ''))
    .filter((w) => w.length > 0);
}

function lightStem(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);
  return word;
}

export function buildCharNGrams(text: string, n: number): Set<string> {
  const grams = new Set<string>();
  const words = tokenizeWords(text);
  const pad = '_'.repeat(n - 1);
  for (const w of words) {
    if (w.length < 2) continue;
    const padded = `${pad}${w}${pad}`;
    for (let i = 0; i <= padded.length - n; i++) {
      grams.add(padded.slice(i, i + n));
    }
  }
  const compact = text.replace(/\s+/g, '');
  if (compact.length >= n && compact.length <= 48) {
    for (let i = 0; i <= compact.length - n; i++) {
      grams.add(compact.slice(i, i + n));
    }
  }
  return grams;
}

function diceCoefficient(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const g of smaller) {
    if (larger.has(g)) inter++;
  }
  return (2 * inter) / (setA.size + setB.size);
}

function containmentOverlap(queryGrams: Set<string>, docGrams: Set<string>): number {
  if (queryGrams.size === 0 || docGrams.size === 0) return 0;
  let inter = 0;
  for (const g of queryGrams) {
    if (docGrams.has(g)) inter++;
  }
  return inter / queryGrams.size;
}

// Precompute normalized cluster lookup
const NORMALIZED_CLUSTERS = CONTEXT_CLUSTERS.map((terms) =>
  terms.map((t) => normalizeSearchText(t)).filter(Boolean)
);

function findMatchingClusterIds(normalizedText: string, tokens: string[]): Set<number> {
  const matched = new Set<number>();
  const tokenSet = new Set(tokens);
  const stemmedSet = new Set(tokens.map(lightStem));

  for (let cid = 0; cid < NORMALIZED_CLUSTERS.length; cid++) {
    const cluster = NORMALIZED_CLUSTERS[cid];
    for (const term of cluster) {
      if (term.includes(' ')) {
        if (normalizedText.includes(term)) {
          matched.add(cid);
          break;
        }
      } else if (tokenSet.has(term) || stemmedSet.has(lightStem(term))) {
        matched.add(cid);
        break;
      }
    }
  }
  return matched;
}

export class HybridGlobalSearchIndex {
  private docs: IndexedDocument[] = [];
  private trigramPostings = new Map<string, number[]>();
  private wordPostings = new Map<string, number[]>();
  private clusterPostings = new Map<number, number[]>();

  constructor(documents: GlobalSearchDocument[]) {
    this.build(documents);
  }

  public get size(): number {
    return this.docs.length;
  }

  private build(documents: GlobalSearchDocument[]): void {
    this.docs = [];
    this.trigramPostings.clear();
    this.wordPostings.clear();
    this.clusterPostings.clear();

    for (let idx = 0; idx < documents.length; idx++) {
      const doc = documents[idx];
      const titleNorm = normalizeSearchText(doc.title);
      const subtitleNorm = normalizeSearchText(doc.subtitle ?? '');
      const summaryNorm = normalizeSearchText(`${doc.summary} ${doc.desiHook ?? ''}`);
      const keywordsNorm = normalizeSearchText(doc.keywords.join(' '));
      const studioNorm = normalizeSearchText(doc.studioLabel);
      const fullNorm = `${titleNorm} ${subtitleNorm} ${keywordsNorm} ${studioNorm} ${summaryNorm}`.trim();

      const titleTokens = tokenizeWords(`${titleNorm} ${subtitleNorm}`);
      const keywordTokens = tokenizeWords(`${keywordsNorm} ${studioNorm}`);
      const bodyTokens = tokenizeWords(summaryNorm);
      const titleTokenSet = new Set(titleTokens);
      const titleStemSet = new Set(titleTokens.map(lightStem));
      const keywordTokenSet = new Set(keywordTokens);
      const keywordStemSet = new Set(keywordTokens.map(lightStem));
      const bodyTokenSet = new Set(bodyTokens);
      const allTokenSet = new Set<string>([
        ...titleTokens,
        ...keywordTokens,
        ...bodyTokens,
        ...titleStemSet,
        ...keywordStemSet,
      ]);

      const titleTrigrams = buildCharNGrams(`${titleNorm} ${subtitleNorm}`, 3);
      const titleBigrams = buildCharNGrams(`${titleNorm} ${subtitleNorm}`, 2);
      const keywordTrigrams = buildCharNGrams(`${keywordsNorm} ${studioNorm}`, 3);
      const contextClusterIds = findMatchingClusterIds(
        `${titleNorm} ${subtitleNorm} ${keywordsNorm} ${summaryNorm}`,
        Array.from(allTokenSet)
      );

      this.docs.push({
        doc,
        titleNorm,
        subtitleNorm,
        summaryNorm,
        keywordsNorm,
        studioNorm,
        fullNorm,
        titleTokens,
        keywordTokens,
        bodyTokens,
        titleTokenSet,
        titleStemSet,
        keywordTokenSet,
        keywordStemSet,
        bodyTokenSet,
        allTokenSet,
        titleTrigrams,
        titleBigrams,
        keywordTrigrams,
        contextClusterIds,
      });

      // Populate inverted indices for fast candidate retrieval
      for (const token of allTokenSet) {
        if (token.length < 2) continue;
        let list = this.wordPostings.get(token);
        if (!list) {
          list = [];
          this.wordPostings.set(token, list);
        }
        list.push(idx);
      }

      const unionTrigrams = new Set<string>([...titleTrigrams, ...keywordTrigrams]);
      for (const gram of unionTrigrams) {
        let list = this.trigramPostings.get(gram);
        if (!list) {
          list = [];
          this.trigramPostings.set(gram, list);
        }
        list.push(idx);
      }

      for (const cid of contextClusterIds) {
        let list = this.clusterPostings.get(cid);
        if (!list) {
          list = [];
          this.clusterPostings.set(cid, list);
        }
        list.push(idx);
      }
    }
  }

  public search(
    rawQuery: string,
    options?: {
      mode?: SearchMatchMode;
      category?: GlobalSearchCategory;
      limit?: number;
    }
  ): GlobalSearchResult[] {
    const mode = options?.mode ?? 'hybrid';
    const category = options?.category ?? 'all';
    const limit = options?.limit ?? 30;

    const queryNorm = normalizeSearchText(rawQuery);
    if (!queryNorm) {
      return this.getFeaturedDefaults(category, limit);
    }

    const rawTokens = tokenizeWords(queryNorm);
    const meaningfulTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));
    const activeTokens = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;
    const stemmedQueryTokens = activeTokens.map(lightStem);

    const queryTrigrams = buildCharNGrams(queryNorm, 3);
    const queryBigrams = buildCharNGrams(queryNorm, 2);

    // Find context clusters matched by the query (including fuzzy-corrected tokens for typo tolerance!)
    const queryClusters = findMatchingClusterIds(queryNorm, activeTokens);
    if (queryClusters.size === 0 && (mode === 'hybrid' || mode === 'context')) {
      // Allow 1-edit typo match against cluster terms of length >= 4
      for (const qt of activeTokens) {
        if (qt.length < 4) continue;
        for (let cid = 0; cid < NORMALIZED_CLUSTERS.length; cid++) {
          for (const term of NORMALIZED_CLUSTERS[cid]) {
            if (term.includes(' ') || Math.abs(term.length - qt.length) > 1) continue;
            if (levenshteinDistance(qt, term, 1) <= 1) {
              queryClusters.add(cid);
              break;
            }
          }
        }
      }
    }

    // Gather candidate doc indices via inverted indices (falls back to full scan for short 1-2 char queries)
    const candidateIds = new Set<number>();
    if (queryNorm.length <= 2) {
      for (let i = 0; i < this.docs.length; i++) candidateIds.add(i);
    } else {
      for (const qt of activeTokens) {
        const stem = lightStem(qt);
        for (const id of this.wordPostings.get(qt) ?? []) candidateIds.add(id);
        for (const id of this.wordPostings.get(stem) ?? []) candidateIds.add(id);
      }
      if (mode !== 'word') {
        for (const g of queryTrigrams) {
          for (const id of this.trigramPostings.get(g) ?? []) candidateIds.add(id);
        }
      }
      if (mode === 'hybrid' || mode === 'context') {
        for (const cid of queryClusters) {
          for (const id of this.clusterPostings.get(cid) ?? []) candidateIds.add(id);
        }
      }
      // Also catch prefix/substring word matches for short or partial prefixes
      if (candidateIds.size < 40 || mode === 'word') {
        for (let i = 0; i < this.docs.length; i++) {
          const d = this.docs[i];
          if (
            d.titleNorm.includes(queryNorm) ||
            d.keywordsNorm.includes(queryNorm) ||
            d.summaryNorm.includes(queryNorm) ||
            activeTokens.some((t) => t.length >= 2 && (d.titleNorm.includes(t) || d.keywordsNorm.includes(t)))
          ) {
            candidateIds.add(i);
          }
        }
      }
    }

    const scored: GlobalSearchResult[] = [];

    for (const idx of candidateIds) {
      const entry = this.docs[idx];
      if (category !== 'all' && entry.doc.category !== category) continue;

      let exactScore = 0;
      let wordScore = 0;
      let ngramScore = 0;
      let contextScore = 0;

      const matchedTerms = new Set<string>();
      const contextMatches: string[] = [];

      // 1. Exact & Phrase Substring Scoring
      if (entry.titleNorm === queryNorm) {
        exactScore = 100;
        matchedTerms.add(queryNorm);
      } else if (entry.titleNorm.startsWith(queryNorm)) {
        exactScore = 88;
        matchedTerms.add(queryNorm);
      } else if (entry.titleNorm.includes(queryNorm)) {
        exactScore = 76;
        matchedTerms.add(queryNorm);
      } else if (entry.subtitleNorm.includes(queryNorm)) {
        exactScore = 66;
        matchedTerms.add(queryNorm);
      } else if (entry.keywordsNorm.includes(queryNorm)) {
        exactScore = 62;
        matchedTerms.add(queryNorm);
      } else if (entry.summaryNorm.includes(queryNorm)) {
        exactScore = 44;
        matchedTerms.add(queryNorm);
      }

      // 2. Word-Level Token & Prefix Coverage Scoring
      let tokenHits = 0;
      let weightedTokenPoints = 0;
      for (let tIdx = 0; tIdx < activeTokens.length; tIdx++) {
        const qt = activeTokens[tIdx];
        const qStem = stemmedQueryTokens[tIdx];

        const inTitleExact = entry.titleTokenSet.has(qt) || entry.titleStemSet.has(qStem);
        const inTitlePrefix = !inTitleExact && entry.titleTokens.some((w) => w.startsWith(qt) || (qt.length >= 3 && w.includes(qt)));
        const inKeywordExact = entry.keywordTokenSet.has(qt) || entry.keywordStemSet.has(qStem);
        const inKeywordPrefix = !inKeywordExact && entry.keywordTokens.some((w) => w.startsWith(qt));
        const inBody = entry.bodyTokenSet.has(qt) || (qt.length >= 3 && entry.summaryNorm.includes(qt));

        if (inTitleExact) {
          tokenHits++;
          weightedTokenPoints += 1.0;
          matchedTerms.add(qt);
        } else if (inTitlePrefix) {
          tokenHits++;
          weightedTokenPoints += 0.82;
          matchedTerms.add(qt);
        } else if (inKeywordExact) {
          tokenHits++;
          weightedTokenPoints += 0.72;
          matchedTerms.add(qt);
        } else if (inKeywordPrefix) {
          tokenHits++;
          weightedTokenPoints += 0.56;
          matchedTerms.add(qt);
        } else if (inBody) {
          tokenHits++;
          weightedTokenPoints += 0.42;
          matchedTerms.add(qt);
        }
      }

      if (activeTokens.length > 0 && tokenHits > 0) {
        const coverage = tokenHits / activeTokens.length;
        const avgWeight = weightedTokenPoints / activeTokens.length;
        wordScore = Math.min(92, avgWeight * 74 + coverage * 18);
      }

      // 3. Character N-Gram + Typo-Tolerant Edit Distance Scoring
      const triDiceTitle = diceCoefficient(queryTrigrams, entry.titleTrigrams);
      const triContainTitle = containmentOverlap(queryTrigrams, entry.titleTrigrams);
      const biDiceTitle = diceCoefficient(queryBigrams, entry.titleBigrams);
      const triContainKeywords = containmentOverlap(queryTrigrams, entry.keywordTrigrams);

      // Best fuzzy token-to-token Levenshtein match (great for single-word typos like "dijksta", "kubernets")
      let bestFuzzyWordSim = 0;
      for (const qt of activeTokens) {
        if (qt.length < 3) continue;
        const maxEdits = qt.length <= 4 ? 1 : 2;
        for (const dt of entry.titleTokens) {
          if (Math.abs(dt.length - qt.length) > maxEdits) continue;
          const dist = levenshteinDistance(qt, dt, maxEdits);
          if (dist <= maxEdits) {
            const sim = 1 - dist / Math.max(qt.length, dt.length);
            if (sim > bestFuzzyWordSim) {
              bestFuzzyWordSim = sim;
              matchedTerms.add(dt);
            }
          }
        }
        if (bestFuzzyWordSim < 0.85) {
          for (const kt of entry.keywordTokens) {
            if (Math.abs(kt.length - qt.length) > maxEdits) continue;
            const dist = levenshteinDistance(qt, kt, maxEdits);
            if (dist <= maxEdits) {
              const sim = (1 - dist / Math.max(qt.length, kt.length)) * 0.9;
              if (sim > bestFuzzyWordSim) {
                bestFuzzyWordSim = sim;
                matchedTerms.add(kt);
              }
            }
          }
        }
      }

      const rawNgramSim = Math.max(
        triDiceTitle * 0.65 + triContainTitle * 0.35,
        biDiceTitle * 0.78,
        triContainKeywords * 0.72,
        bestFuzzyWordSim * 0.96
      );
      const ngramOverlapPct = Math.round(Math.min(1, rawNgramSim) * 100);
      if (rawNgramSim >= 0.24) {
        // Direct fuzzy title token match (e.g. "dijksta" -> "Dijkstra", "dedlock" -> "Deadlock") gets top billing
        const directFuzzyBoost = bestFuzzyWordSim >= 0.72 ? 12 : 0;
        ngramScore = Math.min(94, rawNgramSim * 88 + directFuzzyBoost);
      }

      // 4. Semantic / Context Cluster Scoring
      if (queryClusters.size > 0) {
        let sharedClusters = 0;
        for (const cid of queryClusters) {
          if (entry.contextClusterIds.has(cid)) {
            sharedClusters++;
            const sample = NORMALIZED_CLUSTERS[cid].slice(0, 2).join(' / ');
            contextMatches.push(sample);
          }
        }
        if (sharedClusters > 0) {
          const clusterRatio = sharedClusters / queryClusters.size;
          const titleBoost = exactScore > 0 || wordScore > 40 ? 14 : 0;
          contextScore = Math.min(78, clusterRatio * 56 + titleBoost + (entry.doc.priority ?? 0) * 0.35);
        }
      }

      // Combine according to selected mode
      let finalScore = 0;
      let primaryReason: MatchReasonLabel = 'Word';
      const priorityTieBreaker = (entry.doc.priority ?? 0) * 0.35;

      if (mode === 'word') {
        finalScore = Math.max(exactScore, wordScore) + priorityTieBreaker;
        if (Math.max(exactScore, wordScore) < 20) continue;
        primaryReason = exactScore >= wordScore && exactScore >= 60 ? 'Exact' : 'Word';
      } else if (mode === 'ngram') {
        finalScore = Math.max(ngramScore, exactScore * 0.6) + priorityTieBreaker;
        if (ngramOverlapPct < 24 && exactScore < 60) continue;
        primaryReason = exactScore >= 85 ? 'Exact' : 'N-Gram';
      } else if (mode === 'context') {
        finalScore = contextScore * 0.74 + wordScore * 0.3 + exactScore * 0.28 + ngramScore * 0.15 + priorityTieBreaker;
        if (contextScore < 18 && wordScore < 35 && exactScore < 50) continue;
        primaryReason = contextScore >= 35 ? 'Context' : exactScore >= 65 ? 'Exact' : 'Word';
      } else {
        // Hybrid: reliably blends Exact + Word + N-Gram + Context without letting generic studios drown direct topic hits
        const topSignal = Math.max(exactScore, wordScore, ngramScore, contextScore);
        const secondaryBonus =
          (exactScore > 0 ? 7 : 0) +
          (wordScore > 30 ? 5 : 0) +
          (ngramScore > 35 ? 5 : 0) +
          (contextScore > 25 ? 4 : 0);
        finalScore = topSignal + secondaryBonus + priorityTieBreaker;

        if (topSignal < 24) continue;

        if (exactScore >= 72) {
          primaryReason = 'Exact';
        } else if (ngramScore >= wordScore && ngramScore >= contextScore && ngramScore >= 40) {
          primaryReason = 'N-Gram';
        } else if (wordScore >= ngramScore && wordScore >= contextScore && wordScore >= 36) {
          primaryReason = 'Word';
        } else if (contextScore >= 24) {
          primaryReason = 'Context';
        } else {
          primaryReason = 'N-Gram';
        }
      }

      const confidencePct = Math.max(12, Math.min(99, Math.round(finalScore)));
      scored.push({
        doc: entry.doc,
        score: finalScore,
        confidencePct,
        primaryReason,
        matchedTerms: Array.from(matchedTerms).slice(0, 6),
        ngramOverlapPct,
        contextMatches: contextMatches.slice(0, 2),
      });
    }

    scored.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
    return scored.slice(0, limit);
  }

  private getFeaturedDefaults(category: GlobalSearchCategory, limit: number): GlobalSearchResult[] {
    const filtered = this.docs
      .filter((entry) => category === 'all' || entry.doc.category === category)
      .sort((a, b) => (b.doc.priority ?? 0) - (a.doc.priority ?? 0) || a.doc.title.localeCompare(b.doc.title))
      .slice(0, limit);

    return filtered.map((entry) => ({
      doc: entry.doc,
      score: 50 + (entry.doc.priority ?? 0),
      confidencePct: 100,
      primaryReason: 'Context',
      matchedTerms: [],
      ngramOverlapPct: 0,
      contextMatches: [],
    }));
  }
}

export interface PendingGlobalSearchTarget {
  view: TopView;
  subSection?: string;
  docId: string;
  title: string;
}

export const GLOBAL_SEARCH_NAVIGATE_EVENT = 'patternforge:global-search-navigate';
let pendingGlobalSearchTarget: PendingGlobalSearchTarget | null = null;

export function setPendingGlobalSearchTarget(target: PendingGlobalSearchTarget | null): void {
  pendingGlobalSearchTarget = target;
}

export function consumePendingGlobalSearchTarget(view: TopView): PendingGlobalSearchTarget | null {
  if (!pendingGlobalSearchTarget || pendingGlobalSearchTarget.view !== view) return null;
  const hit = pendingGlobalSearchTarget;
  pendingGlobalSearchTarget = null;
  return hit;
}

