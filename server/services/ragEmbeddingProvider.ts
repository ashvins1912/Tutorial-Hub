export type EmbeddingProviderConfig = { baseUrl: string; apiKey?: string; model: string; timeoutMs?: number };
export type EmbeddingResponse = { model: string; dimensions: number; embeddings: number[][] };

function safeBaseUrl(value: string): URL {
  const url = new URL(value);
  const localHost = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && localHost)) {
    throw new Error('Embedding endpoint must use HTTPS, except for localhost development endpoints.');
  }
  return url;
}

export function readEmbeddingProviderConfig(env: NodeJS.ProcessEnv = process.env): EmbeddingProviderConfig | null {
  const baseUrl = env.RAG_EMBEDDING_BASE_URL?.trim();
  const model = env.RAG_EMBEDDING_MODEL?.trim();
  if (!baseUrl || !model) return null;
  const url = safeBaseUrl(baseUrl);
  return { baseUrl: url.toString(), apiKey: env.RAG_EMBEDDING_API_KEY?.trim() || undefined, model, timeoutMs: 15000 };
}

export function validateEmbeddingInputs(value: unknown): string[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 16) throw new Error('Provide between 1 and 16 input texts.');
  const inputs = value.map((item) => typeof item === 'string' ? item.trim() : '');
  if (inputs.some((item) => !item || item.length > 4000)) throw new Error('Each input must contain 1–4000 characters.');
  return inputs;
}

export function parseOpenAiCompatibleEmbeddings(payload: unknown, expectedCount: number): number[][] {
  if (!payload || typeof payload !== 'object' || !Array.isArray((payload as { data?: unknown }).data)) {
    throw new Error('Embedding provider returned an invalid response shape.');
  }
  const rows = (payload as { data: Array<{ index?: number; embedding?: unknown }> }).data;
  if (rows.length !== expectedCount) throw new Error('Embedding provider returned an unexpected number of vectors.');
  const ordered = [...rows].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const vectors = ordered.map((row) => row.embedding);
  if (vectors.some((vector) => !Array.isArray(vector) || vector.length < 2 || vector.length > 8192 ||
    vector.some((value) => typeof value !== 'number' || !Number.isFinite(value)))) {
    throw new Error('Embedding provider returned an invalid vector.');
  }
  const dimensions = (vectors[0] as number[]).length;
  if (vectors.some((vector) => (vector as number[]).length !== dimensions)) {
    throw new Error('Embedding provider returned inconsistent vector dimensions.');
  }
  return vectors as number[][];
}

export async function createEmbeddings(
  inputs: string[],
  config: EmbeddingProviderConfig,
  fetcher: typeof fetch = fetch,
): Promise<EmbeddingResponse> {
  const url = safeBaseUrl(config.baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs ?? 15000);
  try {
    const response = await fetcher(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
      },
      body: JSON.stringify({ model: config.model, input: inputs }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Embedding provider returned HTTP ${response.status}.`);
    const payload: unknown = await response.json();
    const embeddings = parseOpenAiCompatibleEmbeddings(payload, inputs.length);
    return { model: config.model, dimensions: embeddings[0].length, embeddings };
  } finally {
    clearTimeout(timeout);
  }
}
