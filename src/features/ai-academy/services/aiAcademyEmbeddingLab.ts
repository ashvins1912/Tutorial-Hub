export type EmbeddingFixture = {
  id: string;
  title: string;
  source: string;
  text: string;
  vector: number[];
};

export type EmbeddingQueryFixture = {
  id: string;
  label: string;
  query: string;
  vector: number[];
  explanation: string;
};

// Small, hand-authored vectors for teaching geometry. These are not model outputs.
export const EMBEDDING_FIXTURES: EmbeddingFixture[] = [
  { id: 'chunking', title: 'Document chunking and overlap', source: 'Retrieval design notes', text: 'Split long documents into coherent passages while preserving semantic boundaries and useful context.', vector: [0.91, 0.12, 0.08, 0.14] },
  { id: 'embeddings', title: 'Embeddings and vector search', source: 'Representation notes', text: 'An embedding model maps text into a dense numerical vector so semantic similarity can be compared geometrically.', vector: [0.18, 0.96, 0.24, 0.09] },
  { id: 'retrieval', title: 'Retrieval augmented generation', source: 'RAG architecture guide', text: 'Retrieve relevant external passages and provide grounded context to a language model before generation.', vector: [0.25, 0.67, 0.94, 0.18] },
  { id: 'reranking', title: 'Reranking retrieved passages', source: 'Search quality handbook', text: 'A reranker evaluates candidate passages against a query and reorders the shortlist by relevance.', vector: [0.12, 0.39, 0.31, 0.96] },
  { id: 'evaluation', title: 'Evaluating retrieval quality', source: 'Evaluation playbook', text: 'Measure recall at k and reciprocal rank using human relevance labels to assess retrieval quality.', vector: [0.19, 0.48, 0.73, 0.79] },
];

export const EMBEDDING_QUERY_FIXTURES: EmbeddingQueryFixture[] = [
  { id: 'meaning', label: 'Meaning and semantic representation', query: 'How does a model represent meaning?', vector: [0.16, 0.94, 0.25, 0.08], explanation: 'A semantic query should be close to the representation concepts even when wording differs.' },
  { id: 'grounding', label: 'Grounded answer generation', query: 'Give a language model relevant evidence before it writes an answer.', vector: [0.24, 0.66, 0.95, 0.17], explanation: 'This query emphasizes retrieval and grounding rather than the exact phrase “retrieval augmented generation”.' },
  { id: 'ranking', label: 'Search ranking quality', query: 'How should candidate results be reordered and evaluated?', vector: [0.13, 0.4, 0.32, 0.94], explanation: 'Ranking and evaluation share a relevance-quality signal, but they are distinct tasks.' },
];

export function cosineSimilarity(left: number[], right: number[]): number {
  if (!left.length || left.length !== right.length) return 0;
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    dot += left[index] * right[index];
    leftNorm += left[index] ** 2;
    rightNorm += right[index] ** 2;
  }
  if (leftNorm === 0 || rightNorm === 0) return 0;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export function rankEmbeddingFixtures(queryVector: number[], topK = 3) {
  const limit = Math.max(1, Math.min(EMBEDDING_FIXTURES.length, Math.floor(topK) || 1));
  return EMBEDDING_FIXTURES
    .map((document) => ({ ...document, similarity: cosineSimilarity(queryVector, document.vector) }))
    .sort((a, b) => b.similarity - a.similarity || a.id.localeCompare(b.id))
    .slice(0, limit)
    .map((item) => ({ ...item, similarity: Number(item.similarity.toFixed(4)) }));
}
