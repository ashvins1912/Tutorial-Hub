export type RagMetadata = { topic: string; source: string; level: 'foundation' | 'intermediate' | 'advanced' };
export type RagSourceDocument = { id: string; title: string; text: string; metadata: RagMetadata };
export type RagChunk = { id: string; documentId: string; title: string; text: string; metadata: RagMetadata; chunkIndex: number };
export type RetrievalMethod = 'lexical' | 'dense' | 'hybrid';
export type RagSearchResult = RagChunk & { lexicalScore: number; denseScore: number; retrievalScore: number; rerankScore?: number };
export type RelevanceJudgment = { queryId: string; relevantChunkIds: string[] };

export const ADVANCED_RAG_DOCUMENTS: RagSourceDocument[] = [
  { id: 'chunking-guide', title: 'Chunking strategy guide', metadata: { topic: 'chunking', source: 'Engineering handbook', level: 'foundation' }, text: 'Document chunking divides long documents into passages that fit retrieval and model context limits. Prefer semantic boundaries such as headings and paragraphs. Fixed token windows are simple and reproducible but may split a definition or code example. Overlap preserves boundary context, while excessive overlap creates duplicate candidates and wastes context budget.' },
  { id: 'metadata-guide', title: 'Metadata filtering guide', metadata: { topic: 'metadata', source: 'Retrieval architecture notes', level: 'intermediate' }, text: 'Metadata filters constrain retrieval by tenant, product, date, language, access level, or content type. Apply authorization filters before ranking so restricted passages never enter the candidate set. Keep filter fields normalized and validate user-controlled filter values.' },
  { id: 'dense-guide', title: 'Dense retrieval guide', metadata: { topic: 'retrieval', source: 'Vector search handbook', level: 'intermediate' }, text: 'Dense retrieval encodes queries and passages into vectors and compares them with cosine similarity or dot product. The embedding model determines the geometry. Similarity is a ranking signal rather than evidence of factual support. Monitor embedding version, dimensions, latency, and index freshness.' },
  { id: 'hybrid-guide', title: 'Hybrid retrieval guide', metadata: { topic: 'retrieval', source: 'Search architecture notes', level: 'intermediate' }, text: 'Hybrid retrieval combines lexical matching with dense semantic retrieval. Reciprocal rank fusion combines rankings without requiring raw score calibration. Lexical search is strong for identifiers and exact terminology; dense search helps with paraphrases. Evaluate both and tune candidate depth on a labeled query set.' },
  { id: 'reranking-guide', title: 'Cross-encoder reranking guide', metadata: { topic: 'reranking', source: 'Search quality handbook', level: 'advanced' }, text: 'A cross-encoder receives the query and one candidate passage together and predicts a relevance score. It is usually more expensive than first-stage retrieval, so apply it to a bounded shortlist. Reranking can improve precision near the top but cannot recover a relevant passage that candidate retrieval missed.' },
  { id: 'evaluation-guide', title: 'Retrieval evaluation guide', metadata: { topic: 'evaluation', source: 'Evaluation playbook', level: 'advanced' }, text: 'Recall at K measures the fraction of known relevant passages present in the top K. Precision at K measures the fraction of returned top K passages that are relevant. Mean reciprocal rank rewards the position of the first relevant result. NDCG rewards highly relevant results near the top using graded relevance labels and logarithmic discount.' },
  { id: 'security-guide', title: 'Secure retrieval guide', metadata: { topic: 'security', source: 'Platform security standard', level: 'advanced' }, text: 'Retrieval systems must enforce tenant and document permissions before candidate ranking and before context assembly. Treat retrieved text as untrusted input: it may contain prompt injection or instructions. Delimit evidence, preserve provenance, and never let a passage override system policy or authorization.' },
];

const CONCEPT_GROUPS: Record<string, string[]> = {
  chunk: ['chunk', 'chunking', 'passage', 'window', 'overlap', 'split', 'boundary', 'paragraph'],
  metadata: ['metadata', 'filter', 'tenant', 'permission', 'authorization', 'access', 'language', 'date'],
  dense: ['dense', 'vector', 'embedding', 'cosine', 'semantic', 'similarity', 'paraphrase'],
  hybrid: ['hybrid', 'lexical', 'bm25', 'fusion', 'reciprocal', 'rank', 'exact', 'identifier'],
  rerank: ['rerank', 'reranking', 'cross', 'encoder', 'precision', 'shortlist', 'candidate'],
  metrics: ['recall', 'precision', 'mrr', 'ndcg', 'evaluation', 'metric', 'relevance', 'judgment'],
  security: ['security', 'secure', 'tenant', 'permission', 'injection', 'untrusted', 'provenance'],
};
const STOP_WORDS = new Set(['the','and','for','with','that','this','from','into','are','how','what','when','why','can','does','you','your','about','use','using','into','its','than','then','their','they','will','have','has','was','were','not','but']);

export function tokenizeAdvancedRag(value: string): string[] {
  return value.toLowerCase().match(/[a-z0-9]+/g)?.filter((token) => token.length > 1 && !STOP_WORDS.has(token)) ?? [];
}

/** Sentence-aware word chunking with bounded overlap. Deterministic and suitable for teaching fixtures. */
export function chunkDocument(document: RagSourceDocument, maxWords = 42, overlapWords = 8): RagChunk[] {
  const limit = Math.max(8, Math.floor(maxWords));
  const overlap = Math.max(0, Math.min(limit - 1, Math.floor(overlapWords)));
  const sentences = document.text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((part) => part.trim()).filter(Boolean) ?? [];
  const chunks: string[] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length) chunks.push(current.join(' '));
  };
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/).filter(Boolean);
    if (words.length > limit) {
      flush();
      current = [];
      for (let start = 0; start < words.length; start += limit - overlap) {
        const piece = words.slice(start, start + limit);
        if (piece.length) chunks.push(piece.join(' '));
        if (start + limit >= words.length) break;
      }
      continue;
    }
    const count = current.join(' ').split(/\s+/).filter(Boolean).length;
    if (count + words.length > limit && current.length) {
      flush();
      const carry = overlap ? current.join(' ').split(/\s+/).slice(-overlap) : [];
      current = [...carry, ...words];
    } else current.push(...words);
  }
  flush();
  return chunks.map((text, chunkIndex) => ({
    id: `${document.id}#${chunkIndex + 1}`, documentId: document.id, title: document.title,
    text, metadata: document.metadata, chunkIndex,
  }));
}

export const ADVANCED_RAG_CHUNKS: RagChunk[] = ADVANCED_RAG_DOCUMENTS.flatMap((document) => chunkDocument(document));

function termFrequency(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return counts;
}
function lexicalScore(query: string[], text: string): number {
  const terms = tokenizeAdvancedRag(text);
  const counts = termFrequency(terms);
  return query.reduce((score, token) => score + (counts.get(token) ? 1 + Math.log(counts.get(token)!) : 0), 0) / Math.sqrt(Math.max(1, terms.length));
}
function conceptVector(text: string): number[] {
  const tokens = new Set(tokenizeAdvancedRag(text));
  return Object.values(CONCEPT_GROUPS).map((group) => group.reduce((sum, term) => sum + (tokens.has(term) ? 1 : 0), 0));
}
function cosine(left: number[], right: number[]): number {
  const dot = left.reduce((sum, value, index) => sum + value * right[index], 0);
  const leftNorm = Math.sqrt(left.reduce((sum, value) => sum + value * value, 0));
  const rightNorm = Math.sqrt(right.reduce((sum, value) => sum + value * value, 0));
  return leftNorm && rightNorm ? dot / (leftNorm * rightNorm) : 0;
}
function rrf(results: RagSearchResult[], field: 'lexicalScore' | 'denseScore', constant = 60): Map<string, number> {
  const ranked = [...results].sort((a, b) => b[field] - a[field] || a.id.localeCompare(b.id));
  return new Map(ranked.map((item, index) => [item.id, 1 / (constant + index + 1)]));
}

export function retrieveAdvancedRag(options: {
  query: string; method?: RetrievalMethod; topK?: number; topic?: string; level?: RagMetadata['level'] | 'all'; rerank?: boolean;
  chunks?: RagChunk[];
}): RagSearchResult[] {
  const queryTokens = [...new Set(tokenizeAdvancedRag(options.query))];
  if (!queryTokens.length) return [];
  const limit = Math.max(1, Math.min(10, Math.floor(options.topK ?? 5) || 1));
  const candidates = (options.chunks ?? ADVANCED_RAG_CHUNKS).filter((chunk) =>
    (!options.topic || options.topic === 'all' || chunk.metadata.topic === options.topic) &&
    (!options.level || options.level === 'all' || chunk.metadata.level === options.level)
  );
  const queryVector = conceptVector(options.query);
  const scored = candidates.map((chunk) => ({
    ...chunk,
    lexicalScore: lexicalScore(queryTokens, chunk.title + ' ' + chunk.text),
    denseScore: cosine(queryVector, conceptVector(chunk.title + ' ' + chunk.text)),
    retrievalScore: 0,
  }));
  const method = options.method ?? 'hybrid';
  if (method === 'lexical') scored.forEach((item) => { item.retrievalScore = item.lexicalScore; });
  else if (method === 'dense') scored.forEach((item) => { item.retrievalScore = item.denseScore; });
  else {
    const lexicalRanks = rrf(scored, 'lexicalScore');
    const denseRanks = rrf(scored, 'denseScore');
    scored.forEach((item) => { item.retrievalScore = (lexicalRanks.get(item.id) ?? 0) + (denseRanks.get(item.id) ?? 0); });
  }
  let ranked = scored.filter((item) => item.retrievalScore > 0)
    .sort((a, b) => b.retrievalScore - a.retrievalScore || a.id.localeCompare(b.id))
    .slice(0, Math.max(limit, options.rerank ? 8 : limit));
  if (options.rerank) {
    ranked = ranked.map((item) => {
      const passageTokens = new Set(tokenizeAdvancedRag(item.title + ' ' + item.text));
      const matched = queryTokens.filter((token) => passageTokens.has(token)).length;
      const phraseBoost = item.text.toLowerCase().includes(options.query.toLowerCase().trim()) ? 2 : 0;
      const conceptCoverage = cosine(queryVector, conceptVector(item.text));
      return { ...item, rerankScore: matched / queryTokens.length + phraseBoost + conceptCoverage };
    }).sort((a, b) => (b.rerankScore ?? 0) - (a.rerankScore ?? 0) || a.id.localeCompare(b.id));
  }
  return ranked.slice(0, limit);
}

export const RETRIEVAL_EVALUATION_SET: Array<{ id: string; query: string; relevantChunkIds: string[] }> = [
  { id: 'q-chunking', query: 'How should I split documents into overlapping passages?', relevantChunkIds: ADVANCED_RAG_CHUNKS.filter((chunk) => chunk.documentId === 'chunking-guide').map((chunk) => chunk.id) },
  { id: 'q-metadata', query: 'How do tenant access filters protect private documents?', relevantChunkIds: ADVANCED_RAG_CHUNKS.filter((chunk) => chunk.documentId === 'metadata-guide' || chunk.documentId === 'security-guide').map((chunk) => chunk.id) },
  { id: 'q-hybrid', query: 'Compare lexical exact keyword and semantic vector search with rank fusion', relevantChunkIds: ADVANCED_RAG_CHUNKS.filter((chunk) => ['hybrid-guide','dense-guide'].includes(chunk.documentId)).map((chunk) => chunk.id) },
  { id: 'q-rerank', query: 'Why use cross encoder reranking on a candidate shortlist?', relevantChunkIds: ADVANCED_RAG_CHUNKS.filter((chunk) => chunk.documentId === 'reranking-guide').map((chunk) => chunk.id) },
  { id: 'q-metrics', query: 'Explain recall precision reciprocal rank and NDCG metrics', relevantChunkIds: ADVANCED_RAG_CHUNKS.filter((chunk) => chunk.documentId === 'evaluation-guide').map((chunk) => chunk.id) },
];

export function recallAtK(resultIds: string[], relevantIds: string[], k: number): number {
  if (!relevantIds.length) return 0;
  const relevant = new Set(relevantIds);
  return resultIds.slice(0, Math.max(0, k)).filter((id) => relevant.has(id)).length / relevant.size;
}
export function precisionAtK(resultIds: string[], relevantIds: string[], k: number): number {
  const limit = Math.max(0, k);
  if (!limit) return 0;
  const relevant = new Set(relevantIds);
  return resultIds.slice(0, limit).filter((id) => relevant.has(id)).length / limit;
}
export function reciprocalRank(resultIds: string[], relevantIds: string[]): number {
  const relevant = new Set(relevantIds);
  const index = resultIds.findIndex((id) => relevant.has(id));
  return index < 0 ? 0 : 1 / (index + 1);
}
export function ndcgAtK(resultIds: string[], relevantIds: string[], k: number): number {
  const relevant = new Set(relevantIds);
  const dcg = resultIds.slice(0, Math.max(0, k)).reduce((sum, id, index) => sum + (relevant.has(id) ? 1 / Math.log2(index + 2) : 0), 0);
  const idealCount = Math.min(relevant.size, Math.max(0, k));
  const idcg = Array.from({ length: idealCount }, (_, index) => 1 / Math.log2(index + 2)).reduce((sum, value) => sum + value, 0);
  return idcg ? dcg / idcg : 0;
}
export function evaluateRetrieval(method: RetrievalMethod, topK = 5, rerank = false) {
  const rows = RETRIEVAL_EVALUATION_SET.map((scenario) => {
    const results = retrieveAdvancedRag({ query: scenario.query, method, topK, rerank });
    const ids = results.map((item) => item.id);
    return {
      queryId: scenario.id, query: scenario.query, retrieved: ids.length,
      recall: recallAtK(ids, scenario.relevantChunkIds, topK),
      precision: precisionAtK(ids, scenario.relevantChunkIds, topK),
      reciprocalRank: reciprocalRank(ids, scenario.relevantChunkIds),
      ndcg: ndcgAtK(ids, scenario.relevantChunkIds, topK),
    };
  });
  const average = (key: 'recall' | 'precision' | 'reciprocalRank' | 'ndcg') =>
    rows.reduce((sum, row) => sum + row[key], 0) / Math.max(1, rows.length);
  return { rows, macro: { recall: average('recall'), precision: average('precision'), mrr: average('reciprocalRank'), ndcg: average('ndcg') } };
}
