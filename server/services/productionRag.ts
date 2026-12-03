import { createHash } from 'node:crypto';

export type RagTextChunk = { id: string; text: string; ordinal: number; start: number; end: number };
export type RankedRagChunk<T> = { item: T; score: number };

export function hashRagContent(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

export function chunkRagText(sourceId: string, content: string, maxWords = 220, overlapWords = 30): RagTextChunk[] {
  const words = content.trim().split(/\s+/).filter(Boolean);
  if (!sourceId.trim() || words.length === 0) return [];
  const size = Math.max(40, Math.min(260, Math.floor(maxWords)));
  const overlap = Math.max(0, Math.min(size - 1, Math.floor(overlapWords)));
  const chunks: RagTextChunk[] = [];
  let start = 0;
  while (start < words.length && chunks.length < 100) {
    let end = Math.min(words.length, start + size);
    if (end < words.length) {
      const minimumEnd = start + Math.floor(size * 0.55);
      let sentenceEnd = -1;
      for (let index = minimumEnd; index < end; index += 1) {
        if (/[.!?]$/.test(words[index])) sentenceEnd = index + 1;
      }
      if (sentenceEnd > start) end = sentenceEnd;
    }
    chunks.push({
      id: sourceId + ':chunk:' + (chunks.length + 1),
      text: words.slice(start, end).join(' '),
      ordinal: chunks.length + 1,
      start,
      end,
    });
    if (end >= words.length) break;
    start = Math.max(start + 1, end - overlap);
  }
  return chunks;
}

export function cosineSimilarity(left: number[], right: number[]): number {
  if (!left.length || left.length !== right.length) return -1;
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index];
    const b = right[index];
    if (!Number.isFinite(a) || !Number.isFinite(b)) return -1;
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  if (!leftNorm || !rightNorm) return 0;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export function rankRagChunks<T extends { embedding: number[] }>(
  queryEmbedding: number[],
  candidates: T[],
  limit = 8,
): RankedRagChunk<T>[] {
  return candidates
    .map((item) => ({ item, score: cosineSimilarity(queryEmbedding, item.embedding) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(12, Math.floor(limit))));
}
