export type RagLabDocument = { id: string; title: string; content: string; source: string };
export type RagLabResult = RagLabDocument & { score: number; matchedTerms: string[]; excerpt: string };

export const RAG_LAB_DOCUMENTS: RagLabDocument[] = [
  { id: 'chunking', title: 'Document chunking and overlap', source: 'Retrieval design notes', content: 'Chunking splits long source documents into smaller passages that fit retrieval and context limits. Semantic boundaries preserve complete ideas. Small overlaps can retain continuity, but excessive overlap creates duplicate matches and wastes context.' },
  { id: 'embeddings', title: 'Embeddings and vector search', source: 'Representation notes', content: 'An embedding model maps text into a dense numerical vector. Vector search compares query and passage vectors using a similarity measure such as cosine similarity. Similarity is a relevance signal, not proof that a passage answers the question.' },
  { id: 'retrieval', title: 'Retrieval augmented generation', source: 'RAG architecture guide', content: 'Retrieval augmented generation retrieves relevant external passages and supplies them as context to a language model. Grounded context can reduce unsupported answers when retrieval is relevant and the model follows the evidence. RAG does not guarantee factual output.' },
  { id: 'reranking', title: 'Reranking retrieved passages', source: 'Search quality handbook', content: 'A reranker evaluates a shortlist of candidate passages against the user query and reorders them by relevance. A two-stage pipeline can use fast retrieval for recall and a more expensive reranker for precision.' },
  { id: 'evaluation', title: 'Evaluating retrieval quality', source: 'Evaluation playbook', content: 'Retrieval evaluation separates candidate recall from ranking quality. Recall at k measures whether relevant passages appear in the top k. Mean reciprocal rank rewards placing the first relevant result near the top. Human relevance labels are needed for trustworthy evaluation.' },
];

export function tokenizeRagQuery(value: string): string[] {
  return value.toLowerCase().match(/[a-z0-9]+/g)?.filter((term) => term.length > 1) ?? [];
}

export function searchRagLabDocuments(query: string, topK = 3): {
  queryTerms: string[];
  totalCandidates: number;
  results: RagLabResult[];
} {
  const queryTerms = [...new Set(tokenizeRagQuery(query))];
  const limit = Math.max(1, Math.min(5, Math.floor(topK) || 1));
  if (!queryTerms.length) return { queryTerms, totalCandidates: RAG_LAB_DOCUMENTS.length, results: [] };
  const tokenized = RAG_LAB_DOCUMENTS.map((document) => ({ document, terms: tokenizeRagQuery(document.content + ' ' + document.title) }));
  const documentFrequency = new Map(queryTerms.map((term) => [term, tokenized.filter((item) => item.terms.includes(term)).length]));
  const ranked = tokenized.map(({ document, terms }) => {
    const matchedTerms = queryTerms.filter((term) => terms.includes(term));
    const score = matchedTerms.reduce((sum, term) => {
      const tf = terms.filter((candidate) => candidate === term).length / Math.max(1, terms.length);
      const df = documentFrequency.get(term) ?? 0;
      const idf = Math.log(1 + RAG_LAB_DOCUMENTS.length / (1 + df));
      return sum + tf * idf;
    }, 0);
    return {
      ...document, score: Number(score.toFixed(4)), matchedTerms,
      excerpt: document.content.length > 190 ? document.content.slice(0, 187) + '…' : document.content,
    };
  }).filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return { queryTerms, totalCandidates: RAG_LAB_DOCUMENTS.length, results: ranked.slice(0, limit) };
}
