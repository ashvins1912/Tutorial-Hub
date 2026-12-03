export type RagSource = { id: string; title: string; text: string; sourceType: 'text' | 'markdown' };
export type RagChunk = { id: string; sourceId: string; sourceTitle: string; text: string; ordinal: number; start: number; end: number };
export type RetrievedChunk = RagChunk & { lexicalScore: number; denseScore?: number; fusedScore: number };

const STOP_WORDS = new Set(['a','an','and','are','as','at','be','by','for','from','how','in','is','it','of','on','or','that','the','this','to','what','when','where','which','with']);

export function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9][a-z0-9_-]*/g)?.filter((term) => !STOP_WORDS.has(term)) ?? [];
}

export function chunkSource(source: RagSource, maxWords = 120, overlapWords = 20): RagChunk[] {
  const words = source.text.trim().split(/\\s+/).filter(Boolean);
  if (!source.id.trim() || !source.title.trim() || words.length === 0) return [];
  const size = Math.max(40, Math.min(300, Math.floor(maxWords)));
  const overlap = Math.max(0, Math.min(size - 1, Math.floor(overlapWords)));
  const chunks: RagChunk[] = [];
  let start = 0;
  while (start < words.length) {
    let end = Math.min(words.length, start + size);
    if (end < words.length) {
      const boundaryStart = start + Math.floor(size * 0.55);
      let boundary = -1;
      for (let index = boundaryStart; index < end; index += 1) if (/[.!?]$/.test(words[index])) boundary = index;
      if (boundary >= 0) end = boundary + 1;
    }
    const text = words.slice(start, end).join(' ');
    chunks.push({ id: source.id + ':chunk:' + (chunks.length + 1), sourceId: source.id, sourceTitle: source.title, text, ordinal: chunks.length + 1, start, end });
    if (end >= words.length) break;
    start = Math.max(start + 1, end - overlap);
  }
  return chunks;
}

export function lexicalSearch(query: string, chunks: RagChunk[], topK = 5): RetrievedChunk[] {
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) return [];
  const documents = chunks.map((chunk) => ({ chunk, tokens: tokenize(chunk.text) }));
  const averageLength = documents.reduce((sum, item) => sum + item.tokens.length, 0) / Math.max(1, documents.length);
  const scored = documents.map(({ chunk, tokens }) => {
    const score = terms.reduce((sum, term) => {
      const frequency = tokens.filter((token) => token === term).length;
      if (!frequency) return sum;
      const documentFrequency = documents.filter((item) => item.tokens.includes(term)).length;
      const inverse = Math.log(1 + (documents.length - documentFrequency + 0.5) / (documentFrequency + 0.5));
      const denominator = frequency + 1.2 * (0.25 + 0.75 * tokens.length / Math.max(1, averageLength));
      return sum + inverse * (frequency * 2.2) / denominator;
    }, 0);
    return { ...chunk, lexicalScore: score, fusedScore: score };
  });
  return scored.filter((item) => item.lexicalScore > 0)
    .sort((a, b) => b.lexicalScore - a.lexicalScore || a.id.localeCompare(b.id))
    .slice(0, Math.max(1, Math.min(20, topK)));
}

export function reciprocalRankFusion(lexical: RetrievedChunk[], denseIds: string[] = [], limit = 5): RetrievedChunk[] {
  const rows = new Map<string, RetrievedChunk>();
  lexical.forEach((item, index) => rows.set(item.id, { ...item, fusedScore: 1 / (60 + index + 1) }));
  denseIds.forEach((id, index) => {
    const current = rows.get(id);
    if (current) current.fusedScore += 1 / (60 + index + 1);
  });
  return [...rows.values()].sort((a, b) => b.fusedScore - a.fusedScore || a.id.localeCompare(b.id)).slice(0, Math.max(1, Math.min(20, limit)));
}

export function buildGroundedAnswer(query: string, hits: RetrievedChunk[]): { answer: string; citations: Array<{ id: string; title: string; chunkId: string; excerpt: string }> } {
  const queryTerms = new Set(tokenize(query));
  const citations = hits.slice(0, 4).map((hit, index) => ({
    id: 'S' + (index + 1), title: hit.sourceTitle, chunkId: hit.id, excerpt: hit.text,
  }));
  const evidence = citations.flatMap((source) => source.excerpt.split(/(?<=[.!?])\\s+/)
    .map((sentence) => ({ sentence: sentence.trim(), source }))
    .filter((item) => item.sentence && tokenize(item.sentence).some((term) => queryTerms.has(term))));
  const unique = [...new Map(evidence.map((item) => [item.sentence, item])).values()].slice(0, 5);
  if (!unique.length) return { answer: 'I cannot answer this from the indexed sources. Add a relevant source or ask a narrower question.', citations: [] };
  return {
    answer: unique.map((item) => item.sentence + ' [' + item.source.id + ']').join(' '),
    citations: unique.map((item) => item.source),
  };
}

export function evaluateRetrieval(queries: Array<{ query: string; relevantSourceIds: string[] }>, chunks: RagChunk[], k = 5) {
  const rows = queries.map((item) => {
    const hits = lexicalSearch(item.query, chunks, k);
    const relevant = new Set(item.relevantSourceIds);
    const found = hits.filter((hit) => relevant.has(hit.sourceId));
    const first = hits.findIndex((hit) => relevant.has(hit.sourceId));
    return {
      query: item.query,
      recallAtK: relevant.size ? new Set(found.map((hit) => hit.sourceId)).size / relevant.size : 0,
      precisionAtK: hits.length ? found.length / hits.length : 0,
      reciprocalRank: first < 0 ? 0 : 1 / (first + 1),
    };
  });
  const mean = (key: 'recallAtK' | 'precisionAtK' | 'reciprocalRank') => rows.reduce((sum, row) => sum + row[key], 0) / Math.max(1, rows.length);
  return { rows, macro: { recallAtK: mean('recallAtK'), precisionAtK: mean('precisionAtK'), mrr: mean('reciprocalRank') } };
}
