export type RagGenerationConfig = { baseUrl: string; apiKey?: string; model: string; timeoutMs?: number };
export type RagGenerationMessage = { role: 'system' | 'user'; content: string };

function safeGenerationUrl(value: string): URL {
  const url = new URL(value);
  const localHost = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && localHost)) {
    throw new Error('RAG generation endpoint must use HTTPS, except for localhost development endpoints.');
  }
  return url;
}

export function readRagGenerationConfig(env: NodeJS.ProcessEnv = process.env): RagGenerationConfig | null {
  const baseUrl = env.RAG_GENERATION_BASE_URL?.trim();
  const model = env.RAG_GENERATION_MODEL?.trim();
  const apiKey = env.RAG_GENERATION_API_KEY?.trim();
  if (!baseUrl || !model) return null;
  const url = safeGenerationUrl(baseUrl);
  const localHost = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  if (!localHost && !apiKey) return null;
  return { baseUrl: url.toString(), model, apiKey: apiKey || undefined, timeoutMs: 30000 };
}

export async function generateGroundedRagAnswer(
  messages: RagGenerationMessage[],
  config: RagGenerationConfig,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  const url = safeGenerationUrl(config.baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs ?? 30000);
  try {
    const response = await fetcher(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(config.apiKey ? { Authorization: 'Bearer ' + config.apiKey } : {}) },
      body: JSON.stringify({ model: config.model, messages, temperature: 0.1, max_tokens: 900 }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('RAG generation provider returned HTTP ' + response.status + '.');
    const payload = await response.json() as { choices?: Array<{ message?: { content?: unknown } }> };
    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim() || content.length > 12000) {
      throw new Error('RAG generation provider returned an invalid answer payload.');
    }
    return content.trim();
  } finally {
    clearTimeout(timeout);
  }
}
