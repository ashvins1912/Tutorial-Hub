export type VectorRecord = { id: string; text: string; embedding: number[]; metadata: Record<string, string> };
export type VectorSearchHit = VectorRecord & { score: number };
export type VectorStoreKind = 'memory' | 'pgvector' | 'chroma' | 'faiss';

export interface VectorStoreAdapter {
  readonly kind: VectorStoreKind;
  upsert(records: VectorRecord[]): Promise<void>;
  search(queryEmbedding: number[], topK: number, filter?: Record<string, string>): Promise<VectorSearchHit[]>;
  delete(ids: string[]): Promise<void>;
}

export function cosineSimilarity(left: number[], right: number[]): number {
  if (!left.length || left.length !== right.length) throw new Error('Embedding dimensions must match and be non-empty.');
  let dot = 0, leftNorm = 0, rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index], b = right[index];
    if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('Embeddings must contain finite numbers.');
    dot += a * b; leftNorm += a * a; rightNorm += b * b;
  }
  if (!leftNorm || !rightNorm) return 0;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export class InMemoryVectorStore implements VectorStoreAdapter {
  readonly kind = 'memory' as const;
  private records = new Map<string, VectorRecord>();

  async upsert(records: VectorRecord[]): Promise<void> {
    for (const record of records) {
      if (!record.id || !record.text || !record.embedding.length) throw new Error('Vector records require id, text and embedding.');
      this.records.set(record.id, { ...record, embedding: [...record.embedding], metadata: { ...record.metadata } });
    }
  }

  async search(queryEmbedding: number[], topK: number, filter: Record<string, string> = {}): Promise<VectorSearchHit[]> {
    const limit = Math.max(1, Math.min(20, Math.floor(topK) || 1));
    return [...this.records.values()]
      .filter((record) => Object.entries(filter).every(([key, value]) => record.metadata[key] === value))
      .map((record) => ({ ...record, score: cosineSimilarity(queryEmbedding, record.embedding) }))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
      .slice(0, limit);
  }

  async delete(ids: string[]): Promise<void> {
    ids.forEach((id) => this.records.delete(id));
  }
}

export const PGVECTOR_SCHEMA_SQL = `CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE rag_chunks (
  id text PRIMARY KEY,
  tenant_id text NOT NULL,
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}',
  embedding vector(768) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rag_chunks_embedding_hnsw
  ON rag_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX rag_chunks_tenant_id_idx ON rag_chunks (tenant_id);`;

export const RAG_STORE_GUIDANCE: Record<Exclude<VectorStoreKind, 'memory'>, { bestFor: string; tradeoff: string }> = {
  pgvector: { bestFor: 'Transactional applications that already use PostgreSQL and need SQL joins, tenant filters and vector search together.', tradeoff: 'Tune HNSW/IVFFlat indexes, vacuuming, connection pooling and dimensions; validate extension support in the chosen managed Postgres service.' },
  chroma: { bestFor: 'Fast prototyping and standalone semantic collections with metadata filters.', tradeoff: 'Plan persistence, backups, multi-tenant isolation, authentication and capacity before exposing it as a shared production service.' },
  faiss: { bestFor: 'High-performance similarity search embedded in a Python service with explicit index lifecycle management.', tradeoff: 'FAISS is a library, not a complete hosted database; build persistence, metadata filtering, authorization and replication around it.' },
};
