import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { createEmbeddings, readEmbeddingProviderConfig, validateEmbeddingInputs } from '../services/ragEmbeddingProvider';

const router = Router();
const requestWindows = new Map<string, { startedAt: number; count: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;

function allowRequest(userId: string, now = Date.now()): boolean {
  const current = requestWindows.get(userId);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    requestWindows.set(userId, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) return false;
  current.count += 1;
  return true;
}

router.post('/embeddings', requireAuth, async (req, res) => {
  if (!allowRequest(req.authUser!.id)) {
    res.set('Retry-After', '60');
    return res.status(429).json({ code: 'RAG_EMBEDDING_RATE_LIMITED', message: 'Embedding request limit reached. Retry shortly.' });
  }
  let inputs: string[];
  try {
    inputs = validateEmbeddingInputs(req.body?.inputs);
  } catch (error) {
    return res.status(400).json({ code: 'INVALID_EMBEDDING_INPUT', message: error instanceof Error ? error.message : 'Invalid embedding input.' });
  }
  let config;
  try {
    config = readEmbeddingProviderConfig();
  } catch {
    return res.status(503).json({ code: 'RAG_EMBEDDING_PROVIDER_MISCONFIGURED', message: 'Embedding provider endpoint configuration is invalid.' });
  }
  if (!config) {
    return res.status(503).json({ code: 'RAG_EMBEDDING_PROVIDER_NOT_CONFIGURED', message: 'Configure RAG_EMBEDDING_BASE_URL and RAG_EMBEDDING_MODEL on the server to enable live embeddings.' });
  }
  try {
    const result = await createEmbeddings(inputs, config);
    return res.json({ ok: true, model: result.model, dimensions: result.dimensions, embeddings: result.embeddings });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Embedding provider request failed.';
    const timeout = error instanceof Error && (error.name === 'AbortError' || message.toLowerCase().includes('timeout'));
    return res.status(timeout ? 504 : 502).json({ code: timeout ? 'RAG_EMBEDDING_TIMEOUT' : 'RAG_EMBEDDING_UPSTREAM_FAILED', message: timeout ? 'Embedding provider timed out. Retry with fewer inputs.' : message });
  }
});

export default router;
